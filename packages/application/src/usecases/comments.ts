import {
  type Anchor,
  anchorFitsArtifact,
  assertCanPostComment,
  canSeeNotificationSubject,
  COMMENT_UNREAD_TRACKED_SINCE,
  type CommentBodyFormat,
  type CommentFileView,
  type CommentThread,
  type DecisionAction,
  decideThread as decideThreadDomain,
  deriveThreadActivity,
  DomainError,
  initialNature,
  initialThreadActivity,
  isAccepting,
  isThreadUnread,
  type LatestReply,
  latestReplies,
  memberTeamIds,
  natureWithReplies,
  notificationRecipients,
  plainTextOf,
  planReplyEdit,
  type Principal,
  recipientPrincipal,
  storedThreadActivity,
  THREAD_LATEST_REPLIES_SHOWN,
  THREAD_PARTICIPANTS_SHOWN,
  type ThreadActivity,
  type Severity,
  type ThreadKind,
  validateAnchor,
  validateCommentBody,
  validateCommentFileIds,
  withThreadActivity,
} from "@mf100/domain";
import type { AppContext, PersonProfile } from "../ports.ts";
import { checkMentions, idempotent, loadAuthorizedWork, searchPeopleByText } from "../shared.ts";
import { markRevisionViewed } from "./reviews.ts";
import {
  attachCommentFiles,
  checkCommentFiles,
  listCommentFileViews,
  releaseCommentFiles,
} from "./commentFiles.ts";
import { about, excerpt, notify, notifyEvent, personName } from "./notifications.ts";
import {
  allMembersCanView,
  assertCanReactToComment,
  assertThreadNotDeleted,
  assertCanDeleteReply,
  confirmCarriedAnchor,
  replaceCarriedAnchor,
  isAllowed,
  planThreadDeletion,
  editThreadBody,
  isCarryCandidate,
  mentionableUserIds,
  resolveGroupMentions,
  searchMemberGroups,
  planCarryForward,
  replyEntries,
  revisionLabel,
  summarizeCommentReactions,
  toggleReplyReaction,
  toggleThreadReaction,
  type ReactionSummary,
} from "@mf100/domain";

/** 通知文面用の採否ラベル（表示名は UI 側と同じ日本語。状態名自体は設計提案）。 */
const resolutionLabels: Record<string, string> = {
  acknowledged: "確認済み",
  accepted: "採用",
  rejected: "不採用",
  deferred: "次版へ持ち越し",
  resolved: "反映済み",
};

/** 通知の抜粋・端末の通知に載せるスレッドの本文（書式の記号を除いた平文） */
const threadText = (t: Pick<CommentThread, "body" | "bodyFormat">) =>
  plainTextOf(t.body, t.bodyFormat);

export interface PostCommentInput {
  revisionId: string;
  body: string;
  /** 本文の書式。無ければ平文（旧来）。Web の入力欄は "markdown" を送る */
  bodyFormat?: string;
  kind: ThreadKind;
  severity: Severity;
  anchor?: Anchor;
  requestId?: string;
  /** 本文でメンションした人（制作物を見られる人だけ。上限 10）と、グループ（「group:ID」。上限 3） */
  mentions?: string[];
  /** 添付（prepareCommentFiles で準備し、Hono で検証済みになった自分の添付。上限 10。本文が空でも添付があれば投稿できる） */
  fileIds?: string[];
}

/** 本文の無いコメント・返信（添付だけ）の通知や一覧に出す代わりの文 */
const attachmentNote = (count: number) => `（添付ファイル ${count} 件）`;

/**
 * 新しいコメント（要件の「指摘」。F-06 / F-07 / A-04 / A-06）。
 * - 対象版が受付中・期限前・最新の受付対象版であることをサーバーで強制する。
 * - 校了済みの作品には投稿できない（§5.2-5）。
 * - 投稿しても校正者の確認状態・指摘の解決・校了には影響しない。
 */
