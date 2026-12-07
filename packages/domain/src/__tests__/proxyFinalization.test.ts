import { describe, expect, it } from "vite-plus/test";
import type { ApprovalConfirmation } from "../approval/ApprovalConfirmation.ts";
import {
  evaluateFinalization,
  evaluateIndependentConfirmation,
  requiresIndependentConfirmation,
  requiresIndependentConfirmationFor,
} from "../approval/ApprovalPolicy.ts";
import { defaultSubmissionPolicy, type SubmissionPolicy } from "../revision/SubmissionPolicy.ts";
import { HOUR, makeRevision, makeWork, T0 } from "./fixtures.ts";

/**
 * 代理提出を認めたとき（既定）の自己校了（D2）。統括 manager は校了者でもあり、制作者の代わりに版を出した。
 * 校了者は manager と approver の 2 人で、どちらか 1 人の宣言で校了になる。
 */
const proxyOn: SubmissionPolicy = defaultSubmissionPolicy;
const proxyOff: SubmissionPolicy = { ...defaultSubmissionPolicy, proxySubmission: [] };
const work = makeWork({
  managerIds: ["manager", "manager2"],
  approverId: "manager",
  approverIds: ["manager", "approver"],
  approvalQuorum: 1,
});
const revisions = [makeRevision({ submittedBy: "manager" })];
const confirmation = (over: Partial<ApprovalConfirmation> = {}): ApprovalConfirmation => ({
  id: "c1",
  workId: "work1",
  revisionId: "rev1",
  confirmerId: "manager2",
  confirmedAt: T0 + HOUR,
  ...over,
});
const finalize = (over: Partial<Parameters<typeof evaluateFinalization>[0]> = {}) =>
  evaluateFinalization({
    work,
    revisionId: "rev1",
    revisions,
    threads: [],
    actorId: "manager",
    submissionPolicy: proxyOn,
    ...over,
  });

describe("代理提出した校了者の校了（D2）", () => {
  it("版を出した校了者は、独立確認が無ければ自分の宣言で校了できない", () => {
    expect(() => finalize()).toThrowError(
      expect.objectContaining({ code: "approval_self_approval_not_allowed" }),
    );
  });

  it("ほかの人の独立確認があれば校了でき、自己校了として記録に残る", () => {
    const out = finalize({ confirmations: [confirmation()] });
    expect(out.reached).toBe(true);
    expect(out.requiredChecksSnapshot["selfApproval"]).toBe(true);
    expect(out.requiredChecksSnapshot["independentConfirmation"]).toMatchObject({
      confirmerId: "manager2",
    });
  });

  it("版を出した本人・ほかの校了者の確認は独立確認に数えない", () => {
    for (const confirmerId of ["manager", "approver"])
      expect(() => finalize({ confirmations: [confirmation({ confirmerId })] })).toThrowError(
        expect.objectContaining({ code: "approval_self_approval_not_allowed" }),
      );
  });

  it("版を出していない校了者は、代理提出の版をふだんどおり校了できる", () => {
    const out = finalize({ actorId: "approver" });
    expect(out.reached).toBe(true);
    expect(out.requiredChecksSnapshot["selfApproval"]).toBe(false);
  });

  it("代理提出を切っていれば、版を出した校了者も独立確認なしに校了できる", () => {
    expect(finalize({ submissionPolicy: proxyOff }).reached).toBe(true);
  });

  it("提出のポリシーを渡さなければ既定（代理提出あり）で数える", () => {
    const req = { work, revisionId: "rev1", revisions, threads: [], actorId: "manager" };
    expect(() => evaluateFinalization(req)).toThrowError(
      expect.objectContaining({ code: "approval_self_approval_not_allowed" }),
    );
  });
});

describe("代理提出した校了者の独立確認（D2）", () => {
  it("独立確認が要るのは、校了候補の版を出した校了者の宣言だけ", () => {
    const [candidate] = revisions;
    expect(requiresIndependentConfirmation(work, undefined, candidate, proxyOn)).toBe(true);
    expect(requiresIndependentConfirmationFor(work, "manager", undefined, candidate, proxyOn)).toBe(
      true,
    );
    expect(
      requiresIndependentConfirmationFor(work, "approver", undefined, candidate, proxyOn),
    ).toBe(false);
    // 制作者が出した版・代理提出を切っているときは要らない
    const byCreator = makeRevision();
    expect(requiresIndependentConfirmation(work, undefined, byCreator, proxyOn)).toBe(false);
    expect(requiresIndependentConfirmation(work, undefined, candidate, proxyOff)).toBe(false);
    expect(requiresIndependentConfirmation(work)).toBe(false);
  });

  it("独立した人は確認を記録でき、版を出した本人は記録できない", () => {
    const req = { work, revisions, revisionId: "rev1", submissionPolicy: proxyOn };
    expect(evaluateIndependentConfirmation({ ...req, confirmerId: "manager2" }).id).toBe("rev1");
    expect(() => evaluateIndependentConfirmation({ ...req, confirmerId: "manager" })).toThrowError(
      expect.objectContaining({ code: "approval_confirmer_not_independent" }),
    );
  });

  it("代理提出を切っていれば、独立確認は要らない", () => {
    expect(() =>
      evaluateIndependentConfirmation({
        work,
        revisions,
        revisionId: "rev1",
        confirmerId: "manager2",
        submissionPolicy: proxyOff,
      }),
    ).toThrowError(expect.objectContaining({ code: "approval_confirmation_not_needed" }));
  });
});
