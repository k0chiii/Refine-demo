import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { authoringFor } from "@/features/writing/authoring";
import { formatDeadlineUntil, formatJstShort } from "@/lib/format";
import { UrgentReviewChip } from "@/features/review/UrgentReviewChip";
import { closedReasonLabel, reviewStateLabel } from "@/lib/labels";
import { useAction } from "@/lib/useAction";
import { StatusText } from "@/ui/Chip";
import { Field, TextArea } from "@/ui/Field";
import { M3eDialog } from "@/ui/LazyDialog";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";

export type WorkData = FunctionReturnType<typeof api.works.get>;

/**
 * エディタの引き出し「版」: 履歴、この版を開く、新しい版を提出、誤提出の無効化。
 * 版を比べる入口はアプリバーの「比べる」（features/compare/CompareButton。利用者指示 2026-10-17）。ここには置かない。
 */
export function VersionsTab({
  work,
  currentId,
  canVoid,
  onOpen,
  onSubmit,
  onWrite,
}: {
  work: WorkData;
  currentId: string | null;
  canVoid: boolean;
  onOpen: (r: WorkData["revisions"][number]) => void;
  onSubmit: () => void;
  /** 文章エディタを開く（下書きを書いて版として提出する） */
  onWrite: () => void;
}) {
  const voidRevision = useMutation(api.submissions.voidRevision);
  const [voidDraft, setVoidDraft] = useState<string | null>(null);
  const doVoid = useAction(async () => {
    if (voidDraft === null || !currentId) return;
    await voidRevision({ revisionId: currentId as Id<"revisions">, reason: voidDraft });
    setVoidDraft(null);
  });
  const current = work.revisions.find((r) => r.id === currentId) ?? null;
  const authoring = authoringFor(work.work.mediaType);

  return (
    <div className="versions">
      {work.actions.submit || work.actions.proxySubmit ? (
        <div className="row versions__actions">
          {/* SNS 投稿の版は投稿の編集から出す（本文・画像・記録を 1 つの版にする）。添付のダイアログは出さない */}
          {authoring.only ? (
            <M3eButton variant="filled" className="versions__submit" onClick={onWrite}>
              <M3eIcon slot="icon" name={authoring.icon} />
              新しい版を提出
            </M3eButton>
          ) : (
            <>
              <M3eButton variant="filled" className="versions__submit" onClick={onSubmit}>
                <M3eIcon slot="icon" name="upload_file" />
                新しい版を提出
              </M3eButton>
              {/* 代理提出はファイルの版だけ。文章を書けるのは制作者と edit の ACL のまま */}
              {work.actions.submit ? (
                <M3eButton variant="tonal" onClick={onWrite}>
                  <M3eIcon slot="icon" name={authoring.icon} />
                  {authoring.label}
                </M3eButton>
              ) : null}
            </>
          )}
        </div>
      ) : null}
      {work.revisions.length === 0 ? (
        <p className="muted small">まだ版がありません</p>
      ) : (
        <ul className="versions__list">
          {work.revisions.map((r) => {
            const isCurrent = r.id === currentId;
            return (
              <li
                key={r.id}
                className={`version ${isCurrent ? "version--current" : ""} ${r.reviewState === "void" ? "version--void" : ""}`}
              >
                <div className="version__head">
                  <span className="version__label">
                    {r.label}
                    {work.work.finalRevisionId === r.id ? (
                      <StatusText tone="success" className="ml">
                        校了版
                      </StatusText>
                    ) : null}
                  </span>
                  <span className="spacer" />
                  {isCurrent ? (
                    <span className="meta">表示中</span>
                  ) : r.reviewState !== "void" ? (
                    <M3eButton variant="text" onClick={() => onOpen(r)}>
                      開く
                    </M3eButton>
                  ) : null}
                </div>
                <div className="small muted">
                  {r.reviewState === "open" ? (
                    <>
                      {r.reviewUrgent ? <UrgentReviewChip className="review-urgent-chip" /> : null}
                      {`校正中・校正期日 ${formatDeadlineUntil(r.deadlineAt)}`}
                    </>
                  ) : r.reviewState === "void" ? (
                    reviewStateLabel.void
                  ) : (
                    (closedReasonLabel[r.reviewClosedReason ?? ""] ?? "次版作成中")
                  )}
                  {" · "}
                  {r.submitter?.name}
                  {r.proxyReason !== null ? "（代理提出）" : ""}・{formatJstShort(r.submittedAt)}
                  {r.unresolvedCount > 0 ? `・未対応 ${r.unresolvedCount}` : ""}
                  {r.pendingChecks.length > 0 ? `・専門確認 ${r.pendingChecks.length}` : ""}
                </div>
                {r.proxyReason !== null ? (
                  <div className="small muted">代理提出の理由: {r.proxyReason}</div>
                ) : null}
                {r.changeSummary ? <div className="small">{r.changeSummary}</div> : null}
                {r.focusNotes ? (
                  <div className="small muted">見てほしい観点: {r.focusNotes}</div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {current && canVoid ? (
        <M3eButton variant="text" className="versions__void" onClick={() => setVoidDraft("")}>
          この版を無効化
        </M3eButton>
      ) : null}

      <M3eDialog open={voidDraft !== null} onClosed={() => setVoidDraft(null)} closeLabel="閉じる">
        <span slot="header">誤提出した版を無効化</span>
        <div className="dialog-body">
          <p className="small muted" style={{ margin: 0 }}>
            {current?.label}
            の受付を終了して「無効」にします。添付とコメントは履歴に残り、版番号は欠番になります。
          </p>
          <Field label="理由" required>
            <TextArea
              required
              value={voidDraft ?? ""}
              onChange={(e) => setVoidDraft(e.target.value)}
              placeholder="例: 別の制作物のファイルを提出した"
            />
          </Field>
        </div>
        <div slot="actions" className="row">
          <M3eButton variant="text" onClick={() => setVoidDraft(null)}>
            キャンセル
          </M3eButton>
          <M3eButton
            variant="filled"
            disabled={doVoid.pending || !voidDraft?.trim()}
            onClick={() => void doVoid.run()}
          >
            無効化する
          </M3eButton>
        </div>
      </M3eDialog>
    </div>
  );
}
