import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createCast, createHarness, HOUR, uploadVerified } from "../test/harness";

const code = (c: string) => expect.objectContaining({ data: expect.objectContaining({ code: c }) });

type Cast = Awaited<ReturnType<typeof createCast>>;

/** 制作者が PDF 1 つ（2 ページ）の版を出す */
async function submit(cast: Cast, workId: Id<"works">) {
  const prepared = await cast.creator.as.mutation(api.submissions.prepare, {
    workId,
    kind: "standard",
    reviewType: "general",
    deadlineAt: Date.now() + 24 * HOUR,
    changeSummary: "版",
    focusNotes: "",
    items: [{ fileName: "poster.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
  });
  await uploadVerified(cast.creator, prepared.items[0]!.id, {
    size: 10,
    sha256: "a",
    pageCount: 2,
  });
  const { revisionId } = await cast.creator.as.mutation(api.submissions.confirm, {
    sessionId: prepared.sessionId as Id<"uploadSessions">,
  });
  return revisionId as Id<"revisions">;
}

describe("Convex 統合: 持ち越しで位置を引き継ぎ、「位置を確認」で前版の位置の印を外す", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 1, 9, 0, 0), toFake: ["Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("次版のピンになり、印と操作の可否をサーバーが返す。投稿者が確認すると印が外れる", async () => {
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
    const r1 = await submit(cast, workId);
    const v1 = await cast.reviewer.as.query(api.revisions.get, { revisionId: r1 });
    const a1 = v1.artifacts[0]!.id;
    const threadId = (await cast.reviewer.as.mutation(api.comments.post, {
      revisionId: r1,
      body: "団体名が誤り",
      kind: "correction",
      severity: "major",
      anchor: { type: "pdf_pin", artifactId: a1, page: 2, point: { x: 0.4, y: 0.6 } },
    })) as Id<"commentThreads">;
    vi.advanceTimersByTime(HOUR);
    const r2 = await submit(cast, workId);
    const carriedId = await cast.creator.as.mutation(api.comments.carryForward, {
      threadId,
      targetRevisionId: r2,
    });

    const asReviewer = await cast.reviewer.as.query(api.revisions.get, { revisionId: r2 });
    const a2 = asReviewer.artifacts[0]!.id;
    expect(asReviewer.threads[0]).toMatchObject({
      id: carriedId,
      artifactId: a2,
      anchor: { type: "pdf_pin", artifactId: a2, page: 2, point: { x: 0.4, y: 0.6 } },
      anchorCarried: true,
      can: { confirmAnchor: true },
    });
    // 採否判断者（制作者）も確認できる。投稿者でも採否判断者でもない人には操作を出さない
    const asCreator = await cast.creator.as.query(api.revisions.get, { revisionId: r2 });
    expect(asCreator.threads[0]?.can.confirmAnchor).toBe(true);
    const asManager = await cast.manager.as.query(api.revisions.get, { revisionId: r2 });
    expect(asManager.threads[0]?.can.confirmAnchor).toBe(false);
    await expect(
      cast.manager.as.mutation(api.comments.confirmAnchor, {
        threadId: carriedId as Id<"commentThreads">,
      }),
    ).rejects.toThrow(code("forbidden"));

    await cast.reviewer.as.mutation(api.comments.confirmAnchor, {
      threadId: carriedId as Id<"commentThreads">,
    });
    const after = await cast.reviewer.as.query(api.revisions.get, { revisionId: r2 });
    expect(after.threads[0]?.anchorCarried).toBeUndefined();
    expect(after.threads[0]?.anchor).toEqual(asReviewer.threads[0]?.anchor);
    expect(after.threads[0]?.can.confirmAnchor).toBe(false);
  });
});
