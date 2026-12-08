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
 * 版の提出に関わる権限の答え（職責・ACL × 操作）。代理提出を切ったときの答えを表で固定し、
 * 既定（統括・校了者の代理提出あり。利用者決定 2026-12-07）との違いを確かめる。
 */
const actions: WorkAction[] = [
  "work.view",
  "work.edit",
  "revision.submit",
  "comment.post",
  "comment.reply",
  "review.participate",
  "comment.decide",
  "comment.resolve",
  "review.assign",
  "work.finalize",
  "work.reopen",
  "work.cancel",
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
  reviewAcl: person("review-acl"),
  editAcl: person("edit-acl"),
  manageAcl: person("manage-acl"),
  sysadmin: person("sysadmin", true),
  stranger: person("stranger"),
};
const work = makeWork({ managerIds: ["manager", "manager-edit"] });

const proxyOff: SubmissionPolicy = { ...defaultSubmissionPolicy, proxySubmission: [] };

function allowedTable(extra: Partial<AuthorizationContext> = { submissionPolicy: proxyOff }) {
  return Object.fromEntries(
    Object.entries(people).map(([name, principal]) => [
      name,
      actions.filter((a) => isAllowed(a, { work, grants, principal, ...extra })).join(" "),
    ]),
  );
}

describe("代理提出を切ったときの版の提出に関わる権限", () => {
  it("版を出せるのは制作者と edit 以上の ACL だけ。統括は ACL が無ければ出せない", () => {
    expect(allowedTable()).toMatchSnapshot();
    expect(allowedTable().manager).not.toContain("revision.submit");
  });

  it("版を出した校了者（制作者ではない）は、独立確認なしに校了できる", () => {
    const out = evaluateFinalization({
      work: makeWork({ approverId: "manager" }),
      revisionId: "rev1",
      revisions: [makeRevision({ submittedBy: "manager" })],
      threads: [],
      actorId: "manager",
      submissionPolicy: proxyOff,
    });
    expect(out.reached).toBe(true);
    expect(out.requiredChecksSnapshot["independentConfirmation"]).toBeNull();
  });
});

describe("代理提出（SubmissionPolicy.proxySubmission）", () => {
  const manager: SubmissionPolicy = { ...defaultSubmissionPolicy, proxySubmission: ["manager"] };

  it("既定では、ACL の無い統括と校了者も版を出せる。ほかの人・ほかの操作の答えは変わらない", () => {
    const off = allowedTable();
    expect(allowedTable({})).toEqual({
      ...off,
      manager: off.manager!.replace("work.edit", "work.edit revision.submit"),
      approver: off.approver!.replace("work.view", "work.view revision.submit"),
    });
    expect(allowedTable({ submissionPolicy: defaultSubmissionPolicy })).toEqual(allowedTable({}));
  });

  it("既定で代理提出になるのは統括と校了者。制作者・edit 以上の ACL がある人・システム管理者は本人として出す", () => {
    const proxies = (submissionPolicy?: SubmissionPolicy) =>
      Object.entries(people)
        .filter(([, principal]) =>
          isProxySubmitter({
            work,
            grants,
            principal,
            ...(submissionPolicy ? { submissionPolicy } : {}),
          }),
        )
        .map(([name]) => name);
    expect(proxies()).toEqual(["approver", "manager"]);
    expect(proxies(manager)).toEqual(["manager"]);
    expect(proxies(proxyOff)).toEqual([]);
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
