import {
  approversOf,
  workBelongsToTeam,
  workSearchText,
  type Principal,
  type Work,
  type WorkListFilter,
} from "@mf100/domain";
import type { AppContext } from "../ports.ts";

/** 一覧の条件。画面のフィルターに、画面では使わない年度を足したもの */
export type WorkListQuery = WorkListFilter & { readonly year?: number };

/**
 * 制作物一覧（U-02）の絞り込み。呼び出し側で閲覧の判定を済ませた制作物から、条件にすべて合うものを並びのまま返す。
 * 渡された制作物の外は返さないので、人や担当の条件で見えない制作物が分かることはない。
 * 担当の条件は、組織が 1 つも無いときは使わない（画面も担当のチップを出さない）。
 */
export async function filterWorkList<W extends Work>(
  ctx: Pick<AppContext, "teams" | "home">,
  principal: Principal,
  works: readonly W[],
  query: WorkListQuery,
): Promise<W[]> {
  const text = query.text?.trim().toLowerCase() ?? "";
  const teams = query.owner || query.production ? await ctx.teams.list() : [];
  const pinned = query.pinned
    ? new Set((await ctx.home.listPins(principal.userId)).map((p) => p.workId))
    : null;
  const inTeam = (w: W, axis: "owner" | "production", teamId: string | undefined) =>
    !teamId || teams.length === 0 || workBelongsToTeam(w, teams, axis, teamId);
  return works.filter(
    (w) =>
      (query.year === undefined || w.year === query.year) &&
      (query.lifecycle === undefined || w.lifecycle === query.lifecycle) &&
      (query.genre === undefined || w.genre === query.genre) &&
      (!text || workSearchText(w).includes(text)) &&
      (!pinned || pinned.has(w.id)) &&
      inTeam(w, "owner", query.owner) &&
      inTeam(w, "production", query.production) &&
      (!query.creator || w.creatorIds.includes(query.creator)) &&
      (!query.approver || approversOf(w).includes(query.approver)),
  );
}
