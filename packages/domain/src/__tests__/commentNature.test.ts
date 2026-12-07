import { describe, expect, it } from "vite-plus/test";
import { evaluateFinalization } from "../approval/ApprovalPolicy.ts";
import { isPlainInlineBody } from "../comment/body.ts";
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
  mayAutoClassifyWork,
  natureOf,
  NATURE_AI_MAX_CHARS,
  natureWithReplies,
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
    expect(
      initialNature(
        { body: "おつかれさまです" },
        { ruleBased: false, ai: false, aiMinConfidence: 0.8 },
      ),
    ).toEqual({ nature: "finding", natureSource: "default" });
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
  it("AI が決めた性質も、訂正した本文で決め直す（AI はもう一度判定する）", () => {
    const byAi = discussion({ body: "どう思いますか", natureSource: "ai" });
    expect(edit(byAi, "日付を直して")).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
    expect(edit(byAi, "ありがとう")).toMatchObject({ nature: "note", natureSource: "rule" });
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
    const byAi = discussion({ body: "どう思いますか", natureSource: "ai" });
    expect(edit(byAi, "どう思いますか")).toMatchObject({
      nature: "discussion",
      natureSource: "ai",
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
    expect(countThreads([after]).openFindings).toBe(1);
  });
  it("AI が決めた相談も同じく指摘に戻る", () => {
    expect(
      natureWithReplies(discussion({ natureSource: "ai" }), [reply("3ページ目も直して")]),
    ).toMatchObject({ nature: "finding", natureSource: "default" });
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

describe("AI に判定させる対象", () => {
  const md = (body: string, over: Partial<CommentThread> = {}) =>
    finding({ body, bodyFormat: "markdown", ...over });
  it("未判定の指摘で、本文が空でなく上限以内のときだけ", () => {
    expect(needsAiNature(md("どう思いますか"))).toBe(true);
    expect(needsAiNature(md(" "))).toBe(false);
    expect(needsAiNature(md("あ".repeat(NATURE_AI_MAX_CHARS + 1)))).toBe(false);
    expect(needsAiNature(note({ body: "x" }))).toBe(false);
    expect(needsAiNature(makeThread({ origin: bot }))).toBe(false);
    expect(needsAiNature(makeThread({ kind: "discussion" }))).toBe(false);
    expect(needsAiNature(md("x"), { ruleBased: true, ai: false, aiMinConfidence: 0.8 })).toBe(
      false,
    );
  });
  it("添付・返信があれば送らない（AI には本文しか見えない）", () => {
    expect(needsAiNature(md("どう思いますか", { fileIds: ["f1"] }))).toBe(false);
    expect(needsAiNature(md("どう思いますか", { replyCount: 1 }))).toBe(false);
  });
  it.each([
    ["字下げしたフェンスに依頼（平文にすると消える）", "ありがとう\n\n    ```日付を直してください"],
    ["字下げしたコード", "ありがとう\n\n    日付を直してください"],
    ["インラインのコード", "ありがとう `日付を直してください`"],
    [
      "文字があいさつで、URL が依頼のリンク",
      "[ありがとう](https://example.com/日付を直してください)",
    ],
    ["HTML のコメント", "ありがとう<!-- 日付を直してください -->"],
  ])("%s は、読む人に見えるものと平文が違うので送らない", (_label, body) => {
    expect(isPlainInlineBody(body, "markdown")).toBe(false);
    expect(needsAiNature(md(body))).toBe(false);
  });
});

describe("平文にしても何も失わない本文", () => {
  it.each([
    "このデザインどう思いますか",
    "表紙の色、どうしましょう。\n青と緑で迷っています",
    "https://example.com を見てください",
  ])("%s は送ってよい", (body) => {
    expect(isPlainInlineBody(body, "markdown")).toBe(true);
  });
  it.each([
    ["フェンス", "```\n日付\n```"],
    ["波のフェンス", "~~~\n日付\n~~~"],
    ["強調", "**日付**を直して"],
    ["斜体", "_日付_を直して"],
    ["取り消し線", "~日付~を直して"],
    ["引用", "> 日付を直して"],
    ["箇条書き", "- 日付を直して"],
    ["箇条書き（+）", "+ 日付を直して"],
    ["番号付き", "1. 日付を直して"],
    ["番号付き（括弧）", "1) 日付を直して"],
    ["見出し", "# 日付"],
    ["見出し（下線）", "日付\n==="],
    ["区切り線", "日付\n---"],
    ["表", "| 日付 | 直す |"],
    ["画像", "![a](https://example.com/a.png)"],
    ["自動リンク", "<https://example.com>"],
    ["打ち消し", "日付を直して\\"],
    ["文字参照", "日付 &lt; 版"],
    ["行頭の空白", "  日付を直して"],
  ])("%s があれば送らない", (_label, body) => {
    expect(isPlainInlineBody(body, "markdown")).toBe(false);
  });
  it("旧来の平文（Markdown として読まない）は、記号があってもそのまま見える", () => {
    expect(isPlainInlineBody("ありがとう\n\n    ```日付を直してください", undefined)).toBe(true);
  });
});

describe("AI の判定を当てる", () => {
  // 送った本文の版（makeThread の本文「誤字」、訂正なし）と送った時刻
  const sent = { editCount: 0, text: "誤字", sentAt: T0 };
  it("未判定で確信度が下限以上なら当てる。もう一度当てても変わらない", () => {
    const applied = applyAiNature(finding(), { nature: "note", confidence: 0.9, ...sent }, []);
    expect(applied).toMatchObject({ nature: "note", natureSource: "ai" });
    expect(
      applyAiNature(applied!, { nature: "discussion", confidence: 0.99, ...sent }, []),
    ).toBeNull();
  });
  it("確信度が低い・範囲外・知らない性質は当てない", () => {
    for (const confidence of [0.79, -1, 1.5, Number.NaN])
      expect(applyAiNature(finding(), { nature: "note", confidence, ...sent }, [])).toBeNull();
    expect(applyAiNature(finding(), { nature: "praise", confidence: 0.9, ...sent }, [])).toBeNull();
  });
  it("規則・人が決めたもの、採否が決まったもの、AI を切った設定では当てない", () => {
    const s = { nature: "finding", confidence: 1, ...sent };
    expect(applyAiNature(note({ natureSource: "rule" }), s, [])).toBeNull();
    expect(applyAiNature(note({ natureSource: "user" }), s, [])).toBeNull();
    expect(
      applyAiNature(finding({ resolution: "accepted" }), { ...s, nature: "note" }, []),
    ).toBeNull();
    expect(
      applyAiNature(finding(), { ...s, nature: "note" }, [], {
        ruleBased: true,
        ai: false,
        aiMinConfidence: 0.8,
      }),
    ).toBeNull();
  });
  it("送った後に本文が訂正されていれば当てない（古い本文への判定）", () => {
    const asked = finding({ body: "この配色はどう思いますか", bodyFormat: "markdown" });
    const s = {
      nature: "discussion",
      confidence: 0.95,
      editCount: 0,
      text: asked.body,
      sentAt: T0,
    };
    const edited = editThreadBody(asked, asked.authorId, "日付を直して", "markdown");
    expect(applyAiNature(edited, s, [])).toBeNull();
    // 版の数が同じでも本文が違えば当てない
    expect(applyAiNature({ ...asked, body: "日付を直して" }, s, [])).toBeNull();
    expect(applyAiNature(asked, s, [])).toMatchObject({ nature: "discussion" });
  });
  it("送った後に返信が付いていれば当てない（AI は返信を見ていない）", () => {
    expect(
      applyAiNature(finding({ replyCount: 1 }), { nature: "note", confidence: 1, ...sent }, []),
    ).toBeNull();
  });
  it("送った後に校了の宣言・校了・差し戻しがあれば当てない（校了者が見た性質を後から変えない）", () => {
    const s = { nature: "note", confidence: 1, ...sent };
    for (const action of ["declared", "finalized", "exception_finalized", "reopened"] as const)
      expect(applyAiNature(finding(), s, [{ action, createdAt: T0 + 1 }])).toBeNull();
    expect(applyAiNature(finding(), s, [{ action: "reopened", createdAt: T0 - 1 }])).toMatchObject({
      nature: "note",
    });
  });
});

describe("自動で AI に送ってよい制作物", () => {
  const on = { enabled: true, allowRestricted: true, maxChars: 20_000 };
  it("取扱注意は、人が押す AI 校正で送ってよい設定（allowRestricted）でも送らない", () => {
    expect(mayAutoClassifyWork(on, makeWork({ confidentiality: "restricted" }))).toBe(false);
    expect(mayAutoClassifyWork(on, makeWork({ confidentiality: "normal" }))).toBe(true);
  });
  it("AI を使わない設定・校了後は送らない", () => {
    expect(mayAutoClassifyWork({ ...on, enabled: false }, makeWork())).toBe(false);
    expect(mayAutoClassifyWork(on, makeWork({ lifecycle: "finalized" }))).toBe(false);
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
      autoExcluded: 2,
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
  it("自動判定（規則・AI）で指摘から外れたものを数える。人が決めたもの・削除したものは数えない", () => {
    const counts = countThreads([
      note({ id: "a" }),
      discussion({ id: "b", natureSource: "ai", resolution: "resolved" }),
      note({ id: "c", natureSource: "ai" }),
      note({ id: "d", natureSource: "user" }),
      discussion({ id: "e", natureSource: "user" }),
      note({ id: "f", deletedAt: T0 }),
      finding({ id: "g", natureSource: "ai" }),
      makeThread({ id: "h", kind: "discussion" }),
    ]);
    expect(counts.autoExcluded).toBe(3);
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
