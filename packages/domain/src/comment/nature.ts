import { DomainError } from "../shared/DomainError.ts";
import type { WorkLifecycle } from "../work/Work.ts";
import type { CommentThread, Resolution, ThreadKind } from "./CommentThread.ts";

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
 * discussion → 相談、decision（外部の確認の記録）→ メッセージ、それ以外 → 指摘（今までと同じ）。
 * 自動校正の指摘はいつも指摘。
 */
export function natureOf(t: Pick<CommentThread, "kind" | "nature" | "origin">): CommentNature {
  if (t.origin) return "finding";
  if (t.nature) return t.nature;
  return natureOfKind(t.kind);
}

function natureOfKind(kind: ThreadKind): CommentNature {
  return kind === "discussion" ? "discussion" : kind === "decision" ? "note" : "finding";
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
/** 取り除いてよい文字（空白・句読点・感嘆符・長音の波・絵文字）。これ以外の記号（？・矢印・かぎ括弧など）があれば判定しない */
const IGNORABLE =
  /[\s。、.,!〜~…・♪☆★♡♥]|\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Variation_Selector}|\u200D/gu;
const INTENSIFIER = "(?:とても|すごく|本当に|ほんとうに|ほんとに|めっちゃ|大変|たいへん)?";
const PHRASES = [
  "お(?:つかれ|疲れ)(?:さま|様)?(?:です|でした)?",
  "(?:ありがと[うー]?|有難う|有り難う)(?:ござい(?:ます|ました))?",
  "(?:いい|良い|よい)(?:です)?ね",
  "いい感じ(?:です)?ね?",
  "(?:素敵|すてき|ステキ)(?:です)?ね?",
  "最高(?:です)?ね?",
];
const ONLY_PLEASANTRIES = new RegExp(`^(?:${INTENSIFIER}(?:${PHRASES.join("|")})ー*)+$`, "u");

/**
 * 本文だけから決まる性質（通信しない）。短く、あいさつ・お礼・ほめ言葉だけの本文はメッセージ、それ以外は null（決めない）。
 * 誤ってメッセージにすると本当の指摘が隠れるので、依頼・質問・修正の手がかり（？・矢印・かぎ括弧・ほかの語）があれば決めない。
 */
export function suggestNatureByRule(body: string): CommentNature | null {
  const text = body.normalize("NFKC").trim();
  if (text === "" || text.length > RULE_MAX_CHARS) return null;
  const core = text.replace(IGNORABLE, "");
  return core !== "" && ONLY_PLEASANTRIES.test(core) ? "note" : null;
}

/** 投稿したときの性質: 種別から読んだ性質（未判定）。規則で決まればそれ */
export function initialNature(
  kind: ThreadKind,
  body: string,
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): { nature: CommentNature; natureSource: NatureSource } {
  const byRule = policy.ruleBased ? suggestNatureByRule(body) : null;
  return byRule
    ? { nature: byRule, natureSource: "rule" }
    : { nature: natureOfKind(kind), natureSource: "default" };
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
 * AI に性質を判定させる対象か: 未判定の指摘で、送る本文（平文）が空でなく上限以内。
 * 送ってよいか（AI の設定・機密区分）は呼び出し側が aiBlockReason で確かめる。
 */
export function needsAiNature(
  t: CommentThread,
  text: string,
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): boolean {
  return (
    policy.ai &&
    (t.natureSource ?? "default") === "default" &&
    natureOf(t) === "finding" &&
    isNatureChangeable(t) &&
    text.trim() !== "" &&
    text.length <= NATURE_AI_MAX_CHARS
  );
}

/**
 * AI の判定を当てる。まだ未判定（default）で、確信度が下限以上、性質を変えられる状態のときだけ。
 * 規則・人が決めたものは上書きしない。当てないときは null（同じ判定を何度当てても変わらない）。
 */
export function applyAiNature(
  t: CommentThread,
  suggestion: { nature: string; confidence: number },
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): CommentThread | null {
  const nature = suggestion.nature as CommentNature;
  if (!policy.ai || !commentNatures.includes(nature)) return null;
  if ((t.natureSource ?? "default") !== "default" || !isNatureChangeable(t)) return null;
  const c = suggestion.confidence;
  if (!(c >= policy.aiMinConfidence && c <= 1)) return null;
  return { ...t, nature, natureSource: "ai" };
}
