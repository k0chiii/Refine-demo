import { defaultSubmissionPolicy, type Principal, type SubmissionPolicy } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import {
  confirmIndependently,
  finalizeWork,
  getConfirmationStatus,
} from "../usecases/approvals.ts";
import { revisionCapabilities, workCapabilities } from "../usecases/capabilities.ts";
import {
  confirmSubmission,
  prepareSubmission,
  proxySubmissionReasons,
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
const proxyOn: SubmissionPolicy = { ...defaultSubmissionPolicy, proxySubmission: ["manager"] };
const proxyOff: SubmissionPolicy = { ...defaultSubmissionPolicy, proxySubmission: [] };
const REASON = "制作者が締切に間に合わないため引き取った";

/** 準備 → 転送 → 確定の手前まで（確定の入力は呼び出し側で変える） */
async function prepareUploaded(
  ctx: InMemoryContext,
  workId: string,
  principal: Principal,
  policy: SubmissionPolicy,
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
    policy,
    ...over,
  });
  for (const item of prepared.items)
    if (item.keyPrefix)
      await uploadVerifiedItem(ctx, principal, { itemId: item.id, size: 1, sha256: "x", policy });
  return prepared.session.id;
}

describe("代理提出（SubmissionPolicy.proxySubmission）", () => {
  it("代理提出を切ると統括は版を出せない（準備の時点で断る）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    await expect(
      submitRevision(ctx, work.id, {
        principal: principals.manager,
        proxyReason: REASON,
        policy: proxyOff,
      }),
    ).rejects.toThrowError(code("forbidden"));
  });

  it("既定では統括と校了者が理由を付けて出せる（利用者決定 2026-12-07）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    for (const principal of [principals.manager, principals.approver]) {
      const revision = await submitRevision(ctx, work.id, { principal, proxyReason: REASON });
      expect(revision.submittedBy).toBe(principal.userId);
      expect((await proxySubmissionReasons(ctx, work, [revision])).get(revision.id)).toBe(REASON);
    }
    const sessionId = await prepareUploaded(
      ctx,
      work.id,
      principals.approver,
      defaultSubmissionPolicy,
    );
    await expect(confirmSubmission(ctx, principals.approver, { sessionId })).rejects.toThrowError(
      code("revision_requirements_unmet", { unmet: ["proxy_reason"] }),
    );
  });

  it("manager だけなら統括が理由を付けて出せる。出した人は主管で、理由は版の確定の監査に残る", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const revision = await submitRevision(ctx, work.id, {
      principal: principals.manager,
      policy: proxyOn,
      proxyReason: `  ${REASON}  `,
    });
    expect(revision.submittedBy).toBe(principals.manager.userId);
    const confirm = ctx.state.audit.find(
      (e) => e.entityId === revision.id && e.operation === "confirm",
    );
    expect(confirm?.after).toMatchObject({ proxyReason: REASON });
    expect(await proxySubmissionReasons(ctx, work, [revision])).toEqual(
      new Map([[revision.id, REASON]]),
    );
  });

  it("統括の代理提出は理由が無いと確定しない（版は作らない）", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    for (const proxyReason of [undefined, "   "]) {
      const sessionId = await prepareUploaded(ctx, work.id, principals.manager, proxyOn);
      await expect(
        confirmSubmission(ctx, principals.manager, {
          sessionId,
          policy: proxyOn,
          ...(proxyReason !== undefined ? { proxyReason } : {}),
        }),
      ).rejects.toThrowError(code("revision_requirements_unmet", { unmet: ["proxy_reason"] }));
    }
    expect(await ctx.revisions.listByWork(work.id)).toEqual([]);
  });

  it("制作者は manager でも理由なしに出せ、理由は残らない。ほかの人はいまどおり出せない", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const revision = await submitRevision(ctx, work.id, { policy: proxyOn });
    const confirm = ctx.state.audit.find(
      (e) => e.entityId === revision.id && e.operation === "confirm",
    );
    expect(confirm?.after).not.toHaveProperty("proxyReason");
    expect(await proxySubmissionReasons(ctx, work, [revision])).toEqual(new Map());
    for (const principal of [principals.reviewer, principals.stranger, principals.approver])
      await expect(
        submitRevision(ctx, work.id, { principal, policy: proxyOn, proxyReason: REASON }),
      ).rejects.toThrowError(code("forbidden"));
  });

  it("取り下げ（無効化）も提出と同じ: manager なら統括もでき、代理提出を切るとできない", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const revision = await submitRevision(ctx, work.id);
    await expect(
      voidRevisionUseCase(ctx, principals.manager, {
        revisionId: revision.id,
        reason: "誤提出",
        policy: proxyOff,
      }),
    ).rejects.toThrowError(code("forbidden"));
    const voided = await voidRevisionUseCase(ctx, principals.manager, {
      revisionId: revision.id,
      reason: "誤提出",
      policy: proxyOn,
    });
    expect(voided.reviewState).toBe("void");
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
    const missing = await prepareUploaded(ctx, work.id, principals.creator, all);
    await expect(
      confirmSubmission(ctx, principals.creator, { sessionId: missing, policy: all }),
    ).rejects.toThrowError(
      code("revision_requirements_unmet", {
        unmet: ["change_summary", "self_check", "source_data"],
      }),
    );
    const complete = await prepareUploaded(ctx, work.id, principals.creator, all, {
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
    const sessionId = await prepareUploaded(
      ctx,
      work.id,
      principals.creator,
      defaultSubmissionPolicy,
    );
    const { revision } = await confirmSubmission(ctx, principals.creator, { sessionId });
    expect(revision.sequence).toBe(2);
  });
});

