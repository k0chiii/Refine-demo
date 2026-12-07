import { setThreadNature } from "@mf100/application";
import { mutation, type FnDef } from "./define.ts";
import { object, vCommentNature, vId } from "./validators.ts";

// apps/convex/convex/commentNature.ts の写し
export const commentNature = {
  /** 性質を直す（指摘・相談・メッセージに変更）。投稿者本人と採否判断者だけ、採否が決まる前・校了前だけ */
  "commentNature:setNature": mutation({
    auth: "user",
    args: object({ threadId: vId, nature: vCommentNature }),
    handler: async (ctx, args) => {
      await setThreadNature(ctx.db, ctx.principal!, args);
      return null;
    },
  }),
} satisfies Record<string, FnDef>;
