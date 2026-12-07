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
  canChangeNature,
  changeNature,
  initialNature,
  natureOf,
  natureWithReplies,
  presentNature,
  suggestNatureByRule,
} from "../comment/nature.ts";
import { revisionThreadStatsOf } from "../dashboard/overview.ts";
import type { BotOrigin } from "../notation/autoProofread.ts";
import { makeRevision, makeThread, makeWork, T0 } from "./fixtures.ts";

const code = (c: string) => expect.objectContaining({ code: c });
const blocking: Severity[] = ["critical", "major"];
const finding = (over: Partial<CommentThread> = {}) =>
  makeThread({ nature: "finding", natureSource: "default", replyCount: 0, ...over });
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
    expect(revisionThreadStatsOf([finding()]).openFinding).toBe(1);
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
    expect(revisionThreadStatsOf([t])).toMatchObject({ openFinding: 0, unresolved: 1 });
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
    expect(revisionThreadStatsOf([t])).toMatchObject({ openFinding: 0, unresolved: 0, total: 1 });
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
  // decision は「外部での議論の結果」の記録（重大度 info）。この変更の前と同じく指摘として読む
  const legacy: ThreadKind[] = ["correction", "question", "decision"];

  it("修正提案・質問・外部の記録は指摘として読み、校了・持ち越し・理由の判定が変わらない", () => {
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
  it("種別 discussion は相談、それ以外は decision（外部の確認の記録）も指摘として読む", () => {
    expect(natureOf(makeThread({ kind: "discussion" }))).toBe("discussion");
    expect(natureOf(makeThread({ kind: "decision" }))).toBe("finding");
  });
  it("外部の記録（decision・info）は校了を止めず、持ち越しの候補には出る（この変更の前と同じ）", () => {
    const t = makeThread({ kind: "decision", severity: "info" });
    expect(isBlockingForApproval(t, blocking)).toBe(false);
    expect(isCarryCandidate(t)).toBe(true);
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
    "ありがとう~",
    "いいですね～",
    "お疲れ様です。\nありがとうございます。",
    "🙇‍♀️ありがとうございます",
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
    ["お礼のあとに×の絵文字", "ありがとうございます\n❌"],
    ["好意と決まらない絵文字", "ありがとう⚠️"],
    ["指さしの絵文字", "いいね👉"],
    ["コードのフェンス", "ありがとう\n```日付を直して\n```"],
    ["空のコードブロック", "ありがとう\n```\n```"],
    ["コード", "`ありがとう`"],
    ["引用", "> ありがとう"],
    ["箇条書き", "- ありがとう"],
    ["番号付きの箇条書き", "1. ありがとう"],
    ["見出し", "# ありがとう"],
    ["リンク", "[ありがとう](https://example.com)"],
    ["画像", "![ありがとう](https://example.com/a.png)"],
    ["表", "| ありがとう |"],
    ["HTML", "<b>ありがとう</b>"],
    ["打ち消した記号（Markdown の書き出し）", "いいですね\\~"],
    ["取り消し線", "~~ありがとう~~"],
    ["取り消し線（1 つの波）", "~ありがとう"],
    ["語の間の波（対になると取り消し線）", "いいね~ありがとう~"],
    ["強調", "*ありがとう*"],
    ["行頭の波 3 つ（コードのフェンス）", "ありがとう\n~~~"],
    ["空行と字下げ（コードのブロック）", "ありがとう\n\n    ありがとう"],
    ["末尾のバックスラッシュ（改行の打ち消し）", "ありがとう\\"],
  ])("%s は決めない", (_label, body) => {
    expect(suggestNatureByRule(body)).toBeNull();
  });
});

describe("投稿したときの性質", () => {
  it("規則で決まれば rule、決まらなければ指摘のまま未判定（default）", () => {
    expect(initialNature({ body: "おつかれさまです" })).toEqual({
      nature: "note",
      natureSource: "rule",
    });
    expect(initialNature({ body: "誤字です" })).toEqual({
      nature: "finding",
      natureSource: "default",
    });
  });
  it("添付・メンションがあれば、本文があいさつだけでも決めない（画像の書き込みや人への依頼を見落とさない）", () => {
    const undecided = { nature: "finding", natureSource: "default" };
    expect(initialNature({ body: "ありがとう", fileIds: ["f1"] })).toEqual(undecided);
    expect(initialNature({ body: "ありがとう", mentions: ["creator"] })).toEqual(undecided);
    expect(initialNature({ body: "ありがとう", mentionGroupIds: ["g1"] })).toEqual(undecided);
    expect(initialNature({ body: "ありがとう", fileIds: [], mentions: [] })).toMatchObject({
      nature: "note",
    });
  });
  it("規則を切ると、あいさつも指摘のまま（今までと同じ）", () => {
    expect(initialNature({ body: "おつかれさまです" }, { ruleBased: false })).toEqual({
      nature: "finding",
      natureSource: "default",
    });
  });
});

