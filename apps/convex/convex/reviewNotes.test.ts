import { describe, expect, it } from "vite-plus/test";
import { api } from "./_generated/api";
import { createCast, createHarness } from "../test/harness";
import { setupWork, submitFiles } from "../test/flows";

const pdf = [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf" as const }];

describe("Convex 統合: 校正完了・校了に添える一言", () => {
  it("校正者の一言は割当に残り、版を開いた制作者に見える", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { revisionId } = await submitFiles(cast, workId, pdf);
    await cast.manager.as.mutation(api.reviews.assign, {
      revisionId,
      reviewerIds: [cast.reviewer.id],
      reviewType: "general",
    });
    await cast.reviewer.as.mutation(api.reviews.complete, {
      revisionId,
      note: " おつかれさまです ",
    });
    const view = await cast.creator.as.query(api.revisions.get, { revisionId });
    expect(view.assignments).toEqual([
      expect.objectContaining({ state: "responded", note: "おつかれさまです" }),
    ]);
  });

  it("校了の一言は校了履歴に残り、例外校了の理由・自動校正のメモの欄には入らない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { revisionId } = await submitFiles(cast, workId, pdf);
    await cast.approver.as.mutation(api.approvals.finalize, {
      workId,
      revisionId,
      note: "校了します",
    });
    const work = await cast.creator.as.query(api.works.get, { workId });
    expect(work.approvals).toHaveLength(1);
    expect(work.approvals[0]).toMatchObject({ action: "finalized", note: "校了します" });
    expect(work.approvals[0]).not.toHaveProperty("exceptionReason");
    expect(work.approvals[0]).not.toHaveProperty("reason");
  });
});
