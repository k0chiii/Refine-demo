import { describe, expect, it } from "vite-plus/test";
import { api } from "./_generated/api";
import { createCast, createHarness } from "../test/harness";
import { setupWork, submitFiles } from "../test/flows";

const pdf = [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf" as const }];
const code = (c: string) => expect.objectContaining({ data: expect.objectContaining({ code: c }) });

describe("Convex 統合: 版へのリアクション", () => {
  it("付けたリアクションは版の画面に、人数・自分が付けたか・付けた人の名前つきで出る。校了後も付けられる", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { revisionId } = await submitFiles(cast, workId, pdf);
    await cast.reviewer.as.mutation(api.revisions.toggleReaction, { revisionId, emoji: "👍" });
    const view = await cast.creator.as.query(api.revisions.get, { revisionId });
    expect(view.revision.reactions).toEqual([
      {
        emoji: "👍",
        count: 1,
        mine: false,
        users: [{ id: cast.reviewer.id, name: expect.any(String) }],
      },
    ]);
    expect(view.revision.reactions[0]!.users[0]!.name).not.toBe("（不明なユーザー）");
    expect(view.can.react).toBe(true);

    await cast.approver.as.mutation(api.approvals.finalize, { workId, revisionId });
    await cast.creator.as.mutation(api.revisions.toggleReaction, { revisionId, emoji: "🎉" });
    const after = await cast.creator.as.query(api.revisions.get, { revisionId });
    expect(after.work.lifecycle).toBe("finalized");
    expect(after.can.react).toBe(true);
    expect(after.revision.reactions.map((r) => [r.emoji, r.mine])).toEqual([
      ["👍", false],
      ["🎉", true],
    ]);
  });

  it("無効化した版には付けられず、画面の旗も立たない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const workId = await setupWork(t, cast);
    const { revisionId } = await submitFiles(cast, workId, pdf);
    await cast.creator.as.mutation(api.submissions.voidRevision, { revisionId, reason: "誤提出" });
    await expect(
      cast.creator.as.mutation(api.revisions.toggleReaction, { revisionId, emoji: "👍" }),
    ).rejects.toThrow(code("revision_not_accepting"));
    const view = await cast.creator.as.query(api.revisions.get, { revisionId });
    expect(view.can.react).toBe(false);
    expect(view.revision.reactions).toEqual([]);
  });
});
