import { DomainError } from "../shared/DomainError.ts";
import { checklistFor } from "../work/metadata.ts";
import type { Work } from "../work/Work.ts";
import { isGraphicMediaType, isSourceFormatFile } from "./graphicFiles.ts";
import type { Revision, RevisionKind } from "./Revision.ts";

/**
 * 版の提出の条件（制度の承認待ち。代理提出は D2 に関わる）。ApprovalPolicy と同じく値として外出しし、
 * 既定は今の扱い（どれも求めない・代理提出なし）。切り替えるときはこの値だけを変える。
 */
export interface SubmissionPolicy {
  /** 第2版から（通常版がすでにあるとき）変更点を必須にするか */
  requireChangeSummaryFromSecondRevision: boolean;
  /** 提出前の確認（セルフチェック）をすべて付けないと出せないか */
  requireSelfCheck: boolean;
  /** グラフィック制作物で元データ（Illustrator・InDesign の原本）を必須にするか */
  requireSourceData: boolean;
  /**
   * 主管が制作者の代わりに版を出せるか（代理提出。理由は必須）。
   * - `off`: 出せるのは制作者と edit 以上の ACL だけ（今の扱い）
   * - `manager`: その制作物の主管も出せる
   */
  proxySubmission: "off" | "manager";
}

export const defaultSubmissionPolicy: SubmissionPolicy = {
  requireChangeSummaryFromSecondRevision: false,
  requireSelfCheck: false,
  requireSourceData: false,
  proxySubmission: "off",
};

/** 満たしていない提出の条件 */
export type SubmissionRequirement =
  | "change_summary"
  | "self_check"
  | "source_data"
  | "proxy_reason";

export interface SubmissionDraft {
  work: Pick<Work, "mediaType" | "genre">;
  kind: RevisionKind;
  /** 制作物のこれまでの版（無効にした版を含む） */
  revisions: readonly Pick<Revision, "kind" | "reviewState">[];
  changeSummary: string;
  selfChecks: readonly string[];
  /** 出すファイルの名前（外部リンクは含めない） */
  fileNames: readonly string[];
  /** 主管が制作者の代わりに出すか（{@link isProxySubmitter}） */
  proxy: boolean;
  proxyReason?: string | undefined;
}

/** 提出がポリシーの条件を満たしているか。満たしていない条件を返す（空なら出せる）。画面とサーバーで同じものを使う */
export function unmetSubmissionRequirements(
  draft: SubmissionDraft,
  policy: SubmissionPolicy = defaultSubmissionPolicy,
): SubmissionRequirement[] {
  const unmet: SubmissionRequirement[] = [];
  const hasStandard = draft.revisions.some(
    (r) => r.kind === "standard" && r.reviewState !== "void",
  );
  if (
    policy.requireChangeSummaryFromSecondRevision &&
    draft.kind === "standard" &&
    hasStandard &&
    draft.changeSummary.trim() === ""
  )
    unmet.push("change_summary");
  if (
    policy.requireSelfCheck &&
    checklistFor(draft.work.genre).some((c) => !draft.selfChecks.includes(c.id))
  )
    unmet.push("self_check");
  if (
    policy.requireSourceData &&
    isGraphicMediaType(draft.work.mediaType) &&
    !draft.fileNames.some(isSourceFormatFile)
  )
    unmet.push("source_data");
  if (draft.proxy && (draft.proxyReason?.trim() ?? "") === "") unmet.push("proxy_reason");
  return unmet;
}

export function assertSubmissionRequirements(draft: SubmissionDraft, policy?: SubmissionPolicy) {
  const unmet = unmetSubmissionRequirements(draft, policy);
  if (unmet.length > 0) throw new DomainError("revision_requirements_unmet", { unmet });
}
