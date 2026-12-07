import { DomainError } from "../shared/DomainError.ts";
import type { Artifact } from "../revision/Artifact.ts";
import type { WorkLifecycle } from "../work/Work.ts";
import { type Anchor, anchorFitsArtifact, validateAnchor } from "./Anchor.ts";
import type { CommentThread } from "./CommentThread.ts";
import { assertThreadNotDeleted } from "./deletion.ts";

/** 位置を次版に置けるかを決めるのに見る添付の項目 */
export type CarryArtifact = Pick<
  Artifact,
  "id" | "type" | "role" | "fileName" | "pageCount" | "externalUrl"
>;

/** 次版でも同じ座標で指せる位置の種類（正規化座標・ページ・再生位置）。文章の範囲・Web の要素・Figma のフレーム・外部の記録は含めない */
const carriedAnchorTypes: ReadonlySet<Anchor["type"]> = new Set([
  "pdf_rect",
  "pdf_pin",
  "image_rect",
  "image_pin",
  "video_time",
]);

/**
 * 持ち越すコメントの位置を次版に置けるか。置けるなら次版の添付に付け替えた位置、置けなければ null（今までどおり位置なし）。
 * - 同じ役目の添付が次版にちょうど 1 つあること: 種類と役割が同じ添付が前版・次版とも 1 つずつならそれ同士
 *   （名前を変えて出し直しても追う）。どちらかに複数あるときは、同じファイル名のものが次版に 1 つだけあるとき。並び順では決めない
 * - 位置がまだあること: PDF のページは次版のページ数以内（ページ数が記録されているときだけ）
 * - 文章の範囲は置かない（版ごとに本文が変わり、文字の位置がずれる）。Web の要素は版ごとにページが変わり、
 *   Figma のフレームは次版に残るか確かめられないので置かない
 */
export function carryAnchor(
  anchor: Anchor | undefined,
  from: readonly CarryArtifact[],
  to: readonly CarryArtifact[],
): Anchor | null {
  if (!anchor || !carriedAnchorTypes.has(anchor.type)) return null;
  const source = from.find((a) => a.id === anchor.artifactId);
  if (!source) return null;
  const peer = (a: CarryArtifact) => a.type === source.type && a.role === source.role;
  const peers = to.filter(peer);
  const named = peers.filter((a) => a.fileName === source.fileName);
  const target =
    from.filter(peer).length === 1 && peers.length === 1
      ? peers[0]
      : named.length === 1
        ? named[0]
        : undefined;
  if (!target) return null;
  if (
    (anchor.type === "pdf_rect" || anchor.type === "pdf_pin") &&
    target.pageCount !== undefined &&
    anchor.page > target.pageCount
  )
    return null;
  const placed = { ...anchor, artifactId: target.id };
  return anchorFitsArtifact(placed, target) ? placed : null;
}

/** 前版の位置の印を外せる人（コメントを変えられる人: 投稿者本人か採否判断者。性質の変更と同じ） */
export interface CarriedAnchorConfirmer {
  isAuthor: boolean;
  canDecide: boolean;
}

/**
 * 持ち越した位置を人が確かめた（「位置を確認」。前版の位置の印を外すだけで、位置そのほかは変えない）。
 * 印が無ければそのまま返す（何度押しても同じ）。校了後・削除済みは不可
 */
export function confirmCarriedAnchor(
  thread: CommentThread,
  who: CarriedAnchorConfirmer,
  lifecycle: WorkLifecycle,
): CommentThread {
  if (!who.isAuthor && !who.canDecide) throw new DomainError("forbidden", { threadId: thread.id });
  if (lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { threadId: thread.id });
  assertThreadNotDeleted(thread);
  const { anchorCarried: _, ...rest } = thread;
  void _;
  return rest;
}

/** 閲覧者に「位置を確認」を出すか: 印があり、外せる人で、校了前・削除前 */
export function canConfirmCarriedAnchor(
  thread: Pick<CommentThread, "anchorCarried" | "deletedAt">,
  who: CarriedAnchorConfirmer,
  lifecycle: WorkLifecycle,
): boolean {
  return (
    thread.anchorCarried === true &&
    (who.isAuthor || who.canDecide) &&
    lifecycle !== "finalized" &&
    thread.deletedAt === undefined
  );
}

/** 置き直し先の添付（コメントの版の添付か、種類が合うかを見る項目） */
export type ReplaceArtifact = Pick<
  Artifact,
  "id" | "revisionId" | "type" | "role" | "fileName" | "externalUrl" | "size"
>;

/** 置き直してよいコメントか: 持ち越したもので、前版の位置の印があるか、位置を置けずに持ち越したもの */
function awaitsPlacement(
  thread: Pick<CommentThread, "carriedFromThreadId" | "anchorCarried" | "anchor">,
): boolean {
  return (
    thread.carriedFromThreadId !== undefined &&
    (thread.anchorCarried === true || thread.anchor === undefined)
  );
}

/**
 * 持ち越したコメントの位置を置き直す（計画 R1 2026-12-05。前版の位置がずれた・置けなかったときに、紙面で選び直す）。
 * 人と状態は「位置を確認」と同じ（投稿者本人か採否判断者、校了前、削除前）。位置は次版でも同じ座標で指せる種類
 * （PDF・画像・動画）だけで、コメントの版の添付に合うもの。位置と添付を置き換え、前版の位置の印を外す。
 * 本文・返信・性質・採否は変えない
 */
export function replaceCarriedAnchor(
  thread: CommentThread,
  anchor: Anchor,
  artifact: ReplaceArtifact | null,
  who: CarriedAnchorConfirmer,
  lifecycle: WorkLifecycle,
): CommentThread {
  if (!who.isAuthor && !who.canDecide) throw new DomainError("forbidden", { threadId: thread.id });
  if (lifecycle === "finalized")
    throw new DomainError("work_already_finalized", { threadId: thread.id });
  assertThreadNotDeleted(thread);
  if (!awaitsPlacement(thread)) throw new DomainError("forbidden", { threadId: thread.id });
  if (!carriedAnchorTypes.has(anchor.type)) throw new DomainError("anchor_invalid", { anchor });
  validateAnchor(anchor);
  if (
    !artifact ||
    artifact.id !== anchor.artifactId ||
    artifact.revisionId !== thread.revisionId ||
    !anchorFitsArtifact(anchor, artifact)
  )
    throw new DomainError("anchor_artifact_mismatch", {
      artifactId: anchor.artifactId,
      revisionId: thread.revisionId,
    });
  const { anchorCarried: _, ...rest } = thread;
  void _;
  return { ...rest, anchor, artifactId: anchor.artifactId };
}

/** 閲覧者に「位置を変更」を出すか: 置き直してよいコメントで、置き直せる人で、校了前・削除前 */
export function canReplaceCarriedAnchor(
  thread: Pick<CommentThread, "carriedFromThreadId" | "anchorCarried" | "anchor" | "deletedAt">,
  who: CarriedAnchorConfirmer,
  lifecycle: WorkLifecycle,
): boolean {
  return (
    awaitsPlacement(thread) &&
    (who.isAuthor || who.canDecide) &&
    lifecycle !== "finalized" &&
    thread.deletedAt === undefined
  );
}
