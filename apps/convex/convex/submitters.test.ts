import { describe, expect, it } from "vite-plus/test";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { createCast, createHarness, HOUR, uploadVerified, type TestUser } from "../test/harness";

// 統括・校了者も制作者と同じように版を出せる。代理という扱いは無い（利用者指示 2026-12-08）

async function setup() {
  const t = createHarness();
  const cast = await createCast(t);
  // 統括 manager は校了者でもある。校了者は manager と approver で、どちらか 1 人の宣言で校了
  const workId = (await cast.manager.as.mutation(api.works.create, {
    title: "統括が出す版",
    purpose: "",
    category: "印刷物",
    mediaType: "pdf",
    year: 100,
    creatorIds: [cast.creator.id],
    approverIds: [cast.manager.id, cast.approver.id],
  })) as Id<"works">;
  return { t, cast, workId };
}

async function submit(user: TestUser, workId: Id<"works">) {
  const prepared = await user.as.mutation(api.submissions.prepare, {
    workId,
    kind: "standard",
    reviewType: "general",
    deadlineAt: Date.now() + 48 * HOUR,
    changeSummary: "",
    focusNotes: "",
    items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
  });
  for (const it of prepared.items) await uploadVerified(user, it.id, { size: 1, sha256: "x" });
  const { revisionId } = await user.as.mutation(api.submissions.confirm, {
    sessionId: prepared.sessionId as Id<"uploadSessions">,
  });
  return revisionId as Id<"revisions">;
}

describe("Convex 統合: 統括・校了者の版の提出", () => {
  it("統括・校了者は制作者と同じ入口で版を出せ、取り下げもできる", async () => {
    const { cast, workId } = await setup();
    for (const user of [cast.creator, cast.manager, cast.approver]) {
      const view = await user.as.query(api.works.get, { workId });
      expect(view.actions.submit).toBe(true);
    }
    const revisionId = await submit(cast.manager, workId);
    const seen = await cast.creator.as.query(api.works.get, { workId });
    expect(seen.revisions.find((r) => r.id === revisionId)?.submittedBy).toBe(cast.manager.id);
    const rev = await cast.manager.as.query(api.revisions.get, { revisionId });
    expect(rev.can.void).toBe(true);
  });

  it("版を出した校了者も、ほかの版と同じく独立確認なしに校了できる", async () => {
    const { cast, workId } = await setup();
    const revisionId = await submit(cast.manager, workId);
    const status = await cast.manager.as.query(api.approvals.confirmationStatus, { workId });
    expect(status).toMatchObject({ required: false, requiredForMe: false });
    await expect(
      cast.manager.as.mutation(api.approvals.finalize, { workId, revisionId }),
    ).resolves.toMatchObject({ finalized: true });
  });
});
