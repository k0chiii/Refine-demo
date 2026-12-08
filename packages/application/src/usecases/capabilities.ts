import {
  canCompleteChecks,
  canManageGroups,
  canReactToRevision,
  declarationReachesQuorum,
  hasOrgPermission,
  isAllowed,
  isBeforeDeadline,
  isDeadlineReached,
  isProxySubmitter,
  isUnresponded,
  mayAssignReviewers,
  orgPermissions,
  overridesAllPermissions,
  type ApprovalProgress,
  type AuthorizationContext,
  type CommentThread,
  type Instant,
  type Principal,
  type RequiredCheck,
  type ReviewAssignment,
  type ReviewClosedReason,
  type Revision,
  type Work,
  type WorkAction,
} from "@mf100/domain";
import { canChangeCreators } from "./works.ts";

/*
 * 画面に渡す「この人が、いま・ここで〜できるか」の旗はここで組む。権限はドメインの isAllowed が決め、
 * ここでは制作物・版の状態と合わせるだけ。読み込みはしない（呼び出し側が持っているデータを渡す）。
 * Convex と Cloudflare の両方がこの関数を呼ぶ。旗は操作を出すかの目安で、認可は各ユースケースが確かめ直す。
 */

/** 新しいコメントを投稿できない理由（画面が説明に使う） */
export type CommentBlockedReason =
  | "finalized"
  | ReviewClosedReason
  | "closed"
  | "not_latest"
  | "forbidden";

export interface RevisionCapabilityInput extends AuthorizationContext {
  revision: Pick<Revision, "id" | "reviewState" | "reviewClosedReason" | "deadlineAt">;
  /** 制作物でいま受付中の版（無ければ null） */
  acceptingRevisionId: string | null;
  /** 閲覧している人のこの版の割当（無ければ null） */
  myAssignment: Pick<ReviewAssignment, "state"> | null;
  now: Instant;
}

/** 校正画面（revisions.get）の操作可否と、新しいコメントを投稿できない理由 */
export function revisionCapabilities(input: RevisionCapabilityInput) {
  const { work, revision, now } = input;
  const allowed = (action: WorkAction) => isAllowed(action, input);
  const notFinalized = work.lifecycle !== "finalized";
  const isAcceptingOne = input.acceptingRevisionId === revision.id;
  const comment =
    allowed("comment.post") &&
    notFinalized &&
    isAcceptingOne &&
    isBeforeDeadline(now, revision.deadlineAt);
  const commentBlockedReason: CommentBlockedReason | null = comment
    ? null
    : !notFinalized
      ? "finalized"
      : revision.reviewState !== "open"
        ? (revision.reviewClosedReason ?? "closed")
        : isDeadlineReached(now, revision.deadlineAt)
          ? "deadline"
          : !isAcceptingOne
            ? "not_latest"
            : "forbidden";
  return {
    can: {
      comment,
      decide: allowed("comment.decide") && notFinalized,
      /** コメントを解決で閉じられる（採否を決められなくても、校了者は解決だけできる） */
      resolve: allowed("comment.resolve") && notFinalized,
      reply: allowed("comment.reply") && notFinalized,
      assign: allowed("review.assign"),
      addCheck: allowed("review.assign") && notFinalized,
      // 無効化は進行中の制作物だけ（voidRevisionUseCase の assertWorkActive）
      void:
        allowed("revision.submit") &&
        work.lifecycle === "active" &&
        revision.reviewState === "open",
      carryForward: allowed("comment.decide") && notFinalized && isAcceptingOne,
      completeReview: input.myAssignment !== null && isUnresponded(input.myAssignment),
      // 版へのリアクション: 見られる人なら校了後・受付終了後も。無効化した版だけ不可
      react: allowed("work.view") && canReactToRevision(revision),
    },
    commentBlockedReason,
  };
}

/**
 * 専門確認 1 件ずつの操作可否を返す関数。完了は校正に参加できる人か版に割り当てられた校正者（canCompleteChecks）のうち
 * 担当者本人か統括・校了者（代行）、免除は統括・校了者（completeRequiredCheck・waiveRequiredCheck と同じ権限）。
 * 権限は確認の件数に依らないので、ここで 1 回だけ確かめる
 */
export function checkCapabilities(
  input: AuthorizationContext & {
    /** 閲覧している人がこの版の校正者に割り当てられているか */ assignedToRevision: boolean;
  },
) {
  const actForAnyone = isAllowed("work.edit", input) || isAllowed("work.finalize", input);
  const participates = canCompleteChecks(input, input.assignedToRevision);
  const open = input.work.lifecycle !== "finalized";
  return (check: Pick<RequiredCheck, "state" | "assigneeId">) => {
    const pending = check.state === "pending" && open;
    return {
      canComplete:
        pending && participates && (check.assigneeId === input.principal.userId || actForAnyone),
      canWaive: pending && actForAnyone,
    };
  };
}

