import { describe, expect, it } from "vite-plus/test";
import { evaluateFinalization } from "../approval/ApprovalPolicy.ts";
import {
  type CommentThread,
  decideThread,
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
  natureOf,
  NATURE_AI_MAX_CHARS,
  needsAiNature,
  presentNature,
  suggestNatureByRule,
} from "../comment/nature.ts";
import { countThreads } from "../comment/threadCounts.ts";
import type { BotOrigin } from "../notation/autoProofread.ts";
import { makeRevision, makeThread, makeWork, T0 } from "./fixtures.ts";

const code = (c: string) => expect.objectContaining({ code: c });
const blocking: Severity[] = ["critical", "major"];
const finding = (over: Partial<CommentThread> = {}) =>
  makeThread({ nature: "finding", natureSource: "default", ...over });
const discussion = (over: Partial<CommentThread> = {}) =>
  makeThread({ nature: "discussion", natureSource: "rule", ...over });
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

describe("性質の表: 指摘（finding）", () => {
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
    expect(countThreads([finding()]).openFindings).toBe(1);
  });
});

describe("性質の表: 相談（discussion）", () => {
  it("採否はしてもよく、理由は要らない", () => {
    expect(decideThread(discussion(), "resolved", undefined).resolution).toBe("resolved");
    expect(decideThread(discussion(), "rejected", undefined).resolution).toBe("rejected");
    expect(decideThread(discussion(), "deferred", "").resolution).toBe("deferred");
  });
  it("未解決の間（と持ち越しを選んだとき）だけ次版へ持ち越す", () => {
    for (const resolution of ["open", "acknowledged", "deferred"] as const)
      expect(isCarryCandidate(discussion({ resolution }))).toBe(true);
    for (const resolution of ["accepted", "rejected", "resolved"] as const)
      expect(isCarryCandidate(discussion({ resolution }))).toBe(false);
  });
  it("重大度に依らず校了を止めず、未対応の指摘に数えない（未解決の相談に数える）", () => {
    const t = discussion({ severity: "critical" });
    expect(isBlockingForApproval(t, blocking)).toBe(false);
    expect(countThreads([t])).toMatchObject({ openFindings: 0, openDiscussions: 1, open: 1 });
  });
});

describe("性質の表: メッセージ（note）", () => {
  it("採否の対象外（判断を受け付けない）", () => {
    for (const action of ["accepted", "resolved", "rejected"] as const)
      expect(() => decideThread(note(), action, "x")).toThrowError(
        code("comment_nature_no_decision"),
      );
  });
  it("どの状態でも次版へ持ち越さない", () => {
    for (const resolution of resolutions)
      expect(isCarryCandidate(note({ resolution }))).toBe(false);
  });
  it("校了を止めず、未対応の指摘にもコメントの欄の件数にも数えない", () => {
    const t = note({ severity: "critical" });
    expect(isBlockingForApproval(t, ["critical", "major", "minor", "info"])).toBe(false);
    expect(countThreads([t])).toMatchObject({ openFindings: 0, open: 0, notes: 1 });
  });
});

