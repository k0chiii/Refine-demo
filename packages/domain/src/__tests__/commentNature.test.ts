import { describe, expect, it } from "vite-plus/test";
import { evaluateFinalization } from "../approval/ApprovalPolicy.ts";
import {
  type CommentThread,
  decideThread,
  editThreadBody,
  isBlockingForApproval,
  isCarryCandidate,
  planCarryForward,
  type Resolution,
  resolutions,
  type Severity,
  severities,
  type ThreadKind,
} from "../comment/CommentThread.ts";
import {
  applyAiNature,
  canChangeNature,
  changeNature,
  initialNature,
  isAiNatureCandidate,
  isOtsukareByRule,
  natureFromAiAnswer,
  natureOf,
  presentNature,
} from "../comment/nature.ts";
import { revisionThreadStatsOf } from "../dashboard/overview.ts";
import type { BotOrigin } from "../notation/autoProofread.ts";
import { makeRevision, makeThread, makeWork, T0 } from "./fixtures.ts";

const code = (c: string) => expect.objectContaining({ code: c });
const blocking: Severity[] = ["critical", "major"];
const finding = (over: Partial<CommentThread> = {}) =>
  makeThread({ nature: "finding", natureSource: "default", replyCount: 0, ...over });
const note = (over: Partial<CommentThread> = {}) =>
  makeThread({ nature: "note", natureSource: "rule", ...over });
const bot: BotOrigin = {
  kind: "bot",
  detector: "rule",
  ruleId: "R1",
  ruleRevision: 1,
  runId: "run1",
  fingerprint: "f",
  confidence: "high",
  needsReview: false,
  original: "a",
  suggestion: "b",
  textSource: "document",
};

describe("性質の表: 校正コメント（finding）", () => {
  it("採否が要り、不採用・持ち越しには理由が要る", () => {
    expect(decideThread(finding(), "accepted", undefined).resolution).toBe("accepted");
    expect(() => decideThread(finding(), "rejected", "")).toThrowError(
      code("comment_reason_required"),
    );
    expect(() => decideThread(finding(), "deferred", undefined)).toThrowError(
      code("comment_reason_required"),
    );
  });
  it("未対応・持越・採用済み未反映は次版へ持ち越す", () => {
    for (const resolution of ["open", "acknowledged", "accepted", "deferred"] as const)
      expect(isCarryCandidate(finding({ resolution }))).toBe(true);
    for (const resolution of ["rejected", "resolved"] as const)
      expect(isCarryCandidate(finding({ resolution }))).toBe(false);
  });
  it("重大度のポリシーに当たれば校了を止め、未対応の指摘として数える", () => {
    expect(isBlockingForApproval(finding(), blocking)).toBe(true);
    expect(isBlockingForApproval(finding({ severity: "minor" }), blocking)).toBe(false);
    expect(revisionThreadStatsOf([finding()]).openFinding).toBe(1);
  });
});

describe("性質の表: お疲れ様コメント（note）", () => {
  it("採否は校正と同じ（不採用・持ち越しには理由が要る）", () => {
    for (const action of ["accepted", "resolved", "rejected"] as const)
      expect(decideThread(note(), action, "x").resolution).toBe(action);
    expect(() => decideThread(note(), "rejected", "")).toThrowError(
      code("comment_reason_required"),
    );
  });
  it("どの状態でも次版へ持ち越さない", () => {
    for (const resolution of resolutions)
      expect(isCarryCandidate(note({ resolution }))).toBe(false);
  });
  it("校了を止めず、未対応の指摘にもコメントの欄の件数にも数えない", () => {
    const t = note({ severity: "critical" });
    expect(isBlockingForApproval(t, ["critical", "major", "minor", "info"])).toBe(false);
    expect(revisionThreadStatsOf([t])).toMatchObject({ openFinding: 0, unresolved: 0, total: 1 });
  });
});