export async function postComment(
  ctx: AppContext,
  principal: Principal,
  input: PostCommentInput,
): Promise<CommentThread> {
  const revision = await ctx.revisions.findById(input.revisionId);
  if (!revision) throw new DomainError("forbidden", { revisionId: input.revisionId });
  const { work, grants } = await loadAuthorizedWork(
    ctx,
    principal,
    revision.workId,
    "comment.post",
  );
  if (work.lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { workId: work.id });
  const wantedFiles = validateCommentFileIds(input.fileIds);
  if (input.body.trim() === "" && wantedFiles.length === 0)
    throw new DomainError("forbidden", { reason: "body_required" });
  const bodyFormat = validateCommentBody(input.body, input.bodyFormat);
  const checked = await checkMentions(ctx, work, grants, input.mentions, principal.userId);
  const mentions = checked.userIds;

  const now = ctx.clock.now();
  const siblings = await ctx.revisions.listByWork(work.id);
  const latestAccepting = siblings.find(isAccepting) ?? null;
  assertCanPostComment(revision, now, latestAccepting?.id ?? null);

  if (input.anchor) {
    validateAnchor(input.anchor);
    const artifact = await ctx.artifacts.findById(input.anchor.artifactId);
    // 添付はこの版のもので、種類が合うこと（Web の要素は URL の添付、Figma のフレームは Figma の URL の添付）
    if (
      !artifact ||
      artifact.revisionId !== revision.id ||
      !anchorFitsArtifact(input.anchor, artifact)
    ) {
      throw new DomainError("anchor_artifact_mismatch", {
        artifactId: input.anchor.artifactId,
        revisionId: revision.id,
      });
    }
  }

  return idempotent(
    ctx,
    `postComment:${revision.id}:${principal.userId}`,
    input.requestId,
    async () => {
      // 付ける添付の確認（本人が同じ制作物に上げた検証済みの、まだ付けていないもの）。再送のときは投稿が済んでいるので通らない
      const attach = await checkCommentFiles(ctx, principal, work.id, wantedFiles);
      const text =
        input.body.trim() !== ""
          ? plainTextOf(input.body, bodyFormat)
          : attachmentNote(attach.ids.length);
      const data: Omit<CommentThread, "id"> = {
        revisionId: revision.id,
        authorId: principal.userId,
        body: input.body,
        ...(bodyFormat ? { bodyFormat } : {}),
        kind: input.kind,
        severity: input.severity,
        resolution: "open",
        createdAt: now,
        ...initialThreadActivity({ authorId: principal.userId, createdAt: now }),
      };
      if (input.anchor) {
        data.anchor = input.anchor;
        data.artifactId = input.anchor.artifactId;
      }
      if (mentions.length) data.mentions = mentions;
      if (checked.groupIds.length) data.mentionGroupIds = checked.groupIds;
      if (attach.ids.length) data.fileIds = attach.ids;
      // 性質は保存する本文・添付・メンションだけから決める（種別は見ない）
      Object.assign(data, initialNature(data));
      const thread = await ctx.threads.insert(data);
      await attachCommentFiles(ctx, attach.files, { threadId: thread.id, revisionId: revision.id });
      await ctx.threads.appendEvent({
        threadId: thread.id,
        eventType: "created",
        actorId: principal.userId,
        createdAt: now,
      });
      // 自分の投稿でスレッドを未読にしない
      await ctx.threads.markRead(principal.userId, thread.id, now);
      await markRevisionViewed(ctx, principal, revision.id);
      // メンションされた人には「メンション」だけを送る（制作者がメンションされたら新しいコメントの通知と重ねない）
      const who = await personName(ctx, principal.userId);
      const context = { actorId: principal.userId, work, mentioned: mentions };
      await notifyEvent(ctx, { type: "comment_posted" }, context, {
        kind: "comment_posted",
        title: "新しいコメント",
        body: `${about(work.title, revisionLabel(revision), who)}: ${excerpt(text)}`,
        preview: text,
        workId: work.id,
        revisionId: revision.id,
        threadId: thread.id,
      });
      await notifyMentions(ctx, principal.userId, mentions, work.title, revisionLabel(revision), {
        body: text,
        workId: work.id,
        revisionId: revision.id,
        threadId: thread.id,
      });
      return thread;
    },
  );
}

/**
 * 返信: 制作物を見られる人なら誰でも、受付の前後に依らず可（利用者決定 2026-10-18。D5 の暫定を改める）。校了後は不可。
 * 本文は CommentEvent として追記し、原文スレッドは書き換えない。
 */
