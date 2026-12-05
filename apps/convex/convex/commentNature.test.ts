import { api } from "./_generated/api";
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
  void t;
  return { workId, rid, post, threadAs };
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
    expect(work.revisions[0]).toMatchObject({ openFindingCount: 1, openBotCount: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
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
