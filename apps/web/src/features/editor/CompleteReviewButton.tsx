import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { useMutation } from "convex/react";
import { useState } from "react";
import { newRequestId, useAction } from "@/lib/useAction";
import { Field, TextArea } from "@/ui/Field";
import { M3eDialog } from "@/ui/LazyDialog";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";

/**
 * 校正者の「校正を完了」（アプリバーの主ボタン）。押すとダイアログで、任意のメッセージを添えて完了する。
 * メッセージは位置なしのコメントとして投稿する（見える人・通知は位置なしのコメントと同じ。利用者回答 2026-12-07）。
 * コメントできない版（締切後など）ではダイアログを出さずにそのまま完了する
 */
export function CompleteReviewButton({
  revisionId,
  canComment,
}: {
  revisionId: string;
  canComment: boolean;
}) {
  const complete = useMutation(api.reviews.complete);
  const post = useMutation(api.comments.post);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  // 完了に失敗して押し直しても、同じメッセージを二重に投稿しない
  const [requestId, setRequestId] = useState(newRequestId);
  const doComplete = useAction(async () => {
    const body = message.trim();
    if (body)
      // 投稿者は分類しない（位置なしのコメントの投稿と同じ。あいさつは規則でお疲れ様になる）
      await post({
        revisionId: revisionId as Id<"revisions">,
        body,
        bodyFormat: "markdown",
        kind: "correction",
        severity: "major",
        requestId,
      });
    await complete({ revisionId: revisionId as Id<"revisions"> });
    setOpen(false);
    setMessage("");
    setRequestId(newRequestId());
  });
  return (
    <>
      {/* 校正者の「いまやる 1 つ」は文字付きの filled（アイコンだけでは弱い。M3 Usability。§35 A-20。利用者決定 2026-10-15） */}
      <M3eButton
        variant="filled"
        className="appbar-primary ws__complete"
        disabled={doComplete.pending}
        onClick={() => (canComment ? setOpen(true) : void doComplete.run())}
      >
        <M3eIcon slot="icon" name="task_alt" />
        校正を完了
      </M3eButton>
      <M3eDialog open={open} onClosed={() => setOpen(false)} closeLabel="閉じる">
        <span slot="header">校正を完了</span>
        <div className="dialog-body">
          <Field label="メッセージ（任意）" hint="位置なしのコメントとして投稿します">
            <TextArea
              className="complete-review__message"
              value={message}
              rows={2}
              onChange={(e) => setMessage(e.target.value)}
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
            完了
          </M3eButton>
        </div>
      </M3eDialog>
    </>
  );
}
