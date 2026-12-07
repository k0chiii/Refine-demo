import type { Draft } from "./viewers";

/**
 * 紙面で書きかけのコメントの位置と段階。書いた本文・メンションは composeStore に置く（打つたびに Editor を描き直さない）。
 * 段階は なし → 位置を選んでいる（動画のタイムラインで範囲をなぞっている途中。投稿欄はまだ出さない）→ 書いている → 送っている。
 * 持ち越したコメントの位置を選び直すあいだ（「位置を変更」）は、紙面で選んだ位置をそのコメントの新しい位置にする。
 * 書きかけのコメント（位置と、composeStore の本文）は捨てずに resume に取っておき、終わったら戻す。
 * 書きかけを変えるのは下の出来事だけ
 */
export type DraftState =
  | { kind: "none" }
  | { kind: "picking"; draft: Draft }
  | { kind: "writing"; draft: Draft }
  | { kind: "sending"; draft: Draft }
  /** 持ち越したコメントの新しい位置を選んでいる。draft は動画の範囲をなぞっている途中のもの */
  | { kind: "repositioning"; threadId: string; draft: Draft | null; resume: ResumableDraft }
  /** 選んだ位置で置き直しを送っている */
  | { kind: "repositionSending"; threadId: string; draft: Draft; resume: ResumableDraft };

/** 位置を選び直したあとに戻す書きかけ */
type ResumableDraft = Extract<DraftState, { kind: "none" | "picking" | "writing" }>;

export type DraftEvent =
  /** 紙面・プレビューで位置を選んだ（位置なしのコメントを始めたときも） */
  | { type: "placed"; draft: Draft }
  /** ビューアが選択を外した（書いた文字は残す） */
  | { type: "cleared" }
  /** 取り消した（投稿欄の取消、空のまま Esc、添付の切り替え、比較の開始・終了。位置の選び直しの取消も） */
  | { type: "cancelled" }
  /** 紙面に出す添付が替わった */
  | { type: "artifactChanged" }
  /** 表示する版が替わった */
  | { type: "revisionChanged" }
  | { type: "sendStarted" }
  | { type: "sent" }
  | { type: "sendFailed" }
  /** 持ち越したコメントの位置を選び直し始めた（スレッドのメニューの「位置を変更」） */
  | { type: "repositionStarted"; threadId: string }
  | { type: "repositioned" }
  | { type: "repositionFailed" };

export const noDraft: DraftState = { kind: "none" };

/** 置き直しに使える位置（PDF・画像の範囲とピン、動画の時点・範囲）。位置なし・SNS 投稿のプレビュー・文章・Web・Figma は使わない */
const placeable = (d: Draft) =>
  !d.free && !d.anchor && (d.rect !== undefined || d.point !== undefined || d.time !== undefined);

export function draftReducer(state: DraftState, event: DraftEvent): DraftState {
  if (state.kind === "repositioning" || state.kind === "repositionSending")
    return repositionReducer(state, event);
  switch (event.type) {
    case "placed":
      if (state.kind !== "none" && state.draft === event.draft) return state;
      return event.draft.marking
        ? { kind: "picking", draft: event.draft }
        : { kind: "writing", draft: event.draft };
    case "cleared":
    case "cancelled":
    case "revisionChanged":
      return state.kind === "none" ? state : noDraft;
    case "sent":
      // 送ったものだけを消す。送っている途中に選び直した位置（書く段・位置を選んでいる段）は残す
      return state.kind === "sending" ? noDraft : state;
    case "artifactChanged":
      // SNS 投稿のプレビューで選んだ位置は、ほかの添付の紙面には投稿欄が出ないので捨てる
      return state.kind !== "none" && state.draft.anchor ? noDraft : state;
    case "sendStarted":
      return state.kind === "writing" ? { kind: "sending", draft: state.draft } : state;
    case "sendFailed":
      return state.kind === "sending" ? { kind: "writing", draft: state.draft } : state;
    case "repositionStarted":
      return state.kind === "sending"
        ? state
        : { kind: "repositioning", threadId: event.threadId, draft: null, resume: state };
    case "repositioned":
    case "repositionFailed":
      return state;
  }
}

function repositionReducer(
  state: Extract<DraftState, { kind: "repositioning" | "repositionSending" }>,
  event: DraftEvent,
): DraftState {
  const choosing = {
    kind: "repositioning",
    threadId: state.threadId,
    resume: state.resume,
  } as const;
  switch (event.type) {
    case "placed":
      if (state.kind === "repositionSending" || !placeable(event.draft)) return state;
      return event.draft.marking
        ? { ...choosing, draft: event.draft }
        : { ...choosing, kind: "repositionSending", draft: event.draft };
    case "cleared":
      return state.kind === "repositioning" ? { ...choosing, draft: null } : state;
    case "cancelled":
      return state.resume;
    case "artifactChanged":
      // 選んでいる紙面が替わったらやめる（ほかの種類の添付の位置では置き直せない）
      return draftReducer(state.resume, event);
    case "revisionChanged":
      return noDraft;
    case "repositionStarted":
      return state.kind === "repositioning" ? { ...state, threadId: event.threadId } : state;
    case "repositioned":
      return state.kind === "repositionSending" ? state.resume : state;
    case "repositionFailed":
      return state.kind === "repositionSending" ? { ...choosing, draft: null } : state;
    case "sendStarted":
    case "sent":
    case "sendFailed":
      return state;
  }
}

/** ビューア・投稿欄に渡す位置（受けたものそのもの）。位置を選び直しているあいだは、なぞっている途中の範囲だけ（投稿欄は出さない） */
export const draftOf = (state: DraftState): Draft | null =>
  state.kind === "none" || state.kind === "repositionSending"
    ? null
    : state.kind === "repositioning"
      ? state.draft?.marking
        ? state.draft
        : null
      : state.draft;

/** 位置を選び直しているコメントと、選んだ位置（送っている途中なら sending） */
export const repositioningOf = (state: DraftState) =>
  state.kind === "repositioning" || state.kind === "repositionSending"
    ? { threadId: state.threadId, draft: state.draft, sending: state.kind === "repositionSending" }
    : null;
