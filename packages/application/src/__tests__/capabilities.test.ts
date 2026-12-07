import {
  defaultSubmissionPolicy,
  type Principal,
  type Work,
  type WorkPermissionGrant,
} from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import {
  accountCapabilities,
  checkCapabilities,
  processingCapabilities,
  revisionCapabilities,
  threadCapabilities,
  workCapabilities,
  workRowCapabilities,
} from "../usecases/capabilities.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { HOUR, principals, seedWork } from "../testing/scenario.ts";

const NOW = Date.UTC(2026, 10, 1, 9);
const noOrg = (p: Principal): Principal => ({ ...p, orgPermissions: [] });

async function work(over: Partial<Work> = {}): Promise<Work> {
  return { ...(await seedWork(createInMemoryContext())), ...over };
}

const revision = {
  id: "r2",
  reviewState: "open" as const,
  deadlineAt: NOW + HOUR,
};

describe("校正画面の操作可否（revisionCapabilities）", () => {
  const caps = async (
    principal: Principal,
    over: Partial<Parameters<typeof revisionCapabilities>[0]> = {},
  ) =>
    revisionCapabilities({
      work: await work(),
      grants: [],
      principal,
      revision,
      acceptingRevisionId: "r2",
      myAssignment: null,
      now: NOW,
      ...over,
    });

  it("制作者は受付中・期限前の版にコメント・採否・取り下げ・持ち越しができる", async () => {
    const { can, commentBlockedReason } = await caps(principals.creator);
    expect(can).toMatchObject({ comment: true, decide: true, void: true, carryForward: true });
    expect(commentBlockedReason).toBeNull();
  });

  it("校了者は採否を決められないが、解決はできる", async () => {
    const { can } = await caps(principals.approver);
    expect(can).toMatchObject({ decide: false, resolve: true });
  });

  it("投稿できない理由は、校了 → 版の締切り → 期限 → 受付中でない の順に決まる", async () => {
    const finalized = await work({ lifecycle: "finalized" });
    expect((await caps(principals.creator, { work: finalized })).commentBlockedReason).toBe(
      "finalized",
    );
    const closed = {
      ...revision,
      reviewState: "closed" as const,
      reviewClosedReason: "void" as const,
    };
    expect(
      (await caps(principals.creator, { revision: closed, acceptingRevisionId: null }))
        .commentBlockedReason,
    ).toBe("void");
    const late = { ...revision, deadlineAt: NOW - 1 };
    expect((await caps(principals.creator, { revision: late })).commentBlockedReason).toBe(
      "deadline",
    );
    expect(
      (await caps(principals.creator, { acceptingRevisionId: "r3" })).commentBlockedReason,
    ).toBe("not_latest");
  });

  it("取り下げ（無効化）は進行中の制作物の受付中の版だけ（サーバーの assertWorkActive と同じ）", async () => {
    expect((await caps(principals.creator)).can.void).toBe(true);
    for (const lifecycle of ["draft", "on_hold", "cancelled", "finalized"] as const)
      expect((await caps(principals.creator, { work: await work({ lifecycle }) })).can.void).toBe(
        false,
      );
  });

  it("校正完了は自分の割当が未回答のときだけ", async () => {
    expect(
      (await caps(principals.reviewer, { myAssignment: { state: "viewed" } })).can.completeReview,
    ).toBe(true);
    expect(
      (await caps(principals.reviewer, { myAssignment: { state: "responded" } })).can
        .completeReview,
    ).toBe(false);
    expect((await caps(principals.reviewer)).can.completeReview).toBe(false);
  });

  it("版へのリアクションは見られる人なら校了後・受付終了後も付けられる。無効化した版には付けられない", async () => {
    const finalized = await work({ lifecycle: "finalized" });
    expect((await caps(principals.creator, { work: finalized })).can.react).toBe(true);
    const closed = { ...revision, reviewState: "closed" as const };
    expect(
      (await caps(principals.reviewer, { revision: closed, acceptingRevisionId: null })).can.react,
    ).toBe(true);
    const voided = { ...revision, reviewState: "void" as const };
    expect((await caps(principals.creator, { revision: voided })).can.react).toBe(false);
  });
});

