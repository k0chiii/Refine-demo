import {
  defaultWorkListFilter,
  isEmptyWorkListFilter,
  isWorkspace,
  parseWorkListFilter,
  serializeWorkListFilter,
  type WorkListFilter,
  type Workspace,
} from "@mf100/domain";

/**
 * 最後に使った入口（制作・校正）。端末ごとの覚え書きで、開く入口の選び方は domain の landingWorkspace。
 * localStorage は使えないことがある（プライベートウィンドウ・サイトデータの拒否）ので、読み書きはどちらも失敗を握りつぶす。
 */
const KEY = "mf100.workspace";

/**
 * Nogiku OAuth の戻り（`/?code=`）。Convex Auth がトークンに換える前に入口へ飛ばすと
 * TanStack Router がクエリを捨て、ログインが完了しない（.audit/auth-bounce-how.md H1）。
 */
export function hasOAuthReturnCode(searchStr: string): boolean {
  const q = searchStr.startsWith("?") ? searchStr.slice(1) : searchStr;
  return new URLSearchParams(q).has("code");
}

export function readWorkspace(): Workspace | null {
  try {
    const v = localStorage.getItem(KEY);
    return isWorkspace(v) ? v : null;
  } catch {
    return null;
  }
}

export function rememberWorkspace(ws: Workspace): void {
  try {
    localStorage.setItem(KEY, ws);
  } catch {
    // 覚えられなくても、開く入口が既定になるだけ
  }
}

export const workspacePath = { make: "/make", check: "/check" } as const satisfies Record<
  Workspace,
  string
>;

/**
 * 制作物一覧で最後に使ったフィルター（人ごと・端末ごと）。ナビゲーションと「制作物一覧へ戻る」は、これで一覧を開く。
 * 失敗の扱いは入口の覚え書きと同じ（読めなければフィルターなし）。条件が空になったら消す。
 */
const worksListKey = (userId: string) => `mf100.worksListFilter.${userId}`;

export function readWorksListFilter(userId: string | undefined): WorkListFilter {
  if (!userId) return defaultWorkListFilter;
  try {
    const v = localStorage.getItem(worksListKey(userId));
    return v ? parseWorkListFilter(JSON.parse(v)) : defaultWorkListFilter;
  } catch {
    return defaultWorkListFilter;
  }
}

export function rememberWorksListFilter(userId: string, filter: WorkListFilter): void {
  try {
    if (isEmptyWorkListFilter(filter)) localStorage.removeItem(worksListKey(userId));
    else localStorage.setItem(worksListKey(userId), serializeWorkListFilter(filter));
  } catch {
    // 覚えられなくても、次に一覧をフィルターなしで開くだけ
  }
}

/**
 * コメントの入力位置（校正画面で位置を選んだときの投稿欄の場所）。端末ごとの覚え書き。
 * page = 紙面上（選んだ位置のそば）、pane = サイドパネル（コメントの一覧の下）。
 * 選んでいなければ null（広い画面はサイドパネル、狭い画面は紙面上。docs/UI_M3E.md §101）
 */
export type ComposePlace = "page" | "pane";
const COMPOSE_KEY = "mf100.workspace.compose";

export function readComposePlace(): ComposePlace | null {
  try {
    const v = localStorage.getItem(COMPOSE_KEY);
    return v === "page" || v === "pane" ? v : null;
  } catch {
    return null;
  }
}

export function rememberComposePlace(place: ComposePlace): void {
  try {
    localStorage.setItem(COMPOSE_KEY, place);
  } catch {
    // 覚えられなくても、次に開いたときに画面の幅に合う既定に戻るだけ
  }
}
