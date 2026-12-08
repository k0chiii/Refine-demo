import {
  applyAiNature,
  assertThreadNotDeleted,
  changeNature,
  type CommentNature,
  type CommentThread,
  DomainError,
  isAiNatureCandidate,
  isAllowed,
  natureOf,
  type Principal,
} from "@mf100/domain";
import type { AppContext } from "../ports.ts";
import { loadAuthorizedWork } from "../shared.ts";

/**
 * 人が性質を直す（お疲れ様・校正のどちらへも）。制作者・統括・校了者・管理者（comment.classify）だけ、校了前、
 * 採否が決まる前だけ（決まった採否と理由を、後から別の性質の規則で読み替えない）。変更は履歴（nature_changed）に残す。
 */
export async function setThreadNature(
  ctx: AppContext,
  principal: Principal,
  input: { threadId: string; nature: CommentNature },
): Promise<CommentThread> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) throw new DomainError("forbidden", { threadId: input.threadId });
  const revision = await ctx.revisions.findById(thread.revisionId);
  if (!revision) throw new DomainError("forbidden", { threadId: input.threadId });
  const { work, grants } = await loadAuthorizedWork(ctx, principal, revision.workId, "work.view");
  if (!isAllowed("comment.classify", { work, grants, principal }))
    throw new DomainError("forbidden", { threadId: thread.id });
  if (work.lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { workId: work.id });
  assertThreadNotDeleted(thread);
  const from = natureOf(thread);
  const next = changeNature(thread, input.nature);
  await ctx.threads.update(next);
  await ctx.threads.appendEvent({
    threadId: thread.id,
    eventType: "nature_changed",
    actorId: principal.userId,
    payload: { from, to: input.nature, fromSource: thread.natureSource ?? "default" },
    createdAt: ctx.clock.now(),
  });
  return next;
}

/** AI に聞く本文（あとで動く仕事が読む）。聞かないもの（isAiNatureCandidate）・校了後は null */
export async function aiNatureRequestOf(
  ctx: AppContext,
  threadId: string,
): Promise<{ body: string } | null> {
  const thread = await ctx.threads.findById(threadId);
  if (!thread || !isAiNatureCandidate(thread)) return null;
  const revision = await ctx.revisions.findById(thread.revisionId);
  const work = revision ? await ctx.works.findById(revision.workId) : null;
  if (!work || work.lifecycle === "finalized") return null;
  return { body: thread.body };
}

/** AI の答えを反映する（あとで動く仕事が呼ぶ）。聞いた本文のまま未判定のときだけ（applyAiNature） */
export async function applyAiThreadNature(
  ctx: AppContext,
  input: { threadId: string; body: string; nature: CommentNature },
): Promise<void> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread || (await aiNatureRequestOf(ctx, input.threadId)) === null) return;
  const next = applyAiNature(thread, input.nature, input.body);
  if (next) await ctx.threads.update(next);
}
