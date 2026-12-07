import { DomainError } from "../shared/DomainError.ts";
import type { ArtifactId, RevisionId, ThreadId, UserId } from "../shared/ids.ts";
import type { Instant } from "../shared/time.ts";
import type { Anchor } from "./Anchor.ts";
import { type CarryArtifact, carryAnchor } from "./carryAnchor.ts";
import { replyEntries } from "./deletion.ts";
import type { WorkLifecycle } from "../work/Work.ts";
import type { BotOrigin } from "../notation/autoProofread.ts";
import type { ReactionEntry } from "../shared/reactions.ts";
import { type CommentBodyFormat, validateCommentBody } from "./body.ts";
import {
  type CommentNature,
  type CommentNaturePolicy,
  defaultCommentNaturePolicy,
  initialNature,
  type NatureSource,
  natureOf,
  natureRules,
} from "./nature.ts";

/** スレッド種別（§9.1 設計案） */
export const threadKinds = ["correction", "question", "discussion", "decision"] as const;
export type ThreadKind = (typeof threadKinds)[number];

/** 重大度は独立属性。「重大指摘」の定義は D6 で承認待ちのため、ポリシー側で閾値を設定できるようにする。 */
export const severities = ["critical", "major", "minor", "info"] as const;
export type Severity = (typeof severities)[number];

/** Comment.resolution（§5.1）。accepted=反映すると判断、resolved=反映済みなど確認された。単一フラグに統合しない。 */
export const resolutions = [
  "open",
  "acknowledged",
  "accepted",
  "rejected",
  "deferred",
  "resolved",
] as const;
export type Resolution = (typeof resolutions)[number];

export interface CommentThread {
  id: ThreadId;
  revisionId: RevisionId;
  artifactId?: ArtifactId;
  authorId: UserId;
  /** 原文は不変。訂正は CommentEvent として別に記録する。 */
  body: string;
  /** 本文の書式。無ければ旧来の平文（保存済みの行はすべてこれ。移行しない） */
  bodyFormat?: CommentBodyFormat;
  kind: ThreadKind;
  severity: Severity;
  /** 性質（comment/nature.ts）。無い行は種別から読む（natureOf。移行しない） */
  nature?: CommentNature;
  /** 性質を決めたもの */
  natureSource?: NatureSource;
  anchor?: Anchor;
  /** 位置を前版から引き継いだ印（持ち越しで付け、人が「位置を確認」したら外す。carryAnchor.ts）。無い行は確かめた位置 */
  anchorCarried?: boolean;
  resolution: Resolution;
  createdAt: Instant;
  /** 前版からの引き継ぎ元 */
  carriedFromThreadId?: ThreadId;
  /** 次版へ引き継いだ先（引き継ぎ済みの目印。元スレッドは書き換えない） */
  carriedToThreadId?: ThreadId;
  /** 対応担当者（F-07）。採否判断者が割り当てる。 */
  assigneeId?: UserId;
  /** 本文の訂正回数。訂正前の本文は CommentEvent("edited") に残す（§5.2-9）。 */
  editCount?: number;
  /** 自動校正の指摘（投稿者はシステム）。人の投稿では設定しない */
  origin?: BotOrigin;
  /** 本文でメンションした人（制作物を見られる人だけ。validateMentions）。グループで知らせた人も含む */
  mentions?: UserId[];
  /** 本文でメンションしたグループ（MemberGroup の ID。本文の「@グループ名」を強調するために持つ） */
  mentionGroupIds?: string[];
  /**
   * 投稿者が削除した時刻（論理削除。原文と履歴は CommentEvent に残す）。
   * 削除済みのスレッドは件数・未解決・校了の判定・紙面の印から外れる（deletion.ts）。
   */
  deletedAt?: Instant;
  /** 旧仕様の名残（削除時に他の人の返信が残っていた）。今は読まない・書かない。削除したものは一覧に出さない。保存済みの行との互換のために型・スキーマに残す */
  deletedKeepsReplies?: boolean;
  /** 添付（CommentFile の ID。付けた順）。無ければ持たない。返信の添付は CommentEvent.payload.fileIds */
  fileIds?: string[];
  /** リアクション（FB と同じ絵文字・同じ規則。comment/reactions.ts）。誰も付けていなければ持たない */
  reactions?: ReactionEntry[];
  /**
   * スレッドのやり取り（最後の動き・返信の件数・参加者。投稿・返信・返信の削除のたびに更新する。comment/activity.ts）。
   * 持っていない古いスレッドは移行せず、イベントから導く。
   */
  lastActivityAt?: Instant;
  lastActivityBy?: UserId;
  replyCount?: number;
  participantIds?: UserId[];
  /**
   * 移行元の FB（フィードバック）のスレッド ID。FB をコメントへ統合した移行（docs/UI_M3E.md §95）で作ったスレッドだけが持つ。
   * 二重に移さない目印と、古い FB の通知・リンクからこのスレッドへ辿るために使う
   */
  migratedFromFeedbackThreadId?: string;
}

