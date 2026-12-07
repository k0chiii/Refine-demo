import { describe, expect, it } from "vite-plus/test";
import { finalizeWork } from "../usecases/approvals.ts";
import {
  carryForwardThread,
  confirmThreadAnchor,
  postComment,
  replaceThreadAnchor,
} from "../usecases/comments.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { HOUR, principals, seedWork, submitRevision } from "../testing/scenario.ts";

const code = (c: string) => expect.objectContaining({ code: c });

/** 第1版（PDF 1 つ・2 ページ）に位置付きのコメント → 第2版（同じ形）を出す */
async function setup(page = 2) {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx);
  const r1 = await submitRevision(ctx, work.id);
  const [a1] = await ctx.artifacts.listByRevision(r1.id);
  const thread = await postComment(ctx, principals.reviewer, {
    revisionId: r1.id,
    body: "団体名が誤り",
    kind: "correction",
    severity: "info",
    anchor: {
      type: "pdf_rect",
      artifactId: a1!.id,
      page,
      rect: { x: 0.1, y: 0.1, w: 0.3, h: 0.2 },
    },
  });
  ctx.clock.advance(HOUR);
  const r2 = await submitRevision(ctx, work.id);
  const [a2] = await ctx.artifacts.listByRevision(r2.id);
  const carry = () =>
    carryForwardThread(ctx, principals.creator, { threadId: thread.id, targetRevisionId: r2.id });
  return { ctx, work, r2, a2: a2!, carry };
}

describe("持ち越しで位置を引き継ぐ", () => {
  it("同じ形の次版なら、次版の添付に付け替えた位置と前版の位置の印を持つ", async () => {
    const { ctx, a2, carry } = await setup();
    const carried = await carry();
    expect(carried).toMatchObject({
      artifactId: a2.id,
      anchor: { type: "pdf_rect", artifactId: a2.id, page: 2 },
      anchorCarried: true,
    });
    expect(await ctx.threads.findById(carried.id)).toMatchObject({ anchorCarried: true });
  });

  it("次版に無いページの位置は引き継がず、今までどおり位置なし", async () => {
    const { carry } = await setup(3);
    const carried = await carry();
    expect(carried.anchor).toBeUndefined();
    expect(carried.anchorCarried).toBeUndefined();
  });
});

describe("位置を確認（前版の位置の印を外す）", () => {
  it("投稿者・採否判断者が外せる。位置は変わらない。ほかの人は外せない", async () => {
    for (const who of [principals.reviewer, principals.creator]) {
      const { ctx, carry } = await setup();
      const carried = await carry();
      await expect(
        confirmThreadAnchor(ctx, principals.stranger, { threadId: carried.id }),
      ).rejects.toThrow(code("forbidden"));
      await confirmThreadAnchor(ctx, who, { threadId: carried.id });
      const after = await ctx.threads.findById(carried.id);
      expect(after?.anchorCarried).toBeUndefined();
      expect(after?.anchor).toEqual(carried.anchor);
      // 2 度目も同じ結果
      await confirmThreadAnchor(ctx, who, { threadId: carried.id });
      expect(await ctx.threads.findById(carried.id)).toEqual(after);
    }
  });

  it("校了後は外せない", async () => {
    const { ctx, work, r2, carry } = await setup();
    const carried = await carry();
    await finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: r2.id });
    await expect(
      confirmThreadAnchor(ctx, principals.creator, { threadId: carried.id }),
    ).rejects.toThrow(code("work_already_finalized"));
  });
});

describe("持ち越したコメントの位置を置き直す", () => {
  const rect = { x: 0.5, y: 0.5, w: 0.2, h: 0.1 };

  it("投稿者・採否判断者が置き直せる。位置が置き換わり印が外れ、前の位置は履歴に残る。本文・採否・通知は変わらない", async () => {
    for (const who of [principals.reviewer, principals.creator]) {
      const { ctx, a2, carry } = await setup();
      const carried = await carry();
      const notices = async () =>
        (
          await Promise.all(
            [principals.reviewer, principals.creator, principals.manager].map((p) =>
              ctx.notifications.listForUser(p.userId, 100),
            ),
          )
        ).flat().length;
      const before = await notices();
      const anchor = { type: "pdf_rect" as const, artifactId: a2.id, page: 1, rect };
      await replaceThreadAnchor(ctx, who, { threadId: carried.id, anchor });
      const after = await ctx.threads.findById(carried.id);
      const { anchorCarried: _, anchor: _a, ...rest } = carried;
      void _;
      void _a;
      expect(after).toEqual({ ...rest, anchor, artifactId: a2.id });
      const events = await ctx.threads.listEvents(carried.id);
      expect(events.at(-1)).toMatchObject({
        eventType: "anchor_replaced",
        actorId: who.userId,
        payload: { from: carried.anchor, to: anchor },
      });
      expect(await notices()).toBe(before);
    }
  });

  it("位置を置けずに持ち越したコメントにも置ける（前の位置は履歴に無い）", async () => {
    const { ctx, a2, carry } = await setup(3);
    const carried = await carry();
    expect(carried.anchor).toBeUndefined();
    const anchor = {
      type: "pdf_pin" as const,
      artifactId: a2.id,
      page: 1,
      point: { x: 0.2, y: 0.3 },
    };
    await replaceThreadAnchor(ctx, principals.reviewer, { threadId: carried.id, anchor });
    expect((await ctx.threads.findById(carried.id))?.anchor).toEqual(anchor);
    const last = (await ctx.threads.listEvents(carried.id)).at(-1);
    expect(last?.eventType).toBe("anchor_replaced");
    expect(last?.payload).toEqual({ to: anchor });
  });

  it("ほかの人・ほかの版の添付・校了後は置き直せない", async () => {
    const { ctx, work, r2, a2, carry } = await setup();
    const carried = await carry();
    const anchor = { type: "pdf_rect" as const, artifactId: a2.id, page: 1, rect };
    await expect(
      replaceThreadAnchor(ctx, principals.manager, { threadId: carried.id, anchor }),
    ).rejects.toThrow(code("forbidden"));
    // 前版の添付は指せない
    const r1 = (await ctx.revisions.listByWork(work.id)).find((r) => r.id !== r2.id)!;
    const [a1] = await ctx.artifacts.listByRevision(r1.id);
    await expect(
      replaceThreadAnchor(ctx, principals.reviewer, {
        threadId: carried.id,
        anchor: { ...anchor, artifactId: a1!.id },
      }),
    ).rejects.toThrow(code("anchor_artifact_mismatch"));
    await finalizeWork(ctx, principals.approver, { workId: work.id, revisionId: r2.id });
    await expect(
      replaceThreadAnchor(ctx, principals.reviewer, { threadId: carried.id, anchor }),
    ).rejects.toThrow(code("work_already_finalized"));
  });
});
