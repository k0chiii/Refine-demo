import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createCast, createHarness, HOUR, uploadVerified } from "../test/harness";

const code = (c: string) => expect.objectContaining({ data: expect.objectContaining({ code: c }) });

describe("Convex 統合: 返信の訂正", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 1, 9, 0, 0), toFake: ["Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("本人だけが訂正でき、履歴と一覧は訂正後の本文と訂正前の本文を返す", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = (await cast.manager.as.mutation(api.works.create, {
      title: "MF100 パンフレット",
      purpose: "来場者案内",
      category: "印刷物",
      mediaType: "pdf",
      year: 100,
      creatorIds: [cast.creator.id],
      approverId: cast.approver.id,
      confidentiality: "normal",
    })) as Id<"works">;
    await cast.admin.as.mutation(api.acl.grant, {
      workId,
      principalType: "user",
      principalId: cast.reviewer.id,
      permission: "review",
    });
    const prepared = await cast.creator.as.mutation(api.submissions.prepare, {
      workId,
      kind: "standard",
      reviewType: "general",
      deadlineAt: Date.now() + 24 * HOUR,
      changeSummary: "初稿",
      focusNotes: "",
      items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
    });
    await uploadVerified(cast.creator, prepared.items[0]!.id, { size: 10, sha256: "a" });
    const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, {
      sessionId: prepared.sessionId as Id<"uploadSessions">,
    });
    const rid = revisionId as Id<"revisions">;
    const threadId = (await cast.reviewer.as.mutation(api.comments.post, {
      revisionId: rid,
      body: "団体名が誤り",
      kind: "correction",
      severity: "major",
    })) as Id<"commentThreads">;
    await cast.creator.as.mutation(api.comments.reply, {
      threadId,
      body: "対応しまs",
      bodyFormat: "markdown",
    });
    const before = await cast.creator.as.query(api.comments.events, { threadId });
    const replyEventId = before.events.find((e) => e.eventType === "replied")!.id;
    expect(before.events.find((e) => e.id === replyEventId)?.can).toEqual({
      delete: true,
      edit: true,
    });
    const seenByReviewer = await cast.reviewer.as.query(api.comments.events, { threadId });
    expect(seenByReviewer.events.find((e) => e.id === replyEventId)?.can?.edit).toBe(false);

    await expect(
      cast.reviewer.as.mutation(api.comments.editReply, { threadId, replyEventId, body: "x" }),
    ).rejects.toThrow(code("comment_edit_not_author"));
    await cast.creator.as.mutation(api.comments.editReply, {
      threadId,
      replyEventId,
      body: "対応します",
      bodyFormat: "markdown",
    });

    const after = await cast.reviewer.as.query(api.comments.events, { threadId });
    expect(after.events.map((e) => e.eventType)).toEqual(["created", "replied"]);
    expect(after.events[1]).toMatchObject({
      id: replyEventId,
      payload: { body: "対応します", bodyFormat: "markdown" },
      previousBodies: [{ body: "対応しまs", bodyFormat: "markdown" }],
    });
    const view = await cast.reviewer.as.query(api.revisions.get, { revisionId: rid });
    expect(view.threads[0]?.latestReplies.map((r) => r.body)).toEqual(["対応します"]);
  });
});
