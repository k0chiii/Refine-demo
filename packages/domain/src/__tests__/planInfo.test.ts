import { describe, expect, it } from "vite-plus/test";
import { normalizeRegisteredPlanInfo } from "../work/planInfo.ts";

describe("planInfo", () => {
  it("normalizeRegisteredPlanInfo trims and drops empty", () => {
    expect(normalizeRegisteredPlanInfo({ name: "  五月祭ステージ  ", number: null })).toEqual({
      name: "五月祭ステージ",
    });
    expect(normalizeRegisteredPlanInfo({ name: null, number: null })).toBeNull();
  });
});
