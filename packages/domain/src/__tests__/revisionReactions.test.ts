import { describe, expect, it } from "vite-plus/test";
import { canReactToRevision, toggleRevisionReaction } from "../revision/reactions.ts";
import { makeRevision } from "./fixtures.ts";

const code = (c: string) => expect.objectContaining({ code: c });

describe("版へのリアクション", () => {
  it("押すと付き、もう一度押すと外れる。誰も付けていなければ持たない", () => {
    const once = toggleRevisionReaction(makeRevision(), "👍", "creator");
    expect(once.reactions).toEqual([{ emoji: "👍", userIds: ["creator"] }]);
    const twice = toggleRevisionReaction(once, "👍", "creator");
    expect(twice).not.toHaveProperty("reactions");
  });

  it("受付を閉じた版（締切・次の版の提出）にも付けられる", () => {
    for (const reviewState of ["scheduled", "open", "closed"] as const) {
      const revision = makeRevision({ reviewState });
      expect(canReactToRevision(revision)).toBe(true);
      expect(toggleRevisionReaction(revision, "🎉", "reviewer").reactions).toHaveLength(1);
    }
  });

  it("無効化した版には付けられない（付いているものも外せない）", () => {
    const revision = makeRevision({
      reviewState: "void",
      reactions: [{ emoji: "👍", userIds: ["creator"] }],
    });
    expect(canReactToRevision(revision)).toBe(false);
    expect(() => toggleRevisionReaction(revision, "👍", "creator")).toThrow(
      code("revision_not_accepting"),
    );
  });

  it("決まった絵文字以外は拒否", () => {
    expect(() => toggleRevisionReaction(makeRevision(), "😀", "creator")).toThrow(
      code("comment_reaction_invalid"),
    );
  });

  it("ほかの項目は変えない", () => {
    const revision = makeRevision({ changeSummary: "表を直した" });
    const { reactions, ...rest } = toggleRevisionReaction(revision, "👀", "creator");
    expect(reactions).toHaveLength(1);
    expect(rest).toEqual(revision);
  });
});
