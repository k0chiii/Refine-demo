import type { ApprovalEvent } from "../approval/ApprovalPolicy.ts";
import { type AiPolicy, aiBlockReason } from "../notation/aiAssist.ts";
import { DomainError } from "../shared/DomainError.ts";
import type { Instant } from "../shared/time.ts";
import type { Work, WorkLifecycle } from "../work/Work.ts";
import type { LatestReply } from "./activity.ts";
import { isPlainInlineBody } from "./body.ts";
import type { CommentThread, Resolution } from "./CommentThread.ts";

/**
 * コメントの性質（利用者決定 2026-12-05）。書く人は分類しない（コメントにタグを付けない運用）。
 * 規則と、設定していれば AI が決め、投稿者と採否判断者が直せる。決まっていないものは指摘のまま。
 */
export const commentNatures = ["finding", "discussion", "note"] as const;
export type CommentNature = (typeof commentNatures)[number];

/** 性質を決めたもの。default=未判定（指摘のまま）、rule=規則、ai=AI、user=人が直した */
export const natureSources = ["default", "rule", "ai", "user"] as const;
export type NatureSource = (typeof natureSources)[number];

export interface NatureRule {
  /** 採否: required=要る、optional=してもよい、none=採否の対象外（操作を出さない） */
  decision: "required" | "optional" | "none";
  /** 不採用・持ち越しに理由が要るか */
  reasonOnDecline: boolean;
  /** 次版へ持ち越す候補になる採否の状態 */
  carryWhile: readonly Resolution[];
  /**
   * 校了を止めうるか（止めるかは重大度のポリシーで決まる）。画面の「未対応の指摘」の件数も
   * この判定（isBlockingForApproval）をそのまま数える。校了の判定と件数が食い違わないよう列を分けない。
   */
  canBlockFinalization: boolean;
}

/** 性質ごとの扱い。採否・理由・持ち越し・校了・件数はこの表だけを読む */
export const natureRules: Readonly<Record<CommentNature, NatureRule>> = {
  finding: {
    decision: "required",
    reasonOnDecline: true,
    carryWhile: ["open", "acknowledged", "accepted", "deferred"],
    canBlockFinalization: true,
  },
  // 未解決の間と、持ち越し（deferred）を選んだときだけ次版へ
  discussion: {
    decision: "optional",
    reasonOnDecline: false,
    carryWhile: ["open", "acknowledged", "deferred"],
    canBlockFinalization: false,
  },
  note: { decision: "none", reasonOnDecline: false, carryWhile: [], canBlockFinalization: false },
};

/**
 * スレッドの性質。保存した値が無い行（この変更より前の行。移行しない）は種別から読む:
 * discussion → 相談、それ以外 → 指摘。decision（外部での議論の結果の記録）も指摘で、重大度 info なので
 * 今までどおり校了を止めず、持ち越せる。自動校正の指摘はいつも指摘。
 */
export function natureOf(t: Pick<CommentThread, "kind" | "nature" | "origin">): CommentNature {
  if (t.origin) return "finding";
  if (t.nature) return t.nature;
  return t.kind === "discussion" ? "discussion" : "finding";
}

/**
 * コメントの性質を決める段の設定。相談・メッセージを校了の判定から外すかは D6（未確定）で、
 * 利用者の依頼（2026-12-05）でこれを既定にした。ruleBased と ai を切れば、すべて指摘のまま（今までと同じ）になる。
 */
export interface CommentNaturePolicy {
  /** 規則（あいさつ・お礼・ほめ言葉だけの短いコメントをメッセージにする）を使うか */
  ruleBased: boolean;
  /** AI の判定を使うか（送るかどうかは AI の設定・機密区分も見る） */
  ai: boolean;
  /** AI の判定を採る確信度の下限（0〜1） */
  aiMinConfidence: number;
}

export const defaultCommentNaturePolicy: CommentNaturePolicy = {
  ruleBased: true,
  ai: true,
  aiMinConfidence: 0.8,
};

