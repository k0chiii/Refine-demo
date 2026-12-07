import { setThreadNature } from "@mf100/application";
import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { createAppContext } from "./lib/adapters";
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
