import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { POST_MANIFEST_NAME, type Anchor, type WebAnchorState } from "@mf100/domain";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { anchorPage } from "@/features/annotation/anchorPage";
import { activeMentions, createMentionDirectory } from "@/features/review/mentions";
import type { ComposeStore } from "@/features/review/composeStore";
import { isClosed, type Thread } from "@/features/review/ThreadCard";
import { newRequestId, useAction } from "@/lib/useAction";
import type { DraftEvent, repositioningOf } from "./draft";
import { viewerKindOf, viewers, type Draft, type MainEnv, type ViewerKind } from "./viewers";

type RevisionData = NonNullable<FunctionReturnType<typeof api.revisions.get>>;

/** 持ち越したコメントの位置を選び直せる紙面（domain の carryAnchor と同じ PDF・画像・動画） */
const repositionKinds: ReadonlySet<ViewerKind> = new Set(["pdf", "image", "video"]);

/** 紙面の位置へ移す要求（表示の持ち主の state を、コメントを選んだときに動かす） */
export interface ThreadView {
  setMarksHidden: (hidden: boolean) => void;
  setPostReveal: Dispatch<SetStateAction<number>>;
  setPage: (n: number) => void;
  setVideoSeek: (seek: { t: number; key: number }) => void;
  setWebFocus: (focus: { anchor: Extract<Anchor, { type: "web_element" }>; key: number }) => void;
}

/**
 * コメント（スレッド）の選択・パネルで開いているもの・一覧の絞り込みと、コメントへの操作（投稿・返信・採否・持ち越し・削除・既読）。
 * 操作の送信中・失敗は useAction が持つ
 */
