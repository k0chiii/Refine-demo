import type { CommentEvent, CommentThread } from "../comment/CommentThread.ts";
import { replyEntries } from "../comment/deletion.ts";
import { isUnresponded, type ReviewAssignment } from "../review/ReviewAssignment.ts";
import type { UserId } from "../shared/ids.ts";
import { approversOf, type WorkApproverFields } from "../work/approvers.ts";

/*
 * 誰に通知するか（F-11）。どのユースケースもここで宛先を決め、自分では数えない。
 * 規則は表（RECIPIENT_RULES）にする。種類ごとに「受け取る職責・関わり方」と、いくつかの例外だけを持つ。
 * 宛先は 1 人 1 行（理由はまとめる）。操作した本人には送らない。
 */

/** 通知のもとになった出来事（ユースケースが作る）。kind は行に保存する通知の種類とは別（返信・持ち越しも行は comment_posted） */
export type NotificationEvent =
  | { type: "revision_submitted" }
  | { type: "revision_voided" }
  | { type: "work_finalized" }
  | { type: "work_reopened" }
  | { type: "check_requested"; assigneeId: UserId }
  | { type: "check_completed" }
  /** reviewerIds: 今回新しく割り当てた人（割当済みの人は含めない） */
  | { type: "review_assigned"; reviewerIds: readonly UserId[] }
  | { type: "deadline_approaching" }
  | { type: "comment_posted" }
  | { type: "comment_replied" }
  | { type: "comment_carried" }
  | { type: "mentioned" }
  | { type: "comment_decided" }
  | { type: "comment_assigned" }
  | { type: "auto_proofread_done" }
  | { type: "rule_proposed"; categoryCode: string }
  | { type: "rule_proposal_decided" };

export type NotificationEventType = NotificationEvent["type"];

/** 受け取る理由 */
export type RecipientReason =
  | "creator"
  | "manager"
  | "approver"
  /** その版に割り当てられた校正者 */
  | "reviewer"
  /** 今回新しく割り当てた校正者 */
  | "new_reviewer"
  /** 校正を完了していない校正者 */
  | "unresponded_reviewer"
  /** 制作物をピン留めした人 */
  | "pinner"
  | "check_assignee"
  | "thread_author"
  /** これまでに（削除されていない返信で）返信した人 */
  | "thread_replier"
  /** スレッドを購読した人 */
  | "thread_subscriber"
  | "thread_assignee"
  | "mentioned"
  /** 表記ルールのそのカテゴリの担当者 */
  | "rule_manager"
  | "proposer"
  | "supporter";

/** 宛先を決めるのに使う事実。出来事に要るものだけ渡す（無いものは誰も受け取らない） */
export interface NotificationContext {
  /** 操作した人。システム起点（締切・自動校正）は null */
  actorId: UserId | null;
  work?: { creatorIds: readonly UserId[]; managerIds: readonly UserId[] } & WorkApproverFields;
  /** その版の校正の割当 */
  reviewers?: ReadonlyArray<Pick<ReviewAssignment, "reviewerId" | "state">>;
  /** 制作物をピン留めした人 */
  pinners?: readonly UserId[];
  thread?: Pick<CommentThread, "authorId" | "assigneeId" | "origin"> & {
    events?: readonly CommentEvent[];
    subscribers?: readonly UserId[];
  };
  /** 本文でメンションした人（見られる人か確かめ済み） */
  mentioned?: readonly UserId[];
  ruleManagers?: ReadonlyArray<{ userId: UserId; categoryCode: string }>;
  proposal?: { proposedBy: UserId; supporters: readonly UserId[] };
  /** 今その制作物を見られるか（onlyVisible の種類だけが使う） */
  canSee?: (userId: UserId) => boolean;
}

export interface NotificationRecipient {
  userId: UserId;
  reasons: RecipientReason[];
}

interface RecipientRule {
  to: readonly RecipientReason[];
  /** メンションされた人には「メンション」だけを送る（同じ投稿で重ねない） */
  exceptMentioned?: true;
  /** 今見られない人には送らない（伏せた行も作らない）。ほかの種類は伏せた行を作る（notify） */
  onlyVisible?: true;
  /** 投稿者がシステム（自動校正の指摘）なら投稿者には送らない */
  humanAuthorOnly?: true;
  /** その版の校正者には送らない（同じ版の「割り当てられました」が届くので重ねない。利用者指示 2026-11-05） */
  exceptReviewers?: true;
}

