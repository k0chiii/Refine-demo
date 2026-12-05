import { defaultApprovalPolicy } from "../approval/ApprovalPolicy.ts";
import { type CommentThread, isBlockingForApproval, type Severity } from "./CommentThread.ts";
import { natureOf } from "./nature.ts";

/** 画面に出すコメントの件数（制作物の版の一覧・校了の確認・コメントの欄で同じ数え方） */
export interface ThreadCounts {
  /** 未解決のコメント（メッセージを除く）。コメントの欄の件数 */
  open: number;
  /** 校了を止める未対応の指摘。校了の判定（isBlockingForApproval）をそのまま数える */
  openFindings: number;
  /** 未解決の相談 */
  openDiscussions: number;
  /** メッセージ（採否の対象外） */
  notes: number;
  /** 決着したもの（不採用・持ち越し・反映済み） */
  resolved: number;
  /** 自動校正の未確認（open・acknowledged。校了のときに確認のメモを求める） */
  bot: number;
  /** 自動判定（規則・AI）で指摘から外れたもの（相談・メッセージ。採否に依らない）。校了の前に校了者に見せる */
  autoExcluded: number;
}

const closed: readonly string[] = ["rejected", "deferred", "resolved"];

/** スレッドの一覧から件数を数える。削除されたものは数えない */
export function countThreads(
  threads: ReadonlyArray<
    Pick<
      CommentThread,
      "kind" | "nature" | "natureSource" | "origin" | "severity" | "resolution" | "deletedAt"
    >
  >,
  blockingSeverities: readonly Severity[] = defaultApprovalPolicy.blockingSeverities,
): ThreadCounts {
  const c: ThreadCounts = {
    open: 0,
    openFindings: 0,
    openDiscussions: 0,
    notes: 0,
    resolved: 0,
    bot: 0,
    autoExcluded: 0,
  };
  for (const t of threads) {
    if (t.deletedAt !== undefined) continue;
    if (t.origin && (t.resolution === "open" || t.resolution === "acknowledged")) c.bot++;
    const nature = natureOf(t);
    if (nature !== "finding" && (t.natureSource === "rule" || t.natureSource === "ai"))
      c.autoExcluded++;
    if (nature === "note") c.notes++;
    else if (closed.includes(t.resolution)) c.resolved++;
    else {
      c.open++;
      if (nature === "discussion") c.openDiscussions++;
    }
    if (isBlockingForApproval(t, blockingSeverities)) c.openFindings++;
  }
  return c;
}
