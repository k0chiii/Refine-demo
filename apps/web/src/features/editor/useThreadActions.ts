import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { type Anchor, type WebAnchorState, POST_MANIFEST_NAME } from "@mf100/domain";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { anchorPage } from "@/features/annotation/anchorPage";
import type { ComposeStore } from "@/features/review/composeStore";
import { activeMentions, createMentionDirectory } from "@/features/review/mentions";
import { isClosed, type Thread } from "@/features/review/ThreadCard";
import { newRequestId, useAction } from "@/lib/useAction";
import type { DraftEvent, repositioningOf } from "./draft";
import {
  viewerKindOf,
  viewerOf,
  type DecodedText,
  type Draft,
  type EditorArtifact,
  type ViewerKind,
} from "./viewers";

type RevisionData = NonNullable<FunctionReturnType<typeof api.revisions.get>>;

/** 持ち越したコメントの位置を選び直せる紙面（domain の carryAnchor と同じ PDF・画像・動画） */
const repositionKinds: ReadonlySet<ViewerKind> = new Set(["pdf", "image", "video"]);

/** コメントを選んだとき紙面をその位置へ移す先（useEditorView の持ち物） */
export interface ThreadView {
  setMarksHidden: (hidden: boolean) => void;
  setPostReveal: Dispatch<SetStateAction<number>>;
  setPage: (n: number) => void;
  setVideoSeek: (seek: { t: number; key: number }) => void;
  setWebFocus: (focus: { anchor: Extract<Anchor, { type: "web_element" }>; key: number }) => void;
}

/** コメントの選択・絞り込みと、投稿・返信・採否・持ち越し・削除・既読の操作 */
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
  setDraft,
  composeStore,
  view,
}: {
  workId: string;
  data: RevisionData | undefined;
  revisionId: string | null;
  artifact: EditorArtifact | null;
  artifactId: string | null;
  setArtifactId: (id: string) => void;
  text: DecodedText;
  draft: Draft | null;
  /** 持ち越したコメントの位置を選び直しているとき、そのコメントと選んだ位置（useDraft） */
  repositioning: ReturnType<typeof repositioningOf>;
  dispatchDraft: (event: DraftEvent) => void;
  setDraft: (d: Draft | null) => void;
  composeStore: ComposeStore;
  view: ThreadView;
}) {
  const markViewed = useMutation(api.revisions.markViewed);
  const post = useMutation(api.comments.post);
  const decide = useMutation(api.comments.decide);
  const reply = useMutation(api.comments.reply);
  const assignThread = useMutation(api.comments.assign);
  const editThread = useMutation(api.comments.edit);
  const editReply = useMutation(api.comments.editReply);
  const removeThread = useMutation(api.comments.remove);
  const removeReply = useMutation(api.comments.removeReply);
  const carryForward = useMutation(api.comments.carryForward);
  const replaceAnchor = useMutation(api.comments.replaceAnchor);
  const markThreadRead = useMutation(api.notifications.markThreadRead);

  const [showResolved, setShowResolved] = useState(false);
  /** コメントの絞り込み: 人のコメントだけ / 自動校正だけ */
  const [who, setWho] = useState<"all" | "human" | "bot">("all");
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  /** スレッドのパネルで開いているコメント（一覧のカードは選ぶだけ。開くとスレッドが一覧・シートを差し替える） */
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  /** 一覧のカードの「反映しない」「次の版で対応」から開いたスレッドと、開いておく理由の欄 */
  const [openThreadMode, setOpenThreadMode] = useState<{
    id: string;
    mode: "rejected" | "deferred";
  } | null>(null);
  /** コメントを選んだ要求（選ぶたびに n が増える）。一覧をそのカードまでスクロールする（features/review/revealThread） */
  const [reveal, setReveal] = useState<{ id: string; n: number } | null>(null);
  const requestReveal = (id: string) => setReveal((r) => ({ id, n: (r?.n ?? 0) + 1 }));
  /** ライブ表示での再アンカーの結果（カードに「位置が外れました」を出す） */
  const [webStates, setWebStates] = useState<ReadonlyMap<string, WebAnchorState>>(new Map());
  // メンションの検索先（候補は「@」に続けて打った文字でサーバーに探させる。名簿は購読しない。§60）
  const mentionDirectory = useMemo(() => createMentionDirectory(workId), [workId]);
  const [requestId, setRequestId] = useState(newRequestId);

  // スレッドを開いたら、そのスレッドの通知はまとめて既読にする（同じ人からの続けてのコメントの通知が残らない。利用者指示 2026-11-05）
  useEffect(() => {
    if (!activeThreadId) return;
    void markThreadRead({ threadId: activeThreadId }).catch(() => undefined);
  }, [activeThreadId]);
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
      anchor = viewerOf(artifact)?.anchor?.(artifact.id, draft, text);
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
  const doEditReply = useAction(async (threadId: string, replyEventId: string, b: string) => {
    await editReply({
      threadId: threadId as Id<"commentThreads">,
      replyEventId,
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
    if (!repositioning?.sending || !artifact) return;
    const anchor = viewerOf(artifact)?.anchor?.(artifact.id, repositioning.draft!, text);
    if (anchor) void doReplaceAnchor.run(repositioning.threadId, anchor);
    else dispatchDraft({ type: "repositionFailed" });
  }, [repositioning?.sending, repositioning?.draft]);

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
  // 開いているスレッドが版のデータから消えた（削除された・別の版を開いた）ら、パネルを閉じる
  useEffect(() => {
    if (openThreadId && data && !allThreads.some((t) => t.id === openThreadId))
      setOpenThreadId(null);
  }, [openThreadId, data, allThreads]);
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

  /** 位置なしのコメントを書き始める（ツールバー・C・スマホのコメントの一覧） */
  const openFreeComment = () => {
    setDraft({ free: true });
    setActiveThreadId(null);
  };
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
    onEditReply: (replyEventId: string, b: string) => doEditReply.run(t.id, replyEventId, b),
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
    openThreadMode,
    setOpenThreadMode,
    reveal,
    requestReveal,
    webStates,
    setWebStates,
    mentionDirectory,
    doPost,
    doCarry,
    allThreads,
    threads,
    busy,
    openFreeComment,
    jumpTo,
    threadActions,
  };
}
