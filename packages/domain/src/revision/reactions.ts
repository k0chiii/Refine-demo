import { validateCommentReaction } from "../comment/reactions.ts";
import { DomainError } from "../shared/DomainError.ts";
import type { UserId } from "../shared/ids.ts";
import { toggleReactionEntries } from "../shared/reactions.ts";
import type { Revision } from "./Revision.ts";

/**
 * 版へのリアクション（計画 R1 2026-12-05。「見ました」「おつかれさま」をコメントのスレッドに書かずに済むように）。
 * 絵文字の種類と付け外しの規則はコメントと同じ（shared/reactions.ts）。
 *
 * - 付けられる人はその版を見られる人（権限の確認は usecase の loadAuthorizedWork の work.view）。
 *   作品の状態（校了後を含む）と版の受付の状態は問わない。
 * - 無効化した版には付けられない（付いているものも外せない）。
 * - 通知はしない。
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
