import { describe, expect, it } from "vite-plus/test";
import { normalizeShortNote, SHORT_NOTE_MAX } from "../shared/shortNote.ts";

describe("校正完了・校了に添える一言", () => {
  it("上限は 200 文字", () => {
    expect(SHORT_NOTE_MAX).toBe(200);
  });

  it("前後の空白を除く。空・空白だけ・無しは一言なし", () => {
    expect(normalizeShortNote("  校了します \n")).toBe("校了します");
    expect(normalizeShortNote("")).toBeUndefined();
    expect(normalizeShortNote(" \t\n ")).toBeUndefined();
    expect(normalizeShortNote(undefined)).toBeUndefined();
  });

  it("上限を超えた分は切る。絵文字などの 1 文字を途中で割らない", () => {
    expect(normalizeShortNote("あ".repeat(SHORT_NOTE_MAX))).toBe("あ".repeat(SHORT_NOTE_MAX));
    expect(normalizeShortNote("🎉".repeat(SHORT_NOTE_MAX + 1))).toBe("🎉".repeat(SHORT_NOTE_MAX));
  });

  it("平文のまま持つ（改行や記号を書き換えない）", () => {
    expect(normalizeShortNote("1 行目\n**2 行目**")).toBe("1 行目\n**2 行目**");
  });
});
