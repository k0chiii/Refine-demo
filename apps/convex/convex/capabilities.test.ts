import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { api } from "./_generated/api";
import {
  buildCapabilityWorld,
  legacyScreenFlags,
  lifecycles,
  revisionCases,
  trueKeys,
} from "../test/capabilityMatrix";

/**
 * 画面が受け取る操作可否の現状を固定する（職責・ACL × 制作物の状態 × 版の状態）。
 * 出どころを 1 か所に寄せる前後で、どの値も変わらないことをこの表で確かめる。
 */
describe("Convex 統合: 画面に渡す操作可否の表", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 1, 9, 0, 0), toFake: ["Date"] });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("版・専門確認・コメント・制作物・一覧・派生処理の操作可否", async () => {
    const world = await buildCapabilityWorld();
    vi.stubEnv("PROCESSING_ENABLED", "true");
    const { workId, roles, threads } = world;
    const table: Record<string, Record<string, string>> = {};
    for (const lifecycle of lifecycles)
      for (const rc of revisionCases) {
        const revisionId = await world.setState(lifecycle, rc);
        const rows: Record<string, string> = {};
        for (const [name, user] of Object.entries(roles)) {
          const rev = await user.as.query(api.revisions.get, { revisionId });
          const work = await user.as.query(api.works.get, { workId });
          const live = await user.as.query(api.comments.events, { threadId: threads.liveThread });
          const gone = await user.as.query(api.comments.events, {
            threadId: threads.deletedThread,
          });
          const row = (await user.as.query(api.works.listMine, {})).find((w) => w.id === workId)!;
          const processing = await user.as.query(api.processing.status, { workId });
          const screen = legacyScreenFlags(work);
          rows[name] = [
            `rev[${trueKeys(rev.can)}]`,
            `blocked=${rev.commentBlockedReason ?? "-"}`,
            `checks[${rev.checks
              .map((c) => `${c.label}:${c.canComplete ? "C" : "-"}${c.canWaive ? "W" : "-"}`)
              .join(" ")}]`,
            `thread[decide=${live.canDecide ? 1 : 0} deleted=${gone.canDecide ? 1 : 0}]`,
            `work[${trueKeys(work.can)}]`,
            `approval[canDeclare=${work.approval.canDeclare ? 1 : 0} reached=${work.approval.reached ? 1 : 0}]`,
            `screen[${trueKeys(screen)}]`,
            `list[${trueKeys(row)}]`,
            `processing=${processing.enabled ? 1 : 0}`,
          ].join(" ");
        }
        table[`${lifecycle}/${rc}`] = rows;
      }
    expect(table).toMatchSnapshot();
  }, 300_000);

  it("利用者の組織権限からの旗（me）", async () => {
    const { roles } = await buildCapabilityWorld();
    const rows: Record<string, string> = {};
    for (const [name, user] of Object.entries(roles)) {
      const me = (await user.as.query(api.me.me, {}))!;
      rows[name] = trueKeys({
        canCreateWorks: me.canCreateWorks,
        canAssignApprovers: me.canAssignApprovers,
        canManageGroups: me.canManageGroups,
      });
    }
    expect(rows).toMatchSnapshot();
  });

  it("works.get の actions・reachesWithMyDeclaration は、画面がこれまで組んでいた出し分けと同じ", async () => {
    const world = await buildCapabilityWorld();
    let compared = 0;
    for (const lifecycle of lifecycles)
      for (const rc of revisionCases) {
        await world.setState(lifecycle, rc);
        for (const [name, user] of Object.entries(world.roles)) {
          const view = await user.as.query(api.works.get, { workId: world.workId });
          const legacy = legacyScreenFlags(view);
          const at = `${lifecycle}/${rc}/${name}`;
          // 既定のポリシーでは、統括・校了者（制作者・edit 以上の ACL ではない）は代理提出の入口を使う
          const proxy = ["manager", "approver", "approver2"].includes(name);
          expect(view.actions, at).toEqual({
            declare: legacy.declare,
            reopen: legacy.reopen,
            submit: legacy.submit,
            proxySubmit: proxy && lifecycle === "active",
          });
          // 「この宣言で校了」は宣言のダイアログ（宣言できる人だけが開く）で使う
          if (view.actions.declare)
            expect(view.approval.reachesWithMyDeclaration, at).toBe(legacy.reachesNow);
          compared++;
        }
      }
    expect(compared).toBe(lifecycles.length * revisionCases.length * 10);
  }, 300_000);
});
