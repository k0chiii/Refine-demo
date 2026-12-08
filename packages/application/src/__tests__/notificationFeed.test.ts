import type { Principal } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { addRequiredCheck } from "../usecases/checks.ts";
import { postComment, replyToThread } from "../usecases/comments.ts";
import {
  listNotificationFeed,
  markNotificationRead,
  markNotificationUnread,
  markThreadNotificationsRead,
} from "../usecases/notifications.ts";
import { createInMemoryContext, type InMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork, submitRevision } from "../testing/scenario.ts";

/*
 * 通知の一覧と既読は主題（スレッド → 版 → 制作物）ごと（同じスレッドの返信 3 件を 1 件ずつ開かないと消えない、への対応）。
 * 一覧の中身は主題のいちばん新しい通知、件数は頼んだ窓の中の数、未読は窓の中に 1 件でも未読があれば。
 */

const { manager, creator, reviewer, stranger } = principals;

async function setup() {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx);
  const revision = await submitRevision(ctx, work.id);
  return { ctx, work, revision };
}

const comment = (ctx: InMemoryContext, who: Principal, revisionId: string, body: string) =>
  postComment(ctx, who, { revisionId, body, kind: "correction", severity: "minor" });

/** reviewer のスレッドに creator が n 回返信する（reviewer に返信の通知が n 件） */
async function replies(ctx: InMemoryContext, revisionId: string, n: number, body = "指摘") {
  const t = await comment(ctx, reviewer, revisionId, body);
  for (let i = 0; i < n; i++) {
    ctx.clock.advance(1000);
    await replyToThread(ctx, creator, { threadId: t.id, body: `返信 ${i}` });
  }
  return t;
}

const rowsOf = (ctx: InMemoryContext, who: Principal) =>
  ctx.state.notifications.all().filter((n) => n.recipientId === who.userId);
const unreadOf = (ctx: InMemoryContext, who: Principal) =>
  rowsOf(ctx, who).filter((n) => n.readAt === undefined);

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
    await markThreadNotificationsRead(ctx, reviewer, b.id);
    const [oldest] = rowsOf(ctx, reviewer);
    await ctx.notifications.update({ ...oldest!, readAt: 1 });
    const feed = await listNotificationFeed(ctx, reviewer, { limit: 20, unreadOnly: true });
    expect(feed.items.map((i) => [i.threadId, i.count, i.unread])).toEqual([[a.id, 2, true]]);
  });
});

describe("既読・未読に戻す（主題ごと）", () => {
  it("通知を 1 件開くと、同じスレッドの自分の未読も既読（ほかのスレッド・ほかの人の通知は残る）", async () => {
    const { ctx, revision } = await setup();
    const a = await replies(ctx, revision.id, 2, "A");
    const b = await replies(ctx, revision.id, 1, "B");
    const creatorBefore = unreadOf(ctx, creator).length;
    const first = rowsOf(ctx, reviewer).find((n) => n.threadId === a.id)!;
    await markNotificationRead(ctx, reviewer, first.id);
    expect(unreadOf(ctx, reviewer).map((n) => n.threadId)).toEqual([b.id]);
    expect(unreadOf(ctx, creator)).toHaveLength(creatorBefore);
  });

  it("スレッドの無い通知は版ごとにまとめて既読（同じ版のコメントの通知は別の主題なので残る）", async () => {
    const { ctx, revision } = await setup();
    for (const type of ["name", "photo"] as const)
      await addRequiredCheck(ctx, creator, {
        revisionId: revision.id,
        type,
        assigneeId: manager.userId,
      });
    await comment(ctx, stranger, revision.id, "版のコメント");
    await postComment(ctx, stranger, {
      revisionId: revision.id,
      body: "メンション",
      kind: "correction",
      severity: "minor",
      mentions: [manager.userId],
    });
    const checks = unreadOf(ctx, manager).filter((n) => n.kind === "check_requested");
    expect(checks).toHaveLength(2);
    await markNotificationRead(ctx, manager, checks[0]!.id);
    const left = unreadOf(ctx, manager);
    expect(left.some((n) => n.kind === "check_requested")).toBe(false);
    expect(left.map((n) => n.kind)).toEqual(["mentioned"]);
  });

  it("開いた通知が既読でも、同じ主題に古い未読が残っていればまとめて既読にする", async () => {
    const { ctx, revision } = await setup();
    await replies(ctx, revision.id, 2);
    const [older, newest] = unreadOf(ctx, reviewer);
    await ctx.notifications.update({ ...newest!, readAt: ctx.clock.now() });
    expect(unreadOf(ctx, reviewer).map((n) => n.id)).toEqual([older!.id]);
    await markNotificationRead(ctx, reviewer, newest!.id);
    expect(unreadOf(ctx, reviewer)).toEqual([]);
  });

  it("一覧の項目を未読に戻すと、その主題が未読の 1 項目に戻る（通知は増えない）", async () => {
    const { ctx, revision } = await setup();
    await replies(ctx, revision.id, 3);
    const before = rowsOf(ctx, reviewer).length;
    const [item] = (await listNotificationFeed(ctx, reviewer, { limit: 20 })).items;
    await markNotificationRead(ctx, reviewer, item!.id);
    expect((await listNotificationFeed(ctx, reviewer, { limit: 20 })).items[0]).toMatchObject({
      unread: false,
      count: 3,
    });
    await markNotificationUnread(ctx, reviewer, item!.id);
    expect((await listNotificationFeed(ctx, reviewer, { limit: 20 })).items[0]).toMatchObject({
      id: item!.id,
      unread: true,
      count: 3,
    });
    expect(rowsOf(ctx, reviewer)).toHaveLength(before);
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