describe("保存した値の読み方（移行しない）", () => {
  // この変更より前の判定（そのまま写す）
  const before = {
    blocks: (t: CommentThread, sev: readonly Severity[]) =>
      t.kind !== "discussion" &&
      sev.includes(t.severity) &&
      ["open", "acknowledged", "accepted"].includes(t.resolution),
    carries: (t: CommentThread) =>
      !t.carriedToThreadId &&
      ["open", "acknowledged", "accepted", "deferred"].includes(t.resolution),
  };
  const kinds: ThreadKind[] = ["correction", "question", "discussion", "decision"];

  it("性質の無い行はどの種別も校正として読み、校了・持ち越しの判定は今までと同じ", () => {
    for (const kind of kinds)
      for (const severity of severities)
        for (const resolution of resolutions) {
          const t = makeThread({ kind, severity, resolution });
          expect(t.nature).toBeUndefined();
          expect(natureOf(t)).toBe("finding");
          expect(isBlockingForApproval(t, blocking)).toBe(before.blocks(t, blocking));
          expect(isCarryCandidate(t)).toBe(before.carries(t));
        }
    expect(() => decideThread(makeThread({ kind: "question" }), "rejected", " ")).toThrowError(
      code("comment_reason_required"),
    );
  });
  it("前の 3 分類で保存した相談は校正、メッセージはお疲れ様として読む", () => {
    expect(natureOf(makeThread({ nature: "discussion" }))).toBe("finding");
    expect(natureOf(makeThread({ nature: "note" }))).toBe("note");
  });
  it("校了の判定（evaluateFinalization）も今までと同じく止める", () => {
    const req = {
      work: makeWork(),
      revisionId: "rev1",
      revisions: [makeRevision()],
      threads: [makeThread({ kind: "correction", severity: "major" })],
      actorId: "approver",
    };
    expect(() => evaluateFinalization(req)).toThrowError(code("approval_blocking_threads_remain"));
    expect(evaluateFinalization({ ...req, exceptionReason: "了承済み" }).usedException).toBe(true);
  });
  it("自動校正の指摘は、保存した値に依らずいつも校正", () => {
    expect(natureOf(makeThread({ origin: bot, nature: "note" }))).toBe("finding");
  });
});

describe("お疲れ様コメントの規則（例文はすべて作った文）", () => {
  it.each([
    "お疲れ様です！",
    "おつかれさまでした〜🙏",
    "ありがとうございます！",
    "確認しました",
    "見ました、お疲れ様です",
    "とても素敵です！",
    "いい感じだと思います〜",
    "特に言うことないです、お疲れ様！",
    "めっちゃかっこいい！おつかれ〜",
    "おつおつ",
    "助かりました、ありがとうございます",
    "さすがのクオリティ、お疲れ様です",
  ])("%s はお疲れ様", (body) => {
    expect(isOtsukareByRule(body)).toBe(true);
  });

  it.each([
    "お疲れ様です！3ページ目の誤字を直してください",
    "ありがとうございます。見出しの色を変えたいです",
    "いい感じですが、余白をもう少し詰めたい",
    "こっちの案が好き",
    "2枚目が好きです",
    "このままでいいと思う",
    "見出しを「概要」に変更",
    "お疲れ様です。表記は？",
    "素敵！でも写真が暗いかも",
    "さすがに長すぎる",
    "校了したら差し替えよう",
    "半角スペース",
    "消す",
    "お疲れ様！ここ反映お願いします",
    "ごめん、これ全角にしてほしい",
    "右に寄せるといいと思う",
    "入れてもらえると助かります",
    "おつかれさま！ここずれてる",
    "",
    `ありがとう${"！".repeat(120)}`,
  ])("%s は校正", (body) => {
    expect(isOtsukareByRule(body)).toBe(false);
  });
});

describe("投稿したときの性質", () => {
  it("規則に当たればお疲れ様（rule）、当たらなければ校正のまま未判定（default）", () => {
    expect(initialNature({ body: "お疲れ様です！" })).toEqual({
      nature: "note",
      natureSource: "rule",
    });
    expect(initialNature({ body: "誤字です" })).toEqual({
      nature: "finding",
      natureSource: "default",
    });
  });
  it("添付・メンションがあれば、本文があいさつだけでも校正（画像の書き込みや人への依頼を見落とさない）", () => {
    const undecided = { nature: "finding", natureSource: "default" };
    expect(initialNature({ body: "お疲れ様です！", fileIds: ["f1"] })).toEqual(undecided);
    expect(initialNature({ body: "お疲れ様です！", mentions: ["creator"] })).toEqual(undecided);
    expect(initialNature({ body: "お疲れ様です！", mentionGroupIds: ["g1"] })).toEqual(undecided);
    expect(initialNature({ body: "お疲れ様です！", fileIds: [], mentions: [] })).toMatchObject({
      nature: "note",
    });
  });
  it("規則を切ると、あいさつも校正のまま", () => {
    expect(initialNature({ body: "お疲れ様です！" }, { ruleBased: false })).toEqual({
      nature: "finding",
      natureSource: "default",
    });
  });
});

