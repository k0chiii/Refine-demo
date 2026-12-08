import { describe, expect, it } from "vite-plus/test";
import { reviewStateLabel, revisionStateKey } from "./labels";

describe("revisionStateKey", () => {
  it("中止した制作物の閉じた版は cancelled（次の版を待っていない）", () => {
    expect(revisionStateKey("closed", "cancelled")).toBe("cancelled");
    expect(reviewStateLabel.cancelled).toBeDefined();
  });

  it("進行中の制作物の閉じた版は closed のまま", () => {
    expect(revisionStateKey("closed", "active")).toBe("closed");
    expect(revisionStateKey("closed", undefined)).toBe("closed");
  });

  it("無効・受付中の版は制作物を中止しても自分の状態のまま", () => {
    expect(revisionStateKey("void", "cancelled")).toBe("void");
    expect(revisionStateKey("open", "cancelled")).toBe("open");
  });
});
