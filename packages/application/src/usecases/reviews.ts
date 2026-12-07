import {
  closeByDeadline,
  DomainError,
  formatDeadlineUntil,
  hasOrgPermission,
  isAllowed,
  isDeadlineReached,
  markResponded,
  markViewed,
  notificationRecipients,
  orgPermissions,
  type Principal,
  type ReactionSummary,
  type ReviewAssignment,
  type Revision,
  revisionLabel,
  summarizeReactionEntries,
  toggleRevisionReaction,
} from "@mf100/domain";
import type { AppContext } from "../ports.ts";
import { loadAuthorizedWork } from "../shared.ts";
import { about, excerpt, notify, notifyEvent, personName } from "./notifications.ts";

/**
 * 校正者の割当（F-05）。割当できる人は Nogiku の組織権限 `reviews:assign`、または作品の制作者・edit 委任者
 * （利用者決定: Nogiku の役職・個人で管理）。割当は review 権限の ACL を自動で意味しない。閲覧権限は管理者が ACL で付与する（D3）。
 */
export async function assignReviewers(
  ctx: AppContext,
  principal: Principal,
  input: { revisionId: string; reviewerIds: string[]; reviewType: string },
): Promise<ReviewAssignment[]> {
  const revision = await ctx.revisions.findById(input.revisionId);
  if (!revision) throw new DomainError("forbidden", { revisionId: input.revisionId });
  const { work, grants } = await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  const byRole = isAllowed("review.assign", { work, grants, principal });
  if (!byRole && !hasOrgPermission(principal, orgPermissions.reviewsAssign)) {
    throw new DomainError("forbidden", { action: "review.assign" });
  }
  const out: ReviewAssignment[] = [];
  const newlyAssigned: string[] = [];
  for (const reviewerId of new Set(input.reviewerIds)) {
    const existing = await ctx.assignments.find(revision.id, reviewerId);
    if (existing) {
      out.push(existing);
      continue;
    }
    newlyAssigned.push(reviewerId);
    const a: ReviewAssignment = {
      revisionId: revision.id,
      reviewerId,
      reviewType: input.reviewType,
      state: "pending",
    };
    await ctx.assignments.upsert(a);
    out.push(a);
  }
  await ctx.audit.record({
    entityType: "reviewAssignment",
    entityId: revision.id,
    operation: "assign",
    actorId: principal.userId,
    after: input.reviewerIds,
    at: ctx.clock.now(),
  });
  const who = await personName(ctx, principal.userId);
  const event = { type: "review_assigned", reviewerIds: newlyAssigned } as const;
  const context = { actorId: principal.userId };
  await notifyEvent(ctx, event, context, {
    kind: "review_assigned",
    title: "校正を割り当てられました",
    body: `${about(work.title, revisionLabel(revision), who ? `${who}から` : null)}。締切は ${formatDeadlineUntil(revision.deadlineAt, ctx.clock.now())}。${
      revision.focusNotes?.trim()
        ? `見てほしい観点: ${excerpt(revision.focusNotes, 80)}`
        : "校正画面で内容を確認し、終わったら「校正を完了」を押してください。"
    }`,
    workId: work.id,
    revisionId: revision.id,
  });
  return out;
}

/** 期限接近リマインドの 1 回分の範囲 */
export interface DeadlineReminderBatch {
  /** 締切まで windowMs 以内の版を対象にする（既定 24 時間） */
  windowMs?: number;
  /** 1 回で読む版の数 */
  limit?: number;
  /** 前回の continueCursor。最初は null */
  cursor?: string | null;
  /** 続きを読むときは最初の回の時刻をそのまま渡す（範囲を変えないため） */
  asOf?: number;
}

export interface DeadlineReminderBatchResult {
  sent: number;
  /** 続きがあれば次の回に渡すカーソル。無ければ null */
  continueCursor: string | null;
  asOf: number;
}

/**
 * 期限接近リマインド（F-11 / §10-3）の 1 回分: 受付中で締切が windowMs 以内の版を締切順に limit 件読み、
 * その版の未確認（pending/viewed）の割当に 1 回だけ通知する（冪等キーで版×校正者につき 1 回）。
 * 対象は「期限内の受付中の版」から引く。未確認の割当を先頭から読む方式だと、受付終了・期限切れの古い割当が
 * 先頭に溜まって現行の割当に届かなくなる（レビュー指摘）。版が多いときは continueCursor で続きを読む。
 * 判定は締切の時刻どうしの比較なので、日付だけの締切（その日の終わり＝翌日 0:00 JST）なら当日の 0:00 JST から届く。
 */
