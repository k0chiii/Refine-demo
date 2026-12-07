import { describe, expect, it } from "vite-plus/test";
import { finalizeWork } from "../usecases/approvals.ts";
import { carryForwardThread, confirmThreadAnchor, postComment } from "../usecases/comments.ts";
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
