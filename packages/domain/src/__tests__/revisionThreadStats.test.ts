import { describe, expect, it } from "vite-plus/test";
import type { BotOrigin } from "../notation/autoProofread.ts";
import { revisionThreadStatsFromRevision, revisionThreadStatsOf } from "../dashboard/overview.ts";

describe("revisionThreadStatsOf", () => {
  it("未解決・自動校正未確認・全件を works.get と同じ規則で数える", () => {
    const bot = { kind: "bot" } as BotOrigin;
    const t = { kind: "correction", severity: "minor" } as const;
    expect(
      revisionThreadStatsOf([
        { ...t, resolution: "open" },
        { ...t, resolution: "acknowledged" },
        { ...t, resolution: "accepted" },
        { ...t, resolution: "resolved" },
        { ...t, resolution: "open", origin: bot },
        { ...t, resolution: "acknowledged", origin: bot },
        { ...t, resolution: "accepted", origin: bot },
      ]),
    ).toMatchObject({ unresolved: 6, openBot: 2, total: 7 });
  });

  it("版に 5 件が揃っているときだけキャッシュを返す（性質の件数が無い古い行はスレッドから数え直す）", () => {
    expect(revisionThreadStatsFromRevision({})).toBeNull();
    expect(
      revisionThreadStatsFromRevision({ unresolvedCount: 1, openBotCount: 0, threadCount: 2 }),
    ).toBeNull();
    expect(
      revisionThreadStatsFromRevision({
        unresolvedCount: 1,
        openBotCount: 0,
        threadCount: 2,
        openFindingCount: 1,
        autoExcludedCount: 1,
      }),
    ).toEqual({ unresolved: 1, openBot: 0, total: 2, openFinding: 1, autoExcluded: 1 });
  });
});