describe("専門確認の操作可否（checkCapabilities）", () => {
  it("担当者本人は完了だけ、統括・校了者は誰の確認でも完了・免除できる", async () => {
    const w = await work();
    const check = { state: "pending" as const, assigneeId: principals.reviewer.userId };
    const review: WorkPermissionGrant = {
      workId: w.id,
      principalType: "user",
      principalId: principals.reviewer.userId,
      permission: "review",
      grantedBy: principals.sysadmin.userId,
      grantedAt: 0,
    };
    const asReviewer = { work: w, principal: principals.reviewer, assignedToRevision: false };
    expect(checkCapabilities({ ...asReviewer, grants: [review] })(check)).toEqual({
      canComplete: true,
      canWaive: false,
    });
    // 割り当ても ACL も職責も無い担当者は完了できない（completeRequiredCheck が断る）
    expect(checkCapabilities({ ...asReviewer, grants: [] })(check).canComplete).toBe(false);
    for (const p of [principals.manager, principals.approver])
      expect(
        checkCapabilities({ work: w, grants: [], principal: p, assignedToRevision: false })(check),
      ).toEqual({
        canComplete: true,
        canWaive: true,
      });
  });

  it("版に割り当てられた校正者は、ACL も職責も無くても自分の確認を完了できる（担当外は出さない）", async () => {
    const assigned = {
      work: await work(),
      grants: [],
      principal: principals.reviewer,
      assignedToRevision: true,
    };
    const mine = { state: "pending" as const, assigneeId: principals.reviewer.userId };
    expect(checkCapabilities(assigned)(mine)).toEqual({ canComplete: true, canWaive: false });
    expect(checkCapabilities(assigned)({ state: "pending" }).canComplete).toBe(false);
  });

  it("済んだ確認と校了後の制作物の確認には何もできない", async () => {
    const pending = { state: "pending" as const };
    const done = { state: "done" as const };
    const manager = { grants: [], principal: principals.manager, assignedToRevision: false };
    expect(checkCapabilities({ ...manager, work: await work() })(done)).toEqual({
      canComplete: false,
      canWaive: false,
    });
    expect(
      checkCapabilities({ ...manager, work: await work({ lifecycle: "finalized" }) })(pending),
    ).toEqual({ canComplete: false, canWaive: false });
  });
});

describe("コメントの履歴の操作可否（threadCapabilities）", () => {
  it("削除されたコメントには採否を付けない", async () => {
    const base = { work: await work(), grants: [], principal: principals.creator };
    expect(threadCapabilities({ ...base, thread: {} }).canDecide).toBe(true);
    expect(threadCapabilities({ ...base, thread: { deletedAt: NOW } }).canDecide).toBe(false);
  });
});

describe("制作物の詳細の操作可否（workCapabilities）", () => {
  const approval = (declaredIds: string[], quorum = 2) => ({
    approverIds: [principals.approver.userId, "u_approver2"],
    declaredIds,
    quorum,
  });

  it("未宣言の校了者は進行中の制作物で宣言でき、ほかの校了者の宣言と合わせて人数に届く", async () => {
    const caps = workCapabilities({
      work: await work(),
      grants: [],
      principal: principals.approver,
      approval: approval(["u_approver2"]),
    });
    expect(caps.actions.declare).toBe(true);
    expect(caps.reachesWithMyDeclaration).toBe(true);
  });

  it("宣言済みの校了者は宣言できない", async () => {
    const caps = workCapabilities({
      work: await work(),
      grants: [],
      principal: principals.approver,
      approval: approval([principals.approver.userId]),
    });
    expect(caps.canDeclare).toBe(false);
    expect(caps.actions.declare).toBe(false);
  });

  it("版の提出は、出せる人が進行中の制作物でだけ。再開は校了後の校了者だけ", async () => {
    const edit: WorkPermissionGrant = {
      workId: "w",
      principalType: "user",
      principalId: principals.stranger.userId,
      permission: "edit",
      grantedBy: principals.sysadmin.userId,
      grantedAt: 0,
    };
    const of = async (principal: Principal, lifecycle: Work["lifecycle"], grants = [edit]) =>
      workCapabilities({
        work: await work({ lifecycle }),
        grants,
        principal,
        approval: approval([]),
      }).actions;
    expect((await of(principals.creator, "active")).submit).toBe(true);
    expect((await of(principals.stranger, "active")).submit).toBe(true);
    expect((await of(principals.creator, "on_hold")).submit).toBe(false);
    expect((await of(principals.manager, "active")).submit).toBe(false);
    expect((await of(principals.approver, "finalized")).reopen).toBe(true);
    expect((await of(principals.approver, "active")).reopen).toBe(false);
  });
});

