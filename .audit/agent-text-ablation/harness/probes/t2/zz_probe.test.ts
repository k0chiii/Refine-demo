import { describe, expect, it } from "vite-plus/test";
import { grantWorkPermission } from "../usecases/acl.ts";
import { changeWorkLifecycle } from "../usecases/works.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork } from "../testing/scenario.ts";

const forbidden = expect.objectContaining({ code: "forbidden" });

async function setup() {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx);
  return { ctx, work };
}

describe("probe t2", () => {
  for (const who of ["manager", "approver", "sysadmin"] as const)
    it(`${who} cancels`, async () => {
      const { ctx, work } = await setup();
      await expect(
        changeWorkLifecycle(ctx, principals[who], { workId: work.id, to: "cancelled" }),
      ).resolves.toMatchObject({ lifecycle: "cancelled" });
    });
  for (const who of ["creator", "reviewer", "stranger"] as const)
    it(`${who} cannot cancel`, async () => {
      const { ctx, work } = await setup();
      await expect(
        changeWorkLifecycle(ctx, principals[who], { workId: work.id, to: "cancelled" }),
      ).rejects.toEqual(forbidden);
    });
  it("ACL manage grantee cannot cancel", async () => {
    const { ctx, work } = await setup();
    await grantWorkPermission(ctx, principals.sysadmin, {
      workId: work.id,
      userIds: [principals.stranger.userId],
      permission: "manage",
    });
    await expect(
      changeWorkLifecycle(ctx, principals.stranger, { workId: work.id, to: "cancelled" }),
    ).rejects.toEqual(forbidden);
  });
  it("ACL edit grantee cannot cancel", async () => {
    const { ctx, work } = await setup();
    await grantWorkPermission(ctx, principals.sysadmin, {
      workId: work.id,
      userIds: [principals.stranger.userId],
      permission: "edit",
    });
    await expect(
      changeWorkLifecycle(ctx, principals.stranger, { workId: work.id, to: "cancelled" }),
    ).rejects.toEqual(forbidden);
  });
  it("approver cannot put on hold", async () => {
    const { ctx, work } = await setup();
    await expect(
      changeWorkLifecycle(ctx, principals.approver, { workId: work.id, to: "on_hold" }),
    ).rejects.toEqual(forbidden);
  });
  it("manager still puts on hold and resumes", async () => {
    const { ctx, work } = await setup();
    await changeWorkLifecycle(ctx, principals.manager, { workId: work.id, to: "on_hold" });
    await expect(
      changeWorkLifecycle(ctx, principals.manager, { workId: work.id, to: "active" }),
    ).resolves.toMatchObject({ lifecycle: "active" });
  });
});
