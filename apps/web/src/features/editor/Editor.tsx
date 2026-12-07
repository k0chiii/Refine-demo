import {
  formatFigmaPlace,
  formatWebPlace,
  isBeforeDeadline,
  formatVideoSpan,
  toViewportRect,
  type Anchor,
  type Viewport,
} from "@mf100/domain";
import { useNavigate } from "@tanstack/react-router";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { AlignedGutter, type GutterItem } from "@/features/annotation/AlignedGutter";
import type { OverlayThread } from "@/features/annotation/AnchorOverlay";
import { anchorPage } from "@/features/annotation/anchorPage";
import { ViewerLoading } from "@/features/annotation/lazyViewers";
import { setSelectionMode, useSelectionMode } from "@/features/annotation/selectionMode";
import { useDraft } from "./useDraft";
import { useEditorData } from "./useEditorData";
import { useEditorLayout, layouts } from "./useEditorLayout";
import { useEditorView } from "./useEditorView";
import { useThreadActions } from "./useThreadActions";
import { cannotCompare, viewerOf, type Draft } from "./viewers";
import { authoringFor } from "@/features/writing/authoring";
import { CommentBody } from "@/features/review/CommentBody";
import { StoredComposePopover, type ComposePlacement } from "@/features/review/ComposePopover";
import { MentionProvider } from "@/features/review/mentions";
import { CreatorNoteCard, hasCreatorNote } from "@/features/review/CreatorNoteCard";
import { ThreadCard, isClosed, type Thread } from "@/features/review/ThreadCard";
import { ThreadPanel, type ThreadNav } from "@/features/review/ThreadPanel";
import { WorkPresence } from "@/features/presence/WorkPresence";
import { PinButton } from "@/features/home/PinButton";
import { PaneHandle } from "@/features/editor/PaneHandle";
import { Loading } from "@/ui/Loading";
import { PaneTabs } from "@/ui/PaneTabs";
import { AutoProofreadStatus } from "@/features/proofread/AutoProofreadStatus";
import { CompareButton } from "@/features/compare/CompareButton";
import { useCompareSession } from "@/features/compare/useCompareSession";
import { formatDeadline, remaining } from "@/lib/format";
import { UrgentReviewChip } from "@/features/review/UrgentReviewChip";
import { workHint } from "@/lib/workHint";
import {
  readComposePlace,
  readWorksListFilter,
  rememberComposePlace,
  type ComposePlace,
} from "@/lib/workspace";
import {
  blockedReasonLabel,
  closedReasonLabel,
  resolutionLabel,
  reviewStateLabel,
  revisionStateKey,
} from "@/lib/labels";
import { ActionSheet } from "@/ui/ActionSheet";
import type { Drawer, EditorSearch } from "./search";
import { AppBarSlot } from "@/ui/AppBarSlot";
import { M3eBottomSheet } from "@m3e/react/bottom-sheet";
import { M3eButton } from "@m3e/react/button";
import { M3eButtonGroup } from "@m3e/react/button-group";
import { M3eDivider } from "@m3e/react/divider";
import { M3eFilterChip, M3eFilterChipSet } from "@m3e/react/chips";
import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";
import {
  M3eMenu,
  M3eMenuItem,
  M3eMenuItemGroup,
  M3eMenuItemRadio,
  M3eMenuTrigger,
} from "@m3e/react/menu";
import { M3eToolbar } from "@m3e/react/toolbar";
import { CompleteReviewButton } from "./CompleteReviewButton";
import { InfoTab } from "./InfoTab";
import { LeaveReviewPrompt } from "./LeaveReviewPrompt";
import { VersionsTab } from "./VersionsTab";

const ProcessingTools = lazy(() =>
  import("@/features/processing/ProcessingTools").then((m) => ({ default: m.ProcessingTools })),
);
const SubmitDialog = lazy(() =>
  import("@/features/upload/SubmitDialog").then((m) => ({ default: m.SubmitDialog })),
);
const ProposeDialog = lazy(() =>
  import("@/features/notation/ProposeDialog").then((m) => ({ default: m.ProposeDialog })),
);
const CrossWorkPicker = lazy(() =>
  import("@/features/compare/CrossWorkPicker").then((m) => ({ default: m.CrossWorkPicker })),
);
const ImageSwipe = lazy(() =>
  import("@/features/compare/ImageSwipe").then((m) => ({ default: m.ImageSwipe })),
);
const PageMappingDialog = lazy(() =>
  import("@/features/compare/PageMappingDialog").then((m) => ({ default: m.PageMappingDialog })),
);

export type { Drawer, EditorSearch } from "./search";

const COMPOSE_W = 300;
/** コメントの入力位置の選択肢（ツールバーのピンのボタン・狭い画面の倍率のメニュー） */
const composePlaces: Array<{ id: ComposePlace; icon: string; label: string }> = [
  { id: "page", icon: "add_comment", label: "紙面上" },
  { id: "pane", icon: "view_sidebar", label: "サイドパネル" },
];
/** 紙面の描き終わりの通知が届かなくても、ファイルが届いてからこの時間で読み込み中の表示を終える */
const PAINT_TIMEOUT_MS = 8000;

function anchorTop(anchor: Anchor, vp: Viewport): number | null {
  if (anchor.type === "pdf_rect" || anchor.type === "image_rect")
    return toViewportRect(anchor.rect, vp).y;
  if (anchor.type === "pdf_pin" || anchor.type === "image_pin")
    return toViewportRect({ x: anchor.point.x, y: anchor.point.y, w: 0.0001, h: 0.0001 }, vp).y;
  return null;
}
function anchorBox(
  anchor: Anchor,
  vp: Viewport,
): { x: number; y: number; w: number; h: number } | null {
  if (anchor.type === "pdf_rect" || anchor.type === "image_rect")
    return toViewportRect(anchor.rect, vp);
  if (anchor.type === "pdf_pin" || anchor.type === "image_pin")
    return {
      ...toViewportRect({ x: anchor.point.x, y: anchor.point.y, w: 0.0001, h: 0.0001 }, vp),
      w: 0,
      h: 0,
    };
  return null;
}
/** 範囲・ピンの右に吹き出しを置く。右に入らなければ左、左にも入らなければ下（範囲を隠さない）。 */
function popoverPos(box: { x: number; y: number; w: number; h: number }, vp: Viewport) {
  const right = box.x + box.w + 10;
  if (right + COMPOSE_W <= vp.width) return { x: right, y: box.y };
  const left = box.x - COMPOSE_W - 10;
  if (left >= 0) return { x: left, y: box.y };
  return { x: Math.max(0, Math.min(box.x, vp.width - COMPOSE_W)), y: box.y + box.h + 10 };
}
/** 投稿欄の場所の行（何に対するコメントか）。選んだ文字は引用で示すので出さない */
function draftPlace(draft: Draft): string | undefined {
  if (draft.free) return "位置なし";
  if (draft.time)
    return draft.time.end !== undefined
      ? `${formatVideoSpan(draft.time)} の範囲`
      : `${formatVideoSpan(draft.time)} の時点`;
  if (draft.web)
    return formatWebPlace(
      { ...draft.web.place, type: "web_element", artifactId: "" },
      draft.web.deviceLabel,
    );
  if (draft.figma) return formatFigmaPlace({ ...draft.figma, type: "figma_node", artifactId: "" });
  const what = draft.rect ? "範囲" : draft.point ? "位置" : null;
  if (!what) return undefined;
  return draft.page !== undefined ? `${draft.page} ページの${what}` : `画像の${what}`;
}
const versionOf = (r: { kind: string; sequence: number }) => (r.kind === "rough" ? 0 : r.sequence);

/**
 * エディタ（U-03 + U-05 + U-06）。制作物に関することはここで全部終わる。
 * 中央はビューア（PDF / 画像 / 文章）。ドラッグ・クリック・文字列選択で、その場に投稿欄が出る。
 * 右の引き出しは コメント／版／情報。コメントの見せ方は 横に一覧／ピンの高さに並べる／ピンだけ。
 * ページ送り・倍率・レイアウトは画面下のフローティングツールバー。狭い画面では引き出しがボトムシートになる。
 */