export async function replyToThread(
  ctx: AppContext,
  principal: Principal,
  input: {
    threadId: string;
    body: string;
    bodyFormat?: string;
    mentions?: string[];
    fileIds?: string[];
  },
): Promise<void> {
  const wantedFiles = validateCommentFileIds(input.fileIds);
  if (input.body.trim() === "" && wantedFiles.length === 0)
    throw new DomainError("forbidden", { reason: "body_required" });
  const bodyFormat = validateCommentBody(input.body, input.bodyFormat);
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work, grants } = await loadAuthorizedWork(
    ctx,
    principal,
    revision.workId,
    "comment.reply",
  );
  if (work.lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { workId: work.id });
  assertThreadNotDeleted(thread);
  const now = ctx.clock.now();
  const checked = await checkMentions(ctx, work, grants, input.mentions, principal.userId);
  const mentions = checked.userIds;
  const attach = await checkCommentFiles(ctx, principal, work.id, wantedFiles);
  const text =
    input.body.trim() !== ""
      ? plainTextOf(input.body, bodyFormat)
      : attachmentNote(attach.ids.length);
  const eventId = await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "replied",
    actorId: principal.userId,
    payload: {
      body: input.body,
      ...(bodyFormat ? { bodyFormat } : {}),
      ...(mentions.length ? { mentions } : {}),
      ...(checked.groupIds.length ? { mentionGroupIds: checked.groupIds } : {}),
      ...(attach.ids.length ? { fileIds: attach.ids } : {}),
    },
    createdAt: now,
  });
  await attachCommentFiles(ctx, attach.files, {
    threadId: thread.id,
    eventId,
    revisionId: thread.revisionId,
  });
  // 返信の件数・参加者・最後の動きを進める。返信した本人は、自分の返信でスレッドを未読にしない
  const events = await ctx.threads.listEvents(thread.id);
  // 規則で決めた性質は、あいさつ・お礼だけでない返信が付けば指摘に戻す（返信の依頼を隠さない）
  await ctx.threads.update(
    natureWithReplies(
      withThreadActivity(thread, deriveThreadActivity(thread, events)),
      latestReplies(events, Infinity),
    ),
  );
  await ctx.threads.markRead(principal.userId, thread.id, now);
  const at = { workId: work.id, revisionId: revision.id, threadId: thread.id };
  await notifyMentions(ctx, principal.userId, mentions, work.title, revisionLabel(revision), {
    body: text,
    ...at,
  });
  // スレッドの参加者（投稿者とこれまでに返信した人）と購読した人には「返信」を知らせる。メンションした人には「メンション」だけ。
  const teams = await ctx.teams.list();
  const subscribers = await ctx.threads.listSubscribers(thread.id);
  const participants = notificationRecipients(
    { type: "comment_replied" },
    {
      actorId: principal.userId,
      thread: { ...thread, events, subscribers },
      mentioned: mentions,
      canSee: (id) =>
        canSeeNotificationSubject("work", {
          work,
          grants,
          principal: recipientPrincipal(id, memberTeamIds(teams, id)),
        }),
    },
  ).map((r) => r.userId);
  if (participants.length) {
    const who = await personName(ctx, principal.userId);
    await notify(ctx, participants, principal.userId, {
      kind: "comment_posted",
      title: "コメントに返信がありました",
      body: `${about(work.title, revisionLabel(revision), who)}: ${excerpt(text)}`,
      preview: text,
      ...at,
    });
  }
}

/** 画面に渡すスレッドのやり取りと、閲覧者の未読 */
export interface ThreadActivityView {
  /** 閲覧者にとって未読か（読んだ時刻より後に、他の人の動きがある） */
  unread: boolean;
  /** 削除されていない返信の件数 */
  replyCount: number;
  /** 最後の動き（スレッドを立てた時刻・最後の返信の時刻） */
  lastActivityAt: number;
  /** 投稿者・返信した人（投稿者が先頭。一覧は投稿者を除く先頭の人を重ねて見せる） */
  participantIds: string[];
  /** 直近の返信（削除されていないものの最後の数件。古い順）。一覧のカードで元のコメントの下に並べる */
  latestReplies: LatestReplyView[];
}

/** 一覧のカードに並べる返信 1 件 */
export interface LatestReplyView {
  id: string;
  authorId: string;
  createdAt: number;
  body: string;
  bodyFormat?: CommentBodyFormat;
  mentionIds: string[];
  /** メンションしたグループ */
  mentionGroupIds: string[];
  /** 添付の数 */
  fileCount: number;
  /** 最初の添付（検証済みで削除されていないもの。無ければ null）。一覧にはこれだけを見せる */
  firstFile: CommentFileView | null;
  /** 閲覧者にとって未読の返信か（スレッドが未読で、読んだ時刻より後の他の人の返信） */
  unread: boolean;
}

/**
 * 直近の返信を出すために、まず読むイベントの数（スレッドの後ろから）。返信の後に採否・担当・訂正・削除が
 * いくつか続いても、出す返信（{@link THREAD_LATEST_REPLIES_SHOWN} 件）が入る数にしている。
 */
export const THREAD_RECENT_EVENTS_READ = 10;

/**
 * スレッドの直近の返信（`latestReplies` を全てのイベントに当てたものと同じ）。後ろの数件のイベントだけを読み、
 * 出すべき返信が揃わないときだけ全てを読み直す。
 *
 * 後ろだけで足りる理由: イベントは追記だけで、追記の順は createdAt の順（どの書き込みも追記する時刻を createdAt にし、
 * FB からの移行も古い順に追記する）。返信の削除（reply_deleted）は必ず消した返信より後に追記される。
 * だから後ろの数件にある返信は、消されていればその印も同じ数件に入っていて、残っている返信のうち新しいものから並ぶ。
 * 出す件数（最大 {@link THREAD_LATEST_REPLIES_SHOWN} 件、残っている返信がそれより少なければその数 = replyCount）が
 * 後ろの数件で揃えば、全てから選んでも同じになる。数件に満たないスレッドは、それで全てである。
 */
async function loadLatestReplies(
  ctx: AppContext,
  threadId: string,
  replyCount: number,
): Promise<LatestReply[]> {
  const recent = await ctx.threads.listLatestEvents(threadId, THREAD_RECENT_EVENTS_READ);
  const shown = latestReplies(recent);
  const wanted = Math.min(THREAD_LATEST_REPLIES_SHOWN, replyCount);
  if (shown.length >= wanted || recent.length < THREAD_RECENT_EVENTS_READ) return shown;
  return latestReplies(await ctx.threads.listEvents(threadId));
}

