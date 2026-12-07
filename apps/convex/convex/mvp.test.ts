import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  createCast,
  createHarness,
  HOUR,
  uploadFailed,
  uploadVerified,
  type Harness,
} from "../test/harness";

const code = (c: string) => expect.objectContaining({ data: expect.objectContaining({ code: c }) });

async function setupWork(t: Harness, cast: Awaited<ReturnType<typeof createCast>>) {
  const workId = (await cast.manager.as.mutation(api.works.create, {
    title: "MF100 パンフレット",
    purpose: "来場者案内",
    category: "印刷物",
    mediaType: "pdf",
    year: 100,
    creatorIds: [cast.creator.id],
    approverId: cast.approver.id,
  })) as Id<"works">;
  await cast.admin.as.mutation(api.acl.grant, {
    workId,
    userIds: [cast.reviewer.id],
    permission: "review",
  });
  return workId;
}

async function submit(
  t: Harness,
  cast: Awaited<ReturnType<typeof createCast>>,
  workId: Id<"works">,
  opts: { kind?: "rough" | "standard"; hours?: number; verifyAll?: boolean } = {},
) {
  const prepared = await cast.creator.as.mutation(api.submissions.prepare, {
    workId,
    kind: opts.kind ?? "standard",
    reviewType: "general",
    deadlineAt: Date.now() + (opts.hours ?? 24) * HOUR,
    changeSummary: "初稿",
    focusNotes: "配色",
    items: [
      { fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" },
      { fileName: "b.pdf", mimeType: "application/pdf", type: "pdf", role: "source" },
    ],
  });
  const [a, b] = prepared.items;
  await uploadVerified(cast.creator, a!.id, { size: 10, sha256: "a" });
  if (opts.verifyAll !== false)
    await uploadVerified(cast.creator, b!.id, { size: 10, sha256: "b" });
  else await uploadFailed(cast.creator, b!.id, "通信断");
  return { sessionId: prepared.sessionId as Id<"uploadSessions">, items: prepared.items };
}

describe("Convex 統合: 認可と状態遷移", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 1, 9, 0, 0), toFake: ["Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("A-01 / A-20: 委員は作品 ID を直接指定して一覧・詳細を得られる（105A）。未ログインは拒否", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);

    const asStranger = await cast.stranger.as.query(api.works.get, { workId });
    expect(asStranger.work.title).toBe("MF100 パンフレット");
    expect((await cast.stranger.as.query(api.works.listMine, {})).map((w) => w.id)).toEqual([
      workId,
    ]);
    // システム管理者は職責/ACL が無くても見え、すべての操作ができる（利用者決定 2026-10-30）
    const asAdmin = await cast.admin.as.query(api.works.get, { workId });
    expect(Object.values(asAdmin.can).every(Boolean)).toBe(true);
    expect((await cast.admin.as.query(api.works.listMine, {})).map((w) => w.id)).toEqual([workId]);

    const detail = await cast.reviewer.as.query(api.works.get, { workId });
    expect(detail.work.title).toBe("MF100 パンフレット");
    expect(detail.can).toMatchObject({
      comment: true,
      decide: false,
      finalize: false,
      manageAcl: false,
      submit: false,
    });
    expect((await cast.reviewer.as.query(api.works.listMine, {})).map((w) => w.id)).toEqual([
      workId,
    ]);
    // 未ログイン
    await expect(t.query(api.works.get, { workId })).rejects.toThrow(code("unauthenticated"));
  });

  it("A-19 / A-11: 管理者のみ ACL を変更でき、剥奪後も閲覧・投稿は可能（105A）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { sessionId } = await submit(t, cast, workId);
    const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, { sessionId });
    const rev = await cast.reviewer.as.query(api.revisions.get, { revisionId });
    const artifactId = rev.artifacts[0]!.id as Id<"artifacts">;

    await expect(
      cast.manager.as.mutation(api.acl.grant, {
        workId,
        userIds: [cast.stranger.id],
        permission: "review",
      }),
    ).rejects.toThrow(code("acl_requires_system_admin"));
    await expect(
      cast.reviewer.as.query(api.artifacts.authorizeAccess, { artifactId }),
    ).resolves.toMatchObject({ mimeType: "application/pdf" });
    await cast.reviewer.as.mutation(api.comments.post, {
      revisionId: revisionId as Id<"revisions">,
      body: "a",
      kind: "question",
      severity: "info",
    });

    await cast.admin.as.mutation(api.acl.revoke, {
      workId,
      userId: cast.reviewer.id,
    });
    await expect(cast.reviewer.as.query(api.works.get, { workId })).resolves.toMatchObject({
      work: { title: "MF100 パンフレット" },
    });
    await expect(
      cast.reviewer.as.query(api.artifacts.authorizeAccess, { artifactId }),
    ).resolves.toMatchObject({ mimeType: "application/pdf" });
    await expect(
      cast.reviewer.as.mutation(api.comments.post, {
        revisionId: revisionId as Id<"revisions">,
        body: "b",
        kind: "question",
        severity: "info",
      }),
    ).resolves.toBeTruthy();
    const history = await cast.admin.as.query(api.acl.list, { workId });
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({
      permission: "review",
      revoker: expect.objectContaining({ id: cast.admin.id }),
    });
  });

  it("コメントは見られる人なら誰でも投稿でき（ACL 不要）、校正への参加は広がらない。ACL 一覧は主管・校了者が有効分だけ読める", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { sessionId } = await submit(t, cast, workId);
    const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, { sessionId });

    const rev = await cast.stranger.as.query(api.revisions.get, { revisionId });
    expect(rev.can.comment).toBe(true);
    expect((await cast.stranger.as.query(api.works.get, { workId })).can).toMatchObject({
      comment: true,
      viewAudit: false,
      manageAcl: false,
    });
    await expect(
      cast.stranger.as.mutation(api.comments.post, {
        revisionId: revisionId as Id<"revisions">,
        body: "気づいた点",
        kind: "question",
        severity: "info",
      }),
    ).resolves.toBeTruthy();
    // 自動校正・AI 校正の権限は ACL か職責のまま
    await expect(cast.stranger.as.action(api.ai.proofread, { workId, text: "x" })).rejects.toThrow(
      code("forbidden"),
    );

    await cast.admin.as.mutation(api.acl.grant, {
      workId,
      userIds: [cast.stranger.id],
      permission: "review",
    });
    await cast.admin.as.mutation(api.acl.revoke, {
      workId,
      userId: cast.stranger.id,
    });
    for (const who of [cast.manager, cast.approver]) {
      expect((await who.as.query(api.works.get, { workId })).can.viewAudit).toBe(true);
      const list = await who.as.query(api.acl.list, { workId });
      expect(list.map((g) => g.principalId)).toEqual([cast.reviewer.id]);
    }
    expect(await cast.admin.as.query(api.acl.list, { workId })).toHaveLength(2);
    for (const who of [cast.creator, cast.stranger]) {
      await expect(who.as.query(api.acl.list, { workId })).rejects.toThrow(code("forbidden"));
    }
  });

  it("A-16 / A-17: 失敗した提出は旧版を閉じず、成功した確定は同一処理で旧版を superseded にする", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const s1 = await submit(t, cast, workId);
    const r1 = await cast.creator.as.mutation(api.submissions.confirm, { sessionId: s1.sessionId });
    expect(r1).toMatchObject({ sequence: 1, kind: "standard", supersededRevisionId: null });

    // 第2版: 1 ファイル失敗 → 確定できない。第1版は受付中のまま
    vi.setSystemTime(Date.now() + HOUR);
    const s2 = await submit(t, cast, workId, { verifyAll: false });
    await expect(
      cast.creator.as.mutation(api.submissions.confirm, { sessionId: s2.sessionId }),
    ).rejects.toThrow(code("revision_artifacts_not_verified"));
    let detail = await cast.creator.as.query(api.works.get, { workId });
    expect(detail.revisions).toHaveLength(1);
    expect(detail.acceptingRevisionId).toBe(r1.revisionId);

    // 再アップロードして確定 → 第1版が superseded、第2版のみ受付
    const failed = s2.items[1]!;
    await cast.creator.as.mutation(api.submissions.reset, {
      itemId: failed.id as Id<"uploadItems">,
    });
    await uploadVerified(cast.creator, failed.id, { size: 10, sha256: "b2" });
    const r2 = await cast.creator.as.mutation(api.submissions.confirm, {
      sessionId: s2.sessionId,
      requestId: "confirm-2",
    });
    expect(r2).toMatchObject({ sequence: 2, supersededRevisionId: r1.revisionId });
    // 同じ requestId の再送は同じ版を返す（A-10）
    expect(
      await cast.creator.as.mutation(api.submissions.confirm, {
        sessionId: s2.sessionId,
        requestId: "confirm-2",
      }),
    ).toMatchObject({ revisionId: r2.revisionId });

    detail = await cast.creator.as.query(api.works.get, { workId });
    expect(
      detail.revisions.map((r) => [r.label, r.reviewState, r.reviewClosedReason ?? null]),
    ).toEqual([
      ["第2版", "open", null],
      ["第1版", "closed", "superseded"],
    ]);
    await expect(
      cast.reviewer.as.mutation(api.comments.post, {
        revisionId: r1.revisionId as Id<"revisions">,
        body: "x",
        kind: "correction",
        severity: "minor",
      }),
    ).rejects.toThrow(code("revision_not_accepting"));
    const ws = await cast.reviewer.as.query(api.revisions.get, { revisionId: r1.revisionId });
    expect(ws.can.comment).toBe(false);
    expect(ws.commentBlockedReason).toBe("superseded");
  });

  it("A-04 / A-05: 期限境界はサーバーの時刻比較で判定し、期限ジョブは受付だけを閉じる", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { sessionId } = await submit(t, cast, workId, { hours: 1 });
    const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, { sessionId });
    const deadline = Date.now() + HOUR;
    await cast.manager.as.mutation(api.reviews.setReviewers, {
      workId,
      reviewerIds: [cast.reviewer.id],
    });
    const post = () =>
      cast.reviewer.as.mutation(api.comments.post, {
        revisionId: revisionId as Id<"revisions">,
        body: "誤字",
        kind: "correction",
        severity: "major",
      });

    vi.setSystemTime(deadline - 1000);
    await expect(post()).resolves.toBeTruthy();
    vi.setSystemTime(deadline);
    await expect(post()).rejects.toThrow(code("revision_deadline_passed"));
    vi.setSystemTime(deadline + 1000);
    await expect(post()).rejects.toThrow(code("revision_deadline_passed"));

    expect(await t.mutation(internal.revisions.closeExpired, {})).toBe(1);
    const ws = await cast.creator.as.query(api.revisions.get, { revisionId });
    expect(ws.revision.reviewState).toBe("closed");
    expect(ws.revision.reviewClosedReason).toBe("deadline");
    expect(ws.assignments[0]?.state).toBe("viewed"); // 未読→閲覧済にはなるが確認完了にはならない
    expect(ws.threads[0]?.resolution).toBe("open");
    expect(ws.work.lifecycle).toBe("active");
  });

  it("A-07 / A-08 / A-09: 採否・校了ガード・例外校了・再開が監査付きで動く", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { sessionId } = await submit(t, cast, workId);
    const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, { sessionId });
    const rid = revisionId as Id<"revisions">;
    const threadId = (await cast.reviewer.as.mutation(api.comments.post, {
      revisionId: rid,
      body: "団体名誤り",
      kind: "correction",
      severity: "critical",
    })) as Id<"commentThreads">;

    // 校正者は採否不可、制作者は理由付き不採用が可能で履歴が残る
    await expect(
      cast.reviewer.as.mutation(api.comments.decide, { threadId, action: "rejected", reason: "x" }),
    ).rejects.toThrow(code("forbidden"));
    await expect(
      cast.creator.as.mutation(api.comments.decide, { threadId, action: "rejected" }),
    ).rejects.toThrow(code("comment_reason_required"));

    // 重大未解決のまま校了 → 拒否。例外理由付きなら可
    await expect(
      cast.approver.as.mutation(api.approvals.finalize, { workId, revisionId: rid }),
    ).rejects.toThrow(code("approval_blocking_threads_remain"));
    await expect(
      cast.manager.as.mutation(api.approvals.finalize, {
        workId,
        revisionId: rid,
        exceptionReason: "x",
      }),
    ).rejects.toThrow(code("forbidden"));
    const fin = await cast.approver.as.mutation(api.approvals.finalize, {
      workId,
      revisionId: rid,
      exceptionReason: "入稿期限のため訂正シールで対応",
      requestId: "fin-1",
    });
    expect(fin.action).toBe("exception_finalized");
    expect(
      await cast.approver.as.mutation(api.approvals.finalize, {
        workId,
        revisionId: rid,
        exceptionReason: "再送",
        requestId: "fin-1",
      }),
    ).toEqual(fin);

    // 校了後: 版提出・指摘・採否は拒否
    await expect(submit(t, cast, workId)).rejects.toThrow(code("work_already_finalized"));
    await expect(
      cast.creator.as.mutation(api.comments.decide, { threadId, action: "accepted" }),
    ).rejects.toThrow(code("work_already_finalized"));
    let detail = await cast.approver.as.query(api.works.get, { workId });
    expect(detail.work.lifecycle).toBe("finalized");
    expect(detail.approvals.map((a) => a.action)).toEqual(["exception_finalized"]);

    // 理由付き再開 → 履歴が残り、採否と次版提出が可能になる
    await expect(
      cast.approver.as.mutation(api.approvals.reopen, { workId, reason: "" }),
    ).rejects.toThrow(code("approval_reopen_reason_required"));
    await cast.approver.as.mutation(api.approvals.reopen, { workId, reason: "誤記の訂正が必要" });
    detail = await cast.approver.as.query(api.works.get, { workId });
    expect(detail.approvals.map((a) => a.action)).toEqual(["exception_finalized", "reopened"]);
    await cast.creator.as.mutation(api.comments.decide, { threadId, action: "accepted" });
    const events = await cast.creator.as.query(api.comments.events, { threadId });
    expect(events.events.map((e) => e.eventType)).toEqual(["created", "decided"]);
    const log = await cast.admin.as.query(api.admin.auditLog, {
      entityType: "work",
      entityId: workId,
    });
    expect(log.map((e) => e.operation)).toEqual(["reopened", "exception_finalized", "create"]);
  });

  it("A-18: 0版（ラフ）は別区分で、第1版は 1 から始まる", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const s0 = await submit(t, cast, workId, { kind: "rough" });
    const r0 = await cast.creator.as.mutation(api.submissions.confirm, { sessionId: s0.sessionId });
    expect(r0).toMatchObject({ kind: "rough", sequence: 0 });
    vi.setSystemTime(Date.now() + HOUR);
    const s1 = await submit(t, cast, workId);
    const r1 = await cast.creator.as.mutation(api.submissions.confirm, { sessionId: s1.sessionId });
    expect(r1).toMatchObject({
      kind: "standard",
      sequence: 1,
      supersededRevisionId: r0.revisionId,
    });
    const detail = await cast.creator.as.query(api.works.get, { workId });
    expect(detail.revisions.map((r) => r.label)).toEqual(["第1版", "0版（ラフ）"]);
    await expect(
      cast.approver.as.mutation(api.approvals.finalize, {
        workId,
        revisionId: r0.revisionId as Id<"revisions">,
      }),
    ).rejects.toThrow(code("approval_rough_revision"));
  });

  it("v1: 専門確認・通知・担当者・訂正・持越・無効化・清掃が一周する", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);

    // 提出時に専門確認を宣言（担当: reviewer）
    const prepared = await cast.creator.as.mutation(api.submissions.prepare, {
      workId,
      kind: "standard",
      reviewType: "general",
      deadlineAt: Date.now() + 2 * HOUR,
      changeSummary: "初稿",
      focusNotes: "",
      items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
      requiredChecks: [{ type: "photo", label: "写真の権利確認", assigneeId: cast.reviewer.id }],
    });
    await uploadVerified(cast.creator, prepared.items[0]!.id, { size: 1, sha256: "a" });
    const { revisionId: rid1 } = await cast.creator.as.mutation(api.submissions.confirm, {
      sessionId: prepared.sessionId as Id<"uploadSessions">,
    });
    const revisionId = rid1 as Id<"revisions">;

    // 版提出通知は停止（2026-10-30 合意）。確認依頼は担当へ届く
    expect(await cast.manager.as.query(api.notifications.unreadCount, {})).toBe(0);
    expect(await cast.creator.as.query(api.notifications.unreadCount, {})).toBe(0);
    const reviewerNotes = await cast.reviewer.as.query(api.notifications.list, {});
    expect(reviewerNotes.map((n) => n.kind)).toContain("check_requested");

    // 校了は確認未完了でブロック。例外理由付きなら可（ここでは通常経路で完了させる）
    await expect(
      cast.approver.as.mutation(api.approvals.finalize, { workId, revisionId }),
    ).rejects.toThrow(code("approval_required_checks_incomplete"));

    const ws = await cast.reviewer.as.query(api.revisions.get, { revisionId });
    expect(ws.checks).toHaveLength(1);
    expect(ws.checks[0]).toMatchObject({ state: "pending", canComplete: true, canWaive: false });
    expect(ws.can).toMatchObject({ void: false, addCheck: false });
    const checkId = ws.checks[0]!.id as Id<"requiredChecks">;
    // 無関係者は完了できない
    await expect(cast.stranger.as.mutation(api.checks.complete, { checkId })).rejects.toThrow(
      code("forbidden"),
    );
    expect(await cast.reviewer.as.mutation(api.checks.complete, { checkId, note: "OK" })).toBe(
      "done",
    );
    await expect(cast.reviewer.as.mutation(api.checks.complete, { checkId })).rejects.toThrow(
      code("check_already_done"),
    );

    // 指摘 → 担当者指定 → 本文訂正（本人のみ）
    const threadId = (await cast.reviewer.as.mutation(api.comments.post, {
      revisionId,
      body: "誤字",
      kind: "correction",
      severity: "major",
    })) as Id<"commentThreads">;
    await cast.creator.as.mutation(api.comments.assign, { threadId, assigneeId: cast.manager.id });
    await expect(
      cast.creator.as.mutation(api.comments.edit, { threadId, body: "x" }),
    ).rejects.toThrow(code("comment_edit_not_author"));
    await cast.reviewer.as.mutation(api.comments.edit, { threadId, body: "誤字（3 ページ）" });
    const ev = await cast.creator.as.query(api.comments.events, { threadId });
    expect(ev.events.map((e) => e.eventType)).toEqual(["created", "assigned"]);
    const stored = await t.run((ctx) =>
      ctx.db
        .query("commentEvents")
        .withIndex("by_thread", (q) => q.eq("threadId", threadId))
        .collect(),
    );
    expect(stored.map((e) => e.eventType)).toEqual(["created", "assigned", "edited"]);
    const ws2 = await cast.creator.as.query(api.revisions.get, { revisionId });
    expect(ws2.threads[0]).toMatchObject({ body: "誤字（3 ページ）", editCount: 1 });
    expect(ws2.threads[0]!.assignee?.id).toBe(cast.manager.id);

    // 第 2 版を提出 → 前版の未解決指摘が持越候補 → 持越
    vi.setSystemTime(Date.now() + HOUR);
    const s2 = await submit(t, cast, workId);
    const { revisionId: rid2 } = await cast.creator.as.mutation(api.submissions.confirm, {
      sessionId: s2.sessionId,
    });
    const revision2 = rid2 as Id<"revisions">;
    const candidates = await cast.creator.as.query(api.comments.carryCandidates, {
      revisionId: revision2,
    });
    expect(candidates.map((c) => c.id)).toEqual([threadId]);
    expect(candidates[0]!.revisionLabel).toBe("第1版");
    const carried = await cast.creator.as.mutation(api.comments.carryForward, {
      threadId,
      targetRevisionId: revision2,
    });
    expect(
      await cast.creator.as.query(api.comments.carryCandidates, { revisionId: revision2 }),
    ).toEqual([]);
    const ws3 = await cast.creator.as.query(api.revisions.get, { revisionId: revision2 });
    expect(ws3.threads.map((th) => th.id)).toEqual([carried]);
    expect(ws3.threads[0]).toMatchObject({ carriedFromThreadId: threadId, resolution: "open" });

    // 誤提出の無効化（理由必須・受付中のみ）
    await expect(
      cast.creator.as.mutation(api.submissions.voidRevision, {
        revisionId: revision2,
        reason: " ",
      }),
    ).rejects.toThrow(code("revision_void_reason_required"));
    await expect(
      cast.reviewer.as.mutation(api.submissions.voidRevision, {
        revisionId: revision2,
        reason: "x",
      }),
    ).rejects.toThrow(code("forbidden"));
    await cast.creator.as.mutation(api.submissions.voidRevision, {
      revisionId: revision2,
      reason: "別作品のファイルを提出した",
    });
    await expect(
      cast.creator.as.mutation(api.submissions.voidRevision, { revisionId, reason: "x" }),
    ).rejects.toThrow(code("revision_void_not_allowed"));
    // 無効化後の次版は欠番にならず第 3 版
    const s3 = await submit(t, cast, workId);
    const r3 = await cast.creator.as.mutation(api.submissions.confirm, { sessionId: s3.sessionId });
    expect(r3.sequence).toBe(3);

    // 期限リマインド: 第 3 版の割当者に 1 回だけ
    await cast.manager.as.mutation(api.reviews.setReviewers, {
      workId,
      reviewerIds: [cast.reviewer.id],
    });
    // 第 3 版の締切日（JST）0:00 にリマインド（当日のみ）
    vi.setSystemTime(Date.UTC(2026, 10, 1, 15, 0, 0));
    expect(await t.mutation(internal.revisions.remindDeadlines, {})).toBe(1);
    expect(await t.mutation(internal.revisions.remindDeadlines, {})).toBe(0);
    const notes = await cast.reviewer.as.query(api.notifications.list, {});
    expect(notes.filter((n) => n.kind === "deadline_approaching")).toHaveLength(1);
    const unread = await cast.reviewer.as.query(api.notifications.unreadCount, {});
    // 開くと同じ主題（スレッドの無い通知は版）の未読もまとめて既読になる
    const sameSubject = notes.filter(
      (n) => n.readAt === undefined && !n.threadId && n.revisionId === notes[0]!.revisionId,
    );
    expect(sameSubject.length).toBeGreaterThan(1);
    await cast.reviewer.as.mutation(api.notifications.markRead, {
      notificationId: notes[0]!.id as Id<"notifications">,
    });
    expect(await cast.reviewer.as.query(api.notifications.unreadCount, {})).toBe(
      unread - sameSubject.length,
    );
    await cast.reviewer.as.mutation(api.notifications.markAllRead, {});
    expect(await cast.reviewer.as.query(api.notifications.unreadCount, {})).toBe(0);
    // 他人の通知は既読にできない
    await expect(
      cast.manager.as.mutation(api.notifications.markRead, {
        notificationId: notes[0]!.id as Id<"notifications">,
      }),
    ).rejects.toThrow(code("forbidden"));

    // 放置セッションの清掃: 期限切れ open セッションだけ abandoned
    const stale = await cast.creator.as.mutation(api.submissions.prepare, {
      workId,
      kind: "standard",
      reviewType: "general",
      deadlineAt: Date.now() + 48 * HOUR,
      changeSummary: "放置",
      focusNotes: "",
      items: [{ fileName: "z.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
    });
    expect(await t.mutation(internal.submissions.expireSessions, {})).toBe(0);
    vi.setSystemTime(stale.expiresAt + 1);
    expect(await t.mutation(internal.submissions.expireSessions, {})).toBe(1);
    const staleState = await cast.creator.as.query(api.submissions.get, {
      sessionId: stale.sessionId as Id<"uploadSessions">,
    });
    expect(staleState.session.state).toBe("abandoned");

    // ユーザー検索は一般利用者も可（表示名・メールのみ）
    const found = await cast.creator.as.query(api.users.search, { text: "review" });
    expect(found).toEqual([
      {
        id: cast.reviewer.id,
        name: "reviewer",
        email: "reviewer@example.invalid",
        generation: null,
      },
    ]);
  });

  it("v1 清掃: abandoned セッションの R2 オブジェクトを Hono が取りに来て削除記録する（共有秘密で認証）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const stale = await submit(t, cast, workId); // 検証済みだが確定しない
    vi.setSystemTime(Date.now() + 48 * HOUR);
    expect(await t.mutation(internal.submissions.expireSessions, {})).toBe(1);

    const prev = process.env.MF100_CLEANUP_SECRET;
    process.env.MF100_CLEANUP_SECRET = "test-cleanup-secret-0123456789";
    try {
      const unauthorized = await t.fetch("/internal/upload-orphans", {
        headers: { Authorization: "Bearer wrong" },
      });
      expect(unauthorized.status).toBe(404);
      const headers = { Authorization: `Bearer ${process.env.MF100_CLEANUP_SECRET}` };
      const listed = (await (
        await t.fetch("/internal/upload-orphans?limit=10", { headers })
      ).json()) as {
        items: Array<{ itemId: string; objectKey: string }>;
      };
      expect(listed.items.map((i) => i.itemId).sort()).toEqual(stale.items.map((i) => i.id).sort());
      const purged = (await (
        await t.fetch("/internal/upload-orphans/purged", {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ itemIds: listed.items.map((i) => i.itemId) }),
        })
      ).json()) as { purged: number };
      expect(purged.purged).toBe(2);
      const again = (await (await t.fetch("/internal/upload-orphans", { headers })).json()) as {
        items: unknown[];
      };
      expect(again.items).toEqual([]);
    } finally {
      if (prev === undefined) delete process.env.MF100_CLEANUP_SECRET;
      else process.env.MF100_CLEANUP_SECRET = prev;
    }
    // 確定済みの版の実体は対象外: 新しい提出を確定しても一覧に出ない
    const ok = await submit(t, cast, workId);
    await cast.creator.as.mutation(api.submissions.confirm, { sessionId: ok.sessionId });
    expect(await t.mutation(internal.submissions.listOrphanObjects, {})).toEqual([]);
  });

  it("メンション: 委員全員が候補・メンション可（105A）", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { sessionId } = await submit(t, cast, workId);
    const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, { sessionId });

    const candidates = await cast.reviewer.as.query(api.comments.searchMentionCandidates, {
      workId,
      text: "",
    });
    expect(candidates.map((u) => u.id)).toContain(cast.creator.id);
    expect(candidates.map((u) => u.id)).toContain(cast.stranger.id);
    // 打った文字で絞る（名前・メールの部分一致）
    expect(
      await cast.reviewer.as.query(api.comments.searchMentionCandidates, { workId, text: "appr" }),
    ).toEqual([{ id: cast.approver.id, name: "approver", email: "approver@example.invalid" }]);
    const strangerCandidates = await cast.stranger.as.query(api.comments.searchMentionCandidates, {
      workId,
      text: "",
    });
    expect(strangerCandidates.map((u) => u.id)).toContain(cast.creator.id);
    await cast.reviewer.as.mutation(api.comments.post, {
      revisionId: revisionId as Id<"revisions">,
      body: "@x",
      kind: "question",
      severity: "info",
      mentions: [cast.stranger.id],
    });
    await cast.reviewer.as.mutation(api.comments.post, {
      revisionId: revisionId as Id<"revisions">,
      body: "@駒場 校了 ご確認ください",
      kind: "question",
      severity: "info",
      mentions: [cast.approver.id],
    });
    const rev = await cast.approver.as.query(api.revisions.get, { revisionId });
    const withApprover = rev.threads.find((t) =>
      t.mentionUsers.some((u) => u.id === cast.approver.id),
    )!;
    expect(withApprover.mentionUsers.map((u) => u.id)).toEqual([cast.approver.id]);
    const notes = await cast.approver.as.query(api.notifications.list, {});
    expect(notes.some((n) => n.kind === "mentioned")).toBe(true);
  });

  it("P1: 実体の検証完了はサービス境界からだけ。共有秘密と利用者の JWT の両方が要り、他人の項目は動かせない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const prepared = await cast.creator.as.mutation(api.submissions.prepare, {
      workId,
      kind: "standard",
      reviewType: "general",
      deadlineAt: Date.now() + 24 * HOUR,
      changeSummary: "",
      focusNotes: "",
      items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
    });
    const itemId = prepared.items[0]!.id;
    const sha = "a".repeat(64);
    const post = (
      who: { fetch: Harness["fetch"] },
      path: string,
      body: unknown,
      key: string | null,
    ) =>
      who.fetch(path, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(key !== null ? { "X-MF100-Service-Key": key } : {}),
        },
        body: JSON.stringify(body),
      });

    const prev = process.env.MF100_UPLOAD_SECRET;
    try {
      // 秘密が未設定・短すぎる間は機能ごと無効
      delete process.env.MF100_UPLOAD_SECRET;
      expect(
        (await post(cast.creator.as, "/internal/uploads/items/begin", { itemId }, "x")).status,
      ).toBe(404);
      process.env.MF100_UPLOAD_SECRET = "short";
      expect(
        (await post(cast.creator.as, "/internal/uploads/items/begin", { itemId }, "short")).status,
      ).toBe(404);
      const secret = "test-upload-secret-0123456789";
      process.env.MF100_UPLOAD_SECRET = secret;

      // 利用者がサービスの秘密を持たずに呼んでも 404（自己申告で検証済みにできない）
      expect(
        (await post(cast.creator.as, "/internal/uploads/items/begin", { itemId }, null)).status,
      ).toBe(404);
      expect(
        (await post(cast.creator.as, "/internal/uploads/items/begin", { itemId }, `${secret}x`))
          .status,
      ).toBe(404);
      // 秘密だけで利用者が居なければ 401。他人の項目は存在を漏らさない
      expect((await post(t, "/internal/uploads/items/begin", { itemId }, secret)).status).toBe(401);
      const foreign = await post(
        cast.stranger.as,
        "/internal/uploads/items/begin",
        { itemId },
        secret,
      );
      expect(foreign.status).toBe(409);
      expect(await foreign.json()).toMatchObject({ code: "upload_item_not_found" });

      // A と B が両方とも開始できる（別のキー）。A の検証完了だけが採用され、B は採用されない
      const a = (await (
        await post(cast.creator.as, "/internal/uploads/items/begin", { itemId }, secret)
      ).json()) as { attemptId: string; objectKey: string };
      const b = (await (
        await post(cast.creator.as, "/internal/uploads/items/begin", { itemId }, secret)
      ).json()) as { attemptId: string; objectKey: string };
      expect(a.objectKey).not.toBe(b.objectKey);
      expect(
        (
          await post(
            cast.creator.as,
            "/internal/uploads/items/complete",
            { attemptId: a.attemptId, size: 1, sha256: "zz" },
            secret,
          )
        ).status,
      ).toBe(400);
      // 他人は A の試行を完了できない
      expect(
        (
          await post(
            cast.stranger.as,
            "/internal/uploads/items/complete",
            { attemptId: a.attemptId, size: 1, sha256: sha },
            secret,
          )
        ).status,
      ).toBe(409);
      const done = await post(
        cast.creator.as,
        "/internal/uploads/items/complete",
        { attemptId: a.attemptId, size: 1, sha256: sha },
        secret,
      );
      expect(await done.json()).toEqual({ status: "verified", failureMessage: null });
      const late = await post(
        cast.creator.as,
        "/internal/uploads/items/complete",
        { attemptId: b.attemptId, size: 1, sha256: sha },
        secret,
      );
      expect(late.status).toBe(409);
      expect(await late.json()).toMatchObject({ code: "upload_item_invalid_state" });
      expect(
        (
          await post(
            cast.creator.as,
            "/internal/uploads/items/fail",
            { attemptId: b.attemptId, message: "lost" },
            secret,
          )
        ).status,
      ).toBe(200);

      // 確定した提出物は A のキーを参照する
      const confirmed = await cast.creator.as.mutation(api.submissions.confirm, {
        sessionId: prepared.sessionId as Id<"uploadSessions">,
      });
      const rev = await cast.creator.as.query(api.revisions.get, {
        revisionId: confirmed.revisionId as Id<"revisions">,
      });
      const access = await cast.creator.as.query(api.artifacts.authorizeAccess, {
        artifactId: rev.artifacts[0]!.id as Id<"artifacts">,
      });
      expect(access.objectKey).toBe(a.objectKey);
      // 負けた B のキーだけが清掃の対象
      expect(await t.mutation(internal.submissions.listOrphanObjects, {})).toEqual([
        { itemId: `attempt:${b.attemptId}`, objectKey: b.objectKey },
      ]);
    } finally {
      if (prev === undefined) delete process.env.MF100_UPLOAD_SECRET;
      else process.env.MF100_UPLOAD_SECRET = prev;
    }
  });

  it("P2: 同じ状態から準備した 2 つの提出は、比較条件を渡さなくても先に確定した 1 件だけが成功する", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const a = await submit(t, cast, workId);
    const b = await submit(t, cast, workId);
    const first = await cast.creator.as.mutation(api.submissions.confirm, {
      sessionId: a.sessionId,
    });
    await expect(
      cast.creator.as.mutation(api.submissions.confirm, { sessionId: b.sessionId }),
    ).rejects.toThrow(code("revision_submission_conflict"));
    const detail = await cast.creator.as.query(api.works.get, { workId });
    expect(detail.revisions).toHaveLength(1);
    expect(detail.acceptingRevisionId).toBe(first.revisionId);
  });
});