/** コメントの履歴（comments.events）の操作可否。削除されたコメントには採否を付けない */
export function threadCapabilities(
  input: AuthorizationContext & { thread: Pick<CommentThread, "deletedAt"> },
) {
  return {
    canDecide:
      input.thread.deletedAt === undefined &&
      isAllowed("comment.decide", input) &&
      input.work.lifecycle !== "finalized",
  };
}

export interface WorkCapabilityInput extends AuthorizationContext {
  /** 校了の進み具合（approvalProgressOf） */
  approval: Pick<ApprovalProgress, "approverIds" | "declaredIds" | "quorum">;
}

/** 制作物の詳細（works.get）の操作可否。can は状態を問わない権限、actions はいまの状態で出す操作 */
export function workCapabilities(input: WorkCapabilityInput) {
  const { work, principal } = input;
  const allowed = (action: WorkAction) => isAllowed(action, input);
  const { lifecycle } = work;
  const proxySubmit = isProxySubmitter(input);
  const can = {
    edit: allowed("work.edit"),
    transferCreators: canChangeCreators(work, principal),
    /** 本人として版を出せるか（制作者・edit 以上の ACL）。代理提出は actions.proxySubmit */
    submit: allowed("revision.submit") && !proxySubmit,
    decide: allowed("comment.decide"),
    comment: allowed("comment.post"),
    assign: allowed("review.assign"),
    editReviewers:
      mayAssignReviewers(input) && lifecycle !== "finalized" && lifecycle !== "cancelled",
    finalize: allowed("work.finalize"),
    reopen: allowed("work.reopen"),
    manageAcl: allowed("acl.manage"),
    viewAudit: allowed("audit.view"),
  };
  const me = principal.userId;
  const canDeclare =
    input.approval.approverIds.includes(me) && !input.approval.declaredIds.includes(me);
  return {
    can,
    /** 閲覧している人が校了者で、まだ宣言していないか */
    canDeclare,
    /** 閲覧している人が宣言すると、校了とみなす人数に届くか（校了の評価と同じ数え方） */
    reachesWithMyDeclaration: declarationReachesQuorum(input.approval, me),
    /** いまの制作物の状態で画面に出す操作 */
    actions: {
      declare: can.finalize && lifecycle === "active" && canDeclare,
      reopen: can.reopen && lifecycle === "finalized",
      submit: can.submit && lifecycle === "active",
      /** 統括・校了者が制作者の代わりに版を出す（代理提出。提出のポリシーに挙げた職責だけ）。どの種類の版の入口も同じ */
      proxySubmit: proxySubmit && lifecycle === "active",
    },
  };
}

/**
 * 制作物一覧の行（works.listMine）の操作可否。一覧では制作物ごとの ACL を読まないので、職責と組織権限だけで決める
 * （ACL の manage を持つ人は制作物の画面から編集する）。判定の本体は各ユースケース
 */
export function workRowCapabilities(work: Work, principal: Principal) {
  const me = principal.userId;
  const open = work.lifecycle !== "finalized";
  const running = open && work.lifecycle !== "cancelled";
  return {
    /** 一覧から校了者を直せるか: 校了者を決める権限（approvers:assign）がある人 */
    canEditApprovers: open && hasOrgPermission(principal, orgPermissions.approversAssign),
    /** 行メニューから情報を編集できるか。統括とシステム管理者 */
    canEdit: open && (overridesAllPermissions(principal) || work.managerIds.includes(me)),
    canTransferCreators: canChangeCreators(work, principal),
    /** 行メニューから中止できるか。統括・校了者・システム管理者だけ（work.cancel） */
    canCancel: running && isAllowed("work.cancel", { work, grants: [], principal }),
    canEditReviewers:
      running &&
      (hasOrgPermission(principal, orgPermissions.reviewsAssign) ||
        work.creatorIds.includes(me) ||
        work.managerIds.includes(me)),
  };
}

/** 利用者の組織権限からの旗（me） */
export function accountCapabilities(principal: Principal) {
  return {
    /** 制作物を登録する権限（works:create）。登録の入口は、これに canAssignApprovers も要る */
    canCreateWorks: hasOrgPermission(principal, orgPermissions.worksCreate),
    /** 校了者を決められるか（approvers:assign）。登録の入口・一覧と編集の校了者の編集を出すかに使う */
    canAssignApprovers: hasOrgPermission(principal, orgPermissions.approversAssign),
    /** メンションのグループを作る・変える・消せるか（groups:manage か、システム管理者） */
    canManageGroups: canManageGroups(principal),
  };
}

/** 派生処理（画像の変換など）を画面に出すか（processing.status）。版を出せる人が、進行中の制作物で使える */
export function processingCapabilities(
  input: AuthorizationContext & { settings: { enabled: boolean } },
) {
  return {
    enabled:
      input.settings.enabled &&
      isAllowed("revision.submit", input) &&
      input.work.lifecycle === "active",
  };
}
