import {
  acceptingRevisionIdOf,
  checkCapabilities,
  closeExpiredReviews,
  listCommentFileViews,
  loadAuthorizedWorkOwnGrants,
  loadWorkAllowing,
  markRevisionViewed,
  presentThreadActivity,
  remindUpcomingDeadlinesBatch,
  revisionCapabilities,
  toggleRevisionReactionUseCase,
} from "@mf100/application";
import { DomainError, isAllowed, presentThread, revisionLabel } from "@mf100/domain";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";
import { createAppContext, createReadContext } from "./lib/adapters.ts";
import { runUseCase } from "./lib/errors.ts";
import { submissionPolicy } from "./lib/policies.ts";
import { requireUser } from "./lib/principal.ts";
import { reactionViews, reactorIds } from "./lib/reactions.ts";
import { activityOf, loadGroupNames, mentionViews } from "./lib/threadActivity.ts";
import { resolveUsers } from "./lib/users.ts";

/**
 * 校正ワークスペース（U-05 / U-06）のデータ。版・添付・スレッド・割当・操作可否を一度に返す。
 * 権限が無ければ版の存在も返さない。
 */
export const get = query({
  args: { revisionId: v.string() },
  handler: async (ctx, { revisionId }) => {
    const { principal } = await requireUser(ctx);
    const app = createReadContext(ctx.db);
    return runUseCase(async () => {
      const revision = await app.revisions.findById(revisionId);
      if (!revision) throw new DomainError("forbidden", { revisionId });
      // 判定に使う許可は本人に当たる分だけ（制作物の許可を全件読まない）。他の人への許可の付与・取消で再実行されない
      const { work, grants } = await loadAuthorizedWorkOwnGrants(
        app,
        principal,
        revision.workId,
        "work.view",
      );
      const authz = { work, grants, principal };
      // 受付中の版（制作物の全ての版は読まない。要約が無い古い制作物だけ版から探す）
      const acceptingId = await acceptingRevisionIdOf(app, revision);
      const now = Date.now();
      const artifacts = await app.artifacts.listByRevision(revision.id);
      // 削除されたコメントは出さない（listByRevision は削除済みを含めない。deletedKeepsReplies の古い行も同じ）
      const stored = await app.threads.listByRevision(revision.id);
      // 採否・性質の変更・持ち越した位置の確認はスレッドごとに決まる（お疲れ様は採否の対象外）
      const rights = {
        mayPost: isAllowed("comment.post", authz),
        mayDecide: isAllowed("comment.decide", authz),
        mayClassify: isAllowed("comment.classify", authz),
      };
      const threads = stored.map((t) =>
        presentThread(t, principal.userId, work.lifecycle, principal, rights),
      );
      // 返信の件数・参加者・最後の動きと、自分にとっての未読（スレッドごと）
      const activity = await presentThreadActivity(app, principal, stored);
      const assignments = await app.assignments.listByRevision(revision.id);
      const checks = await app.checks.listByRevision(revision.id);
      const users = await resolveUsers(ctx.db, [
        ...threads.map((t) => t.authorId),
        ...threads.flatMap((t) => (t.assigneeId ? [t.assigneeId] : [])),
        ...threads.flatMap((t) => t.mentions ?? []),
        ...threads.flatMap((t) => reactorIds(t.reactions)),
        ...[...activity.values()].flatMap((a) => a.participantIds),
        ...[...activity.values()].flatMap((a) =>
          a.latestReplies.flatMap((r) => [r.authorId, ...r.mentionIds]),
        ),
        ...assignments.map((a) => a.reviewerId),
        ...reactorIds(revision.reactions),
        ...checks.flatMap((c) => [
          ...(c.assigneeId ? [c.assigneeId] : []),
          ...(c.doneBy ? [c.doneBy] : []),
        ]),
        revision.submittedBy,
      ]);
      const groupNames = await loadGroupNames(ctx.db, [
        ...threads.flatMap((t) => t.mentionGroupIds ?? []),
        ...[...activity.values()].flatMap((a) => a.latestReplies.flatMap((r) => r.mentionGroupIds)),
      ]);
      const myAssignment = assignments.find((a) => a.reviewerId === principal.userId) ?? null;
      const { can, commentBlockedReason } = revisionCapabilities({
        ...authz,
        submissionPolicy,
        revision,
        acceptingRevisionId: acceptingId,
        myAssignment,
        now,
      });
      const checkCaps = checkCapabilities({ ...authz, assignedToRevision: myAssignment !== null });
      return {
        revision: {
          ...revision,
          label: revisionLabel(revision),
          submitter: users.get(revision.submittedBy),
          reactions: reactionViews(revision.reactions, principal.userId, users),
        },
        work: {
          id: work.id,
          title: work.title,
          lifecycle: work.lifecycle,
          mediaType: work.mediaType,
          /** 添付を端末に残してよいかの判断に使う（web の fileCachePolicy）。認可には使わない */
          finalRevisionId: work.finalRevisionId ?? null,
        },
        artifacts,
        threads: (
          await Promise.all(
            threads.map(async (t) => ({
              ...t,
              ...activityOf(activity, t.id, users, groupNames),
              author: users.get(t.authorId),
              assignee: t.assigneeId ? users.get(t.assigneeId) : null,
              reactions: reactionViews(t.reactions, principal.userId, users),
              mentionUsers: mentionViews(t.mentions ?? [], t.mentionGroupIds, users, groupNames),
              /** 添付（検証済みで削除されていないもの。付けた順） */
              files: await listCommentFileViews(app, t.fileIds),
            })),
          )
        ).sort((a, b) => a.createdAt - b.createdAt),
        assignments: assignments.map((a) => ({ ...a, reviewer: users.get(a.reviewerId) })),
        checks: checks.map((c) => ({
          ...c,
          assignee: c.assigneeId ? users.get(c.assigneeId) : null,
          doneByUser: c.doneBy ? users.get(c.doneBy) : null,
          ...checkCaps(c),
        })),
        myAssignment,
        acceptingRevisionId: acceptingId,
        can,
        /** UI が「なぜ投稿できないか」を説明するための理由 */
        commentBlockedReason,
      };
    });
  },
});

