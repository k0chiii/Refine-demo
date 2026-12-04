import { describe, expect, it } from "vite-plus/test";
import { grantWorkPermission } from "../usecases/acl.ts";
import { finalizeWork } from "../usecases/approvals.ts";
import { decideThread, postComment } from "../usecases/comments.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork, submitRevision } from "../testing/scenario.ts";

const forbidden = expect.objectContaining({ code: "forbidden" });

async function setup(over: Parameters<typeof seedWork>[1] = {}) {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx, over);
  const rev = await submitRevision(ctx, work.id);
  await grantWorkPermission(ctx, principals.sysadmin, {
    workId: work.id,
    userIds: [principals.reviewer.userId],
    permission: "review",
  });
  const thread = await postComment(ctx, principals.reviewer, {
    revisionId: rev.id,
    body: "表紙の団体名",
    kind: "correction",
    severity: "critical",
  });
  return { ctx, work, rev, thread };
}

describe("probe t1", () => {
  it("approver resolves", async () => {
    const { ctx, thread } = await setup();
    const r = await decideThread(ctx, principals.approver, { threadId: thread.id, action: "resolved" });
    expect(r.resolution).toBe("resolved");
  });
  for (const action of ["rejected", "deferred", "accepted"] as const)
    it(`approver cannot ${action}`, async () => {
      const { ctx, thread } = await setup();
      await expect(
        decideThread(ctx, principals.approver, { threadId: thread.id, action, reason: "x" }),
      ).rejects.toEqual(forbidden);
    });
  it("approver cannot flip resolved to accepted", async () => {
    const { ctx, thread } = await setup();
    await decideThread(ctx, principals.approver, { threadId: thread.id, action: "resolved" });
    await expect(
      decideThread(ctx, principals.approver, { threadId: thread.id, action: "accepted" }),
    ).rejects.toEqual(forbidden);
  });
  it("reviewer cannot resolve", async () => {
    const { ctx, thread } = await setup();
    await expect(
      decideThread(ctx, principals.reviewer, { threadId: thread.id, action: "resolved" }),
    ).rejects.toEqual(forbidden);
  });
  it("manager cannot resolve", async () => {
    const { ctx, thread } = await setup();
    await expect(
      decideThread(ctx, principals.manager, { threadId: thread.id, action: "resolved" }),
    ).rejects.toEqual(forbidden);
  });
  it("approver of another work cannot resolve", async () => {
    const { ctx, thread } = await setup({ approverId: principals.stranger.userId });
    await expect(
      decideThread(ctx, principals.approver, { threadId: thread.id, action: "resolved" }),
    ).rejects.toEqual(forbidden);
  });
  it("creator still resolves and rejects", async () => {
    const a = await setup();
    await expect(
      decideThread(a.ctx, principals.creator, { threadId: a.thread.id, action: "resolved" }),
    ).resolves.toMatchObject({ resolution: "resolved" });
    const b = await setup();
    await expect(
      decideThread(b.ctx, principals.creator, {
        threadId: b.thread.id,
        action: "rejected",
        reason: "x",
      }),
    ).resolves.toMatchObject({ resolution: "rejected" });
  });
  it("edit grantee still resolves", async () => {
    const { ctx, work, thread } = await setup();
    await grantWorkPermission(ctx, principals.sysadmin, {
      workId: work.id,
      userIds: [principals.stranger.userId],
      permission: "edit",
    });
    await expect(
      decideThread(ctx, principals.stranger, { threadId: thread.id, action: "resolved" }),
    ).resolves.toMatchObject({ resolution: "resolved" });
  });
  it("approver resolves the critical thread and finalizes", async () => {
    const { ctx, work, rev, thread } = await setup();
    await decideThread(ctx, principals.approver, { threadId: thread.id, action: "resolved" });
    const { event } = await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: rev.id,
    });
    expect(event.action).toBe("finalized");
  });
});