export function Editor({
  workId,
  version,
  search,
}: {
  workId: string;
  /** null = 最新（受付中の版、無ければ最後に提出された版） */
  version: number | null;
  search: EditorSearch;
}) {
  const navigate = useNavigate();
  const {
    workData,
    me,
    target,
    revisionId,
    data,
    artifactId,
    setArtifactId,
    artifact,
    blob,
    text,
    carryCandidates,
    switchable,
    choiceOf,
    compareWith,
    setCompareWith,
    other,
    crossWork,
    otherLabel,
    otherArtifact,
    otherBlob,
    cmp,
    auto,
  } = useEditorData({ workId, version });
  const {
    marksHidden,
    setMarksHidden,
    postReveal,
    setPostReveal,
    videoSeek,
    setVideoSeek,
    webFocus,
    setWebFocus,
    page,
    setPage,
    pageCount,
    setPageCount,
    scale,
    setScale,
    zoom,
    onZoom,
    setViewerEl,
    zoomStep,
    atMinZoom,
    atMaxZoom,
    rotation,
  } = useEditorView({ workId, artifactId, artifactType: artifact?.type });
  const { draft, repositioning, dispatchDraft, setDraft, resetCompose, composeStore } = useDraft({
    artifactId,
    setMarksHidden,
  });
  const {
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
  } = useThreadActions({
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
    view: { setMarksHidden, setPostReveal, setPage, setVideoSeek, setWebFocus },
  });
  const {
    mobile,
    touch,
    compact,
    layout,
    setLayout,
    drawer,
    setDrawer,
    openDrawer,
    desktopDrawer,
    sheetTab,
    paneW,
    setPaneW,
    lastDrawer,
    defaultPane,
    setBodyEl,
    bodyW,
    sheetOpen,
    attachSheet,
    toggleSheet,
    showSheet,
    sheetComposeHost,
    setSheetComposeHost,
  } = useEditorLayout({
    tab: search.tab,
    openThreadId,
    setOpenThreadId,
    reveal,
    allThreads,
    who,
    setWho,
  });

  /** 指で文字を選んだとき、コメントにするか端末の選択（コピーなど）に任せるか（§106） */
  const textSelect = useSelectionMode() === "text";
  /** コメントの一覧がスクロールされているか（上の見出しの行の下に区切り線を出す） */
  const [listScrolled, setListScrolled] = useState(false);
  const [artifactSheet, setArtifactSheet] = useState(false);
  const [proposeFrom, setProposeFrom] = useState<{
    quote: string;
    surrounding: string;
    artifactId: string;
    revisionId: string;
  } | null>(null);
  /** 「別の制作物と比べる」の相手を選ぶダイアログ */
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerMounted, setPickerMounted] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitMounted, setSubmitMounted] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  /** 最初の 1 枚を描き終えた添付（PDF・画像・動画のビューアが知らせる。下の paperDone） */
  const [paintedFor, setPaintedFor] = useState<string | null>(null);
  const [mappingOpen, setMappingOpen] = useState(false);
  const [swipe, setSwipe] = useState(false);

  // 版が替わったら、版ごとの選択（添付・ページ・比較・書きかけの位置・スレッド）をやり直す。URL の ?thread= ?compare= はここで読む
  useEffect(() => {
    setArtifactId(null);
    setPage(1);
    setCompareWith(revisionId ? (search.compare ?? null) : null);
    dispatchDraft({ type: "revisionChanged" });
    setActiveThreadId(revisionId ? (search.thread ?? null) : null);
    setOpenThreadId(revisionId ? (search.thread ?? null) : null);
    if (revisionId && search.thread) {
      setDrawer("comments");
      requestReveal(search.thread);
    }
    if (revisionId && search.compare)
      void navigate({
        to: ".",
        search: (s: EditorSearch) => {
          const { compare: _drop, ...rest } = s;
          return rest;
        },
        replace: true,
      });
    // search.compare は版が変わった時だけ読む
  }, [revisionId]);
  // 通知などで同じ版の別のコメントへ URL だけが変わったとき
  useEffect(() => {
    if (!revisionId || !search.thread) return;
    setActiveThreadId(search.thread);
    setOpenThreadId(search.thread);
    setDrawer("comments");
    requestReveal(search.thread);
  }, [search.thread]);

  // 制作物の中身が届く前から、アプリバー・ツールバー・紙面の枠を同じ形で出す（届いてから枠が現れると、読み込み中の画面が何段にも
  // 見えた。利用者指示 2026-10-17「一回の読み込みで3回くらい表示が変わるのヤダ」。docs/UI_M3E.md §65）。
  // 以降の `workData` が要るところは、届いていなければ何も出さない
  const work = workData?.work ?? null;
  const authoring = authoringFor(work?.mediaType);
  const hint = workHint(workId);
  const openAuthoring = () => void navigate({ to: authoring.to, params: { workId } });
  const revision = data?.revision ?? null;
  const can = data?.can ?? null;
  const resolvedCount = allThreads.filter(isClosed).length;
  const botCount = allThreads.filter((t) => t.origin && !isClosed(t)).length;
  // お疲れ様は採否の対象外なので未解決に数えない（サーバーの件数と同じ）
  const openCount = allThreads.filter((t) => !isClosed(t) && t.nature !== "note").length;
  const overlayThreads: OverlayThread[] = marksHidden
    ? []
    : threads
        .map((t) => ({
          id: t.id,
          anchor: t.anchor as Anchor,
          severity: t.severity,
          index: t.index,
        }))
        .filter((t) => t.anchor);
  const open = revision
    ? revision.reviewState === "open" && isBeforeDeadline(now, revision.deadlineAt)
    : false;
  const canComment = can?.comment ?? false;
  // 持ち越したコメントの位置を選び直すあいだ（「位置を変更」）、狭い画面はシートを下げて紙面を見せる
  const choosingPlace = repositioning !== null;
  useEffect(() => {
    if (choosingPlace && mobile && sheetOpen && drawer) toggleSheet(drawer);
  }, [choosingPlace]);
  /** 新しいコメントを書いている（位置を選び終えた。SNS 投稿のプレビューの位置は、プレビューの上の欄で書く） */
  const composing = draft !== null && !draft.marking && !draft.anchor && canComment;
  /** コメントの入力位置（端末ごとの設定。選んでいなければ広い画面はサイドパネル、狭い画面は紙面上。§101） */
  const [composePref, setComposePref] = useState(readComposePlace);
  const composeAt: ComposePlace = composePref ?? (mobile ? "page" : "pane");
  const pickComposeAt = (place: ComposePlace) => {
    setComposePref(place);
    rememberComposePlace(place);
  };
  // 入力位置がサイドパネルなら、投稿欄は引き出し「コメント」の下にある。位置を選ぶたびに引き出しをコメントにする
  // （ほかのタブへは移れる。狭い画面はシートを開く）。動画の全画面のあいだは引き出しが見えないので、全画面を抜ける
  useEffect(() => {
    if (!composing || composeAt !== "pane") return;
    if (mobile) {
      if (!(sheetOpen && drawer === "comments")) showSheet("comments", 0);
      return;
    }
    if (drawer !== "comments") setDrawer("comments");
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  }, [draft, mobile, composeAt]);
  // 比較中も表示中の版（右＝新しい版）には範囲・ピン・全体へのコメントできる。左の版は見るだけ
  // 紙面の位置はなぞる（範囲）・長押し（ピン）だけ（features/annotation/AnchorOverlay）。全体へのコメントはツールバー・C
  // C で「全体へのコメント」（動画も同じ。時点へのコメントは VideoViewer の T）。入力中は何もしない
  const commentKey = canComment;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if ((e.key === "c" || e.key === "C") && commentKey) {
        e.preventDefault();
        openFreeComment();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commentKey]);
  const goVersion = (r: { kind: string; sequence: number }) =>
    void navigate({ to: "/works/$workId/v/$n", params: { workId, n: String(versionOf(r)) } });

  /**
   * スレッドのパネルを開く（コメントを選んで紙面のピンへ移り、パネルを開く）。広い画面は引き出しの「コメント」に、狭い画面は
   * シートをいっぱいに開いて。開いたら既読にする（パネルが行う）
   */
  const openThread = (t: Thread, opts?: { reveal?: boolean; mode?: "rejected" | "deferred" }) => {
    setOpenThreadMode(opts?.mode ? { id: t.id, mode: opts.mode } : null);
    // 一覧のカードから開くときは一覧を動かさない（今そのカードを見て押している）。紙面のピンから開くときはカードまで送る
    // （狭い画面の一覧はシートの中に隠れるので送らない）
    jumpTo(t, { reveal: opts?.reveal === true && !mobile });
    setOpenThreadId(t.id);
    if (mobile) showSheet("comments", 1);
    else if (drawer !== "comments") setDrawer("comments");
  };
  const card = (t: Thread & { index: number }, className?: string) => {
    const { onResolve } = threadActions(t);
    return (
      <ThreadCard
        key={t.id}
        thread={t}
        index={t.index}
        {...(webStates.has(t.id) ? { placeState: webStates.get(t.id)! } : {})}
        active={t.id === activeThreadId}
        canDecide={can?.decide ?? false}
        canResolve={can?.resolve ?? false}
        canReply={can?.reply ?? false}
        pending={busy}
        now={now}
        {...(className ? { className } : {})}
        onSelect={() => jumpTo(t, { reveal: false })}
        onOpen={() => openThread(t)}
        onDecideStart={(mode) => openThread(t, { mode })}
        onResolve={onResolve}
        // 紙面の横・ピンのそばのカードは、その場で返信する（引き出しを開くと紙面が縮み、倍率が変わるため）
        {...(layout !== "panel" && !mobile && revisionId
          ? { reply: { revisionId, onSubmit: threadActions(t).onReply } }
          : {})}
      />
    );
  };

  const viewerPlacement = (at: { x: number; y: number }): ComposePlacement =>
    !compact
      ? { kind: "anchored", ...at }
      : sheetOpen && sheetComposeHost
        ? { kind: "embedded", host: sheetComposeHost }
        : { kind: "docked" };
  const composeProps = (d: Draft) => {
    const place = draftPlace(d);
    return {
      autoFocus: !d.range || d.focus === true,
      ...(d.range && text
        ? { quote: text.body.slice(d.range.start, d.range.end).slice(0, 80) }
        : {}),
      ...(place ? { place } : {}),
      onSubmit: (fileIds: string[]) => void doPost.run(fileIds),
      onCancel: resetCompose,
      pending: doPost.pending,
      ...(revisionId ? { revisionId } : {}),
      ...(d.range && text && artifact && revisionId
        ? {
            extra: (
              <M3eButton
                variant="text"
                onClick={() => {
                  const r = d.range!;
                  setProposeFrom({
                    quote: text.body.slice(r.start, r.end).slice(0, 200),
                    surrounding: text.body
                      .slice(Math.max(0, r.start - 30), r.end + 30)
                      .replace(/\n/g, " "),
                    artifactId: artifact.id,
                    revisionId,
                  });
                }}
              >
                表記ルールに提案
              </M3eButton>
            ),
          }
        : {}),
    };
  };
  /** 紙面の上の投稿欄（入力位置が紙面上のとき）: 範囲・ピン・選択文字列のそば、位置なしは表示中のページの右上。`n` は PDF のページ */
  const compose = (vp: Viewport | null, box: Draft["box"] | null, n?: number) => {
    if (composeAt !== "page" || !composing) return null;
    if (n !== undefined && (draft.free ? n !== page : draft.page !== n)) return null;
    let pos = { x: 8, y: 8 };
    // 位置なし・動画の時刻だけ（画面の位置なし）・Figma のフレーム単位は、紙面（映像・画面）の右上
    if ((draft.free || draft.figma || (draft.time && !draft.rect && !draft.point)) && vp)
      pos = { x: Math.max(8, vp.width - COMPOSE_W - 8), y: 8 };
    else if (vp && (draft.rect || draft.point)) {
      const b = draft.rect
        ? toViewportRect(draft.rect, vp)
        : {
            ...toViewportRect({ x: draft.point!.x, y: draft.point!.y, w: 0.0001, h: 0.0001 }, vp),
            w: 0,
            h: 0,
          };
      pos = popoverPos(b, vp);
    } else if (box) pos = { x: Math.max(0, box.x), y: box.y + box.h + 6 };
    return (
      <StoredComposePopover
        store={composeStore}
        placement={viewerPlacement(pos)}
        {...composeProps(draft)}
      />
    );
  };
  /** サイドパネルの投稿欄（入力位置がサイドパネルのとき。広い画面は引き出し「コメント」の下、狭い画面はシートの下） */
  const composeInPane = (placement: ComposePlacement) =>
    composing && composeAt === "pane" ? (
      <StoredComposePopover store={composeStore} placement={placement} {...composeProps(draft)} />
    ) : null;
  /** SNS 投稿のプレビューで選んだ位置の投稿欄（PostReview が置く座標を受ける。狭い画面は画面下） */
  const composePost = (at: { x: number; y: number }) => {
    if (!draft?.anchor || !canComment) return null;
    const place = draft.postPlace;
    return (
      <StoredComposePopover
        store={composeStore}
        placement={viewerPlacement(at)}
        // 狭い画面の投稿欄は引用を別の行で出す。広い画面は場所の行に引用も添える
        {...(place?.quote && compact ? { quote: place.quote.slice(0, 80) } : {})}
        place={
          place
            ? place.quote && !compact
              ? `${place.label}「${place.quote.slice(0, 30)}${place.quote.length > 30 ? "…" : ""}」`
              : place.label
            : "SNS 投稿"
        }
        onSubmit={(fileIds) => void doPost.run(fileIds)}
        onCancel={resetCompose}
        pending={doPost.pending}
        {...(revisionId ? { revisionId } : {})}
      />
    );
  };
  /** ピンだけのレイアウト: 選択中のスレッドをピンの横に出す */
  const popoverCard = (vp: Viewport, n?: number) => {
    if (layout !== "pins" || !activeThreadId) return null;
    const t = threads.find((x) => x.id === activeThreadId);
    if (!t?.anchor) return null;
    const a = t.anchor as Anchor;
    if ((anchorPage(a) ?? undefined) !== n) return null;
    if (a.artifactId !== artifactId) return null;
    const b = anchorBox(a, vp);
    if (!b) return null;
    const pos = popoverPos(b, vp);
    return (
      <div className="thread-pop" style={{ left: pos.x, top: pos.y }}>
        {card(t)}
      </div>
    );
  };
  const inPage = (vp: Viewport, n?: number) => (
    <>
      {popoverCard(vp, n)}
      {compose(vp, null, n)}
    </>
  );
  /**
   * Google ドキュメント式: そのページ（画像は 1 枚）に位置があるものはその高さ。位置の無いもの・他の添付のものは最後のページの下。
   * `n` は PDF のページ（連続表示で各ページの横に列を置く）
   */
  const gutter = (vp: Viewport, n?: number) => {
    // 比較中は半分の幅しかないので、カードは補助ペイン（引き出し「コメント」）に出す（M3 Supporting pane）
    if (layout !== "aligned" || compareWith) return null;
    const last = n === undefined || n >= pageCount;
    const items: GutterItem[] = threads.flatMap((t) => {
      const a = (t.anchor ?? null) as Anchor | null; // 位置なしは undefined のこともある
      const mine = a !== null && a.artifactId === artifactId;
      const p = a ? anchorPage(a) : null;
      if (mine && (p ?? undefined) === n) return [{ id: t.id, y: anchorTop(a, vp), node: card(t) }];
      if (mine && p !== null) return []; // 同じ PDF の別ページ
      return last ? [{ id: t.id, y: null, node: card(t) }] : [];
    });
    return <AlignedGutter items={items} minHeight={vp.height} activeId={activeThreadId} />;
  };
  const textGutter = (positions: Map<string, number>, height: number) => {
    if (layout !== "aligned") return null;
    const items: GutterItem[] = threads.map((t) => ({
      id: t.id,
      y: positions.get(t.id) ?? null,
      node: card(t),
    }));
    return <AlignedGutter items={items} minHeight={height} activeId={activeThreadId} />;
  };

  const viewerProps = {
    threads: overlayThreads,
    activeThreadId,
    onSelectThread: (id: string) => {
      const t = threads.find((x) => x.id === id);
      if (!t) return;
      // 紙面のピン: 一覧が引き出し・シートにあるレイアウトでは、スレッドのパネルを開く（ピンの横・高さに並べるレイアウトは
      // カードがその場にあるので、選ぶだけ）
      if (layout === "panel") openThread(t, { reveal: true });
      else jumpTo(t);
    },
    // 位置を選び直すあいだは、コメントできない版（締切後など）でも紙面で位置を選べる（投稿欄は出さない）
    canComment: canComment || choosingPlace,
  };
  /** 紙面を出してよいか（中身が決まり、PDF・画像・動画は最初の 1 枚を描き終えた） */
  const paperDone = (() => {
    if (!workData) return false;
    if (!target) return true;
    if (!data) return false;
    if (!artifact) return true;
    const spec = viewerOf(artifact)!;
    if (spec.file) {
      if (blob.error) return true;
      // PDF は受け取りながら開く（全部届く前から描ける）。ほかは全部届いてから
      if (!(spec.streams ? blob.download : blob.blob)) return false;
    }
    return spec.ready({ artifact, blob, text, painted: paintedFor === artifact.id });
  })();
  const renderViewer = (): ReactNode => {
    // 届くまでは紙面を出さない（読み込み中の表示は、親が 1 つだけ紙面の上に重ねている。比較中の左右の枠は従来どおり）
    if (!workData) return compareWith ? <Loading label="制作物を読み込んでいます" /> : null;
    if (!target)
      return (
        <div className="empty editor__empty">
          <M3eIcon name="upload_file" />
          まだ版がありません
          {workData.actions.submit || workData.actions.proxySubmit ? (
            <div className="row">
              {/* SNS 投稿の版は投稿の編集（本文・画像・記録を 1 つの版にする）から出す。添付のダイアログは出さない */}
              {authoring.only ? (
                <M3eButton variant="filled" onClick={openAuthoring}>
                  <M3eIcon slot="icon" name={authoring.icon} />
                  最初の版を提出
                </M3eButton>
              ) : (
                <>
                  <M3eButton variant="filled" onClick={() => setSubmitOpen(true)}>
                    最初の版を提出
                  </M3eButton>
                  <M3eButton variant="tonal" onClick={openAuthoring}>
                    <M3eIcon slot="icon" name={authoring.icon} />
                    {authoring.label}
                  </M3eButton>
                </>
              )}
            </div>
          ) : null}
        </div>
      );
    if (!data) return compareWith ? <Loading label="版を読み込んでいます" /> : null;
    if (!artifact) return <div className="empty">添付がありません</div>;
    const spec = viewerOf(artifact)!;
    if (spec.file) {
      if (blob.error) return <div className="alert">{blob.error}</div>;
      // ファイルは丸ごと取得してから出す（動画などは長くなり得るので、比較中の枠には文字も見せる）。PDF だけは受け取りながら開く
      if (!(spec.streams ? blob.download : blob.blob))
        return compareWith ? <Loading label="ファイルを取得しています" caption /> : null;
    }
    return spec.main({
      artifact,
      data,
      workData,
      blob,
      text,
      draft,
      onDraft: (d) => {
        setDraft(d);
        setActiveThreadId(null);
      },
      resetCompose,
      setArtifactId,
      setPaintedFor,
      viewerProps,
      compareWith,
      cmp,
      page,
      setPage,
      setPageCount,
      scale,
      rotation,
      besideWidth,
      onZoom,
      videoSeek,
      webFocus,
      setWebStates,
      postReveal,
      onSelectPostThread: (id) => {
        viewerProps.onSelectThread(id);
        setPostReveal((n) => n + 1);
        // 「ピンの高さに並べる」「ピンだけ」のレイアウトでも、開いたコメントのカードが見えるように
        if (!mobile && drawer !== "comments") openDrawer("comments");
      },
      inPage,
      gutter,
      textGutter,
      compose,
      composePost,
    });
  };
  const renderOther = (): ReactNode => {
    if (!compareWith) return null;
    if (!other || !otherArtifact) return <div className="empty">比較する添付がありません</div>;
    if (!(viewerOf(otherArtifact)!.streams ? otherBlob.download : otherBlob.blob))
      return <Loading label="比較する版のファイルを取得しています" caption />;
    const spec = viewerOf(otherArtifact)!;
    return spec.compare
      ? spec.compare({
          artifact: otherArtifact,
          blob: otherBlob,
          label: otherLabel,
          scale,
          rotation,
          cmp,
        })
      : cannotCompare();
  };

  // 紙面の読み込みをひとつにまとめる（利用者指示 2026-10-17。docs/UI_M3E.md §65）: 版・ファイル・ビューアの読み込みと最初の 1 枚を
  // 描くところまでを「読み込み中」とし、そのあいだは紙面の上に指標をひとつだけ重ねて動かさない。終わったら紙面を一度に出す
  const pending = !compareWith && !paperDone;
  /** 開いて最初の読み込み（一度紙面が出たあと添付を替えたときは、アプリバー・ツールバーはそのままにして紙面だけ隠す） */
  const revealed = useRef(false);
  useEffect(() => {
    if (paperDone) revealed.current = true;
  }, [paperDone]);
  const initial = pending && !revealed.current;
  // 紙面を描き終えるはずの通知（ビューアの onReady）が何かの理由で届かなくても、指標のまま止まらないよう、ファイルが届いてから
  // 一定時間でそのまま出す
  useEffect(() => {
    if (!pending || !artifact || (artifact.role !== "external" && !blob.blob)) return;
    const id = window.setTimeout(() => setPaintedFor(artifact.id), PAINT_TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, [pending, artifact?.id, blob.blob]);

  /** 表示中の添付の部品（ツールバーに出す操作も種類ごとにここから引く） */
  const viewer = viewerOf(artifact);
  /** 拡大縮小できる紙面（PDF・画像・文章・SNS 投稿のプレビュー。動画・外部リンクは拡大しない） */
  const zoomable = viewer?.zooms ?? false;
  /** 紙面にコメントの印を描かない（Figma の埋め込みは位置を取れず、コメントはフレーム単位） */
  const noMarks = viewer ? !viewer.marks : false;

  /** スレッドのパネルで開いているコメント（版のデータに無い・削除されたら閉じる） */
  const openedThread = openThreadId
    ? (allThreads.find((t) => t.id === openThreadId) ?? null)
    : null;
  const openedAt = openedThread ? threads.findIndex((t) => t.id === openedThread.id) : -1;
  // 一覧のカードもそのスレッドまで送る（戻ったとき、いま見ていたカードが一覧に見えているように）
  const openAt = (i: number) => {
    const t = threads[i];
    return t ? () => openThread(t, { reveal: true }) : null;
  };
  const threadNav: ThreadNav | null =
    openedAt < 0
      ? null
      : {
          at: openedAt + 1,
          of: threads.length,
          onPrev: openAt(openedAt - 1),
          onNext: openAt(openedAt + 1),
        };
  const threadPanel =
    openedThread && revisionId ? (
      <ThreadPanel
        key={openedThread.id}
        {...(openThreadMode?.id === openedThread.id ? { initialMode: openThreadMode.mode } : {})}
        thread={openedThread}
        index={openedThread.index}
        {...(webStates.has(openedThread.id) ? { placeState: webStates.get(openedThread.id)! } : {})}
        variant={mobile ? "sheet" : "pane"}
        {...(threadNav ? { nav: threadNav } : {})}
        meId={me?.id ?? null}
        canDecide={can?.decide ?? false}
        canResolve={can?.resolve ?? false}
        canReply={can?.reply ?? false}
        revisionId={revisionId}
        pending={busy}
        now={now}
        onBack={() => setOpenThreadId(null)}
        onSelect={() => jumpTo(openedThread, { reveal: false })}
        {...threadActions(openedThread)}
      />
    ) : null;
  const commentsPanel = (
    <div
      className={`comments ${threadPanel ? "comments--thread" : ""} ${mobile ? "comments--sheet" : ""} ${listScrolled ? "comments--scrolled" : ""}`}
    >
      <div className="comments__split">
        <div className="comments__main">
          <AutoProofreadStatus auto={auto} />
          <div className="comments__header">
            {/* スマホは紙面のツールバーを引き出しが隠すので、位置なしのコメントと印の表示はコメントの一覧（その対象の集まり）で扱う */}
            {mobile && target && canComment && !noMarks ? (
              <M3eButton
                variant="tonal"
                className="comments__free"
                onClick={() => openFreeComment()}
              >
                <M3eIcon slot="icon" name="add_comment" />
                全体へのコメント
              </M3eButton>
            ) : null}
            <M3eFilterChipSet aria-label="コメントのフィルター">
              {botCount > 0 ? (
                <>
                  <M3eFilterChip
                    selected={who === "human"}
                    onClick={() => setWho((v) => (v === "human" ? "all" : "human"))}
                  >
                    人のコメント
                  </M3eFilterChip>
                  <M3eFilterChip
                    selected={who === "bot"}
                    onClick={() => setWho((v) => (v === "bot" ? "all" : "bot"))}
                  >
                    <M3eIcon slot="icon" name="smart_toy" />
                    自動校正 {botCount}
                  </M3eFilterChip>
                </>
              ) : null}
              {resolvedCount > 0 ? (
                <M3eFilterChip selected={showResolved} onClick={() => setShowResolved((v) => !v)}>
                  {showResolved ? `解決済み ${resolvedCount}` : "解決済みを表示"}
                </M3eFilterChip>
              ) : null}
            </M3eFilterChipSet>
            {mobile && !noMarks ? (
              <M3eIconButton
                className="ws__marks-toggle comments__marks"
                aria-label={marksHidden ? "コメントを表示する" : "コメントを隠す"}
                title={marksHidden ? "コメントを表示する" : "コメントを隠す"}
                variant={marksHidden ? "tonal" : "standard"}
                toggle
                selected={marksHidden}
                onClick={() => setMarksHidden((v) => !v)}
              >
                <M3eIcon name={marksHidden ? "visibility_off" : "visibility"} />
              </M3eIconButton>
            ) : null}
          </div>
          <div
            className="comments__list"
            onScroll={(e) => setListScrolled(e.currentTarget.scrollTop > 0)}
          >
            {carryCandidates && carryCandidates.length > 0 ? (
              <div className="carry-box">
                <div className="label-large">前版の未解決コメント {carryCandidates.length}</div>
                {carryCandidates.map((c) => (
                  <div key={c.id} className="carry">
                    <div className="small muted">
                      {c.revisionLabel}・{resolutionLabel[c.resolution]}・{c.author?.name}
                    </div>
                    <CommentBody className="thread__body" body={c.body} format={c.bodyFormat} />
                    <div className="row">
                      <span className="spacer" />
                      <M3eButton
                        variant="text"
                        disabled={doCarry.pending}
                        onClick={() => void doCarry.run(c.id)}
                      >
                        この版へ持ち越す
                      </M3eButton>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            {/* 制作者からのコメント（提出時の意図・見てほしい点）は、校正のコメントと同じ一覧の先頭に留める（位置なし） */}
            {revision && hasCreatorNote(revision) ? <CreatorNoteCard note={revision} /> : null}
            {!target ? (
              <p className="muted small comments__empty">版を提出するとコメントできます</p>
            ) : threads.length === 0 ? (
              // 操作の説明は書かない（「全体コメント」のボタンと紙面の操作で分かる）。コメントできない人にだけ状態を出す
              canComment ? null : (
                <p className="muted small comments__empty">コメントはありません</p>
              )
            ) : (
              threads.map((t) => card(t))
            )}
          </div>
          {target && data && !canComment ? (
            <div className="comments__blocked small muted">
              {blockedReasonLabel[data.commentBlockedReason ?? "forbidden"]}
            </div>
          ) : null}
        </div>
        {threadPanel}
      </div>
      {!mobile ? (
        <div className="comments__compose">{composeInPane({ kind: "embedded" })}</div>
      ) : null}
    </div>
  );
  const drawerTabs = (current: Drawer | null, onPick: (d: Drawer) => void) => (
    <PaneTabs
      label="サイドパネル"
      stretch
      value={current ?? "comments"}
      onChange={onPick}
      items={[
        { id: "comments", label: "コメント", count: openCount },
        { id: "versions", label: "版" },
        { id: "info", label: "情報" },
      ]}
    />
  );
  /** この制作物の別の版と比べる（比べる入口はアプリバーの「比べる」。利用者指示 2026-10-17） */
  const compareRevision = (id: string) => {
    if (!workData) return;
    setScale(1);
    // 新しい版を常に末尾（右）の操作できる側に置く。古い版を見ている時に新しい版を選んだら、新しい版を開いて今の版と並べる
    const cur = workData.revisions.find((r) => r.id === revisionId);
    const next = workData.revisions.find((r) => r.id === id);
    if (cur && next && next.submittedAt > cur.submittedAt)
      void navigate({
        to: "/works/$workId/v/$n",
        params: { workId, n: String(versionOf(next)) },
        search: { compare: cur.id },
      });
    else setCompareWith(id);
  };
  const stopCompare = () => {
    setCompareWith(null);
    setScale(1);
    resetCompose();
  };
  const drawerBody = (d: Drawer | null) =>
    d === "comments" ? (
      commentsPanel
    ) : d === "versions" && workData ? (
      <VersionsTab
        work={workData}
        currentId={revisionId}
        canVoid={can?.void ?? false}
        onOpen={goVersion}
        onSubmit={() => setSubmitOpen(true)}
        onWrite={openAuthoring}
      />
    ) : d === "info" && workData ? (
      <InfoTab work={workData} revision={data ?? null} shownArtifactId={artifactId} />
    ) : null;
  // 「ピンの高さに並べる」では紙面の横にコメントの列（補助ペインと同じ 360 / 412）＋間隔 24 が並ぶので、幅合わせから除く
  const besideWidth = layout === "aligned" && !compareWith ? defaultPane + 24 : 0;
  /** 狭い画面: 引き出し（コメント・版・情報）をシートで開くボタン。紙面のツールバーが無いとき（まだ版が無い・外部リンク）も出す */
  const sheetButtons = (
    [
      ["comments", `コメント（${openCount}）`, "comment"],
      ["versions", "版", "history"],
      ["info", "情報", "info"],
    ] as const
  ).map(([d, label, icon]) => {
    const on = sheetOpen && drawer === d;
    return (
      <M3eIconButton key={d} aria-label={label} toggle selected={on} onClick={() => toggleSheet(d)}>
        <M3eIcon name={icon} className={on ? "icon--filled" : ""} />
      </M3eIconButton>
    );
  });

  /** コメントの入力位置（紙面上・サイドパネル）のメニューの項目 */
  const composeGroup = (
    <>
      <div className="ws__menu-label" role="presentation">
        コメントの入力位置
      </div>
      <M3eMenuItemGroup aria-label="コメントの入力位置">
        {composePlaces.map((p) => (
          <M3eMenuItemRadio
            key={p.id}
            checked={composeAt === p.id}
            onClick={() => pickComposeAt(p.id)}
          >
            <M3eIcon slot="icon" name={p.icon} />
            {p.label}
          </M3eMenuItemRadio>
        ))}
      </M3eMenuItemGroup>
    </>
  );

  if (submitOpen && !submitMounted) setSubmitMounted(true);
  if (pickerOpen && !pickerMounted) setPickerMounted(true);

  return (
    <MentionProvider value={mentionDirectory}>
      <div className={`ws ws--${layout} ${compareWith ? "ws--compare" : ""}`}>
        {/* 見出し・戻る・主要操作は共通アプリバーへ（M3 App bars: ページの見出し＋戻る＋ 1–2 の必須操作。多い操作はツールバーへ） */}
        <AppBarSlot slot="leading">
          <M3eIconButton
            aria-label="制作物一覧へ戻る"
            onClick={() => void navigate({ to: "/works", search: readWorksListFilter(me?.id) })}
          >
            <M3eIcon name="arrow_back" className="icon--mirror" />
          </M3eIconButton>
        </AppBarSlot>
        <AppBarSlot slot="title" title={work?.title ?? hint?.title ?? ""}>
          {work?.title ?? hint?.title ?? ""}
        </AppBarSlot>
        {/* 副題（版・状態）は紙面と一緒に現れる。それまでは空の 1 行で場所だけ取り、題名が動かないようにする */}
        <AppBarSlot slot="subtitle">
          {revision && work && !initial ? (
            <>
              {revision.label}・
              {revision.reviewUrgent ? <UrgentReviewChip className="review-urgent-chip" /> : null}
              {open
                ? `校正中・校正期日 ${formatDeadline(revision.deadlineAt)}（${remaining(revision.deadlineAt, now)}）`
                : revision.reviewState === "void"
                  ? reviewStateLabel.void
                  : `${reviewStateLabel[revisionStateKey(revision.reviewState, work.lifecycle)]}${
                      revision.reviewClosedReason
                        ? `（${closedReasonLabel[revision.reviewClosedReason]}）`
                        : ""
                    }`}
              {work.finalRevisionId === revision.id ? "・校了版" : ""}
            </>
          ) : (
            "\u00A0"
          )}
        </AppBarSlot>
        <AppBarSlot slot="actions">
          {/* 比べる入口はここ 1 つ（紙面と一緒に現れる。ピンの左に置き、ピンの位置は動かさない） */}
          {!initial && workData && revisionId ? (
            <CompareButton
              revisions={workData.revisions}
              workLifecycle={work?.lifecycle}
              currentId={revisionId}
              compareWith={compareWith}
              target={
                otherLabel ?? workData.revisions.find((r) => r.id === compareWith)?.label ?? null
              }
              compact={compact}
              onCompareRevision={compareRevision}
              onPickOther={() => setPickerOpen(true)}
              onStop={stopCompare}
            />
          ) : null}
          {workData ? <WorkPresence workId={workId} /> : null}
          <Suspense fallback={null}>
            <ProcessingTools
              key={artifact?.id ?? workId}
              workId={workId}
              artifactId={artifact?.id ?? null}
              {...(artifact?.mimeType ? { mimeType: artifact.mimeType } : {})}
            />
          </Suspense>
          <PinButton workId={workId} />
          {/* 校正者の「いまやる 1 つ」。押すと一言（任意）を添えて完了するダイアログ */}
          {initial ? null : can?.completeReview && revisionId ? (
            <CompleteReviewButton revisionId={revisionId} canComment={canComment} />
          ) : data?.myAssignment?.state === "responded" ? (
            <span className="ws__done" role="img" title="校正完了" aria-label="校正完了">
              <M3eIcon name="check_circle" className="icon--filled" />
            </span>
          ) : null}
        </AppBarSlot>
        {switchable.length > 1 && compact ? (
          <ActionSheet
            open={artifactSheet}
            onClose={() => setArtifactSheet(false)}
            title="添付"
            items={switchable.map((a) => ({
              ...choiceOf(a),
              selected: a.id === artifactId,
              onSelect: () => {
                setArtifactId(a.id);
                setPage(1);
                resetCompose();
              },
            }))}
          />
        ) : null}

        <div
          ref={setBodyEl}
          className={`ws__body ${desktopDrawer ? "ws__body--panel" : mobile ? "" : "ws__body--handle"}`}
          style={
            desktopDrawer && paneW !== null
              ? ({ "--ws-pane": `${paneW}px` } as CSSProperties)
              : undefined
          }
        >
          <div className={`ws__viewer ${pending ? "ws__viewer--pending" : ""}`} ref={setViewerEl}>
            {/* 読み込み中の指標は、ここに 1 つだけ。版・ファイル・ビューア・最初の描画のどの段でも同じ要素のまま動かさない（文字も付けない） */}
            {pending ? <Loading label="制作物を読み込んでいます" className="ws__loading" /> : null}
            {/* 「位置を変更」の途中: 紙面に重ねて出す（紙面の大きさは変えない）。Esc でもやめられる */}
            {repositioning ? (
              <div className="ws__replacing" role="status">
                <M3eIcon name="location_on" />
                <span>コメントの新しい位置を紙面で選択してください</span>
                <M3eButton
                  variant="text"
                  disabled={repositioning.sending}
                  onClick={() => dispatchDraft({ type: "cancelled" })}
                >
                  キャンセル
                </M3eButton>
              </div>
            ) : null}
            {compareWith ? (
              <div className="compare-wrap">
                <CompareStatus
                  cmp={cmp}
                  otherWork={crossWork ? (other?.work.title ?? null) : null}
                />
                {swipe && cmp.kind === "image" && otherBlob.url && blob.url ? (
                  <Suspense fallback={<ViewerLoading />}>
                    <ImageSwipe
                      leftUrl={otherBlob.url}
                      rightUrl={blob.url}
                      leftLabel={otherLabel ?? "旧版"}
                      rightLabel={revision?.label ?? "新版"}
                    />
                  </Suspense>
                ) : (
                  <div className="compare">
                    <div className="compare__pane">
                      <div className="compare__label compare__label--other">
                        <span className="compare__label-text" title={otherLabel ?? undefined}>
                          {otherLabel ?? "…"}
                        </span>
                      </div>
                      <Suspense fallback={<ViewerLoading />}>{renderOther()}</Suspense>
                    </div>
                    <div className="compare__pane">
                      <div className="compare__label">
                        {revision?.label}
                        {canComment ? (
                          <span className="compare__hint">コメントできます</span>
                        ) : null}
                      </div>
                      <Suspense fallback={<ViewerLoading />}>{renderViewer()}</Suspense>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Suspense fallback={null}>{renderViewer()}</Suspense>
            )}

            {artifact && !initial && viewer?.toolbar ? (
              <M3eToolbar
                className="ws__toolbar"
                shape="rounded"
                elevated
                aria-label="ビューアの操作"
              >
                {/* 項目が入りきらない幅では中だけを横にスクロールする（ツールバー自体に overflow を付けると影が切れる） */}
                <div className="ws__toolbar-items" tabIndex={0}>
                  {viewer?.pages ? (
                    <>
                      {/* ページ送りは connected のボタングループ（前・次）。数値はその左（M3 Button groups。監査 E-03）。
                          狭い画面はページの位置をスクロールで見るので数値を省き、引き出しのボタンに場所を譲る */}
                      {mobile ? null : (
                        <span className="ws__toolbar-text">
                          {pageCount ? `${page} / ${pageCount}` : "…"}
                        </span>
                      )}
                      {/* compact はページを連続でスクロールして読むので、送りボタンは省いて数値だけ残す（ツールバーを幅に収める） */}
                      {compact ? null : (
                        <M3eButtonGroup variant="connected" size="small" aria-label="ページ送り">
                          <M3eIconButton
                            variant="tonal"
                            aria-label="前のページ"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                          >
                            <M3eIcon name="chevron_left" />
                          </M3eIconButton>
                          <M3eIconButton
                            variant="tonal"
                            aria-label="次のページ"
                            disabled={page >= pageCount}
                            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                          >
                            <M3eIcon name="chevron_right" />
                          </M3eIconButton>
                        </M3eButtonGroup>
                      )}
                    </>
                  ) : null}
                  {zoomable ? (
                    <>
                      {/* 狭い画面はピンチで拡大縮小するので − ＋ は省き、引き出しのボタンに場所を譲る（数値を押すと幅に合わせる）。
                          広い画面は − 数値 ＋ を 1 つの connected のボタングループにする（M3 Button groups。監査 E-03） */}
                      {mobile ? (
                        <M3eButton
                          variant="text"
                          className="ws__toolbar-text ws__zoom"
                          aria-label={`表示倍率 ${zoom ? Math.round(zoom * 100) : "…"}%（押すと拡大・縮小）`}
                        >
                          {zoom ? `${Math.round(zoom * 100)}%` : "…"}
                          <M3eMenuTrigger htmlFor="zoom-menu" />
                        </M3eButton>
                      ) : (
                        <M3eButtonGroup variant="connected" size="small" aria-label="拡大・縮小">
                          <M3eIconButton
                            variant="tonal"
                            aria-label="縮小"
                            disabled={atMinZoom}
                            onClick={() => zoomStep(-1)}
                          >
                            <M3eIcon name="zoom_out" />
                          </M3eIconButton>
                          {/* 実寸比の数値。押すと幅に合わせた大きさ（左右の余白が同じ）に戻す。
                              狭い画面は − ＋ を置かないので、押すと「拡大／縮小／幅に合わせる」のメニュー
                              （ピンチだけに頼らない。M3 Gestures・WCAG 2.5.1。§35 I-15。利用者決定 2026-10-15） */}
                          <M3eButton
                            variant="tonal"
                            className="ws__zoom"
                            aria-label={`表示倍率 ${zoom ? Math.round(zoom * 100) : "…"}%（押すと幅に合わせる）`}
                            onClick={() => setScale(1)}
                            title="幅に合わせる"
                          >
                            {zoom ? `${Math.round(zoom * 100)}%` : "…"}
                          </M3eButton>
                          <M3eIconButton
                            variant="tonal"
                            aria-label="拡大"
                            disabled={atMaxZoom}
                            onClick={() => zoomStep(1)}
                          >
                            <M3eIcon name="zoom_in" />
                          </M3eIconButton>
                        </M3eButtonGroup>
                      )}
                    </>
                  ) : null}
                  {/* 全体へのコメント（位置なし）。紙面の位置はなぞる・長押しだけ */}
                  {canComment && !noMarks && !mobile ? (
                    <M3eButton
                      className="ws__comment"
                      variant="tonal"
                      size="small"
                      aria-label="全体へのコメント"
                      title="全体へのコメント（C）"
                      onClick={() => openFreeComment()}
                    >
                      <M3eIcon slot="icon" name="add_comment" />
                      全体コメント
                    </M3eButton>
                  ) : null}
                  {/* コメントの表示のオン・オフ（紙面の印と範囲を一時的に隠す）。コメントも一覧も消さない */}
                  {!noMarks && !mobile ? (
                    <M3eIconButton
                      className="ws__marks-toggle"
                      aria-label={marksHidden ? "コメントを表示する" : "コメントを隠す"}
                      title={marksHidden ? "コメントを表示する" : "コメントを隠す"}
                      variant={marksHidden ? "tonal" : "standard"}
                      toggle
                      selected={marksHidden}
                      onClick={() => setMarksHidden((v) => !v)}
                    >
                      <M3eIcon name={marksHidden ? "visibility_off" : "visibility"} />
                    </M3eIconButton>
                  ) : null}
                  {/* 指で文字を選んだときの扱い（コメント／コピーなど）。文字を選んでコメントできる紙面（文章）だけ */}
                  {touch && canComment && viewer?.selectsText ? (
                    <M3eIconButton
                      className="ws__select-mode"
                      aria-label={textSelect ? "文字の選択: コピーなど" : "文字の選択: コメント"}
                      title={textSelect ? "文字の選択: コピーなど" : "文字の選択: コメント"}
                      variant={textSelect ? "tonal" : "standard"}
                      toggle
                      selected={textSelect}
                      onClick={() => setSelectionMode(textSelect ? "comment" : "text")}
                    >
                      <M3eIcon name={textSelect ? "text_select_start" : "chat_bubble"} />
                    </M3eIconButton>
                  ) : null}
                  {/* 添付の切り替え（投稿のプレビュー・ファイルごと）はクリップのボタン。コメントの位置（ピン）とは分ける */}
                  {!mobile && switchable.length > 1 ? (
                    <M3eIconButton aria-label="添付を切り替え" title="添付を切り替え">
                      <M3eIcon name="attach_file" />
                      <M3eMenuTrigger htmlFor="artifact-menu" />
                    </M3eIconButton>
                  ) : null}
                  {/* コメントの並べ方（横に一覧・ピンの高さ・ピンだけ）と入力位置はピンのボタンのメニュー。狭い画面は入力位置だけで、
                      倍率のメニューがあればそちらに入れてボタンを増やさない（倍率の数値が切れる） */}
                  {!mobile ? (
                    <M3eIconButton
                      className="ws__more"
                      aria-label="コメントの表示"
                      title="コメントの表示"
                    >
                      <M3eIcon name="location_on" />
                      <M3eMenuTrigger htmlFor="viewer-more-menu" />
                    </M3eIconButton>
                  ) : !zoomable ? (
                    <M3eIconButton
                      className="ws__more"
                      aria-label="コメントの入力位置"
                      title="コメントの入力位置"
                    >
                      <M3eIcon name="location_on" />
                      <M3eMenuTrigger htmlFor="compose-menu" />
                    </M3eIconButton>
                  ) : null}
                  {/* 同期（スクロール・拡大縮小の視点）は PDF・文章・画像（左右に並べるとき）。差分は PDF・文章 */}
                  {compareWith &&
                  (cmp.kind === "pdf" ||
                    cmp.kind === "document" ||
                    (cmp.kind === "image" && !swipe)) ? (
                    <M3eIconButton
                      aria-label={cmp.syncOn ? "スクロール同期を解除" : "スクロールを同期する"}
                      toggle
                      selected={cmp.syncOn}
                      onClick={() => cmp.setSyncOn(!cmp.syncOn)}
                    >
                      <M3eIcon
                        name={cmp.syncOn ? "sync" : "sync_disabled"}
                        className={cmp.syncOn ? "icon--filled" : ""}
                      />
                    </M3eIconButton>
                  ) : null}
                  {compareWith && (cmp.kind === "pdf" || cmp.kind === "document") ? (
                    <>
                      <M3eIconButton
                        aria-label={cmp.diffOn ? "文章の差分を隠す" : "文章の差分を表示"}
                        toggle
                        selected={cmp.diffOn}
                        onClick={() => cmp.setDiffOn(!cmp.diffOn)}
                      >
                        <M3eIcon name="difference" className={cmp.diffOn ? "icon--filled" : ""} />
                      </M3eIconButton>
                    </>
                  ) : null}
                  {compareWith && cmp.kind === "pdf" ? (
                    <M3eIconButton
                      aria-label="ページの対応を確認・修正"
                      disabled={cmp.pdf.status !== "ready"}
                      onClick={() => setMappingOpen(true)}
                    >
                      <M3eIcon name="low_density" />
                    </M3eIconButton>
                  ) : null}
                  {compareWith && cmp.kind === "image" ? (
                    <M3eIconButton
                      aria-label={swipe ? "左右に並べる" : "重ねて比較"}
                      toggle
                      selected={swipe}
                      onClick={() => setSwipe((v) => !v)}
                    >
                      <M3eIcon name="vertical_split" className={swipe ? "icon--filled" : ""} />
                    </M3eIconButton>
                  ) : null}
                  {mobile ? (
                    <>
                      {/* 前に拡大縮小があるときだけ区切る（動画は拡大縮小しない） */}
                      {zoomable ? <span className="ws__toolbar-sep" /> : null}
                      {sheetButtons}
                    </>
                  ) : null}
                  {mobile && switchable.length > 1 ? (
                    <M3eIconButton
                      aria-label="添付を切り替え"
                      {...(compact ? { onClick: () => setArtifactSheet(true) } : {})}
                    >
                      <M3eIcon name="attach_file" />
                      {compact ? null : <M3eMenuTrigger htmlFor="artifact-menu" />}
                    </M3eIconButton>
                  ) : null}
                </div>
              </M3eToolbar>
            ) : mobile ? (
              <M3eToolbar
                className="ws__toolbar"
                shape="rounded"
                elevated
                aria-label="サイドパネルの操作"
              >
                <div className="ws__toolbar-items">{sheetButtons}</div>
              </M3eToolbar>
            ) : null}
            {mobile ? (
              <M3eMenu id="zoom-menu" positionY="above">
                <M3eMenuItem onClick={() => zoomStep(1)}>
                  <M3eIcon slot="icon" name="zoom_in" />
                  拡大
                </M3eMenuItem>
                <M3eMenuItem onClick={() => zoomStep(-1)}>
                  <M3eIcon slot="icon" name="zoom_out" />
                  縮小
                </M3eMenuItem>
                <M3eMenuItem onClick={() => setScale(1)}>
                  <M3eIcon slot="icon" name="fit_width" />
                  幅に合わせる
                </M3eMenuItem>
                {zoomable ? (
                  <>
                    <M3eDivider />
                    {composeGroup}
                  </>
                ) : null}
              </M3eMenu>
            ) : null}
            {mobile && !zoomable ? (
              <M3eMenu id="compose-menu" positionY="above">
                {composeGroup}
              </M3eMenu>
            ) : null}
            {!mobile ? (
              <M3eMenu id="viewer-more-menu" positionY="above">
                <M3eMenuItemGroup aria-label="コメントの表示">
                  {layouts.map((l) => (
                    <M3eMenuItemRadio
                      key={l.id}
                      checked={layout === l.id}
                      onClick={() => setLayout(l.id)}
                    >
                      <M3eIcon slot="icon" name={l.icon} />
                      {l.label}
                    </M3eMenuItemRadio>
                  ))}
                </M3eMenuItemGroup>
                <M3eDivider />
                {composeGroup}
              </M3eMenu>
            ) : null}
            {switchable.length > 1 && !compact ? (
              <M3eMenu id="artifact-menu" positionY="above">
                <M3eMenuItemGroup aria-label="添付">
                  {switchable.map((a) => (
                    <M3eMenuItemRadio
                      key={a.id}
                      checked={a.id === artifactId}
                      onClick={() => {
                        setArtifactId(a.id);
                        setPage(1);
                        resetCompose();
                      }}
                    >
                      <M3eIcon slot="icon" name={choiceOf(a).icon} />
                      {choiceOf(a).label}
                    </M3eMenuItemRadio>
                  ))}
                </M3eMenuItemGroup>
              </M3eMenu>
            ) : null}
            {!mobile ? (
              /* ペインの操作は縦の浮遊ツールバー（レールの反対側。Scaffold の trailing rail 領域）。
                 右の引き出しが開いているあいだは隠す（引き出しのタブで切り替えられる）。畳んだときだけ出して、開き直す入口にする
                 （利用者決定 2026-10-20「右の欄が表示されてない時はフローティングバー出したい。表示されてる時は消して良い」） */
              <M3eToolbar
                vertical
                className={`ws__side-toolbar ${desktopDrawer ? "ws__side-toolbar--hidden" : ""}`}
                shape="rounded"
                elevated
                aria-label="サイドパネルの操作"
              >
                <M3eIconButton
                  aria-label={`コメント（${openCount}）`}
                  toggle
                  selected={drawer === "comments"}
                  onClick={() => openDrawer("comments")}
                >
                  <M3eIcon name="comment" className={drawer === "comments" ? "icon--filled" : ""} />
                </M3eIconButton>
                <M3eIconButton
                  aria-label="版"
                  toggle
                  selected={drawer === "versions"}
                  onClick={() => openDrawer("versions")}
                >
                  <M3eIcon name="history" className={drawer === "versions" ? "icon--filled" : ""} />
                </M3eIconButton>
                <M3eIconButton
                  aria-label="情報"
                  toggle
                  selected={drawer === "info"}
                  onClick={() => openDrawer("info")}
                >
                  <M3eIcon name="info" className={drawer === "info" ? "icon--filled" : ""} />
                </M3eIconButton>
              </M3eToolbar>
            ) : null}
          </div>
          {!mobile ? (
            <div className="ws__spacer">
              <PaneHandle
                width={paneW ?? defaultPane}
                defaultWidth={defaultPane}
                maxWidth={Math.max(240, bodyW - 24 - 360)}
                collapsed={!desktopDrawer}
                onResize={setPaneW}
                onToggle={() => (desktopDrawer ? setDrawer(null) : openDrawer(lastDrawer))}
              />
            </div>
          ) : null}
          {desktopDrawer ? (
            <aside className="drawer" aria-label="サイドパネル">
              {drawerTabs(drawer, (d) => openDrawer(d))}
              <div className="drawer__body">{drawerBody(drawer)}</div>
            </aside>
          ) : null}
        </div>
        {mobile ? (
          <M3eBottomSheet
            ref={attachSheet as never}
            handle
            hideable
            handleLabel="サイドパネル"
            className="ws__sheet"
          >
            <div className="drawer drawer--sheet">
              {/* スレッドを開いているあいだは、シートいっぱいにスレッドだけを見せる（戻るで一覧へ） */}
              {threadPanel && sheetTab === "comments"
                ? null
                : drawerTabs(sheetTab, (d) => setDrawer(d))}
              <div className="drawer__body">{drawerBody(sheetTab)}</div>
              <div className="ws__sheet-compose" ref={setSheetComposeHost} />
              {sheetComposeHost
                ? composeInPane({ kind: "embedded", host: sheetComposeHost })
                : null}
            </div>
          </M3eBottomSheet>
        ) : null}

        {submitMounted ? (
          <Suspense fallback={null}>
            <SubmitDialog workId={workId} open={submitOpen} onClose={() => setSubmitOpen(false)} />
          </Suspense>
        ) : null}
        <LeaveReviewPrompt
          workId={workId}
          revisionId={revisionId}
          needsCompletion={can?.completeReview === true}
        />
        {pickerMounted ? (
          <Suspense fallback={null}>
            <CrossWorkPicker
              open={pickerOpen}
              onClose={() => setPickerOpen(false)}
              currentWorkId={workId}
              onPick={(id) => {
                setScale(1);
                resetCompose();
                setCompareWith(id);
              }}
            />
          </Suspense>
        ) : null}
        {proposeFrom ? (
          <Suspense fallback={null}>
            <ProposeDialog
              open
              onClose={() => setProposeFrom(null)}
              quote={proposeFrom.quote}
              surrounding={proposeFrom.surrounding}
              workId={workId}
              revisionId={proposeFrom.revisionId}
              artifactId={proposeFrom.artifactId}
            />
          </Suspense>
        ) : null}
        {compareWith && cmp.kind === "pdf" ? (
          <Suspense fallback={null}>
            <PageMappingDialog
              open={mappingOpen}
              pdf={cmp.pdf}
              leftLabel={otherLabel ?? "旧版"}
              rightLabel={revision?.label ?? "新版"}
              onClose={() => setMappingOpen(false)}
            />
          </Suspense>
        ) : null}
      </div>
    </MentionProvider>
  );
}

/** 比較の状況（別の制作物か・解析中・同期を止めた理由・差分の件数）。M3: 状態はテキストで短く */
function CompareStatus({
  cmp,
  otherWork,
}: {
  cmp: ReturnType<typeof useCompareSession>;
  /** 比べている相手が別の制作物なら、その題名 */
  otherWork: string | null;
}) {
  const parts: string[] = [];
  if (otherWork !== null) parts.push(`別の制作物「${otherWork}」の版と比較しています`);
  if (cmp.kind === "pdf") {
    if (cmp.pdf.status === "analyzing") parts.push("ページの対応を解析中…");
    else if (cmp.pdf.status === "error")
      parts.push("ページの対応を解析できませんでした（同じページ番号で並べています）");
    else if (cmp.pdf.status === "ready") {
      const inserted = cmp.pdf.pairs.filter((p) => p.left === null).length;
      const deleted = cmp.pdf.pairs.filter((p) => p.right === null).length;
      const moved = cmp.pdf.pairs.filter((p) => p.kind === "moved").length;
      const low = cmp.pdf.pairs.filter(
        (p) => p.left !== null && p.right !== null && p.confidence === "low",
      ).length;
      parts.push(
        [
          `ページの対応（前の版 ${cmp.pdf.leftCount}・この版 ${cmp.pdf.rightCount}）`,
          inserted ? `追加 ${inserted}` : "",
          deleted ? `削除 ${deleted}` : "",
          moved ? `移動 ${moved}` : "",
          low ? `要確認 ${low}` : "",
          cmp.pdf.manual.length ? "手動の対応あり" : "",
        ]
          .filter(Boolean)
          .join("・"),
      );
    }
  } else if (cmp.kind === "document" && cmp.stats) {
    const s = cmp.stats;
    parts.push(
      `文章の差分: 追加 ${s.inserted}・削除 ${s.deleted}・変更 ${s.changed}${s.moved ? `・移動 ${s.moved}` : ""}`,
    );
  } else if (cmp.kind === "other")
    parts.push("この組み合わせは左右に並べて表示します（自動の対応・差分はありません）");
  if (cmp.syncNote) parts.push(cmp.syncNote);
  if (parts.length === 0) return null;
  return (
    <div className={`compare-status ${cmp.syncNote ? "compare-status--warn" : ""}`} role="status">
      {parts.join("　")}
    </div>
  );
}
