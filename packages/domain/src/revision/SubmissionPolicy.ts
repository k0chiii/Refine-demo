import { DomainError } from "../shared/DomainError.ts";
import { checklistFor } from "../work/metadata.ts";
import type { Work } from "../work/Work.ts";
import { isGraphicMediaType, isSourceFormatFile } from "./graphicFiles.ts";
import type { Revision, RevisionKind } from "./Revision.ts";

/** 制作者の代わりに版を出せる（代理提出できる）職責 */
export type ProxySubmitterRole = "manager" | "approver";

/**
 * 版の提出の条件（制度の承認待ち。代理提出は D2 に関わる）。ApprovalPolicy と同じく値として外出しし、
 * 既定は今の扱い（条件はどれも求めない。代理提出は統括・校了者。利用者決定 2026-12-07）。切り替えるときはこの値だけを変える。
 */
export interface SubmissionPolicy {
  /** 第2版から（通常版がすでにあるとき）変更点を必須にするか */
  requireChangeSummaryFromSecondRevision: boolean;
  /** 提出前の確認（セルフチェック）をすべて付けないと出せないか */
  requireSelfCheck: boolean;
  /** グラフィック制作物で元データ（Illustrator・InDesign の原本）を必須にするか */
  requireSourceData: boolean;
  /**
   * 制作者の代わりに版を出せる（代理提出。理由は必須）その制作物の職責。空なら出せるのは制作者と edit 以上の ACL だけ。
   * ファイル・文章・SNS の投稿・派生処理・AI・共同編集のどの入口にも同じく効く
   */
  proxySubmission: readonly ProxySubmitterRole[];
}

export const defaultSubmissionPolicy: SubmissionPolicy = {
  requireChangeSummaryFromSecondRevision: false,
  requireSelfCheck: false,
  requireSourceData: false,
  proxySubmission: ["manager", "approver"],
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
  /** 制作者の代わりに出すか（{@link isProxySubmitter}） */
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
