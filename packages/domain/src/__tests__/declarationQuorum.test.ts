import { describe, expect, it } from "vite-plus/test";
import { declarationReachesQuorum } from "../approval/ApprovalPolicy.ts";

describe("宣言で校了とみなす人数に届くか（declarationReachesQuorum）", () => {
  it("まだ宣言していない校了者は、自分の 1 人を足して数える", () => {
    expect(declarationReachesQuorum({ declaredIds: ["a2"], quorum: 2 }, "a1")).toBe(true);
    expect(declarationReachesQuorum({ declaredIds: [], quorum: 2 }, "a1")).toBe(false);
    expect(declarationReachesQuorum({ declaredIds: [], quorum: 1 }, "a1")).toBe(true);
  });

  it("宣言済みの校了者は数え直さない", () => {
    expect(declarationReachesQuorum({ declaredIds: ["a1"], quorum: 2 }, "a1")).toBe(false);
    expect(declarationReachesQuorum({ declaredIds: ["a1", "a2"], quorum: 2 }, "a1")).toBe(true);
  });
});
