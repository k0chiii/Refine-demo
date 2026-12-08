import { describe, expect, it } from "vite-plus/test";
import { canCompleteChecks } from "../acl/authorize.ts";
import type { Principal } from "../acl/Permission.ts";
import { makeWork } from "./fixtures.ts";

const person = (userId: string): Principal => ({
  userId,
  isSystemAdmin: false,
  groupIds: [],
  orgPermissions: [],
});
const work = makeWork();

// 利用者決定 2026-12-07「校正自体に権限は設けたくない」
describe("専門確認を完了できる立場（canCompleteChecks）", () => {
  it("版に校正者として割り当てられた人は、ACL も職責も無くても完了できる", () => {
    const ctx = { work, grants: [], principal: person("assignee") };
    expect(canCompleteChecks(ctx, true)).toBe(true);
    expect(canCompleteChecks(ctx, false)).toBe(false);
  });

  it("割り当てが無くても、校正に参加できる人（職責・review 以上の ACL）は完了できる", () => {
    for (const userId of ["creator", "approver", "manager"])
      expect(canCompleteChecks({ work, grants: [], principal: person(userId) }, false)).toBe(true);
  });
});
