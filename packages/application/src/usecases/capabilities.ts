import {
  canConfirmCarriedAnchor,
  canReactToRevision,
  canReplaceCarriedAnchor,
  canTransition,
  declarationReachesQuorum,
  hasOrgPermission,
  isAllowed,
  isBeforeDeadline,
  isDeadlineReached,
  isProxySubmitter,
  isUnresponded,
  orgPermissions,
  type ApprovalProgress,
  type AuthorizationContext,
  type CarriedAnchorConfirmer,
  type CommentThread,
  type Instant,
  type Principal,
  type RequiredCheck,
  type ReviewAssignment,
  type ReviewClosedReason,
  type Revision,
  type Work,
  type WorkAction,
  type WorkLifecycle,
} from "@mf100/domain";

/*
 * 画面に渡す「この人が、いま・ここで〜できるか」の旗はここで組む。権限はドメインの isAllowed が決め、
 * ここでは制作物・版の状態と合わせるだけ。読み込みはしない（呼び出し側が持っているデータを渡す）。
 * 旗は操作を出すかの目安で、認可は各ユースケースが確かめ直す。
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
      // 版へのリアクション: 見られる人なら校了後・受付終了後も。無効化した版だけ不可（toggleRevisionReactionUseCase）
      react: allowed("work.view") && canReactToRevision(revision),
    },
    commentBlockedReason,
  };
}

/**
 * 専門確認 1 件ずつの操作可否を返す関数。完了は校正に参加できる人（review.participate）のうち担当者本人か
 * 主管・校了者（代行）、免除は主管・校了者（completeRequiredCheck・waiveRequiredCheck と同じ権限）。
 * 権限は確認の件数に依らないので、ここで 1 回だけ確かめる（確認ごとに ACL を読み直さない）
 */
export function checkCapabilities(input: AuthorizationContext) {
  const actForAnyone = isAllowed("work.edit", input) || isAllowed("work.finalize", input);
  const participates = isAllowed("review.participate", input);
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

/**
 * 持ち越したコメントの位置の操作（「位置を確認」と「位置を変更」）。人は投稿者本人か採否判断者（presentNature と同じ who）。
 * 「位置を変更」は、画面が PDF・画像・動画の添付を出しているときだけ出す（ほかの種類では位置を選び直せない）
 */
export function carriedAnchorCapabilities(
  thread: Pick<CommentThread, "carriedFromThreadId" | "anchorCarried" | "anchor" | "deletedAt">,
  who: CarriedAnchorConfirmer,
  lifecycle: WorkLifecycle,
) {
  return {
    confirmAnchor: canConfirmCarriedAnchor(thread, who, lifecycle),
    replaceAnchor: canReplaceCarriedAnchor(thread, who, lifecycle),
  };
}

/** 「情報」の保留・再開・中止で移れる先（校了・校了の解除は approvals を通るので含めない） */
const lifecycleMoveTargets = ["active", "on_hold", "cancelled"] as const;
export type LifecycleMove = (typeof lifecycleMoveTargets)[number];

/** changeWorkLifecycle が受け付ける移り先（校了後は動かさない） */
function lifecycleMovesFrom(from: WorkLifecycle): LifecycleMove[] {
  if (from === "finalized") return [];
  return lifecycleMoveTargets.filter((to) => canTransition(from, to));
}

export interface WorkCapabilityInput extends AuthorizationContext {
  /** 校了の進み具合（approvalProgressOf） */
  approval: Pick<ApprovalProgress, "approverIds" | "declaredIds" | "quorum">;
}

/** 制作物の詳細（works.get）の操作可否。can は状態を問わない権限、actions はいまの状態で出す操作 */
export function workCapabilities(input: WorkCapabilityInput) {
  const allowed = (action: WorkAction) => isAllowed(action, input);
  const proxySubmit = isProxySubmitter(input);
  const can = {
    edit: allowed("work.edit"),
    /** 本人として版を出せるか（制作者・edit 以上の ACL）。文章を書く・投稿を作るの入口もこれで出す */
    submit: allowed("revision.submit") && !proxySubmit,
    /** 主管が制作者の代わりに版を出せるか（代理提出。提出のポリシーが manager のときだけ） */
    proxySubmit,
    decide: allowed("comment.decide"),
    comment: allowed("comment.post"),
    assign: allowed("review.assign"),
    finalize: allowed("work.finalize"),
    reopen: allowed("work.reopen"),
    manageAcl: allowed("acl.manage"),
    viewAudit: allowed("audit.view"),
  };
  const me = input.principal.userId;
  const { lifecycle } = input.work;
  const canDeclare =
    input.approval.approverIds.includes(me) && !input.approval.declaredIds.includes(me);
  return {
    can,
    /** 閲覧している人が校了者で、まだ宣言していないか */
    canDeclare,
    /** 閲覧している人が宣言すると、校了とみなす人数に届くか */
    reachesWithMyDeclaration: declarationReachesQuorum(input.approval, me),
    actions: {
      declare: can.finalize && lifecycle === "active" && canDeclare,
      reopen: can.reopen && lifecycle === "finalized",
      assign: can.assign && lifecycle === "active",
      edit: can.edit && lifecycle !== "finalized" && lifecycle !== "cancelled",
      lifecycle: can.edit ? lifecycleMovesFrom(lifecycle) : [],
    },
  };
}

/**
 * 一覧の行から校了者を直せるか。校了者を決める権限（approvers:assign）があれば職責は問わない
 * （判定の本体は updateWork）
 */
export function canEditApprovers(work: Pick<Work, "lifecycle">, principal: Principal): boolean {
  return (
    work.lifecycle !== "finalized" && hasOrgPermission(principal, orgPermissions.approversAssign)
  );
}

/** 利用者の組織権限（Nogiku の works:create・approvers:assign）からの旗（me） */
export function accountCapabilities(principal: Principal) {
  return {
    /** 制作物を登録する権限。登録の入口は、これに canAssignApprovers も要る */
    canCreateWorks: hasOrgPermission(principal, orgPermissions.worksCreate),
    /** 校了者を決められるか。登録の入口・一覧と編集の校了者の編集を出すかに使う */
    canAssignApprovers: hasOrgPermission(principal, orgPermissions.approversAssign),
  };
}

/**
 * 派生処理（画像の変換など）を画面に出すか（processing.status）。版を出せる人が、進行中の制作物で使える。
 * 非公開・取扱注意の制作物は、サーバーの設定で許したときだけ
 */
export function processingCapabilities(
  input: AuthorizationContext & { settings: { enabled: boolean; allowRestricted: boolean } },
) {
  return {
    enabled:
      input.settings.enabled &&
      isAllowed("revision.submit", input) &&
      input.work.lifecycle === "active" &&
      (input.work.confidentiality !== "restricted" || input.settings.allowRestricted),
  };
}
