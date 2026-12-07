import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { api } from "./_generated/api";
import {
  buildCapabilityWorld,
  legacyInfoTabFlags,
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

  it("版・専門確認・コメント・制作物・一覧の操作可否", async () => {
    const world = await buildCapabilityWorld();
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
          const row = (await user.as.query(api.works.listMine, {})).find((w) => w.id === workId);
          const screen = legacyInfoTabFlags(work);
          rows[name] = [
            `rev[${trueKeys(rev.can)}]`,
            `blocked=${rev.commentBlockedReason ?? "-"}`,
            `checks[${rev.checks
              .map((c) => `${c.label}:${c.canComplete ? "C" : "-"}${c.canWaive ? "W" : "-"}`)
              .join(" ")}]`,
            `thread[decide=${live.canDecide ? 1 : 0} deleted=${gone.canDecide ? 1 : 0}]`,
            `work[${trueKeys(work.can)}]`,
            `approval[canDeclare=${work.approval.canDeclare ? 1 : 0} reached=${work.approval.reached ? 1 : 0}]`,
            `screen[${trueKeys({
              declare: screen.declare,
              declaredBadge: screen.declaredBadge,
              reopen: screen.reopen,
              assign: screen.assign,
              edit: screen.edit,
              reachesNow: screen.reachesNow,
            })}] moves[${screen.lifecycle.join(" ")}]`,
            `list[editApprovers=${row?.canEditApprovers ? 1 : 0}]`,
          ].join(" ");
        }
        table[`${lifecycle}/${rc}`] = rows;
      }
    expect(table).toMatchSnapshot();
  }, 120_000);

  it("利用者の組織権限からの旗（me）", async () => {
    const { roles } = await buildCapabilityWorld();
    const rows: Record<string, string> = {};
    for (const [name, user] of Object.entries(roles)) {
      const me = (await user.as.query(api.me.me, {}))!;
      rows[name] = trueKeys({
        canCreateWorks: me.canCreateWorks,
        canAssignApprovers: me.canAssignApprovers,
      });
    }
    expect(rows).toMatchSnapshot();
  });

  it("代表的な行（表の読み方の確認）", async () => {
    const world = await buildCapabilityWorld();
    const { roles, workId } = world;
    const revisionId = await world.setState("active", "open");
    // 制作者: 受付中・期限前の版にコメント・採否・取り下げができ、校了はできない
    const creator = await roles.creator.as.query(api.revisions.get, { revisionId });
    expect(creator.can).toMatchObject({ comment: true, decide: true, void: true });
    expect(creator.commentBlockedReason).toBeNull();
    // 未宣言の校了者は宣言でき、宣言で人数に届く。宣言した校了者はもう宣言できない
    const approver = await roles.approver.as.query(api.works.get, { workId });
    expect(approver.approval.canDeclare).toBe(true);
    expect(legacyInfoTabFlags(approver)).toMatchObject({ declare: true, reachesNow: true });
    const approver2 = await roles.approver2.as.query(api.works.get, { workId });
    expect(approver2.approval.canDeclare).toBe(false);
    // 閲覧 ACL の人はコメントだけ（採否・割当はできない）
    const viewer = await roles.viewAcl.as.query(api.revisions.get, { revisionId });
    expect(viewer.can).toMatchObject({ comment: true, decide: false, assign: false });
    // 校了後はコメントできず、理由は finalized
    const closed = await world.setState("finalized", "open");
    const after = await roles.creator.as.query(api.revisions.get, { revisionId: closed });
    expect(after.can.comment).toBe(false);
    expect(after.commentBlockedReason).toBe("finalized");
  });
});
