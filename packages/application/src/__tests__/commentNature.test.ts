import { countThreads, isCarryCandidate, natureOf } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { finalizeWork, reopenWork } from "../usecases/approvals.ts";
import {
  beginCommentFileUpload,
  completeCommentFileUpload,
  prepareCommentFiles,
} from "../usecases/commentFiles.ts";
import { applySuggestedNature, setThreadNature } from "../usecases/commentNature.ts";
import {
  carryForwardThread,
  decideThread,
  editThread,
  listCarryCandidates,
  postComment,
  replyToThread,
} from "../usecases/comments.ts";
import { createInMemoryContext, type InMemoryContext } from "../testing/inMemory.ts";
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

/** 画像を 1 件添付できる状態にする（準備 → Hono の検証と同じ手順） */
async function uploadImage(ctx: InMemoryContext, revisionId: string) {
  const [prepared] = await prepareCommentFiles(ctx, principals.reviewer, {
    revisionId,
    purpose: "comment",
    files: [
      {
        fileName: "marked.webp",
        originalName: "marked.png",
        mimeType: "image/webp",
        size: 100,
        originalSize: 900,
        width: 1280,
        height: 720,
      } as never,
    ],
  });
  const { attemptId } = await beginCommentFileUpload(ctx, principals.reviewer, {
    fileId: prepared!.fileId,
  });
  await completeCommentFileUpload(ctx, principals.reviewer, {
    attemptId,
    size: 100,
    sha256: "a".repeat(64),
  });
  return prepared!.fileId;
}

describe("規則が決めないもの（本当の指摘を隠さない）", () => {
  it("お礼に Markdown のコードが付いていれば、平文で消える行があっても指摘のまま", async () => {
    const { post } = await setup();
    const t = await post("ありがとう\n```日付を直して\n```");
    expect(t).toMatchObject({ nature: "finding", natureSource: "default" });
  });
  it("お礼に添付（書き込んだ画像など）が付いていれば指摘のまま", async () => {
    const { ctx, rev } = await setup();
    const fileId = await uploadImage(ctx, rev.id);
    const t = await postComment(ctx, principals.reviewer, {
      revisionId: rev.id,
      body: "ありがとう",
      bodyFormat: "markdown",
      kind: "correction",
      severity: "major",
      fileIds: [fileId],
    });
    expect(t).toMatchObject({ nature: "finding", natureSource: "default" });
  });
});

describe("種別（kind）は性質を決めない（API から渡されても）", () => {
  it("decision・discussion で投稿しても、依頼は指摘として校了を止める", async () => {
    const { ctx, work, rev } = await setup();
    for (const kind of ["decision", "discussion"] as const) {
      const t = await postComment(ctx, principals.reviewer, {
        revisionId: rev.id,
        body: "日付を直してください",
        kind,
        severity: "major",
      });
      expect(t).toMatchObject({ nature: "finding", natureSource: "default" });
    }
    await expect(
      finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: rev.id }),
    ).rejects.toThrow(code("approval_blocking_threads_remain"));
  });
  it("外部での議論の結果（decision・info）は指摘になるが、今までどおり校了を止めず持ち越せる", async () => {
    const { ctx, work, rev } = await setup();
    const t = await postComment(ctx, principals.creator, {
      revisionId: rev.id,
      body: "外部での議論の結果: 表紙の色は青に決まった",
      kind: "decision",
      severity: "info",
    });
    expect(natureOf(t)).toBe("finding");
    expect(isCarryCandidate(t)).toBe(true);
    const { event } = await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
    });
    expect(event.action).toBe("finalized");
  });
});

describe("本文の訂正で性質を決め直す", () => {
  it("お礼を依頼に直すと指摘に戻り、件数・持ち越し・校了の判定に入る", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("ありがとう");
    const edited = await editThread(ctx, principals.reviewer, {
      threadId: t.id,
      body: "日付を直してください",
      bodyFormat: "markdown",
    });
    expect(edited).toMatchObject({ nature: "finding", natureSource: "default" });
    expect(await ctx.threads.findById(t.id)).toMatchObject({ nature: "finding" });
    expect(countThreads(await ctx.threads.listByRevision(rev.id)).openFindings).toBe(1);
    await expect(
      finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: rev.id }),
    ).rejects.toThrow(code("approval_blocking_threads_remain"));
    ctx.clock.advance(HOUR);
    const r2 = await submitRevision(ctx, work.id);
    expect((await listCarryCandidates(ctx, principals.creator, r2.id)).map((c) => c.id)).toEqual([
      t.id,
    ]);
  });
});

describe("性質を保存していない古い行の訂正", () => {
  it("種別 discussion の古い行（性質なし）を依頼に訂正すると指摘になり、校了を止める", async () => {
    const { ctx, work, rev } = await setup();
    const legacy = await ctx.threads.insert({
      revisionId: rev.id,
      authorId: principals.reviewer.userId,
      body: "この色はどうでしょう",
      kind: "discussion",
      severity: "major",
      resolution: "open",
      createdAt: ctx.clock.now(),
    });
    const edited = await editThread(ctx, principals.reviewer, {
      threadId: legacy.id,
      body: "日付を直してください",
      bodyFormat: "markdown",
    });
    expect(edited).toMatchObject({ nature: "finding", natureSource: "default" });
    expect(await ctx.threads.findById(legacy.id)).toMatchObject({ nature: "finding" });
    await expect(
      finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: rev.id }),
    ).rejects.toThrow(code("approval_blocking_threads_remain"));
  });
});