/** 種類 → 受け取る人。並びは行を作る順 */
export const RECIPIENT_RULES = {
  revision_submitted: { to: ["pinner"], exceptReviewers: true },
  revision_voided: { to: ["creator", "manager", "approver", "reviewer"] },
  work_finalized: { to: ["creator", "manager", "approver", "reviewer"] },
  work_reopened: { to: ["creator", "manager", "approver"] },
  check_requested: { to: ["check_assignee"] },
  check_completed: { to: ["creator", "manager", "approver"] },
  review_assigned: { to: ["new_reviewer"] },
  deadline_approaching: { to: ["unresponded_reviewer"] },
  comment_posted: { to: ["creator"], exceptMentioned: true },
  comment_replied: {
    to: ["thread_author", "thread_replier", "thread_subscriber"],
    exceptMentioned: true,
    onlyVisible: true,
    humanAuthorOnly: true,
  },
  comment_carried: { to: ["thread_author"] },
  mentioned: { to: ["mentioned"] },
  comment_decided: { to: ["thread_author", "thread_assignee"] },
  comment_assigned: { to: ["thread_assignee"] },
  auto_proofread_done: { to: ["creator"] },
  rule_proposed: { to: ["rule_manager"] },
  rule_proposal_decided: { to: ["proposer", "supporter"] },
} as const satisfies Record<NotificationEventType, RecipientRule>;

function holders(
  reason: RecipientReason,
  event: NotificationEvent,
  c: NotificationContext,
  rule: RecipientRule,
): readonly UserId[] {
  switch (reason) {
    case "creator":
      return c.work?.creatorIds ?? [];
    case "manager":
      return c.work?.managerIds ?? [];
    case "approver":
      return c.work ? approversOf(c.work) : [];
    case "reviewer":
      return (c.reviewers ?? []).map((a) => a.reviewerId);
    case "new_reviewer":
      return event.type === "review_assigned" ? event.reviewerIds : [];
    case "unresponded_reviewer":
      return (c.reviewers ?? []).filter(isUnresponded).map((a) => a.reviewerId);
    case "pinner":
      return c.pinners ?? [];
    case "check_assignee":
      return event.type === "check_requested" ? [event.assigneeId] : [];
    case "thread_author":
      if (!c.thread || (rule.humanAuthorOnly && c.thread.origin !== undefined)) return [];
      return [c.thread.authorId];
    case "thread_replier":
      return replyEntries(c.thread?.events ?? [])
        .filter((r) => !r.deleted)
        .map((r) => r.actorId);
    case "thread_subscriber":
      return c.thread?.subscribers ?? [];
    case "thread_assignee":
      return c.thread?.assigneeId ? [c.thread.assigneeId] : [];
    case "mentioned":
      return c.mentioned ?? [];
    case "rule_manager":
      return event.type === "rule_proposed"
        ? (c.ruleManagers ?? [])
            .filter((m) => m.categoryCode === event.categoryCode)
            .map((m) => m.userId)
        : [];
    case "proposer":
      return c.proposal ? [c.proposal.proposedBy] : [];
    case "supporter":
      return c.proposal?.supporters ?? [];
  }
}

/** 出来事の宛先（1 人 1 行。理由はまとめる。操作した本人は除く） */
export function notificationRecipients(
  event: NotificationEvent,
  context: NotificationContext,
): NotificationRecipient[] {
  const rule: RecipientRule = RECIPIENT_RULES[event.type];
  const out = new Map<UserId, RecipientReason[]>();
  for (const reason of rule.to)
    for (const userId of holders(reason, event, context, rule)) {
      if (!userId || userId === context.actorId) continue;
      if (rule.exceptMentioned && context.mentioned?.includes(userId)) continue;
      if (rule.exceptReviewers && context.reviewers?.some((a) => a.reviewerId === userId)) continue;
      if (rule.onlyVisible && !(context.canSee?.(userId) ?? false)) continue;
      const reasons = out.get(userId);
      if (!reasons) out.set(userId, [reason]);
      else if (!reasons.includes(reason)) reasons.push(reason);
    }
  return [...out].map(([userId, reasons]) => ({ userId, reasons }));
}