export type DecisionAction = Exclude<Resolution, "open">;

/** 採否判断の遷移。理由は rejected / deferred で必須（C4 / A-07）。 */
const allowed: Record<Resolution, readonly Resolution[]> = {
  open: ["acknowledged", "accepted", "rejected", "deferred", "resolved"],
  acknowledged: ["accepted", "rejected", "deferred", "resolved"],
  accepted: ["resolved", "deferred", "rejected"],
  rejected: ["accepted", "deferred"], // 再検討を許す。履歴は CommentEvent に残る。
  deferred: ["accepted", "rejected", "resolved"],
  resolved: ["accepted"], // 誤って解決済みにした場合の差し戻し
};

/** 理由が要るか: 不採用・持ち越しで、性質の表が理由を求めるとき（指摘） */
export function requiresReason(action: DecisionAction, nature: CommentNature): boolean {
  return natureRules[nature].reasonOnDecline && (action === "rejected" || action === "deferred");
}

export function decideThread(
  thread: CommentThread,
  action: DecisionAction,
  reason: string | undefined,
): CommentThread {
  const nature = natureOf(thread);
  if (natureRules[nature].decision === "none")
    throw new DomainError("comment_nature_no_decision", { threadId: thread.id });
  if (!allowed[thread.resolution].includes(action)) {
    throw new DomainError("comment_invalid_resolution_transition", {
      from: thread.resolution,
      to: action,
    });
  }
  if (requiresReason(action, nature) && (reason === undefined || reason.trim() === "")) {
    throw new DomainError("comment_reason_required", { action });
  }
  return { ...thread, resolution: action };
}

/** 校了をブロックする「未対応の重大な指摘」か。閾値はポリシーで差し替え可能（D6）。 */
export function isBlockingForApproval(
  thread: Pick<CommentThread, "kind" | "nature" | "origin" | "severity" | "resolution">,
  blockingSeverities: readonly Severity[],
): boolean {
  if (!natureRules[natureOf(thread)].canBlockFinalization) return false;
  if (!blockingSeverities.includes(thread.severity)) return false;
  return (
    thread.resolution === "open" ||
    thread.resolution === "acknowledged" ||
    thread.resolution === "accepted"
  );
}

export type CommentEventType =
  | "created"
  | "replied"
  | "decided"
  | "edited"
  | "carried_forward"
  | "assigned"
  /** 性質の変更（payload.from / payload.to。人が直したときだけ。規則・AI の判定はスレッドの natureSource に残る） */
  | "nature_changed"
  /** スレッドの削除（投稿者のみ。論理削除） */
  | "deleted"
  /** 返信の削除（payload.replyEventId が削除した返信。返信の本文は元のイベントに残す） */
  | "reply_deleted"
  /** 返信の訂正（payload.replyEventId・訂正後の body・bodyFormat。返信の元の本文はそのイベントに残す） */
  | "reply_edited"
  /** 持ち越したコメントの位置の置き直し（payload.from が前の位置。位置が無かったときは無い。payload.to が新しい位置。carryAnchor.ts） */
  | "anchor_replaced";

/**
 * 投稿者本人のみ、未判断（open/acknowledged）の間だけ訂正できる。訂正前の本文は呼び出し側がイベントに残す。
 * 書式は訂正後の本文の書式に置き換わる（指定が無ければ平文）。
 * 本文が変われば、規則・AI・未判定の性質は投稿と同じく訂正後の本文で決め直す（AI はもう一度判定する）。
 * 性質を保存していない古い行も訂正した本文で決め、以後は性質を保存する。人が決めた性質はそのまま。
 */
export function editThreadBody(
  thread: CommentThread,
  actorId: UserId,
  body: string,
  bodyFormat?: string,
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): CommentThread {
  if (thread.authorId !== actorId)
    throw new DomainError("comment_edit_not_author", { threadId: thread.id });
  if (thread.resolution !== "open" && thread.resolution !== "acknowledged") {
    throw new DomainError("comment_invalid_resolution_transition", {
      from: thread.resolution,
      to: "edited",
    });
  }
  if (body.trim() === "") throw new DomainError("comment_reason_required", { action: "edit" });
  const format = validateCommentBody(body, bodyFormat);
  const { bodyFormat: _previous, ...rest } = thread;
  void _previous;
  const next: CommentThread = {
    ...rest,
    body,
    ...(format ? { bodyFormat: format } : {}),
    editCount: (thread.editCount ?? 0) + 1,
  };
  if (thread.natureSource === "user") return next;
  if (thread.natureSource !== undefined && body === thread.body) return next;
  return { ...next, ...initialNature(next, policy) };
}