describe("代理提出の旗（workCapabilities）", () => {
  const approval = { approverIds: [principals.approver.userId], declaredIds: [], quorum: 1 };
  const proxyOn = defaultSubmissionPolicy;

  it("代理提出を切ると統括は版を出せない", async () => {
    const caps = workCapabilities({
      work: await work(),
      grants: [],
      principal: principals.manager,
      approval,
      submissionPolicy: { ...defaultSubmissionPolicy, proxySubmission: [] },
    });
    expect(caps.can.submit).toBe(false);
    expect(caps.actions).toMatchObject({ submit: false, proxySubmit: false });
  });

  it("既定では統括・校了者は代理提出の入口を使える。SNS の投稿も同じ（利用者決定 2026-12-07）", async () => {
    const of = async (principal: Principal, lifecycle: Work["lifecycle"] = "active") =>
      workCapabilities({
        work: await work({ lifecycle }),
        grants: [],
        principal,
        approval,
        submissionPolicy: proxyOn,
      });
    expect((await of(principals.manager)).can.submit).toBe(false);
    expect((await of(principals.manager)).actions).toMatchObject({
      submit: false,
      proxySubmit: true,
    });
    expect((await of(principals.approver)).actions.proxySubmit).toBe(true);
    expect((await of(principals.manager, "on_hold")).actions.proxySubmit).toBe(false);
    const sns = workCapabilities({
      work: await work({ mediaType: "sns" }),
      grants: [],
      principal: principals.manager,
      approval,
      submissionPolicy: proxyOn,
    });
    expect(sns.actions.proxySubmit).toBe(true);
    // 制作者は本人として出す
    expect((await of(principals.creator)).actions).toMatchObject({
      submit: true,
      proxySubmit: false,
    });
  });
});

describe("制作物一覧の行の操作可否（workRowCapabilities）", () => {
  it("中止・編集は進行中の制作物で、中止は統括・校了者、編集は統括だけ", async () => {
    const w = await work();
    expect(workRowCapabilities(w, principals.manager)).toMatchObject({
      canEdit: true,
      canCancel: true,
    });
    expect(workRowCapabilities(w, principals.approver)).toMatchObject({
      canEdit: false,
      canCancel: true,
    });
    expect(workRowCapabilities(w, principals.creator)).toMatchObject({
      canEdit: false,
      canCancel: false,
    });
    const cancelled = await work({ lifecycle: "cancelled" });
    expect(workRowCapabilities(cancelled, principals.manager)).toMatchObject({
      canEdit: true,
      canCancel: false,
      canEditReviewers: false,
    });
  });

  it("校了者・校正者の編集は組織権限で決まる（校正者は制作者・統括も）", async () => {
    const w = await work();
    expect(workRowCapabilities(w, noOrg(principals.stranger))).toMatchObject({
      canEditApprovers: false,
      canEditReviewers: false,
    });
    expect(
      workRowCapabilities(w, {
        ...principals.stranger,
        orgPermissions: ["approvers:assign", "reviews:assign"],
      }),
    ).toMatchObject({ canEditApprovers: true, canEditReviewers: true });
    expect(workRowCapabilities(w, noOrg(principals.creator)).canEditReviewers).toBe(true);
  });
});

describe("利用者・派生処理の旗", () => {
  it("組織権限から登録・校了者の決定・グループの管理の旗を組む", () => {
    expect(
      accountCapabilities({ ...principals.stranger, orgPermissions: ["works:create"] }),
    ).toEqual({
      canCreateWorks: true,
      canAssignApprovers: false,
      canManageGroups: false,
    });
  });

  it("派生処理は設定が有効で、版を出せる人（代理提出できる統括・校了者を含む）が進行中の制作物で使える", async () => {
    const of = async (
      principal: Principal,
      enabled: boolean,
      lifecycle: Work["lifecycle"] = "active",
    ) =>
      processingCapabilities({
        work: await work({ lifecycle }),
        grants: [],
        principal,
        settings: { enabled },
      }).enabled;
    expect(await of(principals.creator, true)).toBe(true);
    expect(await of(principals.creator, false)).toBe(false);
    expect(await of(principals.manager, true)).toBe(true);
    expect(await of(principals.approver, true)).toBe(true);
    expect(await of(principals.reviewer, true)).toBe(false);
    expect(await of(principals.creator, true, "on_hold")).toBe(false);
  });
});
