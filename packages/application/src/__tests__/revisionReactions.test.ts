import { describe, expect, it } from "vite-plus/test";
import { finalizeWork } from "../usecases/approvals.ts";
import { toggleRevisionReactionUseCase } from "../usecases/reviews.ts";
import { voidRevisionUseCase } from "../usecases/submissions.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork, submitRevision } from "../testing/scenario.ts";

const code = (c: string) => expect.objectContaining({ code: c });

// 委員は誰でも制作物を見られる（105A）ので、割当も ACL も無い人で付ける
async function setup() {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx);
  const revision = await submitRevision(ctx, work.id, { deadlineInHours: 24 });
  const react = (p: typeof principals.creator, emoji = "👍", revisionId = revision.id) =>
    toggleRevisionReactionUseCase(ctx, p, { revisionId, emoji });
  return { ctx, work, revision, react };
}

describe("版へのリアクション", () => {
  it("見られる人は付け外しでき、集計を返す。版に残る", async () => {
    const { ctx, revision, react } = await setup();
    expect(await react(principals.stranger)).toEqual([
      { emoji: "👍", count: 1, mine: true, userIds: [principals.stranger.userId] },
    ]);
    await react(principals.creator);
    expect((await ctx.revisions.findById(revision.id))?.reactions).toEqual([
      { emoji: "👍", userIds: [principals.stranger.userId, principals.creator.userId] },
    ]);
    await react(principals.stranger);
    await react(principals.creator);
    expect((await ctx.revisions.findById(revision.id))?.reactions).toBeUndefined();
  });

  it("割当の無い委員も付けられる。存在しない版には付けられない", async () => {
    const { react } = await setup();
    await expect(react(principals.stranger)).resolves.toHaveLength(1);
    await expect(react(principals.creator, "👍", "missing")).rejects.toThrow(code("forbidden"));
  });

  it("校了後も付けられる。無効化した版には付けられない", async () => {
    const { work, revision, ctx, react } = await setup();
    await finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: revision.id });
    expect(await react(principals.creator, "🎉")).toHaveLength(1);

    const other = await setup();
    await voidRevisionUseCase(other.ctx, principals.creator, {
      revisionId: other.revision.id,
      reason: "誤提出",
    });
    await expect(other.react(principals.creator)).rejects.toThrow(code("revision_not_accepting"));
  });

  it("通知しない", async () => {
    const { ctx, react } = await setup();
    const people = [principals.creator, principals.manager, principals.approver];
    const count = async () =>
      (await Promise.all(people.map((p) => ctx.notifications.listForUser(p.userId, 100)))).flat()
        .length;
    const before = await count();
    await react(principals.stranger);
    expect(await count()).toBe(before);
  });
});