/**
 * スレッドごとのやり取りと閲覧者の未読（版の画面の一覧用）。やり取りはスレッドが持っていればそれを、
 * 無い古いスレッドはイベントから導く（移行しない）。自分の動きと、人の返信が無い自動校正の指摘は、読んだ時刻を引かない。
 */
export async function presentThreadActivity(
  ctx: AppContext,
  principal: Principal,
  threads: readonly CommentThread[],
): Promise<Map<string, ThreadActivityView>> {
  const activities = new Map<string, ThreadActivity>();
  const replies = new Map<string, LatestReply[]>();
  for (const t of threads) {
    const stored = storedThreadActivity(t);
    if (stored === null) {
      // やり取りを持たない古いスレッドは、全てのイベントから導く
      const events = await ctx.threads.listEvents(t.id);
      activities.set(t.id, deriveThreadActivity(t, events));
      replies.set(t.id, latestReplies(events));
      continue;
    }
    activities.set(t.id, stored);
    // 返信のあるスレッドだけイベントを読む（返信の無いスレッドは読まない）
    if (stored.replyCount > 0)
      replies.set(t.id, await loadLatestReplies(ctx, t.id, stored.replyCount));
  }
  // 読んだ時刻は、未読になりうるものだけ引く（自分の動き・人の返信が無い自動校正の指摘は常に既読）
  const check = threads.filter((t) => {
    const a = activities.get(t.id)!;
    return isThreadUnread(t, a, principal.userId, null);
  });
  const reads = await ctx.threads.readsOf(
    principal.userId,
    check.map((t) => t.id),
  );
  const out = new Map<string, ThreadActivityView>();
  for (const t of threads) {
    const a = activities.get(t.id)!;
    const readAt = reads.get(t.id) ?? null;
    const unread = isThreadUnread(t, a, principal.userId, readAt);
    const latest: LatestReplyView[] = [];
    for (const r of replies.get(t.id) ?? []) {
      // 添付は最初の 1 件だけ引く（返信 1 件あたり読取 1 回。カードに見せるのは 1 枚）
      const first = r.fileIds[0];
      const [firstFile = null] = first ? await listCommentFileViews(ctx, [first]) : [];
      latest.push({
        id: r.id,
        authorId: r.authorId,
        createdAt: r.createdAt,
        body: r.body,
        ...(r.bodyFormat ? { bodyFormat: r.bodyFormat } : {}),
        mentionIds: r.mentionIds,
        mentionGroupIds: r.mentionGroupIds,
        fileCount: r.fileIds.length,
        firstFile,
        unread:
          unread &&
          r.authorId !== principal.userId &&
          r.createdAt >= COMMENT_UNREAD_TRACKED_SINCE &&
          (readAt === null || r.createdAt > readAt),
      });
    }
    out.set(t.id, {
      unread,
      replyCount: a.replyCount,
      lastActivityAt: a.lastActivityAt,
      participantIds: a.participantIds.slice(0, THREAD_PARTICIPANTS_SHOWN + 1),
      latestReplies: latest,
    });
  }
  return out;
}

/** スレッドを読んだ印を付ける（スレッドのパネルを開いたとき・開いている間に新しい返信が来たとき）。見られる人だけ */
export async function markCommentRead(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string },
): Promise<void> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  assertThreadNotDeleted(thread);
  await ctx.threads.markRead(principal.userId, thread.id, ctx.clock.now());
}

/**
 * スレッドを購読する・外す。購読した人は、返信していなくても返信の通知（comment_posted）を受け取る（利用者指示 2026-10-27
 * 「スレッドを購読。メンションされてなくてもそのスレッドの通知が来るようにしたい」）。見られる人だけ
 */
export async function setThreadSubscription(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; on: boolean },
): Promise<void> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  assertThreadNotDeleted(thread);
  await ctx.threads.setSubscribed(principal.userId, thread.id, input.on, ctx.clock.now());
}

/**
 * コメント（スレッド）または返信へのリアクションを付ける・外す。付いた後の集計を返す（利用者決定 2026-10-18）。
 * 付けられる人は返信と同じ（制作物を見られる人。校了後は不可）。同じ人は 1 つの絵文字に 1 回だけで、押すたびに付け外しする。
 * 通知は出さない（FB のリアクションと同じ）。replyEventId を渡すとその返信へ、無ければコメントへ。
 */
export async function toggleCommentReaction(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; replyEventId?: string; emoji: string },
): Promise<ReactionSummary[]> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(ctx, principal, revision.workId, "comment.reply");
  assertCanReactToComment(work.lifecycle);
  if (input.replyEventId === undefined) {
    const next = toggleThreadReaction(thread, input.emoji, principal.userId);
    await ctx.threads.update(next);
    return summarizeCommentReactions(next.reactions, principal.userId);
  }
  assertThreadNotDeleted(thread);
  const events = await ctx.threads.listEvents(thread.id);
  const next = toggleReplyReaction(
    events,
    input.replyEventId,
    input.emoji,
    principal.userId,
    thread.id,
  );
  await ctx.threads.setEventReactions(input.replyEventId, next);
  return summarizeCommentReactions(next, principal.userId);
}

