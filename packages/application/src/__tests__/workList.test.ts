import type { Work, WorkListFilter } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { setWorkPinned } from "../usecases/home.ts";
import { filterWorkList } from "../usecases/workList.ts";
import { changeWorkLifecycle } from "../usecases/works.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork } from "../testing/scenario.ts";

const { creator, reviewer, approver, manager, stranger } = principals;

async function setup() {
  const ctx = createInMemoryContext();
  const stamp = { updatedAt: ctx.clock.now(), updatedBy: manager.userId };
  const pr = await ctx.teams.insert({ name: "広報局", kind: "bureau", order: 0, ...stamp });
  const design = await ctx.teams.insert({
    name: "デザイン担当",
    kind: "team",
    parentId: pr.id,
    order: 0,
    ...stamp,
  });
  const web = await ctx.teams.insert({
    name: "Web担当",
    kind: "team",
    parentId: pr.id,
    order: 1,
    ...stamp,
  });
  const pamphlet = await seedWork(ctx, {
    title: "五月祭 パンフレット",
    genre: "graphic",
    ownerTeamId: design.id,
    productionTeamIds: [design.id],
  });
  const site = await seedWork(ctx, {
    title: "公式サイト 原稿",
    purpose: "Web の案内",
    genre: "text_ja",
    tags: ["五月祭"],
    creatorIds: [reviewer.userId],
    ownerTeamId: web.id,
    productionTeamIds: [design.id],
  });
  // 校了者が 2 人（2 人目でも当たる）
  const poster = await seedWork(ctx, {
    title: "前夜祭 ポスター",
    genre: "graphic",
    year: 99,
    approverIds: [approver.userId, manager.userId],
    productionTeamIds: [web.id],
  });
  await changeWorkLifecycle(ctx, manager, { workId: poster.id, to: "on_hold" });
  await setWorkPinned(ctx, creator, { workId: site.id, pinned: true });
  const all = await Promise.all(
    [pamphlet, site, poster].map(async (w) => (await ctx.works.findById(w.id))!),
  );
  const titles = async (filter: WorkListFilter & { year?: number }, works: Work[] = all) =>
    (await filterWorkList(ctx, creator, works, filter)).map((w) => w.title);
  return { ctx, all, titles, teams: { pr, design, web } };
}

describe("制作物一覧の絞り込み（filterWorkList）", () => {
  it("条件が無ければ、渡した制作物をそのまま（並びも）返す", async () => {
    const { titles } = await setup();
    expect(await titles({})).toEqual(["五月祭 パンフレット", "公式サイト 原稿", "前夜祭 ポスター"]);
  });

  it("条件 1 つずつ", async () => {
    const { titles, teams } = await setup();
    expect(await titles({ lifecycle: "on_hold" })).toEqual(["前夜祭 ポスター"]);
    expect(await titles({ genre: "graphic" })).toEqual(["五月祭 パンフレット", "前夜祭 ポスター"]);
    expect(await titles({ year: 99 })).toEqual(["前夜祭 ポスター"]);
    // 検索語は題名・目的・タグの部分一致。前後の空白と大小文字は問わない
    expect(await titles({ text: "五月祭" })).toEqual(["五月祭 パンフレット", "公式サイト 原稿"]);
    expect(await titles({ text: "  WEB " })).toEqual(["公式サイト 原稿"]);
    expect(await titles({ pinned: true })).toEqual(["公式サイト 原稿"]);
    expect(await titles({ owner: teams.web.id })).toEqual(["公式サイト 原稿"]);
    expect(await titles({ production: teams.design.id })).toEqual([
      "五月祭 パンフレット",
      "公式サイト 原稿",
    ]);
    // 局を選ぶと、その局の担当の制作物も
    expect(await titles({ owner: teams.pr.id })).toEqual([
      "五月祭 パンフレット",
      "公式サイト 原稿",
    ]);
    expect(await titles({ creator: reviewer.userId })).toEqual(["公式サイト 原稿"]);
    expect(await titles({ creator: creator.userId })).toEqual([
      "五月祭 パンフレット",
      "前夜祭 ポスター",
    ]);
    expect(await titles({ approver: manager.userId })).toEqual(["前夜祭 ポスター"]);
    expect(await titles({ approver: approver.userId })).toEqual([
      "五月祭 パンフレット",
      "公式サイト 原稿",
      "前夜祭 ポスター",
    ]);
    expect(await titles({ creator: stranger.userId })).toEqual([]);
  });

  it("条件を重ねると AND", async () => {
    const { titles, teams } = await setup();
    expect(
      await titles({ genre: "graphic", creator: creator.userId, approver: manager.userId }),
    ).toEqual(["前夜祭 ポスター"]);
    expect(
      await titles({ text: "五月祭", production: teams.design.id, creator: reviewer.userId }),
    ).toEqual(["公式サイト 原稿"]);
    expect(await titles({ pinned: true, creator: creator.userId })).toEqual([]);
    expect(await titles({ lifecycle: "active", approver: manager.userId })).toEqual([]);
  });

  it("ピン留めは、問い合わせた人のピンで決まる", async () => {
    const { ctx, all } = await setup();
    expect(await filterWorkList(ctx, reviewer, all, { pinned: true })).toEqual([]);
  });

  it("渡されていない制作物（見られない制作物）は、人や担当の条件に合っても返さない", async () => {
    const { all, titles, teams } = await setup();
    const visible = all.filter((w) => w.title !== "公式サイト 原稿");
    expect(await titles({ creator: reviewer.userId }, visible)).toEqual([]);
    expect(await titles({ owner: teams.web.id }, visible)).toEqual([]);
    expect(await titles({ pinned: true }, visible)).toEqual([]);
  });

  it("担当の条件は、組織が 1 つも無いときは使わない（画面も担当のチップを出さない）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    expect(await filterWorkList(ctx, creator, [work], { owner: "team_gone" })).toEqual([work]);
    expect(await filterWorkList(ctx, creator, [work], { production: "team_gone" })).toEqual([work]);
  });

  it("組織があって、選んだ担当が見つからなければ何も出さない", async () => {
    const { titles } = await setup();
    expect(await titles({ owner: "team_gone" })).toEqual([]);
  });
});
