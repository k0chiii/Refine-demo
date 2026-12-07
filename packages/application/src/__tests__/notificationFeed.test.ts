import type { Principal } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { grantWorkPermission, revokeWorkPermission } from "../usecases/acl.ts";
import { deleteThread, postComment, replyToThread } from "../usecases/comments.ts";
import {
  DELETED_COMMENT_NOTIFICATION,
  listNotificationFeed,
  markNotificationRead,
  markNotificationUnread,
  REDACTED_NOTIFICATION,
} from "../usecases/notifications.ts";
import { assignReviewers, remindUpcomingDeadlines } from "../usecases/reviews.ts";
import { createInMemoryContext, type InMemoryContext } from "../testing/inMemory.ts";
import { HOUR, principals, seedWork, submitRevision } from "../testing/scenario.ts";

/*
 * 通知の一覧は主題（スレッド → 版 → 制作物）ごとに 1 項目（利用者の声「同じスレッドの 3 件を 1 件ずつ開く」）。
 * 中身は主題のいちばん新しい通知、件数は頼んだ窓の中の数、未読は窓の中に 1 件でも未読があれば。
 */

const { manager, creator, reviewer, stranger, sysadmin } = principals;

async function setup(over: Parameters<typeof seedWork>[1] = {}) {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx, over);
  const revision = await submitRevision(ctx, work.id);
  await grantWorkPermission(ctx, sysadmin, {
    workId: work.id,
    principalType: "user",
    principalId: reviewer.userId,
    permission: "review",
  });
  return { ctx, work, revision };
}

/** reviewer のスレッドに creator が n 回返信する（reviewer に返信の通知が n 件） */
async function replies(ctx: InMemoryContext, revisionId: string, n: number, body = "指摘") {
  const t = await postComment(ctx, reviewer, {
    revisionId,
    body,
    kind: "correction",
    severity: "minor",
  });
  for (let i = 0; i < n; i++) {
    ctx.clock.advance(1000);
    await replyToThread(ctx, creator, { threadId: t.id, body: `返信 ${i}` });
  }
  return t;
}

const rowsOf = (ctx: InMemoryContext, who: Principal) =>
  ctx.state.notifications.all().filter((n) => n.recipientId === who.userId);

