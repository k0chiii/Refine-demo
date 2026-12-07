import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { revisionThreadStatsOf } from "@mf100/domain";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createCast, createHarness, HOUR, uploadVerified } from "../test/harness";
import * as provider from "./lib/ai/provider";

type Cast = Awaited<ReturnType<typeof createCast>>;
type Harness = ReturnType<typeof createHarness>;

const TITLE = "MF100 パンフレット";

async function setup(t: Harness, cast: Cast) {
  const workId = (await cast.manager.as.mutation(api.works.create, {
    title: TITLE,
    purpose: "来場者案内",
    category: "印刷物",
    mediaType: "pdf",
    year: 100,
    creatorIds: [cast.creator.id],
    approverId: cast.approver.id,
  })) as Id<"works">;
  await cast.admin.as.mutation(api.acl.grant, {
    workId,
    userIds: [cast.reviewer.id],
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
  /** 版に書いた件数が、いまのスレッドから数え直した値と同じか（性質を変えても古い件数が残らない） */
  const cachedMatchesRecount = async () => {
    const { revision, live } = await t.run(async (ctx) => ({
      revision: (await ctx.db.get(rid))!,
      live: (
        await ctx.db
          .query("commentThreads")
          .withIndex("by_revision", (q) => q.eq("revisionId", rid))
          .collect()
      ).filter((x) => x.deletedAt === undefined),
    }));
    const stats = revisionThreadStatsOf(live);
    expect({
      unresolved: revision.unresolvedCount,
      openBot: revision.openBotCount,
      total: revision.threadCount,
      openFinding: revision.openFindingCount,
      autoExcluded: revision.autoExcludedCount,
    }).toEqual(stats);
    return stats;
  };
  return { workId, rid, post, edit, threadAs, cachedMatchesRecount };
}

beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2026, 11, 5, 9, 0, 0), toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Convex 統合: コメントの性質（規則・AI・人の変更・件数）", () => {
  it("お疲れ様は規則で決まり、校正は未判定。お疲れ様は採否の操作なし・件数に入らない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { workId, post, threadAs } = await setup(t, cast);
    const hello = await post("お疲れ様です！");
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
  });

  it("API から種別 decision・discussion で投稿しても、依頼は校正（校了には理由が要る）", async () => {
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

  it("お礼を依頼に訂正すると校正に戻り、件数に入る", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { workId, post, edit, threadAs } = await setup(t, cast);
    const id = await post("ありがとう！");
    await edit(id, "日付を直してください");
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
      can: { decide: true },
    });
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.revisions[0]).toMatchObject({ openFindingCount: 1, autoExcludedCount: 0 });
  });

  it("性質を直せるのは制作者・統括・校了者・管理者（両方向）。投稿者だけの人は直せない。履歴に残る", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { post, threadAs } = await setup(t, cast);
    const id = await post("お疲れ様です！");
    for (const who of [cast.stranger, cast.reviewer]) {
      expect((await threadAs(who, id)).can.changeNature).toBe(false);
      await expect(
        who.as.mutation(api.commentNature.setNature, { threadId: id, nature: "finding" }),
      ).rejects.toThrow();
    }
    expect((await threadAs(cast.manager, id)).can.changeNature).toBe(true);
    const steps = [
      [cast.creator, "finding"],
      [cast.manager, "note"],
      [cast.approver, "finding"],
      [cast.admin, "note"],
    ] as const;
    for (const [who, nature] of steps)
      await who.as.mutation(api.commentNature.setNature, { threadId: id, nature });
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "note",
      natureSource: "user",
    });
    const { events } = await cast.creator.as.query(api.comments.events, { threadId: id });
    expect(events.filter((e) => e.eventType === "nature_changed")).toHaveLength(4);
  });

  it("AI の設定が無ければ聞かない。あれば規則で決まらなかったものだけを聞き、答えを反映して件数を数え直す", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { post, threadAs, cachedMatchesRecount } = await setup(t, cast);
    const scheduled = () =>
      t.run(
        async (ctx) =>
          (await ctx.db.system.query("_scheduled_functions").collect()).filter((f) =>
            f.name.includes("classifyByAi"),
          ).length,
      );
    await post("見てきた");
    expect(await scheduled()).toBe(0);

    vi.stubEnv("ANTHROPIC_API_KEY", "test-no-network");
    const asked: string[] = [];
    vi.spyOn(provider, "createProvider").mockResolvedValue({
      name: "Test",
      model: "test",
      proofread: async () => [],
      classifyNature: async (text) => {
        asked.push(text);
        return "note";
      },
    });
    await post("お疲れ様です！");
    expect(await scheduled()).toBe(0);
    const id = await post("見てきた、楽しみ");
    expect(await scheduled()).toBe(1);
    expect(await cachedMatchesRecount()).toMatchObject({ openFinding: 2, autoExcluded: 1 });
    await t.action(internal.commentNature.classifyByAi, { threadId: id });
    expect(asked).toEqual(["見てきた、楽しみ"]);
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "note",
      natureSource: "ai",
      can: { decide: false },
    });
    expect(await cachedMatchesRecount()).toMatchObject({ openFinding: 1, autoExcluded: 2 });
  });

  it("AI が落ちたら校正のまま", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { post, threadAs } = await setup(t, cast);
    vi.stubEnv("ANTHROPIC_API_KEY", "test-no-network");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(provider, "createProvider").mockResolvedValue({
      name: "Test",
      model: "test",
      proofread: async () => [],
      classifyNature: async () => {
        throw new Error("anthropic_529");
      },
    });
    const id = await post("見てきた");
    await t.action(internal.commentNature.classifyByAi, { threadId: id });
    expect(await threadAs(cast.creator, id)).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });

  it("性質を変えると、版に書いた件数と制作物の要約も数え直す（古い件数が残らない）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { workId, rid, post, edit, cachedMatchesRecount } = await setup(t, cast);
    const id = await post("お疲れ様です！");
    expect(await cachedMatchesRecount()).toMatchObject({ unresolved: 0, autoExcluded: 1 });
    // 人が校正に直す → 未解決・校了を止める数に入る
    await cast.creator.as.mutation(api.commentNature.setNature, {
      threadId: id,
      nature: "finding",
    });
    expect(await cachedMatchesRecount()).toMatchObject({ unresolved: 1, openFinding: 1 });
    await cast.creator.as.mutation(api.commentNature.setNature, { threadId: id, nature: "note" });
    expect(await cachedMatchesRecount()).toMatchObject({ unresolved: 0, openFinding: 0 });
    // 訂正で規則が決め直す。返信では変えない
    const hello = await post("ありがとう！");
    await edit(hello, "日付を直してください");
    expect(await cachedMatchesRecount()).toMatchObject({ openFinding: 1, autoExcluded: 0 });
    const thanks = await post("ありがとうございます！");
    await cast.creator.as.mutation(api.comments.reply, {
      threadId: thanks,
      body: "表紙の色も直してください",
    });
    const stats = await cachedMatchesRecount();
    expect(stats).toMatchObject({ openFinding: 1, autoExcluded: 1 });
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.revisions.find((r) => r.id === rid)).toMatchObject({
      unresolvedCount: stats.unresolved,
      openFindingCount: stats.openFinding,
    });
    const summary = await t.run(async (ctx) =>
      ctx.db
        .query("workSummaries")
        .withIndex("by_work", (q) => q.eq("workId", workId))
        .first(),
    );
    expect(summary?.threads?.unresolved).toBe(stats.unresolved);
  });
});
