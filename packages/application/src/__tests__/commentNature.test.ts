import { isCarryCandidate, natureOf, revisionThreadStatsOf } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { finalizeWork } from "../usecases/approvals.ts";
import {
  beginCommentFileUpload,
  completeCommentFileUpload,
  prepareCommentFiles,
} from "../usecases/commentFiles.ts";
import {
  aiNatureRequestOf,
  applyAiThreadNature,
  setThreadNature,
} from "../usecases/commentNature.ts";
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

describe("お疲れ様コメント（規則）", () => {
  it("お疲れ様として保存され、採否は校正と同じにでき、校了を止めず、件数に入らない", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("お疲れ様です！");
    expect(t).toMatchObject({ nature: "note", natureSource: "rule" });
    const decided = await decideThread(ctx, principals.creator, {
      threadId: t.id,
      action: "deferred",
      reason: "次の版で",
    });
    expect(decided.resolution).toBe("deferred");
    expect(revisionThreadStatsOf(await ctx.threads.listByRevision(rev.id))).toMatchObject({
      openFinding: 0,
      unresolved: 0,
      total: 1,
    });
    const { event } = await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
    });
    expect(event.action).toBe("finalized");
  });

  it("次の版へ持ち越す候補に出ない", async () => {
    const { ctx, work, post } = await setup();
    await post("ありがとうございます！");
    ctx.clock.advance(HOUR);
    const r2 = await submitRevision(ctx, work.id);
    expect(await listCarryCandidates(ctx, principals.creator, r2.id)).toEqual([]);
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
  it("お礼に添付（書き込んだ画像など）が付いていれば校正のまま", async () => {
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
  it("お礼を依頼に直すと校正に戻り、件数・持ち越し・校了の判定に入る", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("ありがとう！");
    const edited = await editThread(ctx, principals.reviewer, {
      threadId: t.id,
      body: "日付を直してください",
      bodyFormat: "markdown",
    });
    expect(edited).toMatchObject({ nature: "finding", natureSource: "default" });
    expect(await ctx.threads.findById(t.id)).toMatchObject({ nature: "finding" });
    expect(revisionThreadStatsOf(await ctx.threads.listByRevision(rev.id)).openFinding).toBe(1);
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

describe("返信では性質を変えない", () => {
  it("お疲れ様のスレッドに依頼の返信が付いてもお疲れ様のまま（直すのは分類できる人）", async () => {
    const { ctx, post } = await setup();
    const t = await post("ありがとうございます！");
    await replyToThread(ctx, principals.creator, {
      threadId: t.id,
      body: "日付を直してください",
      bodyFormat: "markdown",
    });
    expect(await ctx.threads.findById(t.id)).toMatchObject({
      nature: "note",
      natureSource: "rule",
    });
  });
});

describe("AI の答えの反映（applyAiThreadNature）", () => {
  it("規則で決まらなかった校正だけを聞き、答えをお疲れ様として反映する。件数も変わる", async () => {
    const { ctx, work, rev, post } = await setup();
    const t = await post("見てきた、楽しみ");
    expect(await aiNatureRequestOf(ctx, t.id)).toEqual({ body: "見てきた、楽しみ" });
    expect(revisionThreadStatsOf(await ctx.threads.listByRevision(rev.id)).openFinding).toBe(1);
    await applyAiThreadNature(ctx, { threadId: t.id, body: t.body, nature: "note" });
    expect(await ctx.threads.findById(t.id)).toMatchObject({ nature: "note", natureSource: "ai" });
    expect(revisionThreadStatsOf(await ctx.threads.listByRevision(rev.id))).toMatchObject({
      openFinding: 0,
      autoExcluded: 1,
    });
    const { event } = await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
    });
    expect(event.action).toBe("finalized");
  });
  it("規則でお疲れ様と決まったものは聞かない", async () => {
    const { ctx, post } = await setup();
    const t = await post("お疲れ様です！");
    expect(await aiNatureRequestOf(ctx, t.id)).toBeNull();
  });
  it("聞いている間に人が直したもの・訂正したものには反映しない", async () => {
    const { ctx, post } = await setup();
    const a = await post("見てきた");
    await setThreadNature(ctx, principals.creator, { threadId: a.id, nature: "finding" });
    await applyAiThreadNature(ctx, { threadId: a.id, body: a.body, nature: "note" });
    expect(await ctx.threads.findById(a.id)).toMatchObject({ natureSource: "user" });
    const b = await post("見てきた");
    await editThread(ctx, principals.reviewer, {
      threadId: b.id,
      body: "直して",
      bodyFormat: "markdown",
    });
    await applyAiThreadNature(ctx, { threadId: b.id, body: "見てきた", nature: "note" });
    expect(await ctx.threads.findById(b.id)).toMatchObject({ nature: "finding" });
  });
});

describe("持ち越しの実行も候補の規則に従う", () => {
  it("一覧に出ないお疲れ様は、ID を指定しても持ち越せない", async () => {
    const { ctx, work, post } = await setup();
    const t = await post("ありがとう！");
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
  it("制作者・統括・校了者・管理者は両方向に直せて、履歴に残る。投稿者だけの人は直せない", async () => {
    const { ctx, post } = await setup();
    const t = await post("お疲れ様です！");
    for (const who of [principals.reviewer, principals.stranger])
      await expect(
        setThreadNature(ctx, who, { threadId: t.id, nature: "finding" }),
      ).rejects.toThrow(code("forbidden"));
    const steps = [
      [principals.creator, "finding"],
      [principals.manager, "note"],
      [principals.approver, "finding"],
      [principals.sysadmin, "note"],
    ] as const;
    for (const [who, nature] of steps)
      expect(await setThreadNature(ctx, who, { threadId: t.id, nature })).toMatchObject({
        nature,
        natureSource: "user",
      });
    const changes = (await ctx.threads.listEvents(t.id)).filter(
      (e) => e.eventType === "nature_changed",
    );
    expect(changes.map((e) => [e.actorId, e.payload])).toEqual([
      [principals.creator.userId, { from: "note", to: "finding", fromSource: "rule" }],
      [principals.manager.userId, { from: "finding", to: "note", fromSource: "user" }],
      [principals.approver.userId, { from: "note", to: "finding", fromSource: "user" }],
      [principals.sysadmin.userId, { from: "finding", to: "note", fromSource: "user" }],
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
    const t = await post("お疲れ様です！");
    await finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: rev.id });
    await expect(
      setThreadNature(ctx, principals.creator, { threadId: t.id, nature: "finding" }),
    ).rejects.toThrow(code("work_already_finalized"));
  });
});