/**
 * 返信の訂正（§5.2-9）。コメントの訂正（editThreadBody）と同じく返信した本人だけ・校了前。採否が決まった後も直せる（返信と同じ）。
 * 返信のイベントは書き換えず、訂正後の本文を reply_edited として追記する（訂正前の本文は残る。deletion.ts の replyBodyVersions）。
 * 本文の検査は新しい返信と同じ（空でよいのは添付があるとき）。添付・メンションは変えず、知らせ直さない（コメントの訂正と同じ）。
 * 追記する payload を返す
 */
export function planReplyEdit(
  events: readonly CommentEvent[],
  replyEventId: string,
  actorId: UserId,
  lifecycle: WorkLifecycle,
  body: string,
  bodyFormat?: string,
): { replyEventId: string; body: string; bodyFormat?: CommentBodyFormat } {
  const reply = replyEntries(events).find((r) => r.id === replyEventId);
  if (!reply || reply.deleted) throw new DomainError("comment_reply_not_found", { replyEventId });
  if (reply.actorId !== actorId) throw new DomainError("comment_edit_not_author", { replyEventId });
  if (lifecycle === "finalized") throw new DomainError("work_already_finalized", { replyEventId });
  const files = events.find((e) => e.id === replyEventId)?.payload?.fileIds;
  if (body.trim() === "" && !(Array.isArray(files) && files.length > 0))
    throw new DomainError("forbidden", { reason: "body_required" });
  const format = validateCommentBody(body, bodyFormat);
  return { replyEventId, body, ...(format ? { bodyFormat: format } : {}) };
}

/**
 * 前版の未解決指摘を次版へ引き継ぐ（F-07 / §3.2 の人手版）。
 * 原指摘は書き換えず deferred にし、新版に carriedFromThreadId 付きの新スレッドを作る。
 * 前版・次版の添付を渡すと、位置を次版に置けるとき（carryAnchor）だけ次版の添付に付け替えて引き継ぎ、前版の位置の印を付ける
 * （§3.2「人が確認するまでは確定しない」）。置けなければ位置なし（次版で付け直す）。
 */
export function planCarryForward(
  source: CommentThread,
  targetRevisionId: RevisionId,
  now: Instant,
  artifacts?: { from: readonly CarryArtifact[]; to: readonly CarryArtifact[] },
): { target: Omit<CommentThread, "id">; sourceAfter: CommentThread } {
  if (source.carriedToThreadId)
    throw new DomainError("comment_already_carried", { threadId: source.id });
  if (source.revisionId === targetRevisionId)
    throw new DomainError("comment_carry_same_revision", { threadId: source.id });
  const sourceAfter: CommentThread =
    source.resolution === "open" ||
    source.resolution === "acknowledged" ||
    source.resolution === "accepted"
      ? { ...source, resolution: "deferred" }
      : source;
  const target: Omit<CommentThread, "id"> = {
    revisionId: targetRevisionId,
    authorId: source.authorId,
    body: source.body,
    ...(source.bodyFormat ? { bodyFormat: source.bodyFormat } : {}),
    kind: source.kind,
    severity: source.severity,
    ...(source.nature ? { nature: source.nature } : {}),
    ...(source.natureSource ? { natureSource: source.natureSource } : {}),
    resolution: "open",
    createdAt: now,
    carriedFromThreadId: source.id,
  };
  const anchor = artifacts ? carryAnchor(source.anchor, artifacts.from, artifacts.to) : null;
  if (anchor) {
    target.anchor = anchor;
    target.artifactId = anchor.artifactId;
    target.anchorCarried = true;
  }
  if (source.assigneeId !== undefined) target.assigneeId = source.assigneeId;
  // 自動校正の指摘は持ち越しても自動校正の指摘として表示する（根拠のルールと版も引き継ぐ）
  if (source.origin !== undefined) target.origin = source.origin;
  return { target, sourceAfter };
}

/** 次版へ持ち越す候補: 性質の表の carryWhile（指摘は未対応・持越・採用済み未反映。反映済み・不採用は対象外）。 */
export function isCarryCandidate(thread: CommentThread): boolean {
  if (thread.carriedToThreadId) return false;
  return natureRules[natureOf(thread)].carryWhile.includes(thread.resolution);
}

export interface CommentEvent {
  /** 保存済みのイベントの ID（返信の削除で対象を指す。追記する時は付けない） */
  id?: string;
  threadId: ThreadId;
  eventType: CommentEventType;
  actorId: UserId;
  reason?: string;
  payload?: Record<string, unknown>;
  /** 返信（replied）へのリアクション。ほかの種類のイベントには付かない */
  reactions?: ReactionEntry[];
  createdAt: Instant;
}