describe("代理提出した版の校了（D2）", () => {
  /** 統括 manager は校了者でもある。校了者は manager と approver で、どちらか 1 人の宣言で校了 */
  async function proxySubmittedWork() {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx, {
      managerIds: [principals.manager.userId, principals.reviewer.userId],
      approverIds: [principals.manager.userId, principals.approver.userId],
    });
    const revision = await submitRevision(ctx, work.id, {
      principal: principals.manager,
      policy: proxyOn,
      proxyReason: REASON,
    });
    return { ctx, work, revision };
  }

  it("版を出した校了者は、独立確認が無いと校了できず、ほかの人の独立確認があれば校了できる", async () => {
    const { ctx, work, revision } = await proxySubmittedWork();
    const input = { workId: work.id, revisionId: revision.id, submissionPolicy: proxyOn };
    await expect(finalizeWork(ctx, principals.manager, input)).rejects.toThrowError(
      code("approval_self_approval_not_allowed"),
    );
    const status = await getConfirmationStatus(ctx, principals.manager, {
      workId: work.id,
      submissionPolicy: proxyOn,
    });
    expect(status).toMatchObject({ required: true, requiredForMe: true, valid: null });
    await confirmIndependently(ctx, principals.reviewer, {
      revisionId: revision.id,
      submissionPolicy: proxyOn,
    });
    const out = await finalizeWork(ctx, principals.manager, input);
    expect(out.finalized).toBe(true);
  });

  it("版を出していない校了者は、代理提出の版をふだんどおり校了できる", async () => {
    const { ctx, work, revision } = await proxySubmittedWork();
    const out = await finalizeWork(ctx, principals.approver, {
      workId: work.id,
      revisionId: revision.id,
      submissionPolicy: proxyOn,
    });
    expect(out.finalized).toBe(true);
  });
});

describe("代理提出の操作可否（capabilities）", () => {
  it("代理提出できる人には代理提出の入口と取り下げを出す。本人として出す入口は出さない", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx);
    const approval = { approverIds: [principals.approver.userId], declaredIds: [], quorum: 1 };
    const at = (principal: Principal, submissionPolicy?: SubmissionPolicy) =>
      workCapabilities({
        work: { ...work, lifecycle: "active" },
        grants: [],
        principal,
        approval,
        ...(submissionPolicy ? { submissionPolicy } : {}),
      }).actions;
    expect(at(principals.manager, proxyOff)).toMatchObject({ submit: false, proxySubmit: false });
    expect(at(principals.manager)).toMatchObject({ submit: false, proxySubmit: true });
    expect(at(principals.approver)).toMatchObject({ submit: false, proxySubmit: true });
    expect(at(principals.approver, proxyOn)).toMatchObject({ submit: false, proxySubmit: false });
    expect(at(principals.manager, proxyOn)).toMatchObject({ submit: false, proxySubmit: true });
    expect(at(principals.creator, proxyOn)).toMatchObject({ submit: true, proxySubmit: false });
    expect(at(principals.stranger, proxyOn)).toMatchObject({ submit: false, proxySubmit: false });

    const revision = await submitRevision(ctx, work.id);
    const canVoid = (submissionPolicy?: SubmissionPolicy) =>
      revisionCapabilities({
        work,
        grants: [],
        principal: principals.manager,
        revision,
        acceptingRevisionId: revision.id,
        myAssignment: null,
        now: ctx.clock.now(),
        ...(submissionPolicy ? { submissionPolicy } : {}),
      }).can.void;
    expect(canVoid(proxyOff)).toBe(false);
    expect(canVoid(proxyOn)).toBe(true);
  });
});