describe("返信で自動の性質を見直す", () => {
  const reply = (ctx: InMemoryContext, threadId: string, body: string) =>
    replyToThread(ctx, principals.creator, { threadId, body, bodyFormat: "markdown" });

  it("あいさつのスレッドに依頼の返信が付くと指摘に戻り、校了を止め、持ち越し・件数に入る", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("ありがとうございます");
    expect(t).toMatchObject({ nature: "note", natureSource: "rule" });
    await reply(ctx, t.id, "日付を直してください");
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
    expect(countThreads(await ctx.threads.listByRevision(rev.id)).openFindings).toBe(1);
    await expect(
      finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: rev.id }),
    ).rejects.toThrow(code("approval_blocking_threads_remain"));
    ctx.clock.advance(HOUR);
    const r2 = await submitRevision(ctx, work.id);
    expect((await listCarryCandidates(ctx, principals.creator, r2.id)).map((c) => c.id)).toEqual([
      t.id,
    ]);
  });

  it("返信もお礼だけならメッセージのまま", async () => {
    const { ctx, rev, post } = await setup();
    const t = await post("おつかれさまです");
    await reply(ctx, t.id, "ありがとうございます！");
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "note",
      natureSource: "rule",
    });
    expect(countThreads(await ctx.threads.listByRevision(rev.id)).openFindings).toBe(0);
  });

  it("人がメッセージにしたものは、依頼の返信が付いてもそのまま", async () => {
    const { ctx, post } = await setup();
    const t = await post("誤字があります");
    await setThreadNature(ctx, principals.reviewer, { threadId: t.id, nature: "note" });
    await reply(ctx, t.id, "日付を直してください");
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "note",
      natureSource: "user",
    });
  });

  it("依頼の返信で指摘に戻った後、元の本文をお礼に訂正しても指摘のまま（返信の依頼を隠さない）", async () => {
    const { ctx, post } = await setup();
    const t = await post("ありがとう");
    await reply(ctx, t.id, "日付を直してください");
    const edited = await editThread(ctx, principals.reviewer, {
      threadId: t.id,
      body: "ありがとうございます",
      bodyFormat: "markdown",
    });
    expect(edited).toMatchObject({ nature: "finding", natureSource: "default" });
  });
});

describe("持ち越しの実行も候補の規則に従う", () => {
  it("一覧に出ないメッセージは、ID を指定しても持ち越せない", async () => {
    const { ctx, work, post } = await setup();
    const t = await post("ありがとう");
    ctx.clock.advance(HOUR);
    const r2 = await submitRevision(ctx, work.id);
    await expect(
      carryForwardThread(ctx, principals.creator, { threadId: t.id, targetRevisionId: r2.id }),
    ).rejects.toThrow(code("comment_not_carry_candidate"));
    expect(await ctx.threads.listByRevision(r2.id)).toEqual([]);
    expect(await ctx.threads.findById(t.id)).toMatchObject({ resolution: "open" });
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
    const s = {
      threadId: t.id,
      nature: "discussion",
      confidence: 0.9,
      editCount: 0,
      text: "このデザインどう思いますか",
      sentAt: ctx.clock.now(),
    };
    expect(await applySuggestedNature(ctx, s)).toBe(true);
    expect(await applySuggestedNature(ctx, { ...s, nature: "note" })).toBe(false);
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "discussion",
      natureSource: "ai",
    });
  });

  it("確信度が低い・人や規則が決めた・校了後なら当てない", async () => {
    const { ctx, work, rev, post } = await setup();
    const v0 = (text: string) => ({ editCount: 0, text, sentAt: ctx.clock.now() });
    const low = await post("どう思いますか");
    expect(
      await applySuggestedNature(ctx, {
        threadId: low.id,
        nature: "note",
        confidence: 0.5,
        ...v0("どう思いますか"),
      }),
    ).toBe(false);
    const byRule = await post("ありがとう");
    expect(
      await applySuggestedNature(ctx, {
        threadId: byRule.id,
        nature: "finding",
        confidence: 1,
        ...v0("ありがとう"),
      }),
    ).toBe(false);
    const byUser = await post("誤字です");
    await setThreadNature(ctx, principals.reviewer, { threadId: byUser.id, nature: "finding" });
    expect(
      await applySuggestedNature(ctx, {
        threadId: byUser.id,
        nature: "note",
        confidence: 1,
        ...v0("誤字です"),
      }),
    ).toBe(false);
    await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
      exceptionReason: "確認済み",
    });
    expect(
      await applySuggestedNature(ctx, {
        threadId: low.id,
        nature: "note",
        confidence: 1,
        ...v0("どう思いますか"),
      }),
    ).toBe(false);
    expect(await ctx.threads.findById(low.id)).toMatchObject({ natureSource: "default" });
  });

  it("送った後に例外校了して差し戻したら、届いた判定は当てない（校了者が見た指摘を後から外さない）", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("どう思いますか");
    const sentAt = ctx.clock.now();
    ctx.clock.advance(1000);
    await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
      exceptionReason: "確認済み",
    });
    await reopenWork(ctx, principals.approver, { workId: work.id, reason: "誤記の訂正が必要" });
    expect(
      await applySuggestedNature(ctx, {
        threadId: t.id,
        nature: "note",
        confidence: 1,
        editCount: 0,
        text: "どう思いますか",
        sentAt,
      }),
    ).toBe(false);
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });

  it("送った後に本文が訂正されていれば当てない", async () => {
    const { ctx, post } = await setup();
    const t = await post("この配色はどう思いますか");
    await editThread(ctx, principals.reviewer, {
      threadId: t.id,
      body: "日付を直して",
      bodyFormat: "markdown",
    });
    expect(
      await applySuggestedNature(ctx, {
        threadId: t.id,
        nature: "discussion",
        confidence: 0.95,
        editCount: 0,
        text: "この配色はどう思いますか",
        sentAt: ctx.clock.now(),
      }),
    ).toBe(false);
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });
});