describe("性質を保存していない行（移行しない）は今までと同じ", () => {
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
  const legacy: ThreadKind[] = ["correction", "question"];

  it("修正提案・質問は指摘として読み、校了・持ち越し・理由の判定が変わらない", () => {
    for (const kind of legacy)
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
  it("種別 discussion は相談、decision（外部の確認の記録）はメッセージとして読む", () => {
    expect(natureOf(makeThread({ kind: "discussion" }))).toBe("discussion");
    expect(natureOf(makeThread({ kind: "decision" }))).toBe("note");
  });
  it("自動校正の指摘は、保存した値に依らずいつも指摘", () => {
    expect(natureOf(makeThread({ origin: bot, nature: "note" }))).toBe("finding");
  });
});

describe("あいさつ・お礼・ほめ言葉だけの短い本文を、規則でメッセージにする", () => {
  it.each([
    "おつかれさま",
    "おつかれさまです！",
    "お疲れ様です",
    "お疲れさまでした🙏",
    "ありがとう",
    "ありがとうございます！！",
    "ありがとー",
    "本当にありがとうございました。",
    "いいね👍",
    "いいですね〜",
    "とても素敵です✨",
    "ステキ！",
    "おつかれさまです！素敵ですね✨",
    "  最高です!  ",
  ])("%s はメッセージ", (body) => {
    expect(suggestNatureByRule(body)).toBe("note");
  });

  it.each([
    ["空", ""],
    ["絵文字だけ", "❌"],
    ["質問", "いいですね？"],
    ["質問（半角）", "ありがとう?"],
    ["依頼が続く", "ありがとうございます。日付を直してください"],
    ["指摘が続く", "お疲れ様です。3ページ目の日付が違います"],
    ["逆接", "素敵ですが、色が薄いです"],
    ["表記の修正（かぎ括弧と矢印）", "「ありがとう」→「有難う」"],
    ["表記の修正（かぎ括弧だけ）", "「ありがとう」「有難う」"],
    ["語の一部", "最高気温"],
    ["質問の形", "いいですか"],
    ["メンション付き", "@広報 ありがとう"],
    ["長い本文", `ありがとう${"！".repeat(40)}`],
    ["ほかの語", "いいね、でもフォントは変えたい"],
  ])("%s は決めない", (_label, body) => {
    expect(suggestNatureByRule(body)).toBeNull();
  });
});

describe("投稿したときの性質", () => {
  it("規則で決まれば rule、決まらなければ種別から読んだ性質のまま未判定（default）", () => {
    expect(initialNature("correction", "おつかれさまです")).toEqual({
      nature: "note",
      natureSource: "rule",
    });
    expect(initialNature("correction", "誤字です")).toEqual({
      nature: "finding",
      natureSource: "default",
    });
  });
  it("規則を切ると、あいさつも指摘のまま（今までと同じ）", () => {
    expect(
      initialNature("correction", "おつかれさまです", {
        ruleBased: false,
        ai: false,
        aiMinConfidence: 0.8,
      }),
    ).toEqual({ nature: "finding", natureSource: "default" });
  });
});

describe("人が性質を直す", () => {
  it("採否が決まる前は直せて、人が決めた印（user）が付く", () => {
    for (const resolution of ["open", "acknowledged"] as const)
      expect(changeNature(note({ resolution }), "finding")).toMatchObject({
        nature: "finding",
        natureSource: "user",
      });
  });
  it("採否が決まった後・自動校正の指摘・削除したものは直せない", () => {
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
  });
});

describe("性質を直せる人（画面の操作を出すか）", () => {
  it("投稿者本人か採否判断者で、校了前・採否が決まる前だけ", () => {
    const t = note();
    expect(canChangeNature(t, { isAuthor: true, canDecide: false }, "active")).toBe(true);
    expect(canChangeNature(t, { isAuthor: false, canDecide: true }, "active")).toBe(true);
    expect(canChangeNature(t, { isAuthor: false, canDecide: false }, "active")).toBe(false);
    expect(canChangeNature(t, { isAuthor: true, canDecide: true }, "finalized")).toBe(false);
    expect(
      canChangeNature(
        finding({ resolution: "resolved" }),
        { isAuthor: true, canDecide: true },
        "active",
      ),
    ).toBe(false);
  });
});

describe("画面に渡す性質と操作", () => {
  it("メッセージには採否の操作を出さず、相談は理由なしで不採用・持ち越しにできる", () => {
    const decider = { isAuthor: false, canDecide: true };
    expect(presentNature(note(), decider, "active")).toMatchObject({
      nature: "note",
      natureSource: "rule",
      canDecide: false,
      canChangeNature: true,
    });
    expect(presentNature(discussion(), decider, "active")).toMatchObject({
      canDecide: true,
      reasonRequired: false,
    });
    expect(presentNature(makeThread(), decider, "active")).toMatchObject({
      nature: "finding",
      natureSource: "default",
      canDecide: true,
      reasonRequired: true,
    });
    expect(presentNature(makeThread(), decider, "finalized").canDecide).toBe(false);
  });
});

describe("AI に判定させる対象", () => {
  it("未判定の指摘で、本文が空でなく上限以内のときだけ", () => {
    expect(needsAiNature(finding(), "どう思いますか")).toBe(true);
    expect(needsAiNature(finding(), "")).toBe(false);
    expect(needsAiNature(finding(), "あ".repeat(NATURE_AI_MAX_CHARS + 1))).toBe(false);
    expect(needsAiNature(note(), "x")).toBe(false);
    expect(needsAiNature(makeThread({ origin: bot }), "x")).toBe(false);
    expect(needsAiNature(makeThread({ kind: "decision" }), "x")).toBe(false);
    expect(
      needsAiNature(finding(), "x", { ruleBased: true, ai: false, aiMinConfidence: 0.8 }),
    ).toBe(false);
  });
});

describe("AI の判定を当てる", () => {
  it("未判定で確信度が下限以上なら当てる。もう一度当てても変わらない", () => {
    const applied = applyAiNature(finding(), { nature: "note", confidence: 0.9 });
    expect(applied).toMatchObject({ nature: "note", natureSource: "ai" });
    expect(applyAiNature(applied!, { nature: "discussion", confidence: 0.99 })).toBeNull();
  });
  it("確信度が低い・範囲外・知らない性質は当てない", () => {
    for (const confidence of [0.79, -1, 1.5, Number.NaN])
      expect(applyAiNature(finding(), { nature: "note", confidence })).toBeNull();
    expect(applyAiNature(finding(), { nature: "praise", confidence: 0.9 })).toBeNull();
  });
  it("規則・人が決めたもの、採否が決まったもの、AI を切った設定では当てない", () => {
    const s = { nature: "finding", confidence: 1 };
    expect(applyAiNature(note({ natureSource: "rule" }), s)).toBeNull();
    expect(applyAiNature(note({ natureSource: "user" }), s)).toBeNull();
    expect(
      applyAiNature(finding({ resolution: "accepted" }), { nature: "note", confidence: 1 }),
    ).toBeNull();
    expect(
      applyAiNature(
        finding(),
        { nature: "note", confidence: 1 },
        { ruleBased: true, ai: false, aiMinConfidence: 0.8 },
      ),
    ).toBeNull();
  });
});

describe("件数（画面）", () => {
  it("未対応の指摘の件数は、校了の判定が止めるものと同じ", () => {
    const threads = [
      finding({ id: "a" }),
      finding({ id: "b", resolution: "accepted" }),
      finding({ id: "c", severity: "minor" }),
      finding({ id: "d", resolution: "resolved" }),
      discussion({ id: "e" }),
      note({ id: "f" }),
      makeThread({ id: "g", origin: bot, severity: "minor" }),
      finding({ id: "h", deletedAt: T0 }),
    ];
    const counts = countThreads(threads);
    expect(counts).toEqual({
      open: 5,
      openFindings: 2,
      openDiscussions: 1,
      notes: 1,
      resolved: 1,
      bot: 1,
    });
    const live = threads.filter((t) => t.deletedAt === undefined);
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
      expect(blockingIds).toHaveLength(counts.openFindings);
    }
  });
  it("メッセージだけなら理由なしで校了できる", () => {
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
  it("相談を持ち越すと、次版でも相談", () => {
    const { target } = planCarryForward(discussion(), "rev2", T0);
    expect(target).toMatchObject({ nature: "discussion", natureSource: "rule" });
  });
});
