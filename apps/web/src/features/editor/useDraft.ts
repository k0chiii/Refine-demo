import { useEffect, useReducer, useState } from "react";
import { setMarkArmed, useMarkArmed } from "@/features/annotation/markArm";
import { createComposeStore } from "@/features/review/composeStore";
import { draftOf, draftReducer, noDraft } from "./draft";
import type { Draft } from "./viewers";

/**
 * 紙面の書きかけのコメント（位置と段階は draft.ts の reducer、本文・メンションは composeStore）。
 * 印を付ける状態（「コメントを追加」の直後。markArm）を戻すのもここ
 */
export function useDraft({
  artifactId,
  canComment,
  setMarksHidden,
}: {
  artifactId: string | null;
  canComment: boolean;
  setMarksHidden: (hidden: boolean) => void;
}) {
  /** 「コメントを追加」を押した直後（次のクリック・ドラッグ 1 回だけ印を付ける。置くか Esc で戻る） */
  const armed = useMarkArmed();
  useEffect(() => () => setMarkArmed(false), []);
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
  // コメントを書き始めたら（位置つきの下書きができたら）印を付ける状態は戻し、隠していた印も出す
  useEffect(() => {
    if (draft && !draft.free) {
      setMarkArmed(false);
      setMarksHidden(false);
    }
  }, [draft]);
  useEffect(() => {
    if (!canComment) setMarkArmed(false);
  }, [canComment]);
  useEffect(() => {
    if (!armed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMarkArmed(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [armed]);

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
