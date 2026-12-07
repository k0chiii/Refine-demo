import {
  type AiNatureSuggestion,
  applyAiNature,
  assertThreadNotDeleted,
  changeNature,
  type CommentNature,
  type CommentNaturePolicy,
  type CommentThread,
  defaultCommentNaturePolicy,
  DomainError,
  isAllowed,
  natureOf,
  type Principal,
} from "@mf100/domain";
import type { AppContext } from "../ports.ts";
import { loadAuthorizedWork } from "../shared.ts";

/**
 * AI の判定を当てる（サーバーの内部の処理から呼ぶ。人の操作ではないので認可は無い）。
 * まだ未判定で、確信度が下限以上、制作物が校了前、送った本文の版が今の本文と同じで、送った後に校了の宣言・校了・差し戻しが
 * 無いときだけ当てる（applyAiNature）。規則・人が決めたものは上書きしない。当てたら true。何度呼んでも同じ結果になる。
 */
export async function applySuggestedNature(
  ctx: AppContext,
  input: AiNatureSuggestion & { threadId: string },
  policy: CommentNaturePolicy = defaultCommentNaturePolicy,
): Promise<boolean> {
  const thread = await ctx.threads.findById(input.threadId);
  if (!thread) return false;
  const revision = await ctx.revisions.findById(thread.revisionId);
  const work = revision ? await ctx.works.findById(revision.workId) : null;
  if (!work || work.lifecycle === "finalized") return false;
  const next = applyAiNature(thread, input, await ctx.approvals.listByWork(work.id), policy);
  if (!next) return false;
  await ctx.threads.update(next);
  return true;
}

/**
 * 人が性質を直す（指摘・相談・メッセージに変更）。投稿者本人と採否判断者（comment.decide）だけ、校了前、
 * 採否が決まる前だけ（決まった採否と理由を、後から別の性質の規則で読み替えない）。
 * 変更は履歴（nature_changed）に残す。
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
  const authz = { work, grants, principal };
  const isAuthor = thread.authorId === principal.userId && isAllowed("comment.post", authz);
  if (!isAuthor && !isAllowed("comment.decide", authz))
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
