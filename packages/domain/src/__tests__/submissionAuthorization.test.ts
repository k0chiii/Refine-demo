import { describe, expect, it } from "vite-plus/test";
import {
  isAllowed,
  isProxySubmitter,
  type AuthorizationContext,
  type WorkAction,
} from "../acl/authorize.ts";
import type { PermissionLevel, Principal, WorkPermissionGrant } from "../acl/Permission.ts";
import { evaluateFinalization } from "../approval/ApprovalPolicy.ts";
import { defaultSubmissionPolicy, type SubmissionPolicy } from "../revision/SubmissionPolicy.ts";
import { makeRevision, makeWork } from "./fixtures.ts";

/**
 * 版の提出に関わる権限のいまの答え（職責・ACL × 操作）。提出のポリシーを足しても、既定のままなら
 * どの答えも変わらないことをこの表で確かめる。
 */
const actions: WorkAction[] = [
  "work.view",
  "work.edit",
  "revision.submit",
  "comment.post",
  "comment.reply",
  "review.participate",
  "comment.decide",
  "review.assign",
  "work.finalize",
  "work.reopen",
  "approval.confirm",
  "acl.manage",
  "audit.view",
];

const person = (userId: string, isSystemAdmin = false): Principal => ({
  userId,
  isSystemAdmin,
  groupIds: [],
  orgPermissions: [],
});
const grant = (userId: string, permission: PermissionLevel): WorkPermissionGrant => ({
  workId: "work1",
  principalType: "user",
  principalId: userId,
  permission,
  grantedBy: "sysadmin",
  grantedAt: 0,
});
const grants = [
  grant("view-acl", "view"),
  grant("review-acl", "review"),
  grant("edit-acl", "edit"),
  grant("manage-acl", "manage"),
  grant("manager-edit", "edit"),
];
const people = {
  creator: person("creator"),
  approver: person("approver"),
  manager: person("manager"),
  managerEdit: person("manager-edit"),
  viewAcl: person("view-acl"),
  reviewAcl: person("review-acl"),
  editAcl: person("edit-acl"),
  manageAcl: person("manage-acl"),
  sysadmin: person("sysadmin", true),
  stranger: person("stranger"),
};
const work = makeWork({ managerIds: ["manager", "manager-edit"] });

function allowedTable(extra: Partial<AuthorizationContext> = {}) {
  return Object.fromEntries(
    Object.entries(people).map(([name, principal]) => [
      name,
      actions.filter((a) => isAllowed(a, { work, grants, principal, ...extra })).join(" "),
    ]),
  );
}

const todayTable = {
  creator:
    "work.view revision.submit comment.post comment.reply review.participate comment.decide review.assign approval.confirm",
  approver:
    "work.view comment.post comment.reply review.participate work.finalize work.reopen approval.confirm audit.view",
  manager:
    "work.view work.edit comment.post comment.reply review.participate review.assign approval.confirm audit.view",
  managerEdit:
    "work.view work.edit revision.submit comment.post comment.reply review.participate comment.decide review.assign approval.confirm audit.view",
  viewAcl: "work.view comment.post comment.reply",
  reviewAcl: "work.view comment.post comment.reply review.participate approval.confirm",
  editAcl:
    "work.view revision.submit comment.post comment.reply review.participate comment.decide review.assign approval.confirm",
  manageAcl:
    "work.view work.edit revision.submit comment.post comment.reply review.participate comment.decide review.assign approval.confirm",
  sysadmin: "work.view comment.post comment.reply acl.manage audit.view",
  stranger: "work.view comment.post comment.reply",
};

describe("版の提出に関わる権限のいまの答え", () => {
  it("版を出せるのは制作者と edit 以上の ACL だけ。主管は ACL が無ければ出せない", () => {
    expect(allowedTable()).toEqual(todayTable);
  });

  it("提出のポリシーが既定（代理提出なし）なら、ポリシーを渡しても答えは同じ", () => {
    expect(allowedTable({ submissionPolicy: defaultSubmissionPolicy })).toEqual(todayTable);
  });

  it("版を出した校了者（制作者ではない）は、独立確認なしに校了できる", () => {
    const out = evaluateFinalization({
      work: makeWork({ approverId: "manager" }),
      revisionId: "rev1",
      revisions: [makeRevision({ submittedBy: "manager" })],
      threads: [],
      actorId: "manager",
    });
    expect(out.reached).toBe(true);
    expect(out.requiredChecksSnapshot["independentConfirmation"]).toBeNull();
  });
});

describe("代理提出（SubmissionPolicy.proxySubmission）", () => {
  const manager: SubmissionPolicy = { ...defaultSubmissionPolicy, proxySubmission: "manager" };

  it("manager にすると、ACL の無い主管も版を出せる。ほかの人・ほかの操作の答えは変わらない", () => {
    expect(allowedTable({ submissionPolicy: manager })).toEqual({
      ...todayTable,
      manager:
        "work.view work.edit revision.submit comment.post comment.reply review.participate review.assign approval.confirm audit.view",
    });
  });

  it("代理提出になるのは主管だけ。制作者・edit 以上の ACL がある人は本人として出す", () => {
    const proxies = Object.entries(people)
      .filter(([, principal]) =>
        isProxySubmitter({ work, grants, principal, submissionPolicy: manager }),
      )
      .map(([name]) => name);
    expect(proxies).toEqual(["manager"]);
    expect(isProxySubmitter({ work, grants, principal: people.manager })).toBe(false);
  });

  it("制作者でもある主管は本人として出す", () => {
    const both = makeWork({ creatorIds: ["manager"] });
    const ctx = { work: both, grants: [], principal: people.manager, submissionPolicy: manager };
    expect(isAllowed("revision.submit", ctx)).toBe(true);
    expect(isProxySubmitter(ctx)).toBe(false);
  });

  it("ほかの制作物の主管は出せない", () => {
    const other = makeWork({ managerIds: ["someone"] });
    expect(
      isAllowed("revision.submit", {
        work: other,
        grants: [],
        principal: people.manager,
        submissionPolicy: manager,
      }),
    ).toBe(false);
  });
});
