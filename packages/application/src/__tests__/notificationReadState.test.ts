import type { Principal } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { grantWorkPermission } from "../usecases/acl.ts";
import { addRequiredCheck } from "../usecases/checks.ts";
import { markCommentRead, postComment, replyToThread } from "../usecases/comments.ts";
import {
  markNotificationRead,
  markSubjectRead,
  REDACTED_NOTIFICATION,
} from "../usecases/notifications.ts";
import { assignReviewers, remindUpcomingDeadlines } from "../usecases/reviews.ts";
import { createInMemoryContext, type InMemoryContext } from "../testing/inMemory.ts";
import { HOUR, principals, seedWork, submitRevision } from "../testing/scenario.ts";

/*
 * 既読は通知の主題（スレッド → 版 → 制作物）ごと（利用者の声「スレッドを開いても通知が未読のまま」）。
 * スレッドを読むとそのスレッドの通知も既読、通知を 1 件開くと同じ主題の自分の未読も既読。
 */

const { manager, creator, reviewer, stranger, sysadmin } = principals;

const unreadOf = (ctx: InMemoryContext, who: Principal) =>
  ctx.state.notifications
    .all()
    .filter((n) => n.recipientId === who.userId && n.readAt === undefined);

async function setup(over: Parameters<typeof seedWork>[1] = {}) {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx, over);
  const revision = await submitRevision(ctx, work.id);
  for (const who of [reviewer, stranger])
    await grantWorkPermission(ctx, sysadmin, {
      workId: work.id,
      principalType: "user",
      principalId: who.userId,
      permission: "review",
    });
  return { ctx, work, revision };
}

const comment = (ctx: InMemoryContext, who: Principal, revisionId: string, body: string) =>
  postComment(ctx, who, { revisionId, body, kind: "correction", severity: "minor" });

describe("スレッドを読むと、そのスレッドの通知も既読", () => {
  it("そのスレッドの自分の未読だけが既読になる（ほかのスレッド・ほかの人の通知は残る）", async () => {
    const { ctx, revision } = await setup();
    const a = await comment(ctx, reviewer, revision.id, "A");
    const b = await comment(ctx, reviewer, revision.id, "B");
    await replyToThread(ctx, creator, { threadId: a.id, body: "返信 1" });
    await replyToThread(ctx, stranger, { threadId: a.id, body: "返信 2" });
    const before = unreadOf(ctx, creator).map((n) => n.threadId);
    expect(before.filter((t) => t === a.id)).toHaveLength(2);
    expect(before.filter((t) => t === b.id)).toHaveLength(1);
    const reviewerBefore = unreadOf(ctx, reviewer).length;

    const r = await markCommentRead(ctx, creator, { threadId: a.id });
    expect(r).toMatchObject({ marked: 2, hasMore: false });
    expect(unreadOf(ctx, creator).map((n) => n.threadId)).toEqual([b.id]);
    expect(unreadOf(ctx, reviewer)).toHaveLength(reviewerBefore);
    // スレッドの読んだ印も今までどおり付く
    expect(await ctx.threads.readAt(creator.userId, a.id)).not.toBeNull();
  });
});

describe("通知を 1 件開くと、同じ主題の自分の未読も既読", () => {
  it("版の通知は版ごと（同じ版のコメントの通知は別の主題なので残る）", async () => {
    const { ctx, revision } = await setup();
    await addRequiredCheck(ctx, creator, {
      revisionId: revision.id,
      type: "name",
      assigneeId: manager.userId,
    });
    await comment(ctx, reviewer, revision.id, "版のコメント");
    await submitRevision(ctx, revision.workId);
    const mine = unreadOf(ctx, manager);
    // 第1版の提出・専門確認の依頼（版が主題）と、第2版の提出
    const first = mine.filter((n) => n.revisionId === revision.id && n.threadId === undefined);
    expect(first.map((n) => n.kind).sort()).toEqual(["check_requested", "revision_submitted"]);

    await markNotificationRead(ctx, manager, first[0]!.id);
    const left = unreadOf(ctx, manager);
    expect(left.some((n) => n.revisionId === revision.id && n.threadId === undefined)).toBe(false);
    expect(left.some((n) => n.revisionId !== revision.id)).toBe(true);
  });

  it("開いた通知が既読でも、同じ主題に古い未読が残っていればまとめて既読にする", async () => {
    const { ctx, revision } = await setup();
    const a = await comment(ctx, reviewer, revision.id, "A");
    await replyToThread(ctx, creator, { threadId: a.id, body: "返信 1" });
    await replyToThread(ctx, creator, { threadId: a.id, body: "返信 2" });
    const [older, newest] = unreadOf(ctx, reviewer);
    // 1 件ずつ既読にしていたころの状態: 新しい方だけ既読
    await ctx.notifications.update({ ...newest!, readAt: ctx.clock.now() });
    expect(unreadOf(ctx, reviewer).map((n) => n.id)).toEqual([older!.id]);
    await markNotificationRead(ctx, reviewer, newest!.id);
    expect(unreadOf(ctx, reviewer)).toEqual([]);
  });

  it("今は見られない制作物の通知（伏せて返すもの）は、開いた 1 件だけを既読にする", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx, { confidentiality: "restricted" });
    const revision = await submitRevision(ctx, work.id, { deadlineInHours: 24 });
    await assignReviewers(ctx, manager, {
      revisionId: revision.id,
      reviewerIds: [stranger.userId],
      reviewType: "general",
    });
    ctx.clock.advance(20 * HOUR);
    await remindUpcomingDeadlines(ctx);
    const hidden = unreadOf(ctx, stranger);
    expect(hidden).toHaveLength(2);
    expect(hidden.every((n) => n.title === REDACTED_NOTIFICATION.title)).toBe(true);
    await markNotificationRead(ctx, stranger, hidden[0]!.id);
    expect(unreadOf(ctx, stranger).map((n) => n.id)).toEqual([hidden[1]!.id]);
  });

  it("ほかの人の通知は既読にできない", async () => {
    const { ctx, revision } = await setup();
    await comment(ctx, reviewer, revision.id, "A");
    const [n] = unreadOf(ctx, creator);
    await expect(markNotificationRead(ctx, reviewer, n!.id)).rejects.toMatchObject({
      code: "forbidden",
    });
    expect(unreadOf(ctx, creator)).toHaveLength(1);
  });
});

describe("まとめて既読にする数の上限", () => {
  it("1 回に上限の数まで。続きは同じ時刻で呼び、押した後に届いた通知は既読にしない", async () => {
    const { ctx, revision } = await setup();
    const a = await comment(ctx, reviewer, revision.id, "A");
    for (let i = 0; i < 4; i++) {
      ctx.clock.advance(1000);
      await replyToThread(ctx, creator, { threadId: a.id, body: `返信 ${i}` });
    }
    expect(unreadOf(ctx, reviewer)).toHaveLength(4);
    const asOf = ctx.clock.now();
    const subject = { level: "thread", id: a.id } as const;
    const first = await markSubjectRead(ctx, reviewer.userId, subject, asOf, 3);
    expect(first).toEqual({ marked: 3, hasMore: true, asOf });
    // 続きを呼ぶ前に新しい返信が届く
    ctx.clock.advance(1000);
    await replyToThread(ctx, creator, { threadId: a.id, body: "あとから" });
    const second = await markSubjectRead(ctx, reviewer.userId, subject, asOf, 3);
    expect(second).toEqual({ marked: 1, hasMore: false, asOf });
    expect(unreadOf(ctx, reviewer).map((n) => n.createdAt)).toEqual([ctx.clock.now()]);
  });
});