/** メンションされた人に知らせる（本人は除く。見られる人かは validateMentions で確認済み） */
async function notifyMentions(
  ctx: AppContext,
  actorId: string,
  mentions: readonly string[],
  workTitle: string,
  label: string,
  at: { body: string; workId: string; revisionId: string; threadId: string },
) {
  if (!mentions.length) return;
  const who = await personName(ctx, actorId);
  await notifyEvent(
    ctx,
    { type: "mentioned" },
    { actorId, mentioned: mentions },
    {
      kind: "mentioned",
      title: "メンションされました",
      body: `${about(workTitle, label, who)}: ${excerpt(at.body)}`,
      preview: at.body,
      workId: at.workId,
      revisionId: at.revisionId,
      threadId: at.threadId,
    },
  );
}

export interface DecideThreadInput {
  threadId: string;
  action: DecisionAction;
  reason?: string;
}

/**
 * コメントの採否判断（C4 / F-07 / A-07）。制作者または明示委任（edit）のみ。
 * 「解決」（resolved）だけは校了者もできる（comment.resolve。利用者指示 2026-11-06「校了者もコメント閉じれるように（解決のみ）」）。
 * 旧版の受付終了後でも処置記録は可能（D5 暫定）。校了済み作品では不可（A-09）。
 */
export async function decideThread(
  ctx: AppContext,
  principal: Principal,
  input: DecideThreadInput,
): Promise<CommentThread> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(
    ctx,
    principal,
    revision.workId,
    input.action === "resolved" ? "comment.resolve" : "comment.decide",
  );
  if (work.lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { workId: work.id });

  assertThreadNotDeleted(thread);
  const next = decideThreadDomain(thread, input.action, input.reason);
  const now = ctx.clock.now();
  await ctx.threads.update(next);
  const event = {
    threadId: thread.id,
    eventType: "decided" as const,
    actorId: principal.userId,
    payload: { from: thread.resolution, to: input.action },
    createdAt: now,
    ...(input.reason !== undefined ? { reason: input.reason } : {}),
  };
  await ctx.threads.appendEvent(event);
  const who = await personName(ctx, principal.userId);
  const label = resolutionLabels[input.action] ?? input.action;
  await notifyEvent(
    ctx,
    { type: "comment_decided" },
    { actorId: principal.userId, thread },
    {
      kind: "comment_decided",
      title: "コメントの採否が決まりました",
      body: `${about(work.title, revisionLabel(revision), who)}が「${label}」にしました${
        input.reason?.trim() ? `（理由: ${excerpt(input.reason, 60)}）` : ""
      }: ${excerpt(threadText(thread), 60)}`,
      preview: `「${label}」にしました`,
      workId: work.id,
      revisionId: revision.id,
      threadId: thread.id,
    },
  );
  return next;
}

/** コメントの担当者を割り当てる（F-07）。採否判断者（制作者・edit 委任者）のみ。 */
export async function assignThread(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; assigneeId: string | null },
): Promise<CommentThread> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(ctx, principal, revision.workId, "comment.decide");
  if (work.lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { workId: work.id });
  assertThreadNotDeleted(thread);
  const next: CommentThread = { ...thread };
  if (input.assigneeId) next.assigneeId = input.assigneeId;
  else delete next.assigneeId;
  await ctx.threads.update(next);
  const now = ctx.clock.now();
  await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "assigned",
    actorId: principal.userId,
    payload: { assigneeId: input.assigneeId },
    createdAt: now,
  });
  if (input.assigneeId) {
    const who = await personName(ctx, principal.userId);
    await notifyEvent(
      ctx,
      { type: "comment_assigned" },
      { actorId: principal.userId, thread: next },
      {
        kind: "comment_assigned",
        title: "コメントの対応担当になりました",
        body: `${about(work.title, revisionLabel(revision), who ? `${who}から` : null)}: ${excerpt(threadText(thread))}`,
        preview: threadText(thread),
        workId: work.id,
        revisionId: revision.id,
        threadId: thread.id,
      },
    );
  }
  return next;
}

/**
 * コメント本文の訂正（§5.2-9）。投稿者本人・未判断の間のみ。訂正前の本文（と書式）をイベントに残す。
 * 書式は訂正後の本文のもの（旧来の平文のコメントを Web から訂正すると Markdown になる）。
 */
export async function editThread(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; body: string; bodyFormat?: string },
): Promise<CommentThread> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(ctx, principal, revision.workId, "comment.post");
  if (work.lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { workId: work.id });
  assertThreadNotDeleted(thread);
  // 訂正した本文で決め直した性質も、返信の依頼があれば指摘のまま
  const next = natureWithReplies(
    editThreadBody(thread, principal.userId, input.body, input.bodyFormat),
    latestReplies(await ctx.threads.listEvents(thread.id), Infinity),
  );
  await ctx.threads.update(next);
  await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "edited",
    actorId: principal.userId,
    payload: {
      previousBody: thread.body,
      ...(thread.bodyFormat ? { previousBodyFormat: thread.bodyFormat } : {}),
      ...(next.bodyFormat ? { bodyFormat: next.bodyFormat } : {}),
    },
    createdAt: ctx.clock.now(),
  });
  return next;
}