export function useThreadActions({
  workId,
  data,
  revisionId,
  artifact,
  artifactId,
  setArtifactId,
  text,
  draft,
  repositioning,
  dispatchDraft,
  composeStore,
  view,
}: {
  workId: string;
  data: RevisionData | undefined;
  revisionId: string | null;
  artifact: MainEnv["artifact"] | null;
  artifactId: string | null;
  setArtifactId: (id: string) => void;
  text: MainEnv["text"];
  draft: Draft | null;
  /** 持ち越したコメントの位置を選び直しているとき、そのコメントと選んだ位置（useDraft） */
  repositioning: ReturnType<typeof repositioningOf>;
  dispatchDraft: (event: DraftEvent) => void;
  composeStore: ComposeStore;
  view: ThreadView;
}) {
  const markViewed = useMutation(api.revisions.markViewed);
  const post = useMutation(api.comments.post);
  const decide = useMutation(api.comments.decide);
  const reply = useMutation(api.comments.reply);
  const assignThread = useMutation(api.comments.assign);
  const editThread = useMutation(api.comments.edit);
  const removeThread = useMutation(api.comments.remove);
  const removeReply = useMutation(api.comments.removeReply);
  const carryForward = useMutation(api.comments.carryForward);
  const replaceAnchor = useMutation(api.comments.replaceAnchor);

  const [showResolved, setShowResolved] = useState(false);
  /** コメントの絞り込み: 人のコメントだけ / 自動校正だけ */
  const [who, setWho] = useState<"all" | "human" | "bot">("all");
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  /** スレッドのパネルで開いているコメント（一覧のカードは選ぶだけ。開くと一覧の隣・シートいっぱいにスレッドが開く） */
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  /** コメントを選んだ要求（選ぶたびに n が増える）。一覧をそのカードまでスクロールする（features/review/revealThread） */
  const [reveal, setReveal] = useState<{ id: string; n: number } | null>(null);
  const requestReveal = (id: string) => setReveal((r) => ({ id, n: (r?.n ?? 0) + 1 }));
  /** ライブ表示での再アンカーの結果（カードに「位置が外れました」を出す） */
  const [webStates, setWebStates] = useState<ReadonlyMap<string, WebAnchorState>>(new Map());
  // メンションの検索先（候補は「@」に続けて打った文字でサーバーに探させる。名簿は購読しない。§60）
  const mentionDirectory = useMemo(() => createMentionDirectory(workId), [workId]);
  const [requestId, setRequestId] = useState(newRequestId);
  const [externalNote, setExternalNote] = useState("");

  // 校正者が版を開いたら「確認済み」にする。割当が未確認（pending）のときだけ呼ぶ
  // （割当のない人や確認済みの人が版を開くたびに、何も変わらない mutation を打たない）
  const needsViewMark = data?.myAssignment?.state === "pending";
  useEffect(() => {
    if (revisionId && needsViewMark)
      void markViewed({ revisionId: revisionId as Id<"revisions"> }).catch(() => undefined);
  }, [revisionId, needsViewMark]);

  const doPost = useAction(async (fileIds: string[] = []) => {
    if (!data || !draft || !revisionId) return;
    const { body, mentions } = composeStore.get();
    let anchor: Anchor | undefined;
    if (draft.anchor && !draft.free) anchor = draft.anchor;
    else if (artifact && !draft.free)
      anchor = viewers[viewerKindOf(artifact)].anchor?.(artifact.id, draft, text);
    dispatchDraft({ type: "sendStarted" });
    try {
      // 投稿者は分類しない。内部では「修正提案・重要」で保存し、未解決が残れば理由なしの校了を拒否する（安全側）
      await post({
        revisionId: revisionId as Id<"revisions">,
        body,
        bodyFormat: "markdown",
        kind: "correction",
        severity: "major",
        requestId,
        ...(anchor ? { anchor } : {}),
        mentions: activeMentions(body, mentions, mentionDirectory),
        ...(fileIds.length ? { fileIds } : {}),
      });
    } catch (e) {
      dispatchDraft({ type: "sendFailed" });
      throw e;
    }
    dispatchDraft({ type: "sent" });
    composeStore.reset();
    setRequestId(newRequestId());
  });
  const doDecide = useAction(async (threadId: string, action: string, reason: string) => {
    await decide({
      threadId: threadId as Id<"commentThreads">,
      action: action as "accepted",
      ...(reason.trim() ? { reason: reason.trim() } : {}),
    });
  });
  const doReply = useAction(
    async (threadId: string, b: string, ids: string[], fileIds: string[] = []) => {
      await reply({
        threadId: threadId as Id<"commentThreads">,
        body: b,
        bodyFormat: "markdown",
        mentions: activeMentions(b, ids, mentionDirectory),
        ...(fileIds.length ? { fileIds } : {}),
      });
      return true;
    },
  );
  const doAssignThread = useAction(async (threadId: string, ids: string[]) => {
    await assignThread({ threadId: threadId as Id<"commentThreads">, assigneeId: ids[0] ?? null });
  });
  const doEditThread = useAction(async (threadId: string, b: string) => {
    await editThread({
      threadId: threadId as Id<"commentThreads">,
      body: b,
      bodyFormat: "markdown",
    });
  });
  const doDeleteThread = useAction(async (threadId: string) => {
    await removeThread({ threadId: threadId as Id<"commentThreads"> });
    setActiveThreadId((cur) => (cur === threadId ? null : cur));
    setOpenThreadId((cur) => (cur === threadId ? null : cur));
  });
  const doDeleteReply = useAction(async (threadId: string, replyEventId: string) => {
    await removeReply({ threadId: threadId as Id<"commentThreads">, replyEventId });
  });
  const doCarry = useAction(async (threadId: string) => {
    if (!revisionId) return;
    await carryForward({
      threadId: threadId as Id<"commentThreads">,
      targetRevisionId: revisionId as Id<"revisions">,
    });
  });
  // 「位置を変更」: 紙面で選んだ位置を、そのコメントの新しい位置として送る。送れなかったら位置を選ぶ段に戻る
  const doReplaceAnchor = useAction(async (threadId: string, anchor: Anchor) => {
    try {
      await replaceAnchor({ threadId: threadId as Id<"commentThreads">, anchor });
    } catch (e) {
      dispatchDraft({ type: "repositionFailed" });
      throw e;
    }
    dispatchDraft({ type: "repositioned" });
    setActiveThreadId(threadId);
  });
  useEffect(() => {
    if (!repositioning?.sending || !repositioning.draft || !artifact) return;
    const anchor = viewers[viewerKindOf(artifact)].anchor?.(artifact.id, repositioning.draft, text);
    if (anchor) void doReplaceAnchor.run(repositioning.threadId, anchor);
    else dispatchDraft({ type: "repositionFailed" });
  }, [repositioning?.sending, repositioning?.draft]);
  const doRecordExternal = useAction(async () => {
    if (!artifact || !externalNote.trim() || !revisionId) return;
    await post({
      revisionId: revisionId as Id<"revisions">,
      body: externalNote.trim(),
      kind: "decision",
      severity: "info",
      requestId,
      anchor: { type: "external", artifactId: artifact.id, note: artifact.externalUrl ?? "" },
    });
    setExternalNote("");
    setRequestId(newRequestId());
  });

  const allThreads = useMemo(
    () => (data ? data.threads.map((t, i) => ({ ...t, index: i + 1 })) : []),
    [data],
  );
  const threads = useMemo(
    () =>
      allThreads.filter(
        (t) =>
          (showResolved || !isClosed(t) || t.id === activeThreadId) &&
          (who === "all" || (who === "bot") === Boolean(t.origin)),
      ),
    [allThreads, showResolved, activeThreadId, who],
  );
  // 隠していても、コメントを選んだ（一覧のカード・URL・通知）ら印を出す（その印へ移れるように）
  useEffect(() => {
    if (activeThreadId) view.setMarksHidden(false);
  }, [activeThreadId]);
  const busy =
    doPost.pending ||
    doDecide.pending ||
    doReply.pending ||
    doAssignThread.pending ||
    doEditThread.pending ||
    doDeleteThread.pending ||
    doDeleteReply.pending;

  /**
   * SNS 投稿のプレビューを見ているとき、本文・画像の位置のコメントは添付を切り替えず、プレビューの上でその位置を開く
   * （本文の添付の text_range・画像の添付の image_rect / image_pin）
   */
  const staysInPostPreview = (a: Anchor) =>
    artifact?.fileName === POST_MANIFEST_NAME &&
    (a.type === "text_range" || a.type === "image_rect" || a.type === "image_pin") &&
    (data?.artifacts ?? []).some((x) => x.id === a.artifactId);
  /**
   * コメントを選ぶ。`reveal: false` は一覧のカードそのものを押したとき: 利用者が今そのカードを見て押しているので、一覧を
   * 動かさない（動かすと押した先のカードが指の下から動き、続けて押す「⋮」などが外れる・開いたメニューが祖先のスクロールで閉じる）。
   * 紙面のピン・範囲、URL、通知など、一覧の外から選ぶときだけカードまでスクロールする
   */
  const jumpTo = (t: Thread, opts?: { reveal?: boolean }) => {
    setActiveThreadId(t.id);
    view.setMarksHidden(false);
    if (opts?.reveal !== false) requestReveal(t.id);
    view.setPostReveal((n) => n + 1);
    if (t.anchor) {
      if (t.anchor.artifactId !== artifactId && !staysInPostPreview(t.anchor as Anchor))
        setArtifactId(t.anchor.artifactId);
      const p = anchorPage(t.anchor as Anchor);
      if (p) view.setPage(p);
      if (t.anchor.type === "video_time") view.setVideoSeek({ t: t.anchor.start, key: Date.now() });
      if (t.anchor.type === "web_element") view.setWebFocus({ anchor: t.anchor, key: Date.now() });
    }
  };
  /** カード・パネルに渡す、コメント 1 件への操作（どちらも同じ操作） */
  const threadActions = (t: Thread) => ({
    onResolve: () => doDecide.run(t.id, "resolved", ""),
    onDecide: (a: "rejected" | "deferred", r: string) => doDecide.run(t.id, a, r),
    onReply: (b: string, ids: string[], fileIds: string[]) => doReply.run(t.id, b, ids, fileIds),
    onAssign: (ids: string[]) => doAssignThread.run(t.id, ids),
    onEdit: (b: string) => doEditThread.run(t.id, b),
    onDelete: () => doDeleteThread.run(t.id),
    onDeleteReply: (replyEventId: string) => doDeleteReply.run(t.id, replyEventId),
    // 位置を選び直せるのは、持ち越したコメントで、PDF・画像・動画を紙面に出しているときだけ
    ...(t.can.replaceAnchor && artifact && repositionKinds.has(viewerKindOf(artifact))
      ? { onReplaceAnchor: () => dispatchDraft({ type: "repositionStarted", threadId: t.id }) }
      : {}),
  });

  return {
    showResolved,
    setShowResolved,
    who,
    setWho,
    activeThreadId,
    setActiveThreadId,
    openThreadId,
    setOpenThreadId,
    reveal,
    requestReveal,
    webStates,
    setWebStates,
    mentionDirectory,
    externalNote,
    setExternalNote,
    doPost,
    doCarry,
    doRecordExternal,
    allThreads,
    threads,
    busy,
    jumpTo,
    threadActions,
  };
}
