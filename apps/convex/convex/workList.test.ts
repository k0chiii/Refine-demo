import type { FunctionArgs, FunctionReturnType } from "convex/server";
import { describe, expect, it } from "vite-plus/test";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { createCast, createHarness, type TestUser } from "../test/harness";

type Filters = Omit<FunctionArgs<typeof api.works.listMinePage>, "paginationOpts">;

/**
 * 制作物一覧の条件（年度・状態・大ジャンル・検索語）。条件の判定を application へ移す前の結果を固定する。
 * listMine（全件）と listMinePage（カーソルで全ページ）が、同じ人・同じ条件で同じ制作物を返すこと。
 */
describe("Convex: 制作物一覧の条件（年度・状態・大ジャンル・検索語）", () => {
  async function seed() {
    const t = createHarness();
    const cast = await createCast(t);
    const create = async (
      title: string,
      over: {
        purpose?: string;
        genre?: "graphic" | "text_ja" | "video";
        tags?: string[];
        year?: number;
        confidentiality?: "normal" | "restricted";
        activate?: boolean;
      } = {},
    ) =>
      (await cast.manager.as.mutation(api.works.create, {
        title,
        purpose: over.purpose ?? "記録",
        category: "印刷物",
        mediaType: "pdf",
        year: over.year ?? 100,
        creatorIds: [cast.creator.id],
        approverId: cast.approver.id,
        ...(over.genre ? { genre: over.genre } : {}),
        ...(over.tags ? { tags: over.tags } : {}),
        ...(over.confidentiality ? { confidentiality: over.confidentiality } : {}),
        ...(over.activate === false ? { activate: false } : {}),
      })) as Id<"works">;
    const ids = {
      pamphlet: await create("五月祭 パンフレット", { purpose: "来場者案内", genre: "graphic" }),
      poster: await create("五月祭 ポスター", { purpose: "前夜祭告知", genre: "graphic" }),
      site: await create("公式サイト 原稿", {
        purpose: "Web の案内",
        genre: "text_ja",
        tags: ["五月祭"],
      }),
      lastYear: await create("前年度 冊子", { genre: "graphic", year: 99 }),
      secret: await create("非公開 五月祭 名簿", {
        genre: "graphic",
        confidentiality: "restricted",
      }),
      legacy: await create("旧索引 五月祭 ビラ", { genre: "video" }),
      draft: await create("下書き 五月祭", { activate: false }),
    };
    await t.run(async (ctx) => {
      await ctx.db.patch(ids.poster, { lifecycle: "on_hold" });
      await ctx.db.patch(ids.site, { lifecycle: "finalized" });
      // 検索の索引ができる前の行（listMinePage は索引の後に、索引の無い行を読む）
      await ctx.db.patch(ids.legacy, { searchTokens: undefined });
    });
    const titleOf = new Map<string, string>([
      [ids.pamphlet, "五月祭 パンフレット"],
      [ids.poster, "五月祭 ポスター"],
      [ids.site, "公式サイト 原稿"],
      [ids.lastYear, "前年度 冊子"],
      [ids.secret, "非公開 五月祭 名簿"],
      [ids.legacy, "旧索引 五月祭 ビラ"],
      [ids.draft, "下書き 五月祭"],
    ]);
    return { cast, titleOf };
  }

  async function listed(who: TestUser, titleOf: Map<string, string>, filters: Filters) {
    const all = (await who.as.query(api.works.listMine, filters)).map((w) => titleOf.get(w.id));
    const paged: string[] = [];
    let cursor: string | null = null;
    for (let n = 0; ; n++) {
      if (n > 50) throw new Error("cursor did not finish");
      const page: FunctionReturnType<typeof api.works.listMinePage> = await who.as.query(
        api.works.listMinePage,
        { ...filters, paginationOpts: { cursor, numItems: 2 } },
      );
      paged.push(...page.page.map((w) => titleOf.get(w.id) ?? w.id));
      if (page.isDone) break;
      cursor = page.continueCursor;
    }
    return { all, paged: paged.sort() };
  }

  const cases: Array<[string, Filters, string[]]> = [
    [
      "条件なし",
      {},
      [
        "下書き 五月祭",
        "旧索引 五月祭 ビラ",
        "五月祭 パンフレット",
        "五月祭 ポスター",
        "公式サイト 原稿",
        "前年度 冊子",
      ],
    ],
    [
      "進行中",
      { lifecycle: "active" },
      ["旧索引 五月祭 ビラ", "五月祭 パンフレット", "前年度 冊子"],
    ],
    ["保留", { lifecycle: "on_hold" }, ["五月祭 ポスター"]],
    ["校了", { lifecycle: "finalized" }, ["公式サイト 原稿"]],
    ["下書き", { lifecycle: "draft" }, ["下書き 五月祭"]],
    ["大ジャンル", { genre: "graphic" }, ["五月祭 パンフレット", "五月祭 ポスター", "前年度 冊子"]],
    ["年度", { year: 99 }, ["前年度 冊子"]],
    [
      "検索語（題名・タグ。索引の無い行も）",
      { text: "五月祭" },
      [
        "下書き 五月祭",
        "旧索引 五月祭 ビラ",
        "五月祭 パンフレット",
        "五月祭 ポスター",
        "公式サイト 原稿",
      ],
    ],
    ["検索語は前後の空白と大小文字を問わない", { text: "  WEB " }, ["公式サイト 原稿"]],
    [
      "検索語 × 状態 × 大ジャンル",
      { text: "五月祭", lifecycle: "active", genre: "graphic" },
      ["五月祭 パンフレット"],
    ],
    [
      "年度 × 状態",
      { year: 100, lifecycle: "active" },
      ["旧索引 五月祭 ビラ", "五月祭 パンフレット"],
    ],
    [
      "検索語 × 年度 × 状態",
      { text: "五月祭", year: 100, lifecycle: "on_hold" },
      ["五月祭 ポスター"],
    ],
  ];

  it.each(cases)("非公開を見られない人: %s", async (_name, filters, expected) => {
    const { cast, titleOf } = await seed();
    const { all, paged } = await listed(cast.stranger, titleOf, filters);
    expect(all).toEqual(expected);
    expect(paged).toEqual([...expected].sort());
  });

  it("非公開を見られる人には、条件に合う非公開の制作物も出る", async () => {
    const { cast, titleOf } = await seed();
    const { all, paged } = await listed(cast.manager, titleOf, {
      text: "五月祭",
      lifecycle: "active",
      genre: "graphic",
    });
    expect(all).toEqual(["五月祭 パンフレット", "非公開 五月祭 名簿"]);
    expect(paged).toEqual(["五月祭 パンフレット", "非公開 五月祭 名簿"].sort());
  });
});
