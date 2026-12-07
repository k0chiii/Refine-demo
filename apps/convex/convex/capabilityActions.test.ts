import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { api } from "./_generated/api";
import {
  buildCapabilityWorld,
  legacyInfoTabFlags,
  lifecycles,
  revisionCases,
} from "../test/capabilityMatrix";

/**
 * 「情報」タブが画面の中で組んでいた操作の出し分けを、works.get の actions・reachesWithMyDeclaration に移した。
 * 表のどの組み合わせでも、これまで画面が出していたものと同じ答えになること。
 */
describe("Convex 統合: works.get の actions は「情報」タブのこれまでの出し分けと同じ", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 1, 9, 0, 0), toFake: ["Date"] });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("職責・ACL × 制作物の状態 × 版の状態のすべてで一致する", async () => {
    const world = await buildCapabilityWorld();
    let compared = 0;
    for (const lifecycle of lifecycles)
      for (const rc of revisionCases) {
        await world.setState(lifecycle, rc);
        for (const [name, user] of Object.entries(world.roles)) {
          const view = await user.as.query(api.works.get, { workId: world.workId });
          const legacy = legacyInfoTabFlags(view);
          const at = `${lifecycle}/${rc}/${name}`;
          expect(view.actions, at).toEqual({
            declare: legacy.declare,
            reopen: legacy.reopen,
            assign: legacy.assign,
            edit: legacy.edit,
            lifecycle: legacy.lifecycle,
          });
          // 「宣言済み」の印: 校了者の一覧に自分がいる = 校了の権限がある
          const me = view.approval.approvers.find((a) => a.isMe);
          expect(view.work.lifecycle === "active" && me?.declared === true, at).toBe(
            legacy.declaredBadge,
          );
          // 「あなたの宣言で校了」は宣言のダイアログ（宣言できる人だけが開く）で使う
          if (view.actions.declare)
            expect(view.approval.reachesWithMyDeclaration, at).toBe(legacy.reachesNow);
          compared++;
        }
      }
    expect(compared).toBe(lifecycles.length * revisionCases.length * 11);
  }, 120_000);

  it("宣言済みの校了者には、自分を数え直さない（校了の評価と同じ。画面では宣言のダイアログを開けない）", async () => {
    const world = await buildCapabilityWorld();
    await world.setState("active", "open");
    const view = await world.roles.approver2.as.query(api.works.get, { workId: world.workId });
    expect(view.actions.declare).toBe(false);
    expect(view.approval.reachesWithMyDeclaration).toBe(false);
    expect(legacyInfoTabFlags(view).reachesNow).toBe(true);
  });
});
