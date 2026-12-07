import { useEffect, useReducer, useState } from "react";
import { createComposeStore } from "@/features/review/composeStore";
import { draftOf, draftReducer, noDraft, repositioningOf } from "./draft";
import type { Draft } from "./viewers";

/** 紙面の書きかけのコメント（位置と段階は draft.ts の reducer、本文・メンションは composeStore） */
export function useDraft({
  artifactId,
  setMarksHidden,
}: {
  artifactId: string | null;
  setMarksHidden: (hidden: boolean) => void;
}) {
  const [state, dispatchDraft] = useReducer(draftReducer, noDraft);
  const draft = draftOf(state);
  /** 持ち越したコメントの位置を選び直しているとき、そのコメントと選んだ位置 */
  const repositioning = repositioningOf(state);
  const choosingPlace = repositioning !== null;
  // 投稿欄の書きかけ（本文・メンション）。Editor の state に置かず、投稿欄だけが購読する（1 文字ごとに全体を描き直さない）
  const [composeStore] = useState(createComposeStore);
  // SNS のプレビューで選んだ位置は、他の添付に切り替えたら破棄する（その添付の紙面には投稿欄が出ないため）
  useEffect(() => {
    dispatchDraft({ type: "artifactChanged" });
  }, [artifactId]);
  // 紙面で範囲を選んだだけ（まだ書いていない）なら Esc で選択をやめる。書きかけのコメントは消さない（§35 I-07）。
  // メニュー・ダイアログを閉じる Esc（defaultPrevented）と IME の変換中は何もしない
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
      if (composeStore.get().body.trim()) return;
      dispatchDraft({ type: "cancelled" });
      composeStore.reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [composeStore]);
  // 位置を選び直しているあいだの Esc は、それだけをやめる（書きかけの本文があっても。書きかけはそのまま戻る）。
  // スレッドのパネルを閉じる Esc より先に受け、ほかには渡さない
  useEffect(() => {
    if (!choosingPlace) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      dispatchDraft({ type: "cancelled" });
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [choosingPlace]);
  // コメントを書き始めたら（位置つきの下書きができたら）、隠していた印を出す
  useEffect(() => {
    if (draft && !draft.free) setMarksHidden(false);
  }, [draft]);

  /** 書きかけを取り消す（位置も本文も） */
  const resetCompose = () => {
    dispatchDraft({ type: "cancelled" });
    composeStore.reset();
  };
  /** ビューアが選んだ位置（null は選択を外した） */
  const setDraft = (d: Draft | null) =>
    dispatchDraft(d ? { type: "placed", draft: d } : { type: "cleared" });
  return { draft, repositioning, dispatchDraft, setDraft, resetCompose, composeStore };
}