/** 規則で見る本文の長さの上限（長い本文はあいさつだけでないことが多い） */
const RULE_MAX_CHARS = 40;
/** はっきり好意を表す絵文字（肌の色・異体字・性別の結合を含む） */
const EMOJI = "[🙏👍✨🎉😊🙇👏💯🙌]\\p{Emoji_Modifier}?\\uFE0F?(?:\\u200D[♀♂]\\uFE0F?)?";
const MARK = `(?:[ー!〜♪☆★♡♥。、.,]\\uFE0F?|${EMOJI})`;
/** 語の後ろの飾り。改行は 1 つだけで行頭に空白を置かない（空行と字下げは Markdown の段落・コードになる） */
const DECORATION = `(?:${MARK}|[ \\t]|\\n(?![ \\t\\n]))`;
/** 半角の波は本文の最後だけ（語の間で対になると取り消し線、行頭の 3 つはコードのフェンス） */
const TILDE_TAIL = `(?:(?<!\\s)~+${MARK}*)?`;
const INTENSIFIER = "(?:とても|すごく|本当に|ほんとうに|ほんとに|めっちゃ|大変|たいへん)?";
const PHRASES = [
  "お(?:つかれ|疲れ)(?:さま|様)?(?:です|でした)?",
  "(?:ありがとう?|有難う|有り難う)(?:ござい(?:ます|ました))?",
  "(?:いい|良い|よい)(?:です)?ね",
  "いい感じ(?:です)?ね?",
  "(?:素敵|すてき|ステキ)(?:です)?ね?",
  "最高(?:です)?ね?",
];
const PLEASANTRIES_ONLY = new RegExp(
  `^(?:${EMOJI}|[ \\t])*(?:${INTENSIFIER}(?:${PHRASES.join("|")})${DECORATION}*)+${TILDE_TAIL}$`,
  "u",
);

/**
 * 本文だけから決まる性質（通信しない）。保存したままの本文の全体が文法に合うとき（短く、あいさつ・お礼・ほめ言葉と、
 * その後ろの飾りだけ）はメッセージ、それ以外は null（決めない）。文法に無い文字が 1 つでもあれば決めない
 * （誤ってメッセージにすると本当の指摘が隠れる。記号を取り除いてから残りを見ることはしない）。
 */
export function suggestNatureByRule(body: string): CommentNature | null {
  const text = body.normalize("NFKC").trim();
  if (text.length > RULE_MAX_CHARS) return null;
  return PLEASANTRIES_ONLY.test(text) ? "note" : null;
}

/** 規則で見るもの（スレッドの本文、または返信の本文）。添付・メンションがあれば規則は決めない */
interface RuleInput {
  body: string;
  fileIds?: readonly string[] | undefined;
  mentions?: readonly string[] | undefined;
  mentionGroupIds?: readonly string[] | undefined;
}

function isPleasantryByRule(x: RuleInput, policy: CommentNaturePolicy): boolean {
  return (
    policy.ruleBased &&
    !x.fileIds?.length &&
    !x.mentions?.length &&
    !x.mentionGroupIds?.length &&
    suggestNatureByRule(x.body) === "note"
  );
}

/**
 * 投稿・訂正したときの性質。本文だけから決め、種別（書く人・API が渡す kind）は見ない。
 * 規則で決まればそれ、決まらなければ指摘のまま未判定（default）。添付・メンションがあれば規則は決めない
 * （書き込んだ画像や、人への依頼を見落とさない）。
 */
export function initialNature(
  t: Pick<CommentThread, "body" | "fileIds" | "mentions" | "mentionGroupIds">,
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): { nature: CommentNature; natureSource: NatureSource } {
  return isPleasantryByRule(t, policy)
    ? { nature: "note", natureSource: "rule" }
    : { nature: "finding", natureSource: "default" };
}

/**
 * 返信を見て、自動（規則・AI）で決めた性質を保てるか。規則があいさつ・お礼だけと決めない返信が 1 つでもあれば
 * 指摘（未判定）に戻す（返信の依頼を隠さない）。人が決めた性質と、採否が決まった後はそのまま。
 * 戻した後は AI に送らない（返信があるスレッドは needsAiNature が外す）。
 */
export function natureWithReplies(
  t: CommentThread,
  replies: ReadonlyArray<
    Pick<LatestReply, "body"> &
      Partial<Pick<LatestReply, "fileIds" | "mentionIds" | "mentionGroupIds">>
  >,
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): CommentThread {
  if ((t.natureSource !== "rule" && t.natureSource !== "ai") || !isNatureChangeable(t)) return t;
  const kept = replies.every((r) =>
    isPleasantryByRule(
      {
        body: r.body,
        fileIds: r.fileIds,
        mentions: r.mentionIds,
        mentionGroupIds: r.mentionGroupIds,
      },
      policy,
    ),
  );
  return kept ? t : { ...t, nature: "finding", natureSource: "default" };
}

/** 性質を変えられる状態か: 採否が決まる前（open・acknowledged）で、自動校正の指摘でなく、削除されていない */
export function isNatureChangeable(t: CommentThread): boolean {
  return (
    !t.origin &&
    t.deletedAt === undefined &&
    (t.resolution === "open" || t.resolution === "acknowledged")
  );
}

/**
 * 閲覧者が性質を直せるか（画面の操作を出すか）: 投稿者本人か採否判断者（comment.decide）で、校了前、直せる状態のスレッド。
 * 投稿者・採否判断者かは呼び出し側が認可（isAllowed）で決めて渡す。
 */
export function canChangeNature(
  t: CommentThread,
  who: { isAuthor: boolean; canDecide: boolean },
  lifecycle: WorkLifecycle,
): boolean {
  return (who.isAuthor || who.canDecide) && lifecycle !== "finalized" && isNatureChangeable(t);
}