export async function remindUpcomingDeadlinesBatch(
  ctx: AppContext,
  opts: DeadlineReminderBatch = {},
): Promise<DeadlineReminderBatchResult> {
  const now = opts.asOf ?? ctx.clock.now();
  const windowMs = opts.windowMs ?? 24 * 3_600_000;
  const { page, continueCursor } = await ctx.revisions.listOpenDueWithin(
    { after: now, upTo: now + windowMs },
    { cursor: opts.cursor ?? null, limit: opts.limit ?? 100 },
  );
  let sent = 0;
  for (const revision of page) {
    // 索引の範囲で絞っているが、判定はドメインの規則でも確かめる
    if (revision.reviewState !== "open" || isDeadlineReached(now, revision.deadlineAt)) continue;
    if (revision.deadlineAt - now > windowMs) continue;
    const recipients = notificationRecipients(
      { type: "deadline_approaching" },
      { actorId: null, reviewers: await ctx.assignments.listByRevision(revision.id) },
    );
    if (recipients.length === 0) continue;
    const work = await ctx.works.findById(revision.workId);
    if (!work) continue;
    // 版×校正者ごとに 1 回だけ（冪等キー）なので、1 人ずつ送る
    for (const { userId } of recipients) {
      const key = `${revision.id}:${userId}`;
      if (await ctx.idempotency.get("deadlineReminder", key)) continue;
      await notify(ctx, [userId], null, {
        kind: "deadline_approaching",
        title: "校正の締切が近づいています",
        body: `${about(work.title, revisionLabel(revision))}・締切は ${formatDeadlineUntil(
          revision.deadlineAt,
          now,
        )}。それまでに校正画面で確認し、「校正を完了」を押してください。締切を過ぎるとコメントできません。`,
        workId: work.id,
        revisionId: revision.id,
      });
      await ctx.idempotency.put("deadlineReminder", key, { sentAt: now });
      sent++;
    }
  }
  return { sent, continueCursor, asOf: now };
}

/**
 * 期限接近リマインドを最後のページまで続けて行う（インメモリ・テスト用。Convex では 1 回分ずつスケジューラで続ける）。
 * 送った件数を返す。
 */
export async function remindUpcomingDeadlines(
  ctx: AppContext,
  windowMs = 24 * 3_600_000,
  limit = 100,
): Promise<number> {
  let sent = 0;
  let cursor: string | null = null;
  const asOf = ctx.clock.now();
  do {
    const r = await remindUpcomingDeadlinesBatch(ctx, { windowMs, limit, cursor, asOf });
    sent += r.sent;
    cursor = r.continueCursor;
  } while (cursor !== null);
  return sent;
}

/** 校正者が版を開いたとき。pending → viewed のみ。responded には自動遷移しない。 */
export async function markRevisionViewed(
  ctx: AppContext,
  principal: Principal,
  revisionId: string,
): Promise<void> {
  const a = await ctx.assignments.find(revisionId, principal.userId);
  if (!a) return;
  const next = markViewed(a, ctx.clock.now());
  if (next !== a) await ctx.assignments.upsert(next);
}

/**
 * 校正者が「自分の校正を完了」と明示したとき（A-06: コメント投稿では遷移しない）。
 * 一言（任意。計画 R1 2026-12-05）を添えられる。この出来事の通知は無いので、一言は割当に残すだけ
 */
export async function completeMyReview(
  ctx: AppContext,
  principal: Principal,
  revisionId: string,
  note?: string,
): Promise<ReviewAssignment> {
  const a = await ctx.assignments.find(revisionId, principal.userId);
  if (!a) throw new DomainError("forbidden", { revisionId });
  const next = markResponded(a, ctx.clock.now(), note);
  await ctx.assignments.upsert(next);
  return next;
}

/**
 * 版へのリアクションを付け外しする（計画 R1 2026-12-05）。付けられるのはその版を見られる人（work.view）で、
 * 作品の状態は問わない（校了後も可）。無効化した版には付けられない（toggleRevisionReaction）。通知はしない
 */
export async function toggleRevisionReactionUseCase(
  ctx: AppContext,
  principal: Principal,
  input: { revisionId: string; emoji: string },
): Promise<ReactionSummary[]> {
  const revision = await ctx.revisions.findById(input.revisionId);
  if (!revision) throw new DomainError("forbidden", { revisionId: input.revisionId });
  await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  const next = toggleRevisionReaction(revision, input.emoji, principal.userId);
  await ctx.revisions.update(next);
  return summarizeReactionEntries(next.reactions ?? [], principal.userId);
}

/**
 * 期限到来による受付終了ジョブ（F-08 / A-05）。
 * 受付だけを閉じる。未読・コメント・校了状態は変更しない。
 * このジョブが遅延しても assertCanPostComment が時刻比較で新しいコメントを拒否する。
 */
export async function closeExpiredReviews(ctx: AppContext, limit = 100): Promise<Revision[]> {
  const now = ctx.clock.now();
  const closed: Revision[] = [];
  for (const r of await ctx.revisions.listOpenExpired(now, limit)) {
    const next = closeByDeadline(r, now);
    if (next === r) continue;
    await ctx.revisions.update(next);
    await ctx.audit.record({
      entityType: "revision",
      entityId: r.id,
      operation: "review_closed:deadline",
      actorId: "system",
      at: now,
    });
    closed.push(next);
  }
  return closed;
}
