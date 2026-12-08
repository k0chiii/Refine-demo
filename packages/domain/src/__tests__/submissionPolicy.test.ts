import { describe, expect, it } from "vite-plus/test";
import {
  assertSubmissionRequirements,
  defaultSubmissionPolicy,
  unmetSubmissionRequirements,
  type SubmissionDraft,
  type SubmissionPolicy,
} from "../revision/SubmissionPolicy.ts";
import { checklistFor } from "../work/metadata.ts";

const draft = (over: Partial<SubmissionDraft> = {}): SubmissionDraft => ({
  work: { mediaType: "pdf", genre: "graphic" },
  kind: "standard",
  revisions: [{ kind: "standard", reviewState: "closed" }],
  changeSummary: "",
  selfChecks: [],
  fileNames: ["a.pdf"],
  proxy: false,
  ...over,
});
const on = (over: Partial<SubmissionPolicy>): SubmissionPolicy => ({
  ...defaultSubmissionPolicy,
  ...over,
});

describe("提出の条件（unmetSubmissionRequirements）", () => {
  it("既定ではどれも求めない（変更点・セルフチェック・元データが無くても出せる）", () => {
    expect(unmetSubmissionRequirements(draft())).toEqual([]);
    expect(() => assertSubmissionRequirements(draft())).not.toThrow();
  });

  it("変更点: 通常版がすでにあるときの通常版だけに求める（第1版・0版・無効にした版だけのときは求めない）", () => {
    const policy = on({ requireChangeSummaryFromSecondRevision: true });
    expect(unmetSubmissionRequirements(draft(), policy)).toEqual(["change_summary"]);
    expect(unmetSubmissionRequirements(draft({ changeSummary: "表紙を直した" }), policy)).toEqual(
      [],
    );
    expect(unmetSubmissionRequirements(draft({ changeSummary: "  " }), policy)).toEqual([
      "change_summary",
    ]);
    expect(unmetSubmissionRequirements(draft({ revisions: [] }), policy)).toEqual([]);
    expect(
      unmetSubmissionRequirements(
        draft({ revisions: [{ kind: "standard", reviewState: "void" }] }),
        policy,
      ),
    ).toEqual([]);
    expect(
      unmetSubmissionRequirements(
        draft({ kind: "rough", revisions: [{ kind: "rough", reviewState: "closed" }] }),
        policy,
      ),
    ).toEqual([]);
  });

  it("セルフチェック: その制作物の確認項目をすべて付けたときだけ出せる", () => {
    const policy = on({ requireSelfCheck: true });
    const all = checklistFor("graphic").map((c) => c.id);
    expect(unmetSubmissionRequirements(draft(), policy)).toEqual(["self_check"]);
    expect(unmetSubmissionRequirements(draft({ selfChecks: all.slice(1) }), policy)).toEqual([
      "self_check",
    ]);
    expect(unmetSubmissionRequirements(draft({ selfChecks: all }), policy)).toEqual([]);
    // 文章の制作物は文章だけの項目も要る
    const text = draft({ work: { mediaType: "document", genre: "text_ja" }, selfChecks: all });
    expect(unmetSubmissionRequirements(text, policy)).toEqual(["self_check"]);
  });

  it("元データ: グラフィック制作物で Illustrator・InDesign の原本が 1 つも無いと出せない", () => {
    const policy = on({ requireSourceData: true });
    expect(unmetSubmissionRequirements(draft(), policy)).toEqual(["source_data"]);
    expect(unmetSubmissionRequirements(draft({ fileNames: ["a.pdf", "a.ai"] }), policy)).toEqual(
      [],
    );
    expect(unmetSubmissionRequirements(draft({ fileNames: ["a.pdf", "a.indd"] }), policy)).toEqual(
      [],
    );
    expect(unmetSubmissionRequirements(draft({ work: { mediaType: "video" } }), policy)).toEqual(
      [],
    );
  });

  it("代理提出には理由が要る（空白だけは理由に数えない）", () => {
    expect(unmetSubmissionRequirements(draft({ proxy: true }))).toEqual(["proxy_reason"]);
    expect(unmetSubmissionRequirements(draft({ proxy: true, proxyReason: " " }))).toEqual([
      "proxy_reason",
    ]);
    expect(
      unmetSubmissionRequirements(draft({ proxy: true, proxyReason: "締切に間に合わないため" })),
    ).toEqual([]);
  });

  it("満たしていない条件をすべて返し、サーバーはその一覧を付けて拒否する", () => {
    const policy = on({
      requireChangeSummaryFromSecondRevision: true,
      requireSelfCheck: true,
      requireSourceData: true,
    });
    const all = draft({ proxy: true });
    expect(unmetSubmissionRequirements(all, policy)).toEqual([
      "change_summary",
      "self_check",
      "source_data",
      "proxy_reason",
    ]);
    expect(() => assertSubmissionRequirements(all, policy)).toThrowError(
      expect.objectContaining({
        code: "revision_requirements_unmet",
        details: { unmet: ["change_summary", "self_check", "source_data", "proxy_reason"] },
      }),
    );
  });
});
