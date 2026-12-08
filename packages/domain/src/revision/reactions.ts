import { validateCommentReaction } from "../comment/reactions.ts";
import { DomainError } from "../shared/DomainError.ts";
import type { UserId } from "../shared/ids.ts";
import { toggleReactionEntries } from "../shared/reactions.ts";
import type { Revision } from "./Revision.ts";

/**
 * 版へのリアクション（計画 R1。「見ました」をコメントのスレッドに書かずに済むように）。
 * 絵文字の種類と付け外しの規則はコメントと同じ（shared/reactions.ts）。付けられるのはその版を見られる人
 * （usecase の work.view）で、校了後・受付終了後も付けられる。無効化した版には付けられず、付いているものも外せない。通知しない
 */
export function canReactToRevision(revision: Pick<Revision, "reviewState">): boolean {
  return revision.reviewState !== "void";
}

export function toggleRevisionReaction(
  revision: Revision,
  emoji: string,
  userId: UserId,
): Revision {
  const checked = validateCommentReaction(emoji);
  if (!canReactToRevision(revision))
    throw new DomainError("revision_not_accepting", { revisionId: revision.id });
  const reactions = toggleReactionEntries(revision.reactions ?? [], checked, userId);
  const { reactions: _before, ...rest } = revision;
  void _before;
  return reactions.length > 0 ? { ...rest, reactions } : rest;
}
