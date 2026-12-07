import { defaultSubmissionPolicy, type SubmissionPolicy } from "../revision/SubmissionPolicy.ts";
import { DomainError } from "../shared/DomainError.ts";
import { hasOrgPermission, orgPermissions } from "./OrgPermission.ts";
import { isApproverOf } from "../work/approvers.ts";
import type { Work } from "../work/Work.ts";
import {
  effectivePermission,
  overridesAllPermissions,
  permissionIncludes,
  type PermissionLevel,
  type Principal,
  type WorkPermissionGrant,
} from "./Permission.ts";

/**
 * 操作権限の最小モデル（§7.2）。
 * 職責（制作者・校了者・主管）と ACL（管理者が付与）を合成して判定する。システム管理者はすべて通る（{@link overridesAllPermissions}）。
 * UI の非表示や署名付き URL は認可の代替にならない。すべてサーバー側でこの関数を通す。
 */
export type WorkAction =
  | "work.view"
  | "work.edit"
  | "revision.submit"
  | "comment.post"
  | "comment.reply"
  | "review.participate"
  | "comment.decide"
  /** コメントを解決で閉じる（採否のうち「解決」だけ）。採否を決められる人に加えて校了者（利用者指示 2026-11-06） */
  | "comment.resolve"
  /** コメントの性質（お疲れ様・校正）を直す。制作者・統括・校了者（とシステム管理者）。利用者決定 2026-12-07 */
  | "comment.classify"
  | "review.assign"
  | "work.finalize"
  | "work.reopen"
  | "work.cancel"
  | "approval.confirm"
  | "acl.manage"
  | "audit.view";

export interface AuthorizationContext {
  work: Work;
  grants: readonly WorkPermissionGrant[];
  principal: Principal;
  /** 版の提出のポリシー（省略すると {@link defaultSubmissionPolicy}。ここでは代理提出だけを見る） */
  submissionPolicy?: SubmissionPolicy;
}

export interface WorkRoles {
  isCreator: boolean;
  isApprover: boolean;
  isManager: boolean;
}

export function rolesOf(work: Work, principal: Principal): WorkRoles {
  return {
    isCreator: work.creatorIds.includes(principal.userId),
    isApprover: isApproverOf(work, principal.userId),
    isManager: work.managerIds.includes(principal.userId),
  };
}

function hasLevel(ctx: AuthorizationContext, required: PermissionLevel): boolean {
  const level = effectivePermission(ctx.grants, ctx.principal);
  return level !== null && permissionIncludes(level, required);
}

/** 制作物に付いている担当（主管担当・制作担当・関係担当）の ID。重なりは除く */
export function workTeamIdsOf(
  work: Pick<Work, "ownerTeamId" | "productionTeamIds" | "relatedTeamIds">,
): string[] {
  return Array.from(
    new Set([
      ...(work.ownerTeamId ? [work.ownerTeamId] : []),
      ...work.productionTeamIds,
      ...work.relatedTeamIds,
    ]),
  );
}

/**
 * 職責ではないが制作物に関わる人か: 関係者（stakeholderIds）、または主管担当・制作担当・関係担当に所属する人。
 * 利用者決定 2026-10-17「（閲覧権限は）自動でつける」。閲覧にだけ効き、ほかの操作の権限にはならない。
 */
export function isInvolvedInWork(
  work: Pick<Work, "stakeholderIds" | "ownerTeamId" | "productionTeamIds" | "relatedTeamIds">,
  principal: Principal,
): boolean {
  if (work.stakeholderIds?.includes(principal.userId)) return true;
  const teamIds = principal.teamIds;
  if (!teamIds || teamIds.length === 0) return false;
  return workTeamIdsOf(work).some((id) => teamIds.includes(id));
}

/** @deprecated 105A: サインインした委員はすべての制作物を見られる。メンション候補の分岐用に常に true */
export function allMembersCanView(_work?: Pick<Work, never>): boolean {
  return true;
}

