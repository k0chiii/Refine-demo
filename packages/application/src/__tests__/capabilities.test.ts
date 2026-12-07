import type { Work, WorkPermissionGrant } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import {
  accountCapabilities,
  canEditApprovers,
  carriedAnchorCapabilities,
  checkCapabilities,
  processingCapabilities,
  revisionCapabilities,
  threadCapabilities,
  workCapabilities,
} from "../usecases/capabilities.ts";
import { principals } from "../testing/principals.ts";

const NOW = 1_000_000;

const work = (over: Partial<Work> = {}): Work => ({
  id: "w1",
  year: 100,
  title: "制作物",
  purpose: "",
  category: "印刷物",
  mediaType: "pdf",
  productionTeamIds: [],
  relatedTeamIds: [],
  managerIds: [principals.manager.userId],
  creatorIds: [principals.creator.userId],
  approverId: principals.approver.userId,
  lifecycle: "active",
  confidentiality: "normal",
  version: 1,
  ...over,
});

const grant = (userId: string, permission: WorkPermissionGrant["permission"]) => ({
  workId: "w1",
  principalType: "user" as const,
  principalId: userId,
  permission,
  grantedBy: principals.sysadmin.userId,
  grantedAt: 0,
});

const revision = (
  over: Partial<{ reviewState: "open" | "closed" | "void" | "scheduled" }> = {},
) => ({
  id: "r2",
  reviewState: "open" as const,
  deadlineAt: NOW + 1,
  ...over,
});

describe("校正画面の操作可否（revisionCapabilities）", () => {
  const base = {
    work: work(),
    grants: [],
    principal: principals.creator,
    revision: revision(),
    acceptingRevisionId: "r2",
    myAssignment: null,
    now: NOW,
  };

  it("受付中・期限前の版なら制作者はコメント・採否・取り下げ・持ち越しができる", () => {
    const r = revisionCapabilities(base);
    expect(r.can).toMatchObject({ comment: true, decide: true, void: true, carryForward: true });
    expect(r.commentBlockedReason).toBeNull();
  });

  it("投稿できない理由は 校了 → 版の受付終了 → 期限 → 最新でない → 権限 の順に決まる", () => {
    const finalized = revisionCapabilities({ ...base, work: work({ lifecycle: "finalized" }) });
    expect(finalized.commentBlockedReason).toBe("finalized");
    expect(finalized.can).toMatchObject({ decide: false, reply: false, addCheck: false });
    // 受付を終えた版は受付中の版ではない
    const closed = revisionCapabilities({
      ...base,
      acceptingRevisionId: null,
      revision: { ...revision({ reviewState: "closed" }), reviewClosedReason: "superseded" },
    });
    expect(closed.commentBlockedReason).toBe("superseded");
    expect(closed.can.void).toBe(false);
    expect(
      revisionCapabilities({
        ...base,
        acceptingRevisionId: null,
        revision: revision({ reviewState: "scheduled" }),
      }).commentBlockedReason,
    ).toBe("closed");
    expect(revisionCapabilities({ ...base, now: NOW + 1 }).commentBlockedReason).toBe("deadline");
    const older = revisionCapabilities({ ...base, acceptingRevisionId: "r3" });
    expect(older.commentBlockedReason).toBe("not_latest");
    expect(older.can.carryForward).toBe(false);
  });

  it("閲覧 ACL の人はコメント・返信だけ。校正者は割当が未完了のあいだ校正を完了できる", () => {
    const viewer = revisionCapabilities({
      ...base,
      principal: principals.reviewer,
      grants: [grant(principals.reviewer.userId, "view")],
      myAssignment: { state: "viewed" },
    });
    expect(viewer.can).toEqual({
      comment: true,
      decide: false,
      reply: true,
      assign: false,
      addCheck: false,
      void: false,
      carryForward: false,
      completeReview: true,
      react: true,
    });
    const done = revisionCapabilities({ ...base, myAssignment: { state: "responded" } });
    expect(done.can.completeReview).toBe(false);
  });

  it("版へのリアクションは見られる人なら校了後・受付終了後も付けられる。無効化した版には付けられない", () => {
    expect(
      revisionCapabilities({ ...base, work: work({ lifecycle: "finalized" }) }).can.react,
    ).toBe(true);
    const closed = revisionCapabilities({
      ...base,
      acceptingRevisionId: null,
      revision: revision({ reviewState: "closed" }),
    });
    expect(closed.can.react).toBe(true);
    const viewOnly = revisionCapabilities({
      ...base,
      principal: principals.reviewer,
      grants: [grant(principals.reviewer.userId, "view")],
    });
    expect(viewOnly.can.react).toBe(true);
    expect(
      revisionCapabilities({ ...base, revision: revision({ reviewState: "void" }) }).can.react,
    ).toBe(false);
  });

  it("取り下げ（無効化）は進行中の制作物の受付中の版だけ（下書き・保留・中止の制作物には出さない）", () => {
    for (const lifecycle of ["draft", "on_hold", "cancelled", "finalized"] as const)
      expect(revisionCapabilities({ ...base, work: work({ lifecycle }) }).can.void).toBe(false);
    expect(revisionCapabilities(base).can.void).toBe(true);
  });
});