/**
 * 人が性質を直す。採否が決まった後は変えない（決まった採否と理由を、後から別の性質の規則で読み替えない）。
 */
export function changeNature(t: CommentThread, nature: CommentNature): CommentThread {
  if (!commentNatures.includes(nature) || !isNatureChangeable(t))
    throw new DomainError("comment_nature_locked", { threadId: t.id });
  return { ...t, nature, natureSource: "user" };
}

/** 画面に渡す性質と、閲覧者ができる操作（画面は権限を推測せず、これに従う） */
export interface ThreadNatureView {
  nature: CommentNature;
  natureSource: NatureSource;
  /** 不採用・持ち越しに理由が要るか */
  reasonRequired: boolean;
  /** 採否の操作を出すか（メッセージは採否の対象外） */
  canDecide: boolean;
  canChangeNature: boolean;
}

export function presentNature(
  t: CommentThread,
  who: { isAuthor: boolean; canDecide: boolean },
  lifecycle: WorkLifecycle,
): ThreadNatureView {
  const nature = natureOf(t);
  const rule = natureRules[nature];
  return {
    nature,
    natureSource: t.natureSource ?? "default",
    reasonRequired: rule.reasonOnDecline,
    canDecide: who.canDecide && lifecycle !== "finalized" && rule.decision !== "none",
    canChangeNature: canChangeNature(t, who, lifecycle),
  };
}

/** AI に送る本文の上限。長い本文は送らない（切り詰めると後ろの依頼を見落とすので、指摘のままにする） */
export const NATURE_AI_MAX_CHARS = 1000;

/**
 * 投稿のたびに自動で AI に送ってよい制作物か。人が押す AI 校正（aiBlockReason）より厳しく、
 * 取扱注意は AiPolicy.allowRestricted に依らず送らない。校了後も送らない。
 */
export function mayAutoClassifyWork(
  aiPolicy: AiPolicy,
  work: Pick<Work, "confidentiality" | "lifecycle">,
): boolean {
  return (
    aiBlockReason(aiPolicy, work) === null &&
    work.confidentiality !== "restricted" &&
    work.lifecycle !== "finalized"
  );
}

/**
 * AI に性質を判定させる対象か: 未判定の指摘で、AI に見えるもの（本文）が読む人に見えるものと同じとき。
 * 添付・返信があるもの（返信の数が分からない古い行も）、平文にすると何かを失う本文（isPlainInlineBody）、空・上限を超える本文は送らない。
 * 送ってよい制作物か（AI の設定・機密区分）は呼び出し側が mayAutoClassifyWork で確かめる。
 */
export function needsAiNature(
  t: CommentThread,
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): boolean {
  return (
    policy.ai &&
    (t.natureSource ?? "default") === "default" &&
    natureOf(t) === "finding" &&
    isNatureChangeable(t) &&
    !t.fileIds?.length &&
    t.replyCount === 0 &&
    t.body.trim() !== "" &&
    t.body.length <= NATURE_AI_MAX_CHARS &&
    isPlainInlineBody(t.body, t.bodyFormat)
  );
}

/** AI の判定と、送ったもの（本文の版＝訂正の回数、送った本文＝保存したままの本文、送った時刻） */
export interface AiNatureSuggestion {
  nature: string;
  confidence: number;
  editCount: number;
  text: string;
  sentAt: Instant;
}

/** 送る本文の版（訂正の回数）。判定を当てるときと、同じ版を二度送らないための目印に使う */
export function natureAiVersion(t: Pick<CommentThread, "editCount">): number {
  return t.editCount ?? 0;
}

/**
 * AI の判定を当てる。いまも送る対象（needsAiNature）で、確信度が下限以上のときだけ。規則・人が決めたものは上書きしない。
 * 送った後に本文が訂正された・返信が付いた（古い本文への判定）、校了の宣言・校了・差し戻しがあった（校了者が見た性質を
 * 後から変えない）ときは当てない。当てないときは null（同じ判定を何度当てても変わらない）。
 */
export function applyAiNature(
  t: CommentThread,
  suggestion: AiNatureSuggestion,
  approvals: ReadonlyArray<Pick<ApprovalEvent, "action" | "createdAt">>,
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): CommentThread | null {
  const nature = suggestion.nature as CommentNature;
  if (!commentNatures.includes(nature) || !needsAiNature(t, policy)) return null;
  if (natureAiVersion(t) !== suggestion.editCount || t.body !== suggestion.text) return null;
  if (approvals.some((e) => e.createdAt >= suggestion.sentAt)) return null;
  const c = suggestion.confidence;
  if (!(c >= policy.aiMinConfidence && c <= 1)) return null;
  return { ...t, nature, natureSource: "ai" };
}
