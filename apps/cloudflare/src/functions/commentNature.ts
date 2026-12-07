import { aiNatureRequestOf, applyAiThreadNature, setThreadNature } from "@mf100/application";
import { aiConfig, createProvider } from "../ai/provider.ts";
import { mutation, type FnCtx, type FnDef } from "./define.ts";
import { object, vCommentNature, vId } from "./validators.ts";

// apps/convex/convex/commentNature.ts の写し
export const commentNature = {
  /** 性質を直す（お疲れ様・校正のどちらへも）。制作者・統括・校了者・管理者だけ、採否が決まる前・校了前だけ */
  "commentNature:setNature": mutation({
    auth: "user",
    args: object({ threadId: vId, nature: vCommentNature }),
    handler: async (ctx, args) => {
      await setThreadNature(ctx.db, ctx.principal!, args);
      return null;
    },
  }),
} satisfies Record<string, FnDef>;

/**
 * jobs の commentNature（Convex の commentNature.classifyByAi）。規則で決まらなかったコメントの本文を、設定した AI に聞いて性質を決める
 * （本文を送るのは利用者の指示 2026-12-07）。落ちたら校正のまま（やり直さない）。外へ送る間は transaction の外
 */
export async function classifyCommentNature(
  ctx: Pick<FnCtx, "db" | "env" | "fetch">,
  threadId: string,
  transaction: <T>(fn: () => Promise<T>) => Promise<T>,
): Promise<void> {
  const request = await aiNatureRequestOf(ctx.db, threadId);
  if (!request) return;
  const config = aiConfig(ctx.env);
  let nature;
  try {
    nature = await createProvider(config, ctx.env, ctx.fetch).classifyNature(request.body);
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
    await transaction(() => applyAiThreadNature(ctx.db, { threadId, body: request.body, nature }));
}
