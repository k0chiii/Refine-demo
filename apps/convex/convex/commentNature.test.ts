import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createCast, createHarness, HOUR, uploadVerified } from "../test/harness";

type Cast = Awaited<ReturnType<typeof createCast>>;
type Harness = ReturnType<typeof createHarness>;

const TITLE = "MF100 パンフレット";

async function setup(t: Harness, cast: Cast, confidentiality: "normal" | "restricted" = "normal") {
  const workId = (await cast.manager.as.mutation(api.works.create, {
    title: TITLE,
    purpose: "来場者案内",
    category: "印刷物",
    mediaType: "pdf",
    year: 100,
    creatorIds: [cast.creator.id],
    approverId: cast.approver.id,
    confidentiality,
  })) as Id<"works">;
  await cast.admin.as.mutation(api.acl.grant, {
    workId,
    principalType: "user",
    principalId: cast.reviewer.id,
    permission: "review",
  });
  const prepared = await cast.creator.as.mutation(api.submissions.prepare, {
    workId,
    kind: "standard",
    reviewType: "general",
    deadlineAt: Date.now() + 24 * HOUR,
    changeSummary: "初稿",
    focusNotes: "",
    items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
  });
  await uploadVerified(cast.creator, prepared.items[0]!.id, { size: 10, sha256: "a" });
  const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, {
    sessionId: prepared.sessionId as Id<"uploadSessions">,
  });
  const rid = revisionId as Id<"revisions">;
  // Web の入力欄と同じ値（書く人は分類しない）
  const post = (body: string) =>
    cast.reviewer.as.mutation(api.comments.post, {
      revisionId: rid,
      body,
      bodyFormat: "markdown",
      kind: "correction",
      severity: "major",
    }) as Promise<Id<"commentThreads">>;
  const threadAs = async (who: Cast["reviewer"], id: string) =>
    (await who.as.query(api.revisions.get, { revisionId: rid })).threads.find((x) => x.id === id)!;
  const edit = (id: string, body: string) =>
    cast.reviewer.as.mutation(api.comments.edit, {
      threadId: id as Id<"commentThreads">,
      body,
      bodyFormat: "markdown",
    });
  void t;
  return { workId, rid, post, edit, threadAs };
}

const fetchMock = vi.fn<typeof fetch>();
const aiReplies = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2026, 11, 5, 9, 0, 0) });
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

/** AI の設定（Workers AI）。COMMENT_NATURE_AI_ENABLED は個別に入れる */
function configureWorkersAi() {
  vi.stubEnv("AI_PROVIDER", "workers-ai");
  vi.stubEnv("WORKERS_AI_URL", "https://ai.test.invalid/internal/ai/proofread");
  vi.stubEnv("WORKERS_AI_SECRET", "s".repeat(32));
}

