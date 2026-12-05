import { countThreads } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { finalizeWork } from "../usecases/approvals.ts";
import { applySuggestedNature, setThreadNature } from "../usecases/commentNature.ts";
import {
  carryForwardThread,
  decideThread,
  listCarryCandidates,
  postComment,
} from "../usecases/comments.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { HOUR, principals, seedWork, submitRevision } from "../testing/scenario.ts";

const code = (c: string) => expect.objectContaining({ code: c });

/** Web の入力欄と同じ値で投稿する（書く人は分類しない。内部は修正提案・重要） */
async function setup() {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx);
  const rev = await submitRevision(ctx, work.id);
  const post = (body: string, who = principals.reviewer) =>
    postComment(ctx, who, {
      revisionId: rev.id,
      body,
      bodyFormat: "markdown",
      kind: "correction",
      severity: "major",
    });
  return { ctx, work, rev, post };
}

describe("あいさつのコメント（規則でメッセージ）", () => {
  it("メッセージとして保存され、採否の対象外で、校了を止めず、件数に入らない", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("おつかれさまです！");
    expect(t).toMatchObject({ nature: "note", natureSource: "rule" });
    await expect(
      decideThread(ctx, principals.creator, { threadId: t.id, action: "resolved" }),
    ).rejects.toThrow(code("comment_nature_no_decision"));
    expect(countThreads(await ctx.threads.listByRevision(rev.id))).toMatchObject({
      openFindings: 0,
      open: 0,
      notes: 1,
    });
    const { event } = await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
    });
    expect(event.action).toBe("finalized");
  });

  it("次の版へ持ち越す候補に出ない", async () => {
    const { ctx, work, post } = await setup();
    await post("ありがとうございます");
    ctx.clock.advance(HOUR);
    const r2 = await submitRevision(ctx, work.id);
    expect(await listCarryCandidates(ctx, principals.creator, r2.id)).toEqual([]);
  });

  it("規則を切った設定では指摘のまま（今までと同じ）", async () => {
    const { ctx, rev } = await setup();
    const t = await postComment(ctx, principals.reviewer, {
      revisionId: rev.id,
      body: "おつかれさまです",
      kind: "correction",
      severity: "major",
      naturePolicy: { ruleBased: false, ai: false, aiMinConfidence: 0.8 },
    });
    expect(t).toMatchObject({ nature: "finding", natureSource: "default" });
  });
});

describe("本当の指摘は今までどおり", () => {
  it("校了を止め、不採用には理由が要り、次の版へ持ち越せる", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("3ページ目の日付が違います");
    expect(t).toMatchObject({ nature: "finding", natureSource: "default" });
    await expect(
      finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: rev.id }),
    ).rejects.toThrow(code("approval_blocking_threads_remain"));
    await expect(
      decideThread(ctx, principals.creator, { threadId: t.id, action: "rejected" }),
    ).rejects.toThrow(code("comment_reason_required"));
    ctx.clock.advance(HOUR);
    const r2 = await submitRevision(ctx, work.id);
    expect((await listCarryCandidates(ctx, principals.creator, r2.id)).map((c) => c.id)).toEqual([
      t.id,
    ]);
    const carried = await carryForwardThread(ctx, principals.creator, {
      threadId: t.id,
      targetRevisionId: r2.id,
    });
    expect(carried).toMatchObject({ nature: "finding" });
  });
});

describe("人が性質を直す（setThreadNature）", () => {
  it("投稿者本人と採否判断者は直せて、履歴に残る。ほかの人は直せない", async () => {
    const { ctx, post } = await setup();
    const t = await post("おつかれさまです");
    await expect(
      setThreadNature(ctx, principals.stranger, { threadId: t.id, nature: "finding" }),
    ).rejects.toThrow(code("forbidden"));
    expect(
      await setThreadNature(ctx, principals.reviewer, { threadId: t.id, nature: "discussion" }),
    ).toMatchObject({ nature: "discussion", natureSource: "user" });
    const back = await setThreadNature(ctx, principals.creator, {
      threadId: t.id,
      nature: "finding",
    });
    expect(back).toMatchObject({ nature: "finding", natureSource: "user" });
    const changes = (await ctx.threads.listEvents(t.id)).filter(
      (e) => e.eventType === "nature_changed",
    );
    expect(changes.map((e) => [e.actorId, e.payload])).toEqual([
      [principals.reviewer.userId, { from: "note", to: "discussion", fromSource: "rule" }],
      [principals.creator.userId, { from: "discussion", to: "finding", fromSource: "user" }],
    ]);
  });

  it("採否が決まった後は直せない（決まった採否は変えない）", async () => {
    const { ctx, post } = await setup();
    const t = await post("誤字があります");
    await decideThread(ctx, principals.creator, { threadId: t.id, action: "accepted" });
    await expect(
      setThreadNature(ctx, principals.creator, { threadId: t.id, nature: "note" }),
    ).rejects.toThrow(code("comment_nature_locked"));
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "finding",
      resolution: "accepted",
    });
  });

  it("校了後は直せない", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("おつかれさまです");
    await finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: rev.id });
    await expect(
      setThreadNature(ctx, principals.creator, { threadId: t.id, nature: "finding" }),
    ).rejects.toThrow(code("work_already_finalized"));
  });
});

describe("AI の判定を当てる（applySuggestedNature）", () => {
  it("未判定の指摘に当てる。何度当てても同じ", async () => {
    const { ctx, post } = await setup();
    const t = await post("このデザインどう思いますか");
    const s = { threadId: t.id, nature: "discussion", confidence: 0.9 };
    expect(await applySuggestedNature(ctx, s)).toBe(true);
    expect(await applySuggestedNature(ctx, { ...s, nature: "note" })).toBe(false);
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "discussion",
      natureSource: "ai",
    });
  });

  it("確信度が低い・人や規則が決めた・校了後なら当てない", async () => {
    const { ctx, work, rev, post } = await setup();
    const low = await post("どう思いますか");
    expect(
      await applySuggestedNature(ctx, { threadId: low.id, nature: "note", confidence: 0.5 }),
    ).toBe(false);
    const byRule = await post("ありがとう");
    expect(
      await applySuggestedNature(ctx, { threadId: byRule.id, nature: "finding", confidence: 1 }),
    ).toBe(false);
    const byUser = await post("誤字です");
    await setThreadNature(ctx, principals.reviewer, { threadId: byUser.id, nature: "finding" });
    expect(
      await applySuggestedNature(ctx, { threadId: byUser.id, nature: "note", confidence: 1 }),
    ).toBe(false);
    await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
      exceptionReason: "確認済み",
    });
    expect(
      await applySuggestedNature(ctx, { threadId: low.id, nature: "note", confidence: 1 }),
    ).toBe(false);
    expect(await ctx.threads.findById(low.id)).toMatchObject({ natureSource: "default" });
  });
});
