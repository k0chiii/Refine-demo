import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { SHORT_NOTE_MAX } from "@mf100/domain";
import { useMutation } from "convex/react";
import { useState } from "react";
import { useAction } from "@/lib/useAction";
import { Field, TextArea } from "@/ui/Field";
import { M3eDialog } from "@/ui/LazyDialog";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";

/**
 * 校正者の「校正を完了」（アプリバーの主ボタン）。押すとダイアログで、任意の一言（おつかれさまなど）を添えて完了する
 * （計画 R1 2026-12-05。あいさつをコメントのスレッドに書かずに済むように）。一言は「情報」の校正者の一覧に出る
 */
export function CompleteReviewButton({ revisionId }: { revisionId: string }) {
  const complete = useMutation(api.reviews.complete);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const doComplete = useAction(async () => {
    await complete({
      revisionId: revisionId as Id<"revisions">,
      ...(note.trim() ? { note: note.trim() } : {}),
    });
    setOpen(false);
    setNote("");
  });
  return (
    <>
      {/* 校正者の「いまやる 1 つ」は文字付きの filled（アイコンだけでは弱い。M3 Usability。§35 A-20。利用者決定 2026-10-15） */}
      <M3eButton
        variant="filled"
        className="appbar-primary ws__complete"
        disabled={doComplete.pending}
        onClick={() => setOpen(true)}
      >
        <M3eIcon slot="icon" name="task_alt" />
        校正を完了
      </M3eButton>
      <M3eDialog open={open} onClosed={() => setOpen(false)} closeLabel="閉じる">
        <span slot="header">校正を完了</span>
        <div className="dialog-body">
          <Field
            label="メッセージ（任意）"
            hint={`制作者・主管の「情報」に表示します。${SHORT_NOTE_MAX} 文字まで`}
          >
            <TextArea
              className="complete-review__note"
              value={note}
              maxLength={SHORT_NOTE_MAX}
              rows={2}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
        </div>
        <div slot="actions" className="row">
          <M3eButton variant="text" onClick={() => setOpen(false)}>
            キャンセル
          </M3eButton>
          <M3eButton
            variant="filled"
            disabled={doComplete.pending}
            onClick={() => void doComplete.run()}
          >
            完了する
          </M3eButton>
        </div>
      </M3eDialog>
    </>
  );
}
