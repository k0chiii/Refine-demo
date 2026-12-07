import type { Draft } from "./viewers";

/**
 * 紙面で書きかけのコメントの位置と段階。書いた本文・メンションは composeStore に置く（打つたびに Editor を描き直さない）。
 * 段階は なし → 位置を選んでいる（動画のタイムラインで範囲をなぞっている途中。投稿欄はまだ出さない）→ 書いている → 送っている。
 * 書きかけを変えるのは下の出来事だけ
 */
export type DraftState =
  | { kind: "none" }
  | { kind: "picking"; draft: Draft }
  | { kind: "writing"; draft: Draft }
  | { kind: "sending"; draft: Draft };

export type DraftEvent =
  /** 紙面・プレビューで位置を選んだ（位置なしのコメントを始めたときも） */
  | { type: "placed"; draft: Draft }
  /** ビューアが選択を外した（書いた文字は残す） */
  | { type: "cleared" }
  /** 取り消した（投稿欄の取消、空のまま Esc、添付の切り替え、比較の開始・終了） */
  | { type: "cancelled" }
  /** 紙面に出す添付が替わった */
  | { type: "artifactChanged" }
  /** 表示する版が替わった */
  | { type: "revisionChanged" }
  | { type: "sendStarted" }
  | { type: "sent" }
  | { type: "sendFailed" };

export const noDraft: DraftState = { kind: "none" };

export function draftReducer(state: DraftState, event: DraftEvent): DraftState {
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
  }
}

/** ビューア・投稿欄に渡す位置（受けたものそのもの） */
export const draftOf = (state: DraftState): Draft | null =>
  state.kind === "none" ? null : state.draft;