describe("AI に聞くもの・AI の答えの反映", () => {
  it("規則で決まらなかった校正（未判定）だけを AI に聞く", () => {
    expect(isAiNatureCandidate(finding({ body: "見ました" }))).toBe(true);
    expect(isAiNatureCandidate(note())).toBe(false);
    expect(isAiNatureCandidate(finding({ natureSource: "user" }))).toBe(false);
    expect(isAiNatureCandidate(finding({ natureSource: "ai" }))).toBe(false);
    expect(isAiNatureCandidate(finding({ fileIds: ["f1"] }))).toBe(false);
    expect(isAiNatureCandidate(finding({ mentions: ["creator"] }))).toBe(false);
    expect(isAiNatureCandidate(finding({ mentionGroupIds: ["g1"] }))).toBe(false);
    expect(isAiNatureCandidate(finding({ resolution: "accepted" }))).toBe(false);
    expect(isAiNatureCandidate(finding({ deletedAt: T0 }))).toBe(false);
    expect(isAiNatureCandidate(makeThread({ origin: bot }))).toBe(false);
  });
  it("AI の答えはお疲れ様・校正の 2 つだけ受け取る", () => {
    expect(natureFromAiAnswer({ nature: "otsukare" })).toBe("note");
    expect(natureFromAiAnswer({ nature: "proofreading" })).toBe("finding");
    expect(natureFromAiAnswer({ nature: "note" })).toBeNull();
    expect(natureFromAiAnswer(null)).toBeNull();
  });
  it("聞いた本文のまま未判定なら反映し、AI が決めた印（ai）を付ける", () => {
    const t = finding({ body: "見てきた、楽しみ" });
    expect(applyAiNature(t, "note", t.body)).toMatchObject({ nature: "note", natureSource: "ai" });
    expect(applyAiNature(t, "finding", t.body)).toMatchObject({
      nature: "finding",
      natureSource: "ai",
    });
  });
  it("聞いている間に訂正・人の変更・採否があれば反映しない", () => {
    const t = finding({ body: "見てきた" });
    expect(applyAiNature({ ...t, body: "直して" }, "note", "見てきた")).toBeNull();
    expect(applyAiNature({ ...t, natureSource: "user" }, "note", t.body)).toBeNull();
    expect(applyAiNature({ ...t, resolution: "accepted" }, "note", t.body)).toBeNull();
  });
});

describe("本文を訂正したときの性質", () => {
  const edit = (t: CommentThread, body: string) => editThreadBody(t, t.authorId, body, "markdown");
  it("規則でお疲れ様にしたものを依頼に直すと、校正（未判定）に戻る", () => {
    const after = edit(note({ body: "お疲れ様です！" }), "日付を直してください");
    expect(after).toMatchObject({ nature: "finding", natureSource: "default", editCount: 1 });
    expect(isBlockingForApproval(after, blocking)).toBe(true);
    expect(isCarryCandidate(after)).toBe(true);
  });
  it("AI が決めたものも、訂正した本文で決め直す", () => {
    expect(edit(note({ natureSource: "ai" }), "誤字があります")).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });
  it("未判定の校正も、投稿と同じく訂正した本文で決める", () => {
    expect(edit(finding({ body: "誤字" }), "ありがとうございます！")).toMatchObject({
      nature: "note",
      natureSource: "rule",
    });
  });
  it("人が決めた性質はそのまま", () => {
    expect(edit(note({ natureSource: "user" }), "日付を直して")).toMatchObject({
      nature: "note",
      natureSource: "user",
    });
  });
  it("本文が変わらなければ決め直さない", () => {
    const byAi = note({ body: "見てきた", natureSource: "ai" });
    expect(edit(byAi, "見てきた")).toMatchObject({ nature: "note", natureSource: "ai" });
  });
});

