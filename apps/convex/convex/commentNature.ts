import { aiNatureRequestOf, applyAiThreadNature, setThreadNature } from "@mf100/application";
import { aiBlockReason, type CommentThread, isAiNatureCandidate } from "@mf100/domain";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  type MutationCtx,
} from "./_generated/server";
import { aiConfig, createProvider } from "./lib/ai/provider";
import { createAppContext, createReadContext } from "./lib/adapters";
import { runUseCase } from "./lib/errors";
import { requireUser } from "./lib/principal";
import { vCommentNature } from "./lib/validators";

/** 性質を直す（お疲れ様・校正のどちらへも）。制作者・統括・校了者・管理者だけ、採否が決まる前・校了前だけ */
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
 * 規則で決まらなかったコメントを、AI の設定があれば AI に聞く（投稿・訂正の mutation が呼ぶ）。
 * 設定が無ければ規則だけで決める（本文を外へ送らない）
 */
export async function scheduleAiNature(ctx: MutationCtx, thread: CommentThread): Promise<void> {
  if (!isAiNatureCandidate(thread) || aiBlockReason(aiConfig().policy) !== null) return;
  await ctx.scheduler.runAfter(0, internal.commentNature.classifyByAi, { threadId: thread.id });
}

export const aiRequest = internalQuery({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => aiNatureRequestOf(createReadContext(ctx.db), threadId),
});

export const applyAi = internalMutation({
  args: { threadId: v.string(), body: v.string(), nature: vCommentNature },
  handler: async (ctx, args) => {
    await applyAiThreadNature(createAppContext(ctx), args);
  },
});

/** AI に聞いて性質を決める（本文を送るのは利用者の指示 2026-12-07）。落ちたら校正のまま（やり直さない） */
export const classifyByAi = internalAction({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    const request = await ctx.runQuery(internal.commentNature.aiRequest, { threadId });
    if (!request) return;
    let nature;
    try {
      nature = await (await createProvider(aiConfig())).classifyNature(request.body);
    } catch (error) {
      console.warn(
        JSON.stringify({
          event: "comment_nature_ai_failed",
          error: error instanceof Error ? error.message : "error",
        }),
      );
      return;
    }
    if (nature)
      await ctx.runMutation(internal.commentNature.applyAi, {
        threadId,
        body: request.body,
        nature,
      });
  },
});
