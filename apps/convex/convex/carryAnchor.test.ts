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

  it("「位置を変更」: 投稿者が次版の添付の上に置き直すと位置が置き換わり、印が外れ、履歴に前の位置が残る", async () => {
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
    const a1 = (await cast.reviewer.as.query(api.revisions.get, { revisionId: r1 })).artifacts[0]!
      .id;
    const before = { type: "pdf_pin" as const, artifactId: a1, page: 2, point: { x: 0.4, y: 0.6 } };
    const threadId = (await cast.reviewer.as.mutation(api.comments.post, {
      revisionId: r1,
      body: "団体名が誤り",
      kind: "correction",
      severity: "major",
      anchor: before,
    })) as Id<"commentThreads">;
    vi.advanceTimersByTime(HOUR);
    const r2 = await submit(cast, workId);
    const carriedId = (await cast.creator.as.mutation(api.comments.carryForward, {
      threadId,
      targetRevisionId: r2,
    })) as Id<"commentThreads">;
    const view = await cast.reviewer.as.query(api.revisions.get, { revisionId: r2 });
    const a2 = view.artifacts[0]!.id;
    expect(view.threads[0]?.can).toMatchObject({ confirmAnchor: true, replaceAnchor: true });
    expect(
      (await cast.manager.as.query(api.revisions.get, { revisionId: r2 })).threads[0]?.can
        .replaceAnchor,
    ).toBe(false);

    const next = {
      type: "pdf_rect" as const,
      artifactId: a2,
      page: 1,
      rect: { x: 0.1, y: 0.2, w: 0.3, h: 0.1 },
    };
    // 投稿者でも採否判断者でもない人・前版の添付・文章の範囲は拒否
    await expect(
      cast.manager.as.mutation(api.comments.replaceAnchor, { threadId: carriedId, anchor: next }),
    ).rejects.toThrow(code("forbidden"));
    await expect(
      cast.reviewer.as.mutation(api.comments.replaceAnchor, {
        threadId: carriedId,
        anchor: { ...next, artifactId: a1 },
      }),
    ).rejects.toThrow(code("anchor_artifact_mismatch"));
    await expect(
      cast.reviewer.as.mutation(api.comments.replaceAnchor, {
        threadId: carriedId,
        anchor: { type: "text_range", artifactId: a2, start: 0, end: 2, quote: "団体" },
      }),
    ).rejects.toThrow(code("anchor_invalid"));

    await cast.reviewer.as.mutation(api.comments.replaceAnchor, {
      threadId: carriedId,
      anchor: next,
    });
    const after = await cast.reviewer.as.query(api.revisions.get, { revisionId: r2 });
    expect(after.threads[0]).toMatchObject({ id: carriedId, anchor: next, artifactId: a2 });
    expect(after.threads[0]?.anchorCarried).toBeUndefined();
    expect(after.threads[0]?.can).toMatchObject({ confirmAnchor: false, replaceAnchor: false });
    const { events } = await cast.creator.as.query(api.comments.events, { threadId: carriedId });
    expect(events.at(-1)).toMatchObject({
      eventType: "anchor_replaced",
      actorId: cast.reviewer.id,
      payload: { from: view.threads[0]!.anchor, to: next },
    });
  });
});
