import type { FunctionArgs, FunctionReturnType } from "convex/server";
import { describe, expect, it } from "vite-plus/test";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { createCast, createHarness, type TestUser } from "../test/harness";

type Filters = Omit<FunctionArgs<typeof api.works.listMinePage>, "paginationOpts">;

/**
 * 制作物一覧の制作者・校了者・ピン留め・担当のフィルター（Convex の一覧から）。
 * 閲覧の判定を先に済ませるので、条件に合っても見られない制作物は出ない。
 */
describe("Convex: 制作物一覧の制作者・校了者のフィルター", () => {
  async function seed() {
    const t = createHarness();
    const cast = await createCast(t);
    const create = async (
      title: string,
      creator: TestUser,
      approvers: TestUser[],
      confidentiality: "normal" | "restricted" = "normal",
    ) =>
      (await cast.manager.as.mutation(api.works.create, {
        title,
        purpose: "記録",
        category: "印刷物",
        mediaType: "pdf",
        year: 100,
        creatorIds: [creator.id],
        approverIds: approvers.map((a) => a.id),
        confidentiality,
      })) as Id<"works">;
    const ids = {
      byCreator: await create("制作者の冊子", cast.creator, [cast.approver]),
      byReviewer: await create("校正者の冊子", cast.reviewer, [cast.approver, cast.manager]),
      // 制作者が作った非公開（stranger は見られない）
      secret: await create("制作者の非公開", cast.creator, [cast.manager], "restricted"),
    };
    return { t, cast, ids };
  }

  async function pages(who: TestUser, filters: Filters) {
    const out: string[] = [];
    let cursor: string | null = null;
    let emptyButNotDone = 0;
    for (let n = 0; n < 50; n++) {
      const page: FunctionReturnType<typeof api.works.listMinePage> = await who.as.query(
        api.works.listMinePage,
        { ...filters, paginationOpts: { cursor, numItems: 1 } },
      );
      out.push(...page.page.map((w) => w.id));
      if (page.isDone) return { ids: out.sort(), emptyButNotDone };
      if (page.page.length === 0) emptyButNotDone++;
      cursor = page.continueCursor;
    }
    throw new Error("cursor did not finish");
  }

  it("制作者・校了者 1 人で絞る（校了者は 2 人目でも当たる）。listMine と listMinePage が同じ", async () => {
    const { cast, ids } = await seed();
    for (const [filters, expected] of [
      [{ creator: cast.reviewer.id }, [ids.byReviewer]],
      [{ approver: cast.manager.id }, [ids.byReviewer]],
      [{ approver: cast.approver.id }, [ids.byCreator, ids.byReviewer]],
      [{ creator: cast.reviewer.id, approver: cast.approver.id }, [ids.byReviewer]],
      [{ creator: cast.creator.id, approver: cast.manager.id }, []],
    ] as const) {
      const all = (await cast.stranger.as.query(api.works.listMine, filters)).map((w) => w.id);
      expect(all.sort()).toEqual([...expected].sort());
      expect((await pages(cast.stranger, filters)).ids).toEqual([...expected].sort());
    }
  });

  it("見られない制作物は、制作者・校了者が合っても出ない（見られる人には出る）", async () => {
    const { cast, ids } = await seed();
    expect((await pages(cast.stranger, { creator: cast.creator.id })).ids).toEqual([ids.byCreator]);
    expect((await pages(cast.stranger, { approver: cast.manager.id })).ids).toEqual([
      ids.byReviewer,
    ]);
    expect((await pages(cast.manager, { creator: cast.creator.id })).ids).toEqual(
      [ids.byCreator, ids.secret].sort(),
    );
  });

  it("フィルターでページが空になっても、カーソルは最後まで進む", async () => {
    const { cast, ids } = await seed();
    const { ids: got, emptyButNotDone } = await pages(cast.manager, { creator: cast.reviewer.id });
    expect(got).toEqual([ids.byReviewer]);
    expect(emptyButNotDone).toBeGreaterThan(0);
  });

  it("ピン留めは、問い合わせた人のピンだけで絞る", async () => {
    const { cast, ids } = await seed();
    await cast.stranger.as.mutation(api.home.setPinned, { workId: ids.byReviewer, pinned: true });
    expect((await pages(cast.stranger, { pinned: true })).ids).toEqual([ids.byReviewer]);
    expect((await pages(cast.manager, { pinned: true })).ids).toEqual([]);
  });
});
