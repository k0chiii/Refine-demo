import { workGenres, type WorkGenre } from "./metadata.ts";
import { workLifecycles, type Work, type WorkLifecycle } from "./Work.ts";

/**
 * 制作物一覧（U-02）のフィルター。URL の search・端末の覚え書き・Convex の一覧の問い合わせが同じ形を使う。
 * 鍵は URL の名前と同じ。どれも省略が「指定なし」で、組み合わせは AND。
 */
export interface WorkListFilter {
  /** 検索語（題名・旧 ID・種別・目的・タグの部分一致）。古いリンクの `q` も読む */
  readonly text?: string;
  readonly lifecycle?: WorkLifecycle;
  readonly genre?: WorkGenre;
  /** 自分がピン留めした制作物だけ */
  readonly pinned?: true;
  /** 主管担当・制作担当（teams の ID。局なら、その局の担当の制作物も含む） */
  readonly owner?: string;
  readonly production?: string;
  /** 制作者・校了者（users の ID。1 人） */
  readonly creator?: string;
  readonly approver?: string;
}

export const defaultWorkListFilter: WorkListFilter = {};

const id = (v: unknown) => (typeof v === "string" && v !== "" ? v : undefined);
const oneOf = <T extends string>(list: readonly T[], v: unknown) =>
  (list as readonly unknown[]).includes(v) ? (v as T) : undefined;

/** URL の search や覚え書きから読む。知らない鍵・形の合わない値は捨てる（例外にしない） */
export function parseWorkListFilter(raw: unknown): WorkListFilter {
  if (typeof raw !== "object" || raw === null) return defaultWorkListFilter;
  const s = raw as Record<string, unknown>;
  // 鍵の順はここで決まる（serializeWorkListFilter が同じ条件を同じ文字列にするため）
  const f = {
    text: id(s.text) ?? id(s.q),
    lifecycle: oneOf(workLifecycles, s.lifecycle),
    genre: oneOf(workGenres, s.genre),
    pinned: s.pinned === true || s.pinned === "true" ? (true as const) : undefined,
    owner: id(s.owner),
    production: id(s.production),
    creator: id(s.creator),
    approver: id(s.approver),
  };
  return Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined)) as WorkListFilter;
}

/** 覚え書きに書く形。同じ条件なら同じ文字列 */
export function serializeWorkListFilter(filter: WorkListFilter): string {
  return JSON.stringify(parseWorkListFilter(filter));
}

export function isEmptyWorkListFilter(filter: WorkListFilter): boolean {
  return Object.keys(parseWorkListFilter(filter)).length === 0;
}

/** 検索語で探す文字列（小文字）。一覧の検索語の判定と、Convex の検索の索引の元 */
export function workSearchText(
  work: Pick<Work, "title" | "legacyId" | "category" | "purpose" | "tags">,
): string {
  return `${work.title} ${work.legacyId ?? ""} ${work.category} ${work.purpose} ${(work.tags ?? []).join(" ")}`.toLowerCase();
}
