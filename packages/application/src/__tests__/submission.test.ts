import { defaultSubmissionPolicy, type Principal, type SubmissionPolicy } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { finalizeWork, getConfirmationStatus } from "../usecases/approvals.ts";
import { workCapabilities } from "../usecases/capabilities.ts";
import {
  confirmSubmission,
  prepareSubmission,
  voidRevisionUseCase,
} from "../usecases/submissions.ts";
import { createInMemoryContext, type InMemoryContext } from "../testing/inMemory.ts";
import {
  HOUR,
  principals,
  seedWork,
  submitRevision,
  uploadVerifiedItem,
} from "../testing/scenario.ts";

const code = (c: string, details?: unknown) =>
  expect.objectContaining(details === undefined ? { code: c } : { code: c, details });

/** 準備 → 転送 → 確定の手前まで（確定の入力は呼び出し側で変える） */
async function prepareUploaded(
  ctx: InMemoryContext,
  workId: string,
  principal: Principal,
  over: Partial<Parameters<typeof prepareSubmission>[2]> = {},
) {
  const prepared = await prepareSubmission(ctx, principal, {
    workId,
    kind: "standard",
    reviewType: "general",
    deadlineAt: ctx.clock.now() + 24 * HOUR,
    changeSummary: "",
    focusNotes: "",
    items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
    ...over,
  });
  for (const item of prepared.items)
    if (item.keyPrefix)
      await uploadVerifiedItem(ctx, principal, { itemId: item.id, size: 1, sha256: "x" });
  return prepared.session.id;
}

/*
 * 統括・校了者・管理者は制作者と同じように版を出せる。それだけで、代理という扱いは無い
 * （理由を求めない・記録しない・校了の流れも変えない。利用者指示 2026-12-08）
 */
describe("版を出せる人", () => {
  it("統括・校了者・管理者は制作者と同じように出せ、確定の監査は制作者のときと同じ形", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const shapeOf = async (principal: Principal) => {
      const revision = await submitRevision(ctx, work.id, { principal });
      expect(revision.submittedBy).toBe(principal.userId);
      const confirm = ctx.state.audit.find(
        (e) => e.entityId === revision.id && e.operation === "confirm",
      );
      return Object.keys(confirm?.after ?? {}).sort();
    };
    const creator = await shapeOf(principals.creator);
    for (const principal of [principals.manager, principals.approver, principals.sysadmin])
      expect(await shapeOf(principal)).toEqual(creator);
  });

  it("校正者・関係のない人は出せない（準備の時点で断る）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    for (const principal of [principals.reviewer, principals.stranger])
      await expect(submitRevision(ctx, work.id, { principal })).rejects.toThrowError(
        code("forbidden"),
      );
  });

  it("取り下げ（無効化）も提出と同じ人ができる", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const revision = await submitRevision(ctx, work.id);
    const voided = await voidRevisionUseCase(ctx, principals.manager, {
      revisionId: revision.id,
      reason: "誤提出",
    });
    expect(voided.reviewState).toBe("void");
  });

  it("出せる人には提出の入口を 1 つだけ出す（制作者と同じ旗）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const approval = { approverIds: [principals.approver.userId], declaredIds: [], quorum: 1 };
    const actionsOf = (principal: Principal) =>
      workCapabilities({ work: { ...work, lifecycle: "active" }, grants: [], principal, approval })
        .actions;
    for (const principal of [principals.creator, principals.manager, principals.approver])
      expect(actionsOf(principal)).toEqual(expect.objectContaining({ submit: true }));
    expect(actionsOf(principals.reviewer).submit).toBe(false);
    expect(Object.keys(actionsOf(principals.manager)).sort()).toEqual([
      "declare",
      "reopen",
      "submit",
    ]);
  });
});

describe("校了者が出した版の校了", () => {
  it("既定のポリシーでは、版を出した校了者もほかの版と同じく独立確認なしに校了できる", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const revision = await submitRevision(ctx, work.id, { principal: principals.approver });
    const status = await getConfirmationStatus(ctx, principals.approver, { workId: work.id });
    expect(status).toMatchObject({ required: false, requiredForMe: false });
    const out = await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: revision.id,
    });
    expect(out.finalized).toBe(true);
  });
});

describe("提出の条件（SubmissionPolicy）を確定のときに確かめる", () => {
  const all: SubmissionPolicy = {
    ...defaultSubmissionPolicy,
    requireChangeSummaryFromSecondRevision: true,
    requireSelfCheck: true,
    requireSourceData: true,
  };

  it("足りない条件の一覧を付けて断り、そろえば確定する", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx, { genre: "graphic" });
    await submitRevision(ctx, work.id);
    const missing = await prepareUploaded(ctx, work.id, principals.creator);
    await expect(
      confirmSubmission(ctx, principals.creator, { sessionId: missing, policy: all }),
    ).rejects.toThrowError(
      code("revision_requirements_unmet", {
        unmet: ["change_summary", "self_check", "source_data"],
      }),
    );
    const complete = await prepareUploaded(ctx, work.id, principals.creator, {
      changeSummary: "表紙を直した",
      selfChecks: ["theme_font", "balance", "committee_output", "intent_comment"],
      items: [
        { fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" },
        { fileName: "a.ai", mimeType: "application/illustrator", type: "other", role: "source" },
      ],
    });
    const { revision } = await confirmSubmission(ctx, principals.creator, {
      sessionId: complete,
      policy: all,
    });
    expect(revision.sequence).toBe(2);
  });

  it("既定ではどれも求めない（変更点・セルフチェック・元データが無くても出せる）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx, { genre: "graphic" });
    await submitRevision(ctx, work.id);
    const sessionId = await prepareUploaded(ctx, work.id, principals.creator);
    const { revision } = await confirmSubmission(ctx, principals.creator, { sessionId });
    expect(revision.sequence).toBe(2);
  });
});