/**
 * 返信の訂正（返信した本人・校了前だけ。管理者でも他人の返信は訂正しない）。返信のイベントの本文を置き換え、
 * 訂正前の本文を reply_edited に残す（§5.2-9）。訂正は動きに数えないので、未読・最後の動き・通知・メンションは変えない（editThread と同じ）。
 */
export async function editReply(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; replyEventId: string; body: string; bodyFormat?: string },
): Promise<void> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(ctx, principal, revision.workId, "comment.reply");
  assertThreadNotDeleted(thread);
  const plan = planReplyEdit(
    thread,
    input.replyEventId,
    principal.userId,
    input.body,
    input.bodyFormat,
    work.lifecycle,
    await ctx.threads.listEvents(thread.id),
  );
  if (!plan.changed) return;
  await ctx.threads.setReplyBody(plan.replyEventId, plan.next);
  await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "reply_edited",
    actorId: principal.userId,
    payload: { ...plan.previous },
    createdAt: ctx.clock.now(),
  });
  // 返信を依頼に直したら、規則で決めた性質を指摘に戻す（返信したときと同じ）
  const kept = natureWithReplies(
    thread,
    latestReplies(await ctx.threads.listEvents(thread.id), Infinity),
  );
  if (kept !== thread) await ctx.threads.update(kept);
}

/**
 * コメントの削除（投稿者本人は校了前だけ。システム管理者は他人のものも校了後も。利用者指示 2026-10-19）。論理削除で、原文と履歴は CommentEvent に残る。
 * 本人でも管理者でも、スレッドと全ての返信をまとめて論理削除し、一覧には何も残さない（利用者指示 2026-10-19「「削除された投稿」として残さなくて良い。」）。
 * 各返信に reply_deleted、スレッドに "deleted"（返信の件数つき）を追記する。
 * システム管理者の削除は、監査に 1 件だけ残す（誰が・いつ・元の投稿者・返信の件数・校了後か）。
 */
export async function deleteThread(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string },
): Promise<CommentThread> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  const now = ctx.clock.now();
  const events = await ctx.threads.listEvents(thread.id);
  const plan = planThreadDeletion(thread, principal.userId, work.lifecycle, events, now, principal);
  const next = plan.thread;
  await ctx.threads.update(next);
  for (const replyEventId of plan.cascadeReplyIds)
    await ctx.threads.appendEvent({
      threadId: thread.id,
      eventType: "reply_deleted",
      actorId: principal.userId,
      payload: { replyEventId, cascade: true },
      createdAt: now,
    });
  await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "deleted",
    actorId: principal.userId,
    payload: { cascade: true, repliesDeleted: plan.cascadeReplyIds.length },
    createdAt: now,
  });
  // コメントと返信の添付は読めなくなり、R2 の清掃の対象になる
  await releaseCommentFiles(ctx, thread.id);
  if (plan.authority === "admin")
    await recordAdminDeletion(ctx, principal, {
      entityType: "commentThread",
      entityId: thread.id,
      authorId: thread.authorId,
      workId: work.id,
      revisionId: thread.revisionId,
      lifecycle: work.lifecycle,
      at: now,
      repliesDeleted: plan.cascadeReplyIds.length,
    });
  return next;
}

/**
 * 管理者による他人のコメント・返信の削除を監査に残す（本人の削除は CommentEvent が履歴）。
 * 校了後の削除かも記録する。スレッドの削除は返信ごとまとめて消すので、返信の件数も 1 件の記録に入れる。
 */
async function recordAdminDeletion(
  ctx: AppContext,
  principal: Principal,
  d: {
    entityType: "commentThread" | "commentReply";
    entityId: string;
    authorId: string;
    workId: string;
    revisionId: string;
    lifecycle: string;
    at: number;
    threadId?: string;
    repliesDeleted?: number;
  },
): Promise<void> {
  if (!principal.isSystemAdmin) return;
  // 自分の返信・コメントを（校了前に）自分で消すのは本人の削除。スレッドのまとめ削除は管理者の権限なので常に残す
  if (d.entityType === "commentReply" && d.authorId === principal.userId) return;
  await ctx.audit.record({
    entityType: d.entityType,
    entityId: d.entityId,
    operation: "delete",
    actorId: principal.userId,
    before: { authorId: d.authorId },
    after: {
      byAdmin: true,
      workId: d.workId,
      revisionId: d.revisionId,
      ...(d.threadId !== undefined ? { threadId: d.threadId } : {}),
      ...(d.repliesDeleted !== undefined ? { repliesDeleted: d.repliesDeleted } : {}),
      afterFinalized: d.lifecycle === "finalized",
    },
    at: d.at,
  });
}