describe("Convex 統合: コメントの性質（規則・人の変更・件数）", () => {
  it("あいさつはメッセージ（規則）、指摘は未判定。メッセージは採否の操作なし・件数に入らない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { workId, post, threadAs } = await setup(t, cast);
    const hello = await post("おつかれさまです！");
    const real = await post("3ページ目の日付が違います");
    expect(await threadAs(cast.creator, hello)).toMatchObject({
      nature: "note",
      natureSource: "rule",
      can: { decide: false, changeNature: true },
    });
    expect(await threadAs(cast.creator, real)).toMatchObject({
      nature: "finding",
      natureSource: "default",
      reasonRequired: true,
      can: { decide: true },
    });
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.revisions[0]).toMatchObject({
      openFindingCount: 1,
      openBotCount: 0,
      autoExcludedCount: 1,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("API から種別 decision・discussion で投稿しても、依頼は指摘（校了には理由が要る）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { workId, rid, threadAs } = await setup(t, cast);
    for (const kind of ["decision", "discussion"] as const) {
      const id = (await cast.reviewer.as.mutation(api.comments.post, {
        revisionId: rid,
        body: "日付を直してください",
        kind,
        severity: "major",
      })) as Id<"commentThreads">;
      expect(await threadAs(cast.creator, id)).toMatchObject({ nature: "finding" });
    }
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.revisions[0]).toMatchObject({ openFindingCount: 2, autoExcludedCount: 0 });
  });

  it("お礼を依頼に訂正すると指摘に戻り、件数に入る", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { workId, post, edit, threadAs } = await setup(t, cast);
    const id = await post("ありがとう");
    await edit(id, "日付を直してください");
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
      can: { decide: true },
    });
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.revisions[0]).toMatchObject({ openFindingCount: 1, autoExcludedCount: 0 });
  });

  it("性質を直せるのは投稿者本人と採否判断者。履歴に残る", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { post, threadAs } = await setup(t, cast);
    const id = await post("おつかれさまです");
    expect((await threadAs(cast.stranger, id)).can.changeNature).toBe(false);
    await expect(
      cast.stranger.as.mutation(api.commentNature.setNature, { threadId: id, nature: "finding" }),
    ).rejects.toThrow();
    await cast.reviewer.as.mutation(api.commentNature.setNature, {
      threadId: id,
      nature: "discussion",
    });
    await cast.creator.as.mutation(api.commentNature.setNature, {
      threadId: id,
      nature: "finding",
    });
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "user",
    });
    const { events } = await cast.creator.as.query(api.comments.events, { threadId: id });
    expect(events.filter((e) => e.eventType === "nature_changed")).toHaveLength(2);
  });
});

