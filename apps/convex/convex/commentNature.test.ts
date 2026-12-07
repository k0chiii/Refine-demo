import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { revisionThreadStatsOf } from "@mf100/domain";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createCast, createHarness, HOUR, uploadVerified } from "../test/harness";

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
});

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

  it("性質を変えると、版に書いた件数と制作物の要約も数え直す（古い件数が残らない）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const { workId, rid, post, edit, cachedMatchesRecount } = await setup(t, cast);
    const id = await post("おつかれさまです");
    expect(await cachedMatchesRecount()).toMatchObject({ unresolved: 0, autoExcluded: 1 });
    // 人が指摘に直す → 未解決・校了を止める数に入る
    await cast.creator.as.mutation(api.commentNature.setNature, {
      threadId: id,
      nature: "finding",
    });
    expect(await cachedMatchesRecount()).toMatchObject({ unresolved: 1, openFinding: 1 });
    await cast.creator.as.mutation(api.commentNature.setNature, { threadId: id, nature: "note" });
    expect(await cachedMatchesRecount()).toMatchObject({ unresolved: 0, openFinding: 0 });
    // 訂正で規則が決め直す・依頼の返信で指摘に戻る
    const hello = await post("ありがとう");
    await edit(hello, "日付を直してください");
    expect(await cachedMatchesRecount()).toMatchObject({ openFinding: 1, autoExcluded: 0 });
    const thanks = await post("ありがとうございます");
    await cast.creator.as.mutation(api.comments.reply, {
      threadId: thanks,
      body: "表紙の色も直してください",
    });
    const stats = await cachedMatchesRecount();
    expect(stats).toMatchObject({ openFinding: 2, autoExcluded: 0 });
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
