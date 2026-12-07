import { describe, expect, it } from "vite-plus/test";
import { grantWorkPermission } from "../usecases/acl.ts";
import { finalizeWork } from "../usecases/approvals.ts";
import { toggleRevisionReactionUseCase } from "../usecases/reviews.ts";
import { voidRevisionUseCase } from "../usecases/submissions.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork, submitRevision } from "../testing/scenario.ts";

const code = (c: string) => expect.objectContaining({ code: c });

async function setup(over: Parameters<typeof seedWork>[1] = {}) {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx, over);
  const revision = await submitRevision(ctx, work.id, { deadlineInHours: 24 });
  await grantWorkPermission(ctx, principals.sysadmin, {
    workId: work.id,
    principalType: "user",
    principalId: principals.reviewer.userId,
    permission: "view",
  });
  const react = (p: typeof principals.creator, emoji = "👍", revisionId = revision.id) =>
    toggleRevisionReactionUseCase(ctx, p, { revisionId, emoji });
  return { ctx, work, revision, react };
}

describe("版へのリアクション", () => {
  it("見られる人は付け外しでき、集計を返す。版に残る", async () => {
    const { ctx, revision, react } = await setup();
    expect(await react(principals.reviewer)).toEqual([
      { emoji: "👍", count: 1, mine: true, userIds: [principals.reviewer.userId] },
    ]);
    await react(principals.creator);
    expect((await ctx.revisions.findById(revision.id))?.reactions).toEqual([
      { emoji: "👍", userIds: [principals.reviewer.userId, principals.creator.userId] },
    ]);
    await react(principals.reviewer);
    await react(principals.creator);
    expect((await ctx.revisions.findById(revision.id))?.reactions).toBeUndefined();
  });

  it("見られない人（非公開の制作物で ACL の無い人）と、存在しない版には付けられない", async () => {
    const { react } = await setup({ confidentiality: "restricted" });
    await expect(react(principals.stranger)).rejects.toThrow(code("forbidden"));
    await expect(react(principals.reviewer)).resolves.toHaveLength(1);
    await expect(react(principals.creator, "👍", "missing")).rejects.toThrow(code("forbidden"));
  });

  it("校了後も付けられる", async () => {
    const { work, revision, ctx, react } = await setup();
    await finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: revision.id });
    expect((await ctx.works.findById(work.id))?.lifecycle).toBe("finalized");
    expect(await react(principals.creator, "🎉")).toHaveLength(1);
  });

  it("無効化した版には付けられない", async () => {
    const { ctx, revision, react } = await setup();
    await voidRevisionUseCase(ctx, principals.creator, {
      revisionId: revision.id,
      reason: "誤提出",
    });
    await expect(react(principals.creator)).rejects.toThrow(code("revision_not_accepting"));
    expect((await ctx.revisions.findById(revision.id))?.reactions).toBeUndefined();
  });

  it("通知しない", async () => {
    const { ctx, react } = await setup();
    const people = [principals.creator, principals.manager, principals.approver];
    const count = async () =>
      (await Promise.all(people.map((p) => ctx.notifications.listForUser(p.userId, 100)))).flat()
        .length;
    const before = await count();
    await react(principals.reviewer);
    expect(await count()).toBe(before);
  });
});