describe("Convex 統合: コメントの性質の AI 判定（既定は無効）", () => {
  it("設定が無ければ送らない（予約もしない）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi(); // AI は有効でも、COMMENT_NATURE_AI_ENABLED が無ければ送らない
    const { post, threadAs } = await setup(t, cast);
    const id = await post("このデザインどう思いますか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await threadAs(cast.creator, id)).toMatchObject({ natureSource: "default" });
  });

  it("有効なら本文だけを送り、確信度が下限以上の判定を当てる", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({ nature: "discussion", confidence: 0.92 });
    const { post, threadAs } = await setup(t, cast);
    const id = await post("このデザインどう思いますか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect((url as URL).href).toBe("https://ai.test.invalid/internal/ai/classify");
    // 送るのは本文だけ（制作物名・名前・ファイルは送らない）
    const sent = init!.body as string;
    expect(JSON.parse(sent)).toEqual({ text: "このデザインどう思いますか" });
    expect(sent).not.toContain(TITLE);
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "discussion",
      natureSource: "ai",
    });
  });

  it("確信度が低い・応答が不正・失敗なら変えない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    const { post, threadAs } = await setup(t, cast);
    for (const reply of [
      () => aiReplies({ nature: "note", confidence: 0.5 }),
      () => aiReplies({ nature: "praise", confidence: 0.99 }),
      () => aiReplies({}, 502),
      () => fetchMock.mockRejectedValue(new Error("timeout")),
    ]) {
      reply();
      const id = await post("どう思いますか");
      await t.finishAllScheduledFunctions(vi.runAllTimers);
      expect(await threadAs(cast.creator, id)).toMatchObject({
        nature: "finding",
        natureSource: "default",
      });
    }
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("判定が届く前に人が直したら上書きしない（送りもしない）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({ nature: "note", confidence: 1 });
    const { post, threadAs } = await setup(t, cast);
    const id = await post("誤字があります");
    await cast.reviewer.as.mutation(api.commentNature.setNature, {
      threadId: id,
      nature: "finding",
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "user",
    });
  });

  it("判定が届く前に本文が訂正されたら、古い本文への判定は当てない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    const { post, edit, threadAs } = await setup(t, cast);
    let id = "";
    fetchMock.mockImplementation(async (_url, init) => {
      const { text } = JSON.parse(init!.body as string) as { text: string };
      // 1 回目の判定の応答が届く前に、投稿者が依頼に訂正する
      if (text === "この配色はどう思いますか") {
        await edit(id, "日付を直して");
        return Response.json({ nature: "discussion", confidence: 0.95 });
      }
      return Response.json({ nature: "finding", confidence: 0.4 });
    });
    id = await post("この配色はどう思いますか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    // 訂正した本文はもう一度判定する（確信度が低いので変えない）
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });

  it("同じ requestId の再送では判定をもう一度予約しない（応答が失敗し続けても送るのは 1 回）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({}, 502);
    const { rid } = await setup(t, cast);
    const ids = new Set<string>();
    for (let i = 0; i < 3; i++) {
      ids.add(
        await cast.reviewer.as.mutation(api.comments.post, {
          revisionId: rid,
          body: "どう思いますか",
          bodyFormat: "markdown",
          kind: "correction",
          severity: "major",
          requestId: "req-1",
        }),
      );
      await t.finishAllScheduledFunctions(vi.runAllTimers);
    }
    expect(ids.size).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("同じ本文の版は 1 回しか判定しない。訂正した本文はもう一度判定する", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({}, 502);
    const { post, edit } = await setup(t, cast);
    const id = await post("どう思いますか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    await t.action(internal.commentNature.classify, { threadId: id });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await edit(id, "この色はどうですか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    await t.action(internal.commentNature.classify, { threadId: id });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("読む人に見えるもの（字下げしたコード）が平文で消える本文は送らず、指摘のまま校了を止める", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({ nature: "note", confidence: 1 });
    const { workId, post, threadAs } = await setup(t, cast);
    const id = await post("ありがとう\n\n    ```日付を直してください");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    await t.action(internal.commentNature.classify, { threadId: id });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.revisions[0]).toMatchObject({ openFindingCount: 1, autoExcludedCount: 0 });
  });

  it("送った後に例外校了して差し戻したら、届いた判定は当てない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    const { workId, rid, post, threadAs } = await setup(t, cast);
    fetchMock.mockImplementation(async () => {
      // 判定の応答が届く前に、校了者が例外校了し、差し戻す
      vi.setSystemTime(Date.now() + 1000);
      await cast.approver.as.mutation(api.approvals.finalize, {
        workId,
        revisionId: rid,
        exceptionReason: "確認済み",
      });
      await cast.approver.as.mutation(api.approvals.reopen, { workId, reason: "誤記の訂正が必要" });
      return Response.json({ nature: "note", confidence: 1 });
    });
    const id = await post("どう思いますか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.revisions[0]).toMatchObject({ openFindingCount: 1 });
  });

  it("送る直前の段（prepareClassify）は、その時点で取扱注意なら本文を返さず枠も使わない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({ nature: "note", confidence: 1 });
    const { workId, post } = await setup(t, cast);
    const id = await post("どう思いますか");
    // 判定を予約した後、送る前に取扱注意になった
    await t.run((ctx) => ctx.db.patch(workId, { confidentiality: "restricted" }));
    expect(await t.mutation(internal.commentNature.prepareClassify, { threadId: id })).toBeNull();
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(fetchMock).not.toHaveBeenCalled();
    // 戻せば送れる（枠と本文の版の目印を使っていない）
    await t.run((ctx) => ctx.db.patch(workId, { confidentiality: "normal" }));
    expect(
      await t.mutation(internal.commentNature.prepareClassify, { threadId: id }),
    ).toMatchObject({ text: "どう思いますか", editCount: 0 });
  });

  it("取扱注意の制作物は、AI 校正で送ってよい設定（AI_ALLOW_RESTRICTED）でも自動では送らない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("AI_ALLOW_RESTRICTED", "true");
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({ nature: "note", confidence: 1 });
    const { post, threadAs } = await setup(t, cast, "restricted");
    const id = await post("どう思いますか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    await t.action(internal.commentNature.classify, { threadId: id });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await threadAs(cast.creator, id)).toMatchObject({ natureSource: "default" });
  });

  it("非公開・取扱注意の制作物は送らない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    configureWorkersAi();
    vi.stubEnv("COMMENT_NATURE_AI_ENABLED", "true");
    aiReplies({ nature: "note", confidence: 1 });
    const { post, threadAs } = await setup(t, cast, "restricted");
    const id = await post("どう思いますか");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await threadAs(cast.creator, id)).toMatchObject({ natureSource: "default" });
  });
});