/**
 * 制作物を見られるか（一覧・検索・メタ情報・通知の本文・FB の制作物へのリンクの可否はこれで決める）。
 * 105A: 機密区分を廃止し、サインインした委員はすべて見られる（未認証は API 層で拒否）。
 */
export function canViewWork(_ctx: AuthorizationContext): boolean {
  return true;
}

/**
 * 統括・校了者として、制作者の代わりに版を出すか（代理提出。SubmissionPolicy.proxySubmission に挙げた職責だけ）。
 * 制作者と edit 以上の ACL がある人・システム管理者は本人として出すので、代理提出にはならない
 */
export function isProxySubmitter(ctx: AuthorizationContext): boolean {
  if (overridesAllPermissions(ctx.principal)) return false;
  const roles = rolesOf(ctx.work, ctx.principal);
  const proxyRoles = (ctx.submissionPolicy ?? defaultSubmissionPolicy).proxySubmission;
  return (
    ((proxyRoles.includes("manager") && roles.isManager) ||
      (proxyRoles.includes("approver") && roles.isApprover)) &&
    !roles.isCreator &&
    !hasLevel(ctx, "edit")
  );
}

/**
 * 専門確認を完了できる立場か: 校正に参加できる人（review.participate）か、その版に校正者として割り当てられた人。
 * 利用者決定 2026-12-07「校正自体に権限は設けたくない」。担当外の確認を完了できるかは completeCheck が決める
 */
export function canCompleteChecks(ctx: AuthorizationContext, assignedToRevision: boolean): boolean {
  return assignedToRevision || isAllowed("review.participate", ctx);
}

export function isAllowed(action: WorkAction, ctx: AuthorizationContext): boolean {
  if (overridesAllPermissions(ctx.principal)) return true;
  const roles = rolesOf(ctx.work, ctx.principal);
  switch (action) {
    case "work.view":
      return canViewWork(ctx);
    case "work.edit":
      return roles.isManager || hasLevel(ctx, "manage");
    case "revision.submit":
      return roles.isCreator || hasLevel(ctx, "edit") || isProxySubmitter(ctx);
    case "comment.post":
      return canViewWork(ctx);
    case "comment.reply":
      return canViewWork(ctx);
    case "review.participate":
      return roles.isCreator || roles.isApprover || roles.isManager || hasLevel(ctx, "review");
    case "comment.decide":
      return roles.isCreator || hasLevel(ctx, "edit");
    case "comment.resolve":
      return roles.isCreator || roles.isApprover || hasLevel(ctx, "edit");
    case "comment.classify":
      return roles.isCreator || roles.isManager || roles.isApprover;
    case "review.assign":
      return roles.isManager || roles.isCreator || hasLevel(ctx, "edit");
    case "work.finalize":
    case "work.reopen":
      return roles.isApprover;
    // 中止は統括・校了者（とシステム管理者）だけ。ACL の manage では中止できない（利用者指示 2026-11-05）
    case "work.cancel":
      return roles.isManager || roles.isApprover;
    case "approval.confirm":
      return roles.isCreator || roles.isApprover || roles.isManager || hasLevel(ctx, "review");
    case "acl.manage":
      return false;
    case "audit.view":
      return roles.isManager || roles.isApprover;
  }
}

/** 校正者の名簿を決められるか。作品の review.assign（主管・制作者・edit）か、組織権限 reviews:assign。 */
export function mayAssignReviewers(ctx: AuthorizationContext): boolean {
  return (
    isAllowed("review.assign", ctx) || hasOrgPermission(ctx.principal, orgPermissions.reviewsAssign)
  );
}

export function requireAllowed(action: WorkAction, ctx: AuthorizationContext): void {
  if (!isAllowed(action, ctx)) {
    throw new DomainError(action === "acl.manage" ? "acl_requires_system_admin" : "forbidden", {
      action,
      workId: ctx.work.id,
    });
  }
}
