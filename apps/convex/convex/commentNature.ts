import { applySuggestedNature, setThreadNature } from "@mf100/application";
import {
  type CommentThread,
  defaultCommentNaturePolicy,
  mayAutoClassifyWork,
  natureAiVersion,
  needsAiNature,
  plainTextOf,
  type Work,
} from "@mf100/domain";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  type MutationCtx,
} from "./_generated/server";
import { reserveNatureAi } from "./ai";
import { aiConfig } from "./lib/ai/provider";
import { classifyCommentNature } from "./lib/ai/workersAi";
import { createAppContext, createReadContext } from "./lib/adapters";
import { runUseCase } from "./lib/errors";
import { requireUser } from "./lib/principal";
import { vCommentNature } from "./lib/validators";

/** 性質を直す（指摘・相談・メッセージに変更）。投稿者本人と採否判断者だけ、採否が決まる前・校了前だけ */
export const setNature = mutation({
  args: { threadId: v.id("commentThreads"), nature: vCommentNature },
  handler: async (ctx, args) => {
    const { principal } = await requireUser(ctx);
    return runUseCase(async () => {
      await setThreadNature(createAppContext(ctx), principal, args);
      return null;
    });
  },
});

/**
 * AI に性質を判定させてよいなら送る本文（平文）、だめなら null。条件はすべて要る:
 * COMMENT_NATURE_AI_ENABLED（既定は無効）、Workers AI の送り先、運用で有効にした AI（ai.ts と同じ設定）、
 * 取扱注意でない（AiPolicy.allowRestricted に依らない。mayAutoClassifyWork）、校了前、性質の設定（policy.ai）、
 * 未判定の指摘で本文が上限以内。
 */
function textToClassify(
  thread: CommentThread,
  work: Pick<Work, "confidentiality" | "lifecycle">,
): string | null {
  if (process.env.COMMENT_NATURE_AI_ENABLED !== "true") return null;
  if (!process.env.WORKERS_AI_URL || !process.env.WORKERS_AI_SECRET) return null;
  if (!mayAutoClassifyWork(aiConfig().policy, work)) return null;
  const text = plainTextOf(thread.body, thread.bodyFormat);
  return needsAiNature(thread, text, defaultCommentNaturePolicy) ? text : null;
}

/** 投稿・訂正の mutation から呼ぶ。送ってよいときだけ判定を予約する（無効なら何も読まない） */
export async function scheduleNatureClassification(
  ctx: MutationCtx,
  thread: CommentThread,
): Promise<void> {
  if (process.env.COMMENT_NATURE_AI_ENABLED !== "true") return;
  const app = createReadContext(ctx.db);
  const revision = await app.revisions.findById(thread.revisionId);
  const work = revision ? await app.works.findById(revision.workId) : null;
  if (!work || textToClassify(thread, work) === null) return;
  await ctx.scheduler.runAfter(0, internal.commentNature.classify, { threadId: thread.id });
}

/** 判定する直前に、条件を改めて確かめる（予約から実行までに人が直した・校了したなど） */
export const prepareClassify = internalQuery({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    const app = createReadContext(ctx.db);
    const thread = await app.threads.findById(threadId);
    const revision = thread ? await app.revisions.findById(thread.revisionId) : null;
    const work = revision ? await app.works.findById(revision.workId) : null;
    if (!thread || !work) return null;
    const text = textToClassify(thread, work);
    if (text === null) return null;
    return { text, editCount: natureAiVersion(thread), workId: work.id, authorId: thread.authorId };
  },
});

/** 判定の枠を使う。同じスレッドの同じ本文の版は 1 回だけ（予約が重なっても、失敗しても二度は送らない） */
export const reserve = internalMutation({
  args: {
    threadId: v.string(),
    editCount: v.number(),
    workId: v.string(),
    authorId: v.string(),
    chars: v.number(),
  },
  handler: async (ctx, a) => {
    const app = createAppContext(ctx);
    const key = `${a.threadId}:${a.editCount}`;
    if (await app.idempotency.get("commentNatureAi", key)) return false;
    const reserved = await reserveNatureAi(ctx, a.authorId, a.workId, a.chars);
    if (reserved) await app.idempotency.put("commentNatureAi", key, true);
    return reserved;
  },
});

/** 判定を当て（条件は applySuggestedNature が確かめる）、送ったことを監査に残す */
export const apply = internalMutation({
  args: {
    threadId: v.string(),
    workId: v.string(),
    authorId: v.string(),
    chars: v.number(),
    nature: v.string(),
    confidence: v.number(),
    /** 送った本文の版。届くまでに訂正されていれば当てない */
    editCount: v.number(),
    text: v.string(),
  },
  handler: async (ctx, a) => {
    const app = createAppContext(ctx);
    const applied = await applySuggestedNature(app, a);
    await app.audit.record({
      entityType: "commentThread",
      entityId: a.threadId,
      operation: "ai_classify_comment",
      actorId: a.authorId,
      after: {
        workId: a.workId,
        chars: a.chars,
        provider: "Workers AI",
        nature: a.nature,
        confidence: a.confidence,
        applied,
      },
      at: Date.now(),
    });
    return applied;
  },
});

/**
 * コメントの性質を Workers AI に判定させる（投稿・訂正のあとに本文の版ごとに 1 回だけ。人が押す AI 校正と違い自動で動く）。
 * 失敗・時間切れ・不正な応答のときはスレッドを変えず、再試行しない（指摘のまま）。
 */
export const classify = internalAction({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }): Promise<null> => {
    const prep: { text: string; editCount: number; workId: string; authorId: string } | null =
      await ctx.runQuery(internal.commentNature.prepareClassify, { threadId });
    if (!prep) return null;
    const chars = prep.text.length;
    const reserved: boolean = await ctx.runMutation(internal.commentNature.reserve, {
      threadId,
      editCount: prep.editCount,
      workId: prep.workId,
      authorId: prep.authorId,
      chars,
    });
    if (!reserved) return null;
    const result = await classifyCommentNature(prep.text).catch(() => null);
    if (!result) return null;
    await ctx.runMutation(internal.commentNature.apply, {
      threadId,
      workId: prep.workId,
      authorId: prep.authorId,
      chars,
      ...result,
      editCount: prep.editCount,
      text: prep.text,
    });
    return null;
  },
});