/** 返信の削除（返信した本人は校了前だけ。システム管理者は他人のものも校了後も）。返信の本文は元のイベントに残り、削除は reply_deleted として追記する。 */
export async function deleteReply(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; replyEventId: string },
): Promise<void> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  const events = await ctx.threads.listEvents(thread.id);
  assertCanDeleteReply(
    thread,
    input.replyEventId,
    principal.userId,
    work.lifecycle,
    events,
    principal,
  );
  const now = ctx.clock.now();
  await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "reply_deleted",
    actorId: principal.userId,
    payload: { replyEventId: input.replyEventId },
    createdAt: now,
  });
  await releaseCommentFiles(ctx, thread.id, { eventIds: [input.replyEventId] });
  // 返信の件数・参加者・最後の動きを、残った返信から数え直す
  await ctx.threads.update(
    withThreadActivity(
      thread,
      deriveThreadActivity(thread, await ctx.threads.listEvents(thread.id)),
    ),
  );
  const replyAuthor = replyEntries(events).find((r) => r.id === input.replyEventId)!.actorId;
  await recordAdminDeletion(ctx, principal, {
    entityType: "commentReply",
    entityId: input.replyEventId,
    threadId: thread.id,
    authorId: replyAuthor,
    workId: work.id,
    revisionId: thread.revisionId,
    lifecycle: work.lifecycle,
    at: now,
  });
}

/** 次版へ持ち越す候補（前版の未解決コメント）。対象版より前に提出され、受付中でない版のもの。 */
export async function listCarryCandidates(
  ctx: AppContext,
  principal: Principal,
  targetRevisionId: string,
): Promise<CommentThread[]> {
  return (await listCarryCandidatesWithLabels(ctx, principal, targetRevisionId)).candidates;
}

/**
 * {@link listCarryCandidates} に、候補の版の表示名（版 ID → 「第 2 版」など）を添える。
 * 候補を探すために読んだ版の一覧からそのまま作るので、表示名のために版を読み直さない。
 */
export async function listCarryCandidatesWithLabels(
  ctx: AppContext,
  principal: Principal,
  targetRevisionId: string,
): Promise<{ candidates: CommentThread[]; revisionLabels: Map<string, string> }> {
  const target = await ctx.revisions.findById(targetRevisionId);
  if (!target) throw new DomainError("forbidden", { revisionId: targetRevisionId });
  await loadAuthorizedWork(ctx, principal, target.workId, "work.view");
  const candidates: CommentThread[] = [];
  const revisionLabels = new Map<string, string>();
  for (const r of await ctx.revisions.listByWork(target.workId)) {
    if (r.id === target.id || r.reviewState === "open" || r.submittedAt > target.submittedAt)
      continue;
    for (const t of await ctx.threads.listByRevision(r.id))
      if (isCarryCandidate(t)) {
        candidates.push(t);
        revisionLabels.set(r.id, revisionLabel(r));
      }
  }
  return { candidates, revisionLabels };
}

/** 前版のコメントを次版へ持ち越す（F-07）。採否判断者のみ。元のコメントは deferred にし、新スレッドを作る。 */
export async function carryForwardThread(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; targetRevisionId: string },
): Promise<CommentThread> {
  const source = await ctx.threads.findById(input.threadId);
  if (!source) throw new DomainError("forbidden", { threadId: input.threadId });
  const sourceRevision = await ctx.revisions.findById(source.revisionId);
  const target = await ctx.revisions.findById(input.targetRevisionId);
  if (!sourceRevision || !target || sourceRevision.workId !== target.workId)
    throw new DomainError("forbidden", { threadId: input.threadId });
  const { work } = await loadAuthorizedWork(ctx, principal, target.workId, "comment.decide");
  if (work.lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { workId: work.id });
  if (!isAccepting(target))
    throw new DomainError("comment_carry_target_not_accepting", { targetRevisionId: target.id });
  assertThreadNotDeleted(source);
  // 一覧（listCarryCandidates）に出るものだけ。メッセージ・決着した相談は ID を指定しても持ち越さない
  if (!source.carriedToThreadId && !isCarryCandidate(source))
    throw new DomainError("comment_not_carry_candidate", { threadId: source.id });
  const now = ctx.clock.now();
  // 位置のあるコメントは、次版に同じ位置を置けるかを前版・次版の添付で決める（carryAnchor）
  const plan = planCarryForward(
    source,
    target.id,
    now,
    source.anchor
      ? {
          from: await ctx.artifacts.listByRevision(source.revisionId),
          to: await ctx.artifacts.listByRevision(target.id),
        }
      : undefined,
  );
  const created = await ctx.threads.insert(plan.target);
  await ctx.threads.update({ ...plan.sourceAfter, carriedToThreadId: created.id });
  await ctx.threads.appendEvent({
    threadId: source.id,
    eventType: "carried_forward",
    actorId: principal.userId,
    payload: { targetThreadId: created.id, targetRevisionId: target.id },
    createdAt: now,
  });
  await ctx.threads.appendEvent({
    threadId: created.id,
    eventType: "created",
    actorId: principal.userId,
    payload: { carriedFromThreadId: source.id },
    createdAt: now,
  });
  const who = await personName(ctx, principal.userId);
  await notifyEvent(
    ctx,
    { type: "comment_carried" },
    { actorId: principal.userId, thread: source },
    {
      kind: "comment_posted",
      title: "コメントが次版へ持ち越されました",
      body: `${about(work.title, revisionLabel(target), who)}: ${excerpt(threadText(source))}`,
      preview: threadText(source),
      workId: work.id,
      revisionId: target.id,
      threadId: created.id,
    },
  );
  return created;
}

