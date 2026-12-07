import { ConvexError } from "convex/values";
import { describe, expect, it } from "vite-plus/test";
import { describeError, genericErrorMessage } from "@/lib/errors";
import { failureText } from "./failureText";

describe("failureText（自動校正の失敗として記録する文言）", () => {
  it("画面で投げた日本語のメッセージはそのまま", () => {
    const thrown = "画像を読み込めませんでした";
    expect(failureText(new Error(thrown))).toBe(thrown);
  });

  it("英語のメッセージは利用者向けの案内のあとに元のメッセージを残す", () => {
    const original = "The source image could not be decoded.";
    const text = failureText(new Error(original));
    expect(text.startsWith(describeError(new Error(original)).message)).toBe(true);
    expect(text).toContain(original);
  });

  it("ConvexError は利用者向けの案内とコードを残す", () => {
    const error = new ConvexError({ code: "revision_not_accepting" });
    const text = failureText(error);
    expect(text).toContain(describeError(error).message);
    expect(text).toContain("revision_not_accepting");
  });

  it("Error でないものは決まった文言", () => {
    expect(failureText("boom")).toBe(genericErrorMessage());
  });
});
