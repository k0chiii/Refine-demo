import { describe, expect, it } from "vite-plus/test";
import type { Principal } from "@mf100/domain";
import { syncPlanInfoWarnings } from "../usecases/planInfoCheck.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork, submitRevision } from "../testing/scenario.ts";

// 登録情報（企画名）が本文に無い制作物と、受付中の版
async function seedMismatch() {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx, { registeredPlanInfo: { name: "夏祭り" } });
  const revision = await submitRevision(ctx, work.id);
  await ctx.documents.insert({
    workId: work.id,
    title: "",
    content: "{}",
    text: "秋の催し",
    version: 1,
    updatedBy: principals.creator.userId,
    updatedAt: ctx.clock.now(),
  });
  return { ctx, work, revision };
}

describe("企画情報の自動確認を呼べる人（利用者回答 2026-12-07「B」）", () => {
  it("校正に関わらない委員は呼べず、指摘も作られない", async () => {
    const { ctx, work, revision } = await seedMismatch();
    await expect(syncPlanInfoWarnings(ctx, principals.stranger, work.id)).rejects.toMatchObject({
      code: "forbidden",
    });
    expect(await ctx.threads.listByRevision(revision.id)).toHaveLength(0);
  });

  it.each<[string, Principal]>([
    ["制作者", principals.creator],
    ["統括", principals.manager],
    ["校了者", principals.approver],
    ["管理者", principals.sysadmin],
  ])("%s は呼べて、版の本文との不一致が指摘になる", async (_, principal) => {
    const { ctx, work, revision } = await seedMismatch();
    expect(await syncPlanInfoWarnings(ctx, principal, work.id)).toEqual({
      created: 1,
      skipped: null,
    });
    expect(await ctx.threads.listByRevision(revision.id)).toHaveLength(1);
  });

  it("版に割り当てられた校正者は呼べる", async () => {
    const { ctx, work, revision } = await seedMismatch();
    await ctx.assignments.upsert({
      revisionId: revision.id,
      reviewerId: principals.reviewer.userId,
      reviewType: "general",
      state: "pending",
    });
    expect(await syncPlanInfoWarnings(ctx, principals.reviewer, work.id)).toMatchObject({
      created: 1,
    });
  });
});
