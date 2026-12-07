import { useEffect, useReducer, useState } from "react";
import { createComposeStore } from "@/features/review/composeStore";
import { draftOf, draftReducer, noDraft } from "./draft";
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
  return { draft, dispatchDraft, setDraft, resetCompose, composeStore };
}