describe("本文を訂正したときの性質", () => {
  const edit = (t: CommentThread, body: string) => editThreadBody(t, t.authorId, body, "markdown");
  it("規則でメッセージにしたものを依頼に直すと、指摘（未判定）に戻る", () => {
    const after = edit(note({ body: "ありがとう" }), "日付を直してください");
    expect(after).toMatchObject({ nature: "finding", natureSource: "default", editCount: 1 });
    expect(isBlockingForApproval(after, blocking)).toBe(true);
    expect(isCarryCandidate(after)).toBe(true);
  });
  it("規則で決めた相談も、訂正した本文で決め直す", () => {
    const byRule = discussion({ body: "どう思いますか" });
    expect(edit(byRule, "日付を直して")).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
    expect(edit(byRule, "ありがとう")).toMatchObject({ nature: "note", natureSource: "rule" });
  });
  it("未判定の指摘も、投稿と同じく訂正した本文で決める", () => {
    expect(edit(finding({ body: "誤字" }), "ありがとう")).toMatchObject({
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
  it("性質を保存していない古い行も、訂正した本文で決めて保存する", () => {
    const legacy = makeThread({ kind: "discussion", severity: "major" });
    expect(legacy.nature).toBeUndefined();
    const after = edit(legacy, "日付を直してください");
    expect(after).toMatchObject({ nature: "finding", natureSource: "default" });
    expect(isBlockingForApproval(after, blocking)).toBe(true);
    expect(edit(legacy, "ありがとう")).toMatchObject({ nature: "note", natureSource: "rule" });
  });
  it("本文が変わらなければ決め直さない", () => {
    const byRule = discussion({ body: "どう思いますか" });
    expect(edit(byRule, "どう思いますか")).toMatchObject({
      nature: "discussion",
      natureSource: "rule",
    });
  });
});

describe("返信で自動の性質を見直す", () => {
  const reply = (body: string, over: { fileIds?: string[]; mentionIds?: string[] } = {}) => ({
    body,
    ...over,
  });
  it("規則でメッセージにしたスレッドに依頼の返信が付くと、指摘（未判定）に戻り、校了・持ち越し・件数に入る", () => {
    const after = natureWithReplies(note({ body: "ありがとう", severity: "major" }), [
      reply("日付を直してください"),
    ]);
    expect(after).toMatchObject({ nature: "finding", natureSource: "default" });
    expect(isBlockingForApproval(after, blocking)).toBe(true);
    expect(isCarryCandidate(after)).toBe(true);
    expect(revisionThreadStatsOf([after]).openFinding).toBe(1);
  });
  it("規則で決めた相談も同じく指摘に戻る", () => {
    expect(natureWithReplies(discussion(), [reply("3ページ目も直して")])).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });
  it("返信もあいさつ・お礼だけならそのまま", () => {
    const t = note({ body: "ありがとう" });
    expect(natureWithReplies(t, [reply("ありがとうございます！")])).toEqual(t);
  });
  it("添付・メンションのある返信は、本文があいさつだけでも指摘に戻す", () => {
    const t = note({ body: "ありがとう" });
    for (const over of [{ fileIds: ["f1"] }, { mentionIds: ["creator"] }])
      expect(natureWithReplies(t, [reply("ありがとう", over)])).toMatchObject({
        nature: "finding",
        natureSource: "default",
      });
  });
  it("人が決めた性質はそのまま", () => {
    const t = note({ natureSource: "user" });
    expect(natureWithReplies(t, [reply("日付を直してください")])).toEqual(t);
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

describe("件数（版の件数・制作物の要約）", () => {
  it("未対応の指摘の件数は、校了の判定が止めるものと同じ。メッセージは未解決に数えない", () => {
    const live = [
      finding({ id: "a" }),
      finding({ id: "b", resolution: "accepted" }),
      finding({ id: "c", severity: "minor" }),
      finding({ id: "d", resolution: "resolved" }),
      discussion({ id: "e" }),
      note({ id: "f" }),
      makeThread({ id: "g", origin: bot, severity: "minor" }),
    ];
    const stats = revisionThreadStatsOf(live);
    expect(stats).toEqual({ unresolved: 5, openBot: 1, total: 7, openFinding: 2, autoExcluded: 2 });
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
  it("規則で指摘から外れたものを数える。人が決めたもの・種別から読む古い行は数えない", () => {
    const stats = revisionThreadStatsOf([
      note({ id: "a" }),
      discussion({ id: "b", resolution: "resolved" }),
      note({ id: "d", natureSource: "user" }),
      discussion({ id: "e", natureSource: "user" }),
      makeThread({ id: "h", kind: "discussion" }),
    ]);
    expect(stats.autoExcluded).toBe(2);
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
