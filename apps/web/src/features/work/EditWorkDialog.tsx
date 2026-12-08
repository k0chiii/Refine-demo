import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { workKindOf } from "@mf100/domain";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useState } from "react";
import { useAction } from "@/lib/useAction";
import { M3eDialog } from "@/ui/LazyDialog";
import { M3eButton } from "@m3e/react/button";
import {
  approversFromForm,
  WorkFormFields,
  workFormFromWork,
  workFormReady,
  workFormToFields,
} from "./WorkForm";

type Work = FunctionReturnType<typeof api.works.get>["work"];

/**
 * 制作物の編集（v1 / UC-01 の更新）。職責の変更も含む。楽観的排他（version）で競合を検出する。
 * 項目は登録と同じ（Notion の制作物 DB に揃えた。docs/NOTION_ALIGNMENT.md）。空にした任意の項目は null で消す。
 */
export function EditWorkDialog({
  work,
  open,
  onClose,
  canEditReviewers = false,
}: {
  work: Work;
  open: boolean;
  onClose: () => void;
  /** 校正者を割り当てる権限（works.get の can.editReviewers）。無ければ校正者は見るだけ */
  canEditReviewers?: boolean;
}) {
  const update = useMutation(api.works.update);
  const setReviewers = useMutation(api.reviews.setReviewers);
  const me = useQuery(api.me.me, {});
  // 校了者を決める権限が無い人は、校了者の項目を送らない（変えられないので、見せるだけ）
  const canAssignApprovers = me?.canAssignApprovers === true;
  const [form, setForm] = useState(() => workFormFromWork(work));
  useEffect(() => {
    if (open) setForm(workFormFromWork(work));
  }, [open, work.version]);

  const { run, pending } = useAction(async () => {
    await update({
      workId: work.id as Id<"works">,
      expectedVersion: work.version,
      patch: {
        title: form.title,
        purpose: form.purpose.trim(),
        category: form.category,
        mediaType: form.mediaType as "pdf",
        creatorIds: form.creatorIds,
        ...(canAssignApprovers ? approversFromForm(form) : {}),
        managerIds: form.managerIds,
        notationCategories: form.notationCategories,
        // 主管担当を外すときは空文字（application で「なし」に戻す）
        ownerTeamId: form.ownerTeam[0] ?? "",
        productionTeamIds: form.productionTeamIds,
        relatedTeamIds: form.relatedTeamIds,
        deadlineAt: form.deadlineAt ?? null,
        finishAt: form.finishAt ?? null,
        ...(workKindOf(form.mediaType).socialProfile
          ? { socialProfileId: form.socialProfileId || null }
          : {}),
        ...workFormToFields(form),
      },
    });
    // 校正者は版の割り当て（reviews.setReviewers）なので、変わったときだけ別に保存する
    if (canEditReviewers && !sameIds(form.reviewerIds, work.reviewerIds ?? []))
      await setReviewers({
        workId: work.id as Id<"works">,
        reviewerIds: form.reviewerIds as Id<"users">[],
      });
    onClose();
  });

  return (
    <M3eDialog open={open} onClosed={onClose} closeLabel="閉じる" className="dialog--full">
      <span slot="header">制作物を編集</span>
      <div className="dialog-body work-form">
        <WorkFormFields
          form={form}
          setForm={setForm}
          mode="edit"
          canAssignApprovers={canAssignApprovers}
          canEditReviewers={canEditReviewers}
        />
      </div>
      <div slot="actions" className="row">
        <M3eButton variant="text" onClick={onClose}>
          キャンセル
        </M3eButton>
        <M3eButton
          variant="filled"
          disabled={pending || !workFormReady(form, "edit")}
          onClick={() => void run()}
        >
          保存
        </M3eButton>
      </div>
    </M3eDialog>
  );
}

/**
 * 制作物一覧の行メニュー「編集」から開く編集（利用者 QA 2026-10-24「用途とか後から書きたい」）。
 * 一覧の行には全部の項目が無いので、制作物（works.get）を読んでから同じ編集のダイアログを開く
 */
export function EditWorkById({ workId, onClose }: { workId: string; onClose: () => void }) {
  const data = useQuery(api.works.get, { workId });
  if (!data) return null;
  return (
    <EditWorkDialog
      work={data.work}
      open
      onClose={onClose}
      canEditReviewers={data.can.editReviewers}
    />
  );
}

/** 同じ人の集まりか（順序は問わない） */
function sameIds(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const sb = [...b].sort();
  return [...a].sort().every((id, i) => id === sb[i]);
}
