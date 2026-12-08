import { syncPlanInfoWarnings } from "@mf100/application";
import { z } from "zod";
import { mutation, type FnDef } from "./define.ts";
import { object } from "./validators.ts";

// apps/convex/convex/planInfo.ts の写し（sync は alarm の仕事 planInfoSync。src/jobs.ts）

export const planInfo = {
  /** 企画情報と版本文の照合（warn-only bot スレッド。decision 71B） */
  "planInfo:check": mutation({
    auth: "user",
    args: object({ workId: z.string() }),
    handler: async (ctx, args) => syncPlanInfoWarnings(ctx.db, ctx.principal!, args.workId),
  }),
} satisfies Record<string, FnDef>;
