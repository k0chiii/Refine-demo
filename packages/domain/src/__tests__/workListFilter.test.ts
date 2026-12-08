import { describe, expect, it } from "vite-plus/test";
import {
  defaultWorkListFilter,
  isEmptyWorkListFilter,
  parseWorkListFilter,
  serializeWorkListFilter,
  type WorkListFilter,
} from "../work/listFilter.ts";

const full: WorkListFilter = {
  text: "五月祭",
  lifecycle: "on_hold",
  genre: "graphic",
  pinned: true,
  owner: "team_owner",
  production: "team_production",
  creator: "u_creator",
  approver: "u_approver",
};

describe("制作物一覧のフィルター（URL・端末の覚え書きの形）", () => {
  it("書いた形を読むと同じフィルターに戻る（全部・一部・空）", () => {
    for (const f of [full, { lifecycle: "finalized" as const, creator: "u_x" }, {}]) {
      expect(parseWorkListFilter(JSON.parse(serializeWorkListFilter(f)))).toEqual(f);
    }
  });

  it("同じ条件なら、鍵の順によらず同じ文字列になる", () => {
    const reversed = Object.fromEntries(Object.entries(full).reverse()) as WorkListFilter;
    expect(serializeWorkListFilter(reversed)).toBe(serializeWorkListFilter(full));
  });

  it("古いリンクの検索語 q も読む。text があればそちらを使う", () => {
    expect(parseWorkListFilter({ q: "ポスター" })).toEqual({ text: "ポスター" });
    expect(parseWorkListFilter({ q: "旧", text: "新" })).toEqual({ text: "新" });
  });

  it("いまの一覧のリンク（担当・大ジャンル・ピン留め。並べ替えはフィルターではない）を読む", () => {
    expect(
      parseWorkListFilter({
        owner: "team_a",
        production: "team_b",
        genre: "ui",
        pinned: "true",
        sort: "title",
        dir: "desc",
        new: true,
      }),
    ).toEqual({ owner: "team_a", production: "team_b", genre: "ui", pinned: true });
  });

  it("形の合わない値・知らない鍵は捨てて既定に戻す（例外にしない）", () => {
    expect(
      parseWorkListFilter({
        text: 12,
        lifecycle: "archived",
        genre: "poem",
        pinned: "yes",
        owner: "",
        production: ["team_b"],
        creator: null,
        approver: { id: "u" },
        extra: "x",
      }),
    ).toEqual(defaultWorkListFilter);
    for (const raw of [null, undefined, "lifecycle=active", 3, []])
      expect(parseWorkListFilter(raw)).toEqual(defaultWorkListFilter);
  });

  it("指定の無いフィルターだけが空。1 つでも条件があれば空ではない", () => {
    expect(isEmptyWorkListFilter(defaultWorkListFilter)).toBe(true);
    for (const [k, v] of Object.entries(full))
      expect(isEmptyWorkListFilter({ [k]: v } as WorkListFilter)).toBe(false);
  });
});