describe("持ち越したコメントの位置の操作可否（carriedAnchorCapabilities）", () => {
  const point = { x: 0.5, y: 0.5 };
  const marked = {
    carriedFromThreadId: "t0",
    anchor: { type: "pdf_pin" as const, artifactId: "a2", page: 1, point },
    anchorCarried: true,
  };
  const author = { isAuthor: true, canDecide: false };
  const other = { isAuthor: false, canDecide: false };

  it("前版の位置の印があれば確認も変更もでき、位置が無いまま持ち越したものは変更だけ", () => {
    expect(carriedAnchorCapabilities(marked, author, "active")).toEqual({
      confirmAnchor: true,
      replaceAnchor: true,
    });
    expect(carriedAnchorCapabilities({ carriedFromThreadId: "t0" }, author, "active")).toEqual({
      confirmAnchor: false,
      replaceAnchor: true,
    });
  });

  it("投稿者でも採否判断者でもない人・校了後・確かめた後は出さない", () => {
    const none = { confirmAnchor: false, replaceAnchor: false };
    expect(carriedAnchorCapabilities(marked, other, "active")).toEqual(none);
    expect(carriedAnchorCapabilities(marked, author, "finalized")).toEqual(none);
    const { anchorCarried: _, ...confirmed } = marked;
    void _;
    expect(carriedAnchorCapabilities(confirmed, author, "active")).toEqual(none);
  });
});

describe("専門確認の操作可否（checkCapabilities）", () => {
  const pending = { state: "pending" as const, assigneeId: principals.reviewer.userId };
  const reviewAcl = [grant(principals.reviewer.userId, "review")];
  const at = (
    principal: (typeof principals)[keyof typeof principals],
    over: Partial<Work> = {},
    grants: WorkPermissionGrant[] = [],
  ) => checkCapabilities({ work: work(over), grants, principal })(pending);

  it("担当者本人は完了だけ、主管・校了者は完了と免除、制作者はどちらもできない", () => {
    expect(at(principals.reviewer, {}, reviewAcl)).toEqual({ canComplete: true, canWaive: false });
    expect(at(principals.manager)).toEqual({ canComplete: true, canWaive: true });
    expect(at(principals.approver)).toEqual({ canComplete: true, canWaive: true });
    expect(at(principals.creator)).toEqual({ canComplete: false, canWaive: false });
  });

  it("済んだ確認と、校了後の制作物の確認には何もできない", () => {
    expect(at(principals.manager, { lifecycle: "finalized" })).toEqual({
      canComplete: false,
      canWaive: false,
    });
    expect(
      checkCapabilities({ work: work(), grants: [], principal: principals.manager })({
        state: "done",
      }),
    ).toEqual({ canComplete: false, canWaive: false });
  });

  it("担当者でも、校正に参加できない人（review 以上の ACL も職責も無い）には完了を出さない", () => {
    expect(at(principals.reviewer)).toEqual({ canComplete: false, canWaive: false });
    const viewOnly = [grant(principals.reviewer.userId, "view")];
    expect(at(principals.reviewer, {}, viewOnly)).toEqual({ canComplete: false, canWaive: false });
  });
});

describe("コメントの操作可否（threadCapabilities）", () => {
  const at = (principal: (typeof principals)[keyof typeof principals], over = {}) =>
    threadCapabilities({ work: work(), grants: [], principal, thread: {}, ...over });

  it("採否は制作者と edit 委任だけ。削除されたコメントと校了後の制作物には付けない", () => {
    expect(at(principals.creator).canDecide).toBe(true);
    expect(at(principals.manager).canDecide).toBe(false);
    expect(
      at(principals.reviewer, { grants: [grant(principals.reviewer.userId, "edit")] }).canDecide,
    ).toBe(true);
    expect(at(principals.creator, { thread: { deletedAt: 1 } }).canDecide).toBe(false);
    expect(at(principals.creator, { work: work({ lifecycle: "finalized" }) }).canDecide).toBe(
      false,
    );
  });
});

