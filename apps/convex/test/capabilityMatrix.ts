import { vi } from "vite-plus/test";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import { submitFiles } from "./flows";
import { createCast, createHarness, createUser, HOUR, type TestUser } from "./harness";

/**
 * 画面が受け取る操作可否の表（職責・ACL × 制作物の状態 × 版の状態）を組む。
 * 操作可否の出どころを動かしても答えが変わらないことを、同じ表で確かめるために使う。
 */

export const lifecycles = ["draft", "active", "on_hold", "finalized", "cancelled"] as const;
export type Lifecycle = (typeof lifecycles)[number];

/** 表示する版の状態（open は受付中・期限前。superseded は受付中の次の版がある古い版を見る） */
export const revisionCases = [
  "open",
  "open_after_deadline",
  "superseded",
  "closed_deadline",
  "void",
  "scheduled",
] as const;
export type RevisionCase = (typeof revisionCases)[number];

const pdf = [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf" as const }];

export async function buildCapabilityWorld() {
  const t = createHarness();
  const cast = await createCast(t);
  const [approver2, viewAcl, editAcl, manageAcl, assignee] = await Promise.all([
    createUser(t, "approver2"),
    createUser(t, "view-acl"),
    createUser(t, "edit-acl"),
    createUser(t, "manage-acl"),
    createUser(t, "assignee"),
  ]);
  // 校了者 2 人・2 人で校了。登録した manager は主管に入る
  const workId = (await cast.manager.as.mutation(api.works.create, {
    title: "操作可否の表",
    purpose: "",
    category: "印刷物",
    mediaType: "pdf",
    year: 100,
    creatorIds: [cast.creator.id],
    approverIds: [cast.approver.id, approver2.id],
    approvalQuorum: 2,
  })) as Id<"works">;
  const acl: Array<[TestUser, "view" | "review" | "edit" | "manage"]> = [
    [cast.reviewer, "review"],
    [viewAcl, "view"],
    [editAcl, "edit"],
    [manageAcl, "manage"],
  ];
  for (const [user, permission] of acl)
    await cast.admin.as.mutation(api.acl.grant, {
      workId,
      principalType: "user",
      principalId: user.id,
      permission,
    });

  const { revisionId: first } = await submitFiles(cast, workId, pdf);
  const { revisionId: second } = await submitFiles(cast, workId, pdf);
  // 割り当てた校正者: reviewer（review ACL・未完了）と assignee（ACL なし・完了済み）
  await cast.manager.as.mutation(api.reviews.assign, {
    revisionId: second,
    reviewerIds: [cast.reviewer.id, assignee.id],
    reviewType: "general",
  });
  await assignee.as.mutation(api.reviews.complete, { revisionId: second });

  // 専門確認: 担当が reviewer・担当が assignee・担当なし（未完了）・担当なし（完了済み）
  const addCheck = (label: string, assigneeId?: Id<"users">) =>
    cast.manager.as.mutation(api.checks.add, {
      revisionId: second,
      type: "other",
      label,
      ...(assigneeId ? { assigneeId } : {}),
    });
  await addCheck("c-reviewer", cast.reviewer.id);
  await addCheck("c-assignee", assignee.id);
  await addCheck("c-open");
  const done = await addCheck("c-done");
  await cast.manager.as.mutation(api.checks.complete, { checkId: done as Id<"requiredChecks"> });

  // コメント: 残っているものと削除したもの
  const post = () =>
    cast.reviewer.as.mutation(api.comments.post, {
      revisionId: second,
      body: "指摘",
      kind: "correction",
      severity: "info",
    }) as Promise<Id<"commentThreads">>;
  const liveThread = await post();
  const deletedThread = await post();
  await cast.reviewer.as.mutation(api.comments.remove, { threadId: deletedThread });

  // approver2 だけが校了を宣言（1/2 人）
  await approver2.as.mutation(api.approvals.finalize, {
    workId,
    revisionId: second,
    exceptionReason: "例外",
  });

  const roles = {
    creator: cast.creator,
    approver: cast.approver,
    approver2,
    manager: cast.manager,
    reviewer: cast.reviewer,
    assignee,
    viewAcl,
    editAcl,
    manageAcl,
    admin: cast.admin,
    stranger: cast.stranger,
  } satisfies Record<string, TestUser>;

  // 組織権限（Nogiku Access 接続後）: 主管は登録と校了者の決定、stranger は校了者の決定だけ
  vi.stubEnv("NOGIKU_ACCESS_ENABLED", "true");
  await t.run(async (ctx) => {
    for (const user of Object.values(roles)) await ctx.db.patch(user.id, { orgPermissions: [] });
    await ctx.db.patch(cast.manager.id, { orgPermissions: ["works:create", "approvers:assign"] });
    await ctx.db.patch(cast.stranger.id, { orgPermissions: ["approvers:assign"] });
  });

  const deadline = (await t.run((ctx) => ctx.db.get("revisions", second)))!.deadlineAt;

  /** 制作物と版をその状態にして、見る版を返す */
  async function setState(lifecycle: Lifecycle, rc: RevisionCase): Promise<Id<"revisions">> {
    const past = Date.now() - HOUR;
    const next: Record<
      RevisionCase,
      {
        state: "open" | "closed" | "void" | "scheduled";
        reason?: "deadline" | "void";
        deadlineAt: number;
      }
    > = {
      open: { state: "open", deadlineAt: deadline },
      open_after_deadline: { state: "open", deadlineAt: past },
      superseded: { state: "open", deadlineAt: deadline },
      closed_deadline: { state: "closed", reason: "deadline", deadlineAt: past },
      void: { state: "void", reason: "void", deadlineAt: deadline },
      scheduled: { state: "scheduled", deadlineAt: deadline },
    };
    const s = next[rc];
    await t.run(async (ctx) => {
      await ctx.db.patch(workId, {
        lifecycle,
        finalRevisionId: lifecycle === "finalized" ? second : undefined,
      });
      await ctx.db.patch(second, {
        reviewState: s.state,
        reviewClosedReason: s.reason,
        deadlineAt: s.deadlineAt,
      });
    });
    return rc === "superseded" ? first : second;
  }

  return { t, workId, roles, setState, threads: { liveThread, deletedThread } };
}

export type CapabilityWorld = Awaited<ReturnType<typeof buildCapabilityWorld>>;
export type RoleName = keyof CapabilityWorld["roles"];

/** true の旗の名前だけを並べる（キーの並びには依らない） */
export function trueKeys(flags: Record<string, boolean>): string {
  return Object.keys(flags)
    .filter((k) => flags[k])
    .sort()
    .join(" ");
}

type WorkView = {
  work: { lifecycle: Lifecycle };
  can: { edit: boolean; finalize: boolean; reopen: boolean; assign: boolean };
  approval: {
    canDeclare: boolean;
    declaredCount: number;
    quorum: number;
    approvers: Array<{ declared: boolean; isMe: boolean }>;
  };
};

/**
 * 「情報」タブ（InfoTab）がこれまで画面の中で組んでいた操作の出し分け（権限と状態の組み合わせ）。
 * 出どころをサーバーに移した後も、同じ答えになることを確かめる基準にする
 */
export function legacyInfoTabFlags(view: WorkView) {
  const { can, approval } = view;
  const lifecycle = view.work.lifecycle;
  const me = approval.approvers.find((a) => a.isMe) ?? null;
  const lifecycleTargets: Array<"active" | "on_hold" | "cancelled"> =
    lifecycle === "active"
      ? ["on_hold", "cancelled"]
      : lifecycle === "on_hold" || lifecycle === "draft"
        ? ["active", "cancelled"]
        : [];
  return {
    declare: can.finalize && lifecycle === "active" && approval.canDeclare,
    declaredBadge: can.finalize && lifecycle === "active" && me?.declared === true,
    reopen: can.reopen && lifecycle === "finalized",
    assign: can.assign && lifecycle === "active",
    edit: can.edit && lifecycle !== "finalized" && lifecycle !== "cancelled",
    lifecycle: can.edit ? lifecycleTargets : [],
    reachesNow: approval.declaredCount + 1 >= approval.quorum,
  };
}
