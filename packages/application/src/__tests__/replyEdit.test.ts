import { describe, expect, it } from "vite-plus/test";
import { finalizeWork } from "../usecases/approvals.ts";
import {
  deleteReply,
  deleteThread,
  editReply,
  postComment,
  presentThreadActivity,
  replyToThread,
} from "../usecases/comments.ts";
import { listMyNotifications } from "../usecases/notifications.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { HOUR, principals, seedWork, submitRevision } from "../testing/scenario.ts";

const code = (c: string) => expect.objectContaining({ code: c });

async function setup() {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx);
  const revision = await submitRevision(ctx, work.id);
  const post = (body = "団体名が誤り") =>
    postComment(ctx, principals.reviewer, {
      revisionId: revision.id,
      body,
      bodyFormat: "markdown",
      kind: "correction",
      severity: "info",
    });
  const reply = async (threadId: string, body: string, who = principals.creator) => {
    await replyToThread(ctx, who, { threadId, body, bodyFormat: "markdown" });
    return (await ctx.threads.listEvents(threadId)).filter((e) => e.eventType === "replied").at(-1)!
      .id!;
  };
  const edit = (threadId: string, replyEventId: string, body: string, who = principals.creator) =>
    editReply(ctx, who, { threadId, replyEventId, body, bodyFormat: "markdown" });
  const latest = async (threadId: string) => {
    const t = (await ctx.threads.findById(threadId))!;
    return (await presentThreadActivity(ctx, principals.reviewer, [t])).get(threadId)!;
  };
  return { ctx, work, revision, post, reply, edit, latest };
}

describe("返信の訂正", () => {
  it("返信した本人だけが訂正でき、元の本文は返信の記録に残り、訂正は reply_edited として追記される", async () => {
    const { ctx, post, reply, edit, latest } = await setup();
    const t = await post();
    const r = await reply(t.id, "対応しまs");
    await expect(edit(t.id, r, "横取り", principals.reviewer)).rejects.toThrow(
      code("comment_edit_not_author"),
    );
    await edit(t.id, r, "対応します");
    const events = await ctx.threads.listEvents(t.id);
    expect(events.find((e) => e.id === r)?.payload).toMatchObject({ body: "対応しまs" });
    expect(events.at(-1)).toMatchObject({
      eventType: "reply_edited",
      actorId: principals.creator.userId,
      payload: { replyEventId: r, body: "対応します", bodyFormat: "markdown" },
    });
    // 一覧のカードの直近の返信は訂正後の本文
    expect((await latest(t.id)).latestReplies.map((x) => x.body)).toEqual(["対応します"]);
  });

  it("訂正しても知らせない。返信の件数・参加者・最後の動きも変えない", async () => {
    const { ctx, post, reply, edit, latest } = await setup();
    const t = await post();
    const r = await reply(t.id, "対応します");
    const before = await latest(t.id);
    const notes = (await listMyNotifications(ctx, principals.reviewer)).length;
    ctx.clock.advance(HOUR);
    await edit(t.id, r, "対応します @someone");
    expect((await listMyNotifications(ctx, principals.reviewer)).length).toBe(notes);
    const after = await latest(t.id);
    expect(after).toMatchObject({
      replyCount: before.replyCount,
      lastActivityAt: before.lastActivityAt,
      participantIds: before.participantIds,
    });
  });

  it("校了後・削除したスレッド・削除した返信は訂正できない", async () => {
    const { ctx, work, revision, post, reply, edit } = await setup();
    const t = await post();
    const r1 = await reply(t.id, "一つ目");
    const r2 = await reply(t.id, "二つ目");
    await deleteReply(ctx, principals.creator, { threadId: t.id, replyEventId: r2 });
    await expect(edit(t.id, r2, "x")).rejects.toThrow(code("comment_reply_not_found"));
    await finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: revision.id });
    await expect(edit(t.id, r1, "x")).rejects.toThrow(code("work_already_finalized"));

    const other = await setup();
    const t2 = await other.post();
    const r3 = await other.reply(t2.id, "返信");
    await deleteThread(other.ctx, principals.reviewer, { threadId: t2.id });
    await expect(other.edit(t2.id, r3, "x")).rejects.toThrow(code("comment_thread_deleted"));
  });
});

describe("返信の訂正・削除と性質（自動で決めた性質は指摘の側へだけ戻す）", () => {
  it("あいさつの返信を依頼に訂正すると、自動のメッセージは指摘に戻る", async () => {
    const { ctx, post, reply, edit } = await setup();
    const t = await post("ありがとう");
    expect(t).toMatchObject({ nature: "note", natureSource: "rule" });
    const r = await reply(t.id, "ありがとうございます！");
    expect(await ctx.threads.findById(t.id)).toMatchObject({ nature: "note" });
    await edit(t.id, r, "日付を直してください");
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });

  it("依頼の返信を削除しても、指摘からメッセージには戻らない", async () => {
    const { ctx, post, reply } = await setup();
    const t = await post("ありがとう");
    const r = await reply(t.id, "日付を直してください");
    expect(await ctx.threads.findById(t.id)).toMatchObject({ nature: "finding" });
    await deleteReply(ctx, principals.creator, { threadId: t.id, replyEventId: r });
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
      replyCount: 0,
      participantIds: [principals.reviewer.userId],
    });
  });
});