describe("通知の一覧（主題ごと）", () => {
  it("1 つのスレッドへの返信 3 件は 1 項目。中身はいちばん新しい通知、件数 3、未読", async () => {
    const { ctx, revision } = await setup();
    const t = await replies(ctx, revision.id, 3);
    const newest = rowsOf(ctx, reviewer).at(-1)!;
    const feed = await listNotificationFeed(ctx, reviewer, { limit: 20 });
    expect(feed.hasMore).toBe(false);
    expect(feed.items).toHaveLength(1);
    expect(feed.items[0]).toMatchObject({ id: newest.id, threadId: t.id, count: 3, unread: true });
  });

  it("主題が違えば別の項目。いちばん新しい通知の順", async () => {
    const { ctx, revision } = await setup();
    const a = await replies(ctx, revision.id, 2, "A");
    const b = await replies(ctx, revision.id, 1, "B");
    ctx.clock.advance(1000);
    await replyToThread(ctx, creator, { threadId: a.id, body: "A の 3 件目" });
    const feed = await listNotificationFeed(ctx, reviewer, { limit: 20 });
    expect(feed.items.map((i) => [i.threadId, i.count])).toEqual([
      [a.id, 3],
      [b.id, 1],
    ]);
  });

  it("件数と未読は頼んだ窓の中だけで数え、窓の外に続きがあれば hasMore", async () => {
    const { ctx, revision } = await setup();
    await replies(ctx, revision.id, 3);
    const rows = rowsOf(ctx, reviewer);
    // 古い 1 件だけ未読、新しい 2 件は既読
    for (const n of rows.slice(1)) await ctx.notifications.update({ ...n, readAt: 1 });
    const window = await listNotificationFeed(ctx, reviewer, { limit: 2 });
    expect(window.hasMore).toBe(true);
    expect(window.items).toEqual([expect.objectContaining({ count: 2, unread: false })]);
    const all = await listNotificationFeed(ctx, reviewer, { limit: 3 });
    expect(all.hasMore).toBe(false);
    expect(all.items).toEqual([expect.objectContaining({ count: 3, unread: true })]);
  });

  it("未読のみ: 未読の通知だけを主題ごとに数える。既読だけの主題は出ない", async () => {
    const { ctx, revision } = await setup();
    const a = await replies(ctx, revision.id, 3, "A");
    const b = await replies(ctx, revision.id, 1, "B");
    await markNotificationRead(
      ctx,
      reviewer,
      rowsOf(ctx, reviewer).find((n) => n.threadId === b.id)!.id,
    );
    const [oldest] = rowsOf(ctx, reviewer);
    await ctx.notifications.update({ ...oldest!, readAt: 1 });
    const feed = await listNotificationFeed(ctx, reviewer, { limit: 20, unreadOnly: true });
    expect(feed.items.map((i) => [i.threadId, i.count, i.unread])).toEqual([[a.id, 2, true]]);
  });

  it("今は見られない制作物の通知は 1 件ずつ伏せた項目（主題でまとめず、手がかりも返さない）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx, { title: "極秘ポスター", confidentiality: "restricted" });
    const revision = await submitRevision(ctx, work.id, { deadlineInHours: 24 });
    await assignReviewers(ctx, manager, {
      revisionId: revision.id,
      reviewerIds: [stranger.userId],
      reviewType: "general",
    });
    ctx.clock.advance(20 * HOUR);
    await remindUpcomingDeadlines(ctx);
    const feed = await listNotificationFeed(ctx, stranger, { limit: 20 });
    expect(feed.items).toHaveLength(2);
    for (const item of feed.items) {
      expect(item).toMatchObject({ count: 1, unread: true, ...REDACTED_NOTIFICATION });
      expect(item).not.toHaveProperty("workId");
      expect(item).not.toHaveProperty("revisionId");
      expect(JSON.stringify(item)).not.toContain("極秘ポスター");
    }
  });

  it("見られる通知と同じ制作物でも、閲覧権限が外れた後は伏せた項目になる（中身がまとめから漏れない）", async () => {
    const { ctx, work, revision } = await setup({ confidentiality: "restricted" });
    await replies(ctx, revision.id, 2);
    await revokeWorkPermission(ctx, sysadmin, {
      workId: work.id,
      principalType: "user",
      principalId: reviewer.userId,
    });
    const feed = await listNotificationFeed(ctx, reviewer, { limit: 20 });
    expect(feed.items.length).toBeGreaterThan(0);
    for (const item of feed.items) {
      expect(item).toMatchObject({ count: 1, ...REDACTED_NOTIFICATION });
      expect(item).not.toHaveProperty("threadId");
    }
  });

  it("削除されたコメントの通知は、そのスレッドの 1 項目のまま文面を伏せる", async () => {
    const { ctx, revision } = await setup();
    const t = await postComment(ctx, reviewer, {
      revisionId: revision.id,
      body: "消す指摘",
      kind: "correction",
      severity: "minor",
    });
    ctx.clock.advance(1000);
    await postComment(ctx, reviewer, {
      revisionId: revision.id,
      body: "残る指摘",
      kind: "correction",
      severity: "minor",
    });
    await deleteThread(ctx, reviewer, { threadId: t.id });
    const feed = await listNotificationFeed(ctx, creator, { limit: 20 });
    expect(feed.items).toHaveLength(2);
    const gone = feed.items.find((i) => i.body === DELETED_COMMENT_NOTIFICATION.body)!;
    expect(gone).not.toHaveProperty("threadId");
    expect(JSON.stringify(gone)).not.toContain("消す指摘");
  });
});

describe("未読に戻す", () => {
  it("主題のいちばん新しい通知を未読にする。通知は増えない", async () => {
    const { ctx, revision } = await setup();
    await replies(ctx, revision.id, 3);
    const [item] = (await listNotificationFeed(ctx, reviewer, { limit: 20 })).items;
    await markNotificationRead(ctx, reviewer, item!.id);
    expect(await ctx.notifications.countUnread(reviewer.userId)).toBe(0);
    const before = ctx.state.notifications.all().length;

    await markNotificationUnread(ctx, reviewer, item!.id);
    expect(ctx.state.notifications.all()).toHaveLength(before);
    expect(await ctx.notifications.countUnread(reviewer.userId)).toBe(1);
    const [again] = (await listNotificationFeed(ctx, reviewer, { limit: 20 })).items;
    expect(again).toMatchObject({ id: item!.id, count: 3, unread: true });
    expect(rowsOf(ctx, reviewer).find((n) => n.id === item!.id)).not.toHaveProperty("readAt");
  });

  it("ほかの人の通知は未読に戻せない", async () => {
    const { ctx, revision } = await setup();
    await replies(ctx, revision.id, 1);
    const [n] = rowsOf(ctx, reviewer);
    await markNotificationRead(ctx, reviewer, n!.id);
    await expect(markNotificationUnread(ctx, creator, n!.id)).rejects.toMatchObject({
      code: "forbidden",
    });
    expect(await ctx.notifications.countUnread(reviewer.userId)).toBe(0);
  });
});
