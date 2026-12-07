import {
  isAllowed,
  isBeforeDeadline,
  isDeadlineReached,
  isUnresponded,
  type AuthorizationContext,
  type CommentThread,
  type Instant,
  type RequiredCheck,
  type ReviewAssignment,
  type ReviewClosedReason,
  type Revision,
  type WorkAction,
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
      void: allowed("revision.submit") && notFinalized && revision.reviewState === "open",
      carryForward: allowed("comment.decide") && notFinalized && isAcceptingOne,
      completeReview: input.myAssignment !== null && isUnresponded(input.myAssignment),
    },
    commentBlockedReason,
  };
}

/**
 * 専門確認 1 件の操作可否。完了は担当者本人か主管・校了者（代行）、免除は主管・校了者
 * （completeRequiredCheck・waiveRequiredCheck の canActForAnyone と同じ権限）
 */
export function checkCapabilities(
  input: AuthorizationContext & { check: Pick<RequiredCheck, "state" | "assigneeId"> },
) {
  const pending = input.check.state === "pending" && input.work.lifecycle !== "finalized";
  const actForAnyone = isAllowed("work.edit", input) || isAllowed("work.finalize", input);
  return {
    canComplete: pending && (input.check.assigneeId === input.principal.userId || actForAnyone),
    canWaive: pending && actForAnyone,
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