describe("制作物の操作可否（workCapabilities）", () => {
  const a1 = principals.approver.userId;
  const a2 = principals.stranger.userId;
  const at = (
    principal: (typeof principals)[keyof typeof principals],
    over: Partial<Work> = {},
    declaredIds: string[] = [a2],
  ) =>
    workCapabilities({
      work: work({ approverIds: [a1, a2], approvalQuorum: 2, ...over }),
      grants: [],
      principal,
      approval: { approverIds: [a1, a2], declaredIds, quorum: 2 },
    });

  it("未宣言の校了者は進行中なら宣言でき、その宣言で人数に届く。宣言済みの校了者はもう宣言できない", () => {
    const mine = at(principals.approver);
    expect(mine).toMatchObject({ canDeclare: true, reachesWithMyDeclaration: true });
    expect(mine.actions.declare).toBe(true);
    expect(at(principals.approver, { lifecycle: "on_hold" }).actions.declare).toBe(false);
    const declared = at(principals.stranger);
    expect(declared).toMatchObject({ canDeclare: false, reachesWithMyDeclaration: false });
    expect(declared.actions.declare).toBe(false);
  });

  it("主管は進行中に割当・編集・保留・中止、保留中なら再開・中止。校了後と中止後は編集も移動もない", () => {
    expect(at(principals.manager).actions).toEqual({
      declare: false,
      reopen: false,
      assign: true,
      edit: true,
      lifecycle: ["on_hold", "cancelled"],
    });
    expect(at(principals.manager, { lifecycle: "on_hold" }).actions).toMatchObject({
      assign: false,
      lifecycle: ["active", "cancelled"],
    });
    expect(at(principals.manager, { lifecycle: "draft" }).actions.lifecycle).toEqual([
      "active",
      "cancelled",
    ]);
    for (const lifecycle of ["finalized", "cancelled"] as const)
      expect(at(principals.manager, { lifecycle }).actions).toMatchObject({
        edit: false,
        lifecycle: [],
      });
  });

  it("校了の解除は校了後の校了者だけ。制作者は保留・中止を出さない", () => {
    expect(at(principals.approver, { lifecycle: "finalized" }).actions.reopen).toBe(true);
    expect(at(principals.approver).actions.reopen).toBe(false);
    expect(at(principals.manager, { lifecycle: "finalized" }).actions.reopen).toBe(false);
    expect(at(principals.creator).actions).toMatchObject({ edit: false, lifecycle: [] });
  });
});

describe("組織権限からの旗", () => {
  const only = (...orgPermissions: string[]) => ({ ...principals.stranger, orgPermissions });

  it("校了者は approvers:assign があれば職責を問わず一覧から直せる。校了後は直せない", () => {
    expect(canEditApprovers(work(), only("approvers:assign"))).toBe(true);
    expect(canEditApprovers(work(), only())).toBe(false);
    expect(canEditApprovers(work({ lifecycle: "finalized" }), only("*"))).toBe(false);
  });

  it("登録と校了者の決定はそれぞれの組織権限で決まる", () => {
    expect(accountCapabilities(only("works:create"))).toEqual({
      canCreateWorks: true,
      canAssignApprovers: false,
    });
    expect(accountCapabilities(only("*"))).toEqual({
      canCreateWorks: true,
      canAssignApprovers: true,
    });
  });
});

describe("派生処理を出すか（processingCapabilities）", () => {
  const on = { enabled: true, allowRestricted: false };
  const at = (
    principal: (typeof principals)[keyof typeof principals],
    over: Partial<Work> = {},
    settings = on,
  ) => processingCapabilities({ work: work(over), grants: [], principal, settings }).enabled;

  it("設定が有効なとき、版を出せる人が進行中の制作物で使える", () => {
    expect(at(principals.creator)).toBe(true);
    expect(at(principals.manager)).toBe(false);
    expect(at(principals.creator, { lifecycle: "on_hold" })).toBe(false);
    expect(at(principals.creator, {}, { enabled: false, allowRestricted: true })).toBe(false);
  });

  it("非公開・取扱注意は設定で許したときだけ", () => {
    expect(at(principals.creator, { confidentiality: "restricted" })).toBe(false);
    expect(
      at(principals.creator, { confidentiality: "restricted" }, { ...on, allowRestricted: true }),
    ).toBe(true);
  });
});