/** 版へのリアクションを付け外しする（見られる人なら校了後も。無効化した版は不可。通知しない） */
export const toggleReaction = mutation({
  args: { revisionId: v.id("revisions"), emoji: v.string() },
  handler: async (ctx, args) => {
    const { principal } = await requireUser(ctx);
    return runUseCase(() => toggleRevisionReactionUseCase(createAppContext(ctx), principal, args));
  },
});

/** 校正者が版を開いた（pending → viewed）。 */
export const markViewed = mutation({
  args: { revisionId: v.id("revisions") },
  handler: async (ctx, { revisionId }) => {
    const { principal } = await requireUser(ctx);
    return runUseCase(async () => {
      const app = createAppContext(ctx);
      const revision = await app.revisions.findById(revisionId);
      if (!revision) throw new DomainError("forbidden", { revisionId });
      // 閲覧は職責・ACL に依らず許される（105A）。許可は読まない
      await loadWorkAllowing(app, principal, revision.workId, "work.view");
      await markRevisionViewed(app, principal, revisionId);
      return null;
    });
  },
});

/** cron から呼ばれる期限到来ジョブ（A-05）。 */
export const closeExpired = internalMutation({
  args: {},
  handler: async (ctx) => {
    const closed = await closeExpiredReviews(createAppContext(ctx), 200);
    return closed.length;
  },
});

/**
 * cron: 期限 24 時間前の未確認校正者へリマインド（F-11 最小通知）。同一版×校正者に 1 回。
 * 1 回の mutation では期限内の受付中の版を 1 ページだけ処理し、続きがあれば同じ時刻（asOf）とカーソルで
 * 自分を続けて予約する（1 トランザクションの読取上限に収め、後ろの版にも必ず届かせる）。この回で送った件数を返す。
 */
export const remindDeadlines = internalMutation({
  args: { cursor: v.optional(v.union(v.string(), v.null())), asOf: v.optional(v.number()) },
  handler: async (ctx, args): Promise<number> => {
    const batch: { cursor: string | null; asOf?: number } = { cursor: args.cursor ?? null };
    if (args.asOf !== undefined) batch.asOf = args.asOf;
    const r = await remindUpcomingDeadlinesBatch(createAppContext(ctx), batch);
    if (r.continueCursor !== null)
      await ctx.scheduler.runAfter(0, internal.revisions.remindDeadlines, {
        cursor: r.continueCursor,
        asOf: r.asOf,
      });
    return r.sent;
  },
});