/**
 * 持ち越した位置を確かめた（「位置を確認」。前版の位置の印を外すだけ）。投稿者本人と採否判断者（comment.decide）だけ、校了前。
 * 印が無ければ何もしない
 */
export async function confirmThreadAnchor(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string },
): Promise<CommentThread> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work, grants } = await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  const authz = { work, grants, principal };
  const next = confirmCarriedAnchor(
    thread,
    {
      isAuthor: thread.authorId === principal.userId && isAllowed("comment.post", authz),
      canDecide: isAllowed("comment.decide", authz),
    },
    work.lifecycle,
  );
  if (thread.anchorCarried) await ctx.threads.update(next);
  return next;
}

/**
 * 持ち越したコメントの位置を置き直す（「位置を変更」）。人と状態は「位置を確認」と同じ。
 * 位置はコメントの版の添付に合う PDF・画像・動画のものだけ。前の位置は履歴（anchor_replaced）に残す。通知しない
 */
export async function replaceThreadAnchor(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; anchor: Anchor },
): Promise<CommentThread> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work, grants } = await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  const authz = { work, grants, principal };
  const artifact = await ctx.artifacts.findById(input.anchor.artifactId);
  const next = replaceCarriedAnchor(
    thread,
    input.anchor,
    artifact,
    {
      isAuthor: thread.authorId === principal.userId && isAllowed("comment.post", authz),
      canDecide: isAllowed("comment.decide", authz),
    },
    work.lifecycle,
  );
  await ctx.threads.update(next);
  await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "anchor_replaced",
    actorId: principal.userId,
    payload: { ...(thread.anchor ? { from: thread.anchor } : {}), to: input.anchor },
    createdAt: ctx.clock.now(),
  });
  return next;
}

/**
 * メンションの候補を「@」に続けて打った文字で探す: その制作物を見られる人のうち、名前・メールが一致する人（名前順・limit 人まで）。
 * 候補を取れるのも見られる人だけ。
 * 通常の制作物は委員なら誰でも見られる（WorkViewPolicy）ので名簿（500 人まで）から探し、
 * 非公開は職責・ACL・関係者・担当の所属がある人（利用者決定 2026-10-17）の小さな一覧から探す。
 * 画面は名簿を丸ごと購読せず、打つたびにこの検索を引く（docs/UI_M3E.md §60）。
 */
export async function searchMentionCandidates(
  ctx: AppContext,
  principal: Principal,
  input: { workId: string; text: string; limit?: number },
): Promise<PersonProfile[]> {
  const { work, grants } = await loadAuthorizedWork(ctx, principal, input.workId, "work.view");
  const people = allMembersCanView(work)
    ? await ctx.people.listMembers(500)
    : await ctx.people.profiles(mentionableUserIds(work, grants, await ctx.teams.list()));
  return searchPeopleByText(people, input.text, input.limit);
}

/** メンションの候補に出すグループ（名前と、知らせる人数） */
export interface MentionGroupCandidate {
  id: string;
  name: string;
  /** 知らせる人数（所属する人のうち、この制作物を見られる人。自分は除く） */
  memberCount: number;
}

/** 候補に出すグループの数の上限（人の候補より前に並べる） */
const MENTION_GROUP_SEARCH_LIMIT = 3;

/**
 * メンションの候補のグループ（利用者指示 2026-10-21）: 名前が打った文字に当たるグループのうち、知らせる人が 1 人以上いるもの。
 * 候補を取れるのは制作物を見られる人だけ（人の候補と同じ）
 */
export async function searchMentionGroups(
  ctx: AppContext,
  principal: Principal,
  input: { workId: string; text: string },
): Promise<MentionGroupCandidate[]> {
  const { work, grants } = await loadAuthorizedWork(ctx, principal, input.workId, "work.view");
  const groups = await ctx.groups.list();
  if (groups.length === 0) return [];
  const teams = await ctx.teams.list();
  const out: MentionGroupCandidate[] = [];
  for (const g of searchMemberGroups(groups, input.text)) {
    const memberCount = resolveGroupMentions(
      [g.id],
      groups,
      work,
      grants,
      teams,
      principal.userId,
    ).length;
    if (memberCount > 0) out.push({ id: g.id, name: g.name, memberCount });
    if (out.length >= MENTION_GROUP_SEARCH_LIMIT) break;
  }
  return out;
}