describe("人が性質を直す（両方向）", () => {
  it("採否が決まる前は直せて、人が決めた印（user）が付く", () => {
    for (const resolution of ["open", "acknowledged"] as const) {
      expect(changeNature(note({ resolution }), "finding")).toMatchObject({
        nature: "finding",
        natureSource: "user",
      });
      expect(changeNature(finding({ resolution }), "note")).toMatchObject({
        nature: "note",
        natureSource: "user",
      });
    }
  });
  it("採否が決まった後・自動校正の指摘・削除したもの・前の分類の値は直せない", () => {
    const decided: Resolution[] = ["accepted", "rejected", "deferred", "resolved"];
    for (const resolution of decided)
      expect(() => changeNature(finding({ resolution }), "note")).toThrowError(
        code("comment_nature_locked"),
      );
    expect(() => changeNature(makeThread({ origin: bot }), "note")).toThrowError(
      code("comment_nature_locked"),
    );
    expect(() => changeNature(finding({ deletedAt: T0 }), "note")).toThrowError(
      code("comment_nature_locked"),
    );
    expect(() => changeNature(finding(), "discussion" as never)).toThrowError(
      code("comment_nature_locked"),
    );
  });
});

describe("性質を直せる人（画面の操作を出すか）", () => {
  it("分類できる人（制作者・統括・校了者・管理者）だけ、校了前・採否が決まる前だけ", () => {
    const t = note();
    expect(canChangeNature(t, { canClassify: true }, "active")).toBe(true);
    expect(canChangeNature(t, { canClassify: false }, "active")).toBe(false);
    expect(canChangeNature(t, { canClassify: true }, "finalized")).toBe(false);
    expect(
      canChangeNature(finding({ resolution: "resolved" }), { canClassify: true }, "active"),
    ).toBe(false);
  });
});

describe("画面に渡す性質と操作", () => {
  it("お疲れ様にも校正と同じく採否の操作を出す", () => {
    const who = { canClassify: true, canDecide: true };
    expect(presentNature(note(), who, "active")).toMatchObject({
      nature: "note",
      natureSource: "rule",
      canDecide: true,
      canChangeNature: true,
    });
    expect(presentNature(makeThread(), who, "active")).toMatchObject({
      nature: "finding",
      natureSource: "default",
      canDecide: true,
    });
    expect(presentNature(makeThread(), who, "finalized").canDecide).toBe(false);
  });
});

describe("件数（版の件数・制作物の要約）", () => {
  it("未対応の指摘の件数は、校了の判定が止めるものと同じ。お疲れ様は未解決に数えない", () => {
    const live = [
      finding({ id: "a" }),
      finding({ id: "b", resolution: "accepted" }),
      finding({ id: "c", severity: "minor" }),
      finding({ id: "d", resolution: "resolved" }),
      note({ id: "f" }),
      makeThread({ id: "g", origin: bot, severity: "minor" }),
    ];
    const stats = revisionThreadStatsOf(live);
    expect(stats).toEqual({ unresolved: 4, openBot: 1, total: 6, openFinding: 2, autoExcluded: 1 });
    try {
      evaluateFinalization({
        work: makeWork(),
        revisionId: "rev1",
        revisions: [makeRevision()],
        threads: live,
        actorId: "approver",
      });
      expect.unreachable();
    } catch (e) {
      const blockingIds = (e as { details: { blocking: string[] } }).details.blocking;
      expect(blockingIds).toHaveLength(stats.openFinding);
    }
  });
  it("規則・AI でお疲れ様にしたものを数える。人が決めたもの・校正は数えない", () => {
    const stats = revisionThreadStatsOf([
      note({ id: "a" }),
      note({ id: "b", natureSource: "ai" }),
      note({ id: "c", natureSource: "user" }),
      finding({ id: "d", natureSource: "ai" }),
      makeThread({ id: "e", kind: "discussion" }),
    ]);
    expect(stats.autoExcluded).toBe(2);
  });
  it("お疲れ様だけなら理由なしで校了できる", () => {
    const outcome = evaluateFinalization({
      work: makeWork(),
      revisionId: "rev1",
      revisions: [makeRevision()],
      threads: [note({ severity: "major" })],
      actorId: "approver",
    });
    expect(outcome.usedException).toBe(false);
  });
});

describe("持ち越しで性質を引き継ぐ", () => {
  it("校正を持ち越すと、次版でも校正（決めた印もそのまま）", () => {
    const { target } = planCarryForward(finding({ natureSource: "user" }), "rev2", T0);
    expect(target).toMatchObject({ nature: "finding", natureSource: "user" });
  });
});
