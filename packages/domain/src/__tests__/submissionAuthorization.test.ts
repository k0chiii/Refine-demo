import { describe, expect, it } from "vite-plus/test";
import { isAllowed, type WorkAction } from "../acl/authorize.ts";
import type { PermissionLevel, Principal, WorkPermissionGrant } from "../acl/Permission.ts";
import { evaluateFinalization } from "../approval/ApprovalPolicy.ts";
import { makeRevision, makeWork } from "./fixtures.ts";

/**
 * 版の提出に関わる権限の答え（職責・ACL × 操作）。統括・校了者・管理者は制作者と同じように版を出せる。
 * 代理という扱いは無い（利用者指示 2026-12-08）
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

function allowedTable() {
  return Object.fromEntries(
    Object.entries(people).map(([name, principal]) => [
      name,
      actions.filter((a) => isAllowed(a, { work, grants, principal })).join(" "),
    ]),
  );
}

describe("版の提出に関わる権限", () => {
  it("制作者・統括・校了者・管理者と edit 以上の ACL が版を出せる。校正者は出せない", () => {
    const table = allowedTable();
    expect(table).toMatchSnapshot();
    const submitters = Object.keys(people).filter((name) =>
      table[name]!.split(" ").includes("revision.submit"),
    );
    expect(submitters).toEqual([
      "creator",
      "approver",
      "manager",
      "managerEdit",
      "editAcl",
      "manageAcl",
      "sysadmin",
    ]);
  });

  it("ほかの制作物の統括は出せない", () => {
    const other = makeWork({ managerIds: ["someone"] });
    expect(
      isAllowed("revision.submit", { work: other, grants: [], principal: people.manager }),
    ).toBe(false);
  });

  it("版を出した校了者（制作者ではない）も、既定のポリシーではほかの版と同じく独立確認なしに校了できる", () => {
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
