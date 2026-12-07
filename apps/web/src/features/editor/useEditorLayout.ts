import { useCallback, useEffect, useRef, useState } from "react";
import { useRevealThread } from "@/features/review/revealThread";
import { useMedia, useWindowClass } from "@/lib/useMedia";
import { prepareBottomSheet } from "@/ui/bottomSheet";
import type { Drawer } from "./search";

export type Layout = "panel" | "aligned" | "pins";
const LAYOUT_KEY = "mf100.workspace.layout";
export const layouts: Array<{ id: Layout; icon: string; label: string }> = [
  { id: "panel", icon: "view_sidebar", label: "横に一覧" },
  { id: "aligned", icon: "view_agenda", label: "ピンの高さに並べる" },
  { id: "pins", icon: "location_on", label: "ピンだけ" },
];
function readLayout(): Layout {
  try {
    const v = localStorage.getItem(LAYOUT_KEY);
    if (v === "panel" || v === "aligned" || v === "pins") return v;
  } catch {}
  return "panel";
}

/** スレッドを開いたときの引き出しの幅（一覧 330 + スレッド 410）と、これ未満しか取れなければ広げない幅（一覧に重ねて出す） */
const THREAD_PANE_W = 740;
const THREAD_PANE_MIN = 720;

/**
 * 画面の配置: 広い画面の引き出し（コメント／版／情報）とその幅、狭い画面のボトムシート、コメントの並べ方、compact かどうか。
 * スレッドを開いたら引き出しを広げ、選んだコメントの一覧を見せるのもここ（どのスレッドかはスレッドの持ち主から受け取る）
 */
export function useEditorLayout({
  tab,
  openThreadId,
  setOpenThreadId,
  reveal,
  allThreads,
  who,
  setWho,
}: {
  /** URL の ?tab= */
  tab: Drawer | undefined;
  openThreadId: string | null;
  setOpenThreadId: (id: string | null) => void;
  reveal: { id: string; n: number } | null;
  allThreads: ReadonlyArray<{ id: string; origin?: unknown }>;
  who: "all" | "human" | "bot";
  setWho: (who: "all" | "human" | "bot") => void;
}) {
  // M3 の compact/medium（839 以下）: 補助ペインは置けないので、引き出しはツールバーから開くボトムシート（普段は閉じて紙面を全面に）
  const mobile = useMedia("(max-width: 839px)");
  /** 指で操作する端末（長押しで範囲選択。AnchorOverlay） */
  const touch = useMedia("(pointer: coarse)");
  // compact（<600）: 添付の切り替えはボトムシート、ツールバーの文字（ページ・倍率の −／＋）を省く
  const compact = useWindowClass() === "compact";
  const [layoutPref, setLayoutPref] = useState<Layout>(readLayout);
  const layout: Layout = mobile ? "panel" : layoutPref;
  const [drawer, setDrawerState] = useState<Drawer | null>(
    tab ?? (readLayout() === "panel" ? "comments" : null),
  );
  /** コメントの一覧がスクロールされているか（上の見出しの行の下に区切り線を出す） */
  const [listScrolled, setListScrolled] = useState(false);
  const [artifactSheet, setArtifactSheet] = useState(false);
  // 固定ペイン（引き出し）の幅。supporting pane は temporary resizing: 閉じたら既定（expanded 360 / large 412）に戻す
  const [paneW, setPaneW] = useState<number | null>(null);
  const [lastDrawer, setLastDrawer] = useState<Drawer>(tab ?? "comments");
  /** 引き出しを替える。閉じたら幅を既定に戻し、開いたものは「最後に開いた引き出し」として覚える */
  const setDrawer = (d: Drawer | null) => {
    setDrawerState(d);
    if (d === null) setPaneW(null);
    else setLastDrawer(d);
  };
  const defaultPane = useMedia("(min-width: 1200px)") ? 412 : 360;
  const [bodyEl, setBodyEl] = useState<HTMLDivElement | null>(null); // 本体は読み込み後に現れるので callback ref
  const [bodyW, setBodyW] = useState(0);
  useEffect(() => {
    if (!bodyEl) return;
    const ro = new ResizeObserver(() => setBodyW(bodyEl.clientWidth));
    ro.observe(bodyEl);
    return () => ro.disconnect();
  }, [bodyEl]);
  const sheetRef = useRef<HTMLElement | null>(null);
  // 狭い画面の引き出し（ボトムシート）が開いているか。ツールバーのボタンの選択状態に使う
  const [sheetOpen, setSheetOpen] = useState(false);
  // シートの下の、投稿欄を埋め込む場所（シートが開いているあいだの新規コメント）
  const [sheetComposeHost, setSheetComposeHost] = useState<HTMLDivElement | null>(null);

  const setLayout = (l: Layout) => {
    setLayoutPref(l);
    try {
      localStorage.setItem(LAYOUT_KEY, l);
    } catch {}
    if (l === "panel") setDrawer("comments");
    else if (drawer === "comments") setDrawer(null);
  };
  /** 狭い画面: 引き出しのシートを開く（同じものが開いていれば閉じる） */
  const toggleSheet = (d: Drawer) => {
    const el = sheetRef.current as
      | (HTMLElement & { show?: (detent?: number) => void; hide?: () => void })
      | null;
    if (!el) return;
    if (sheetOpen && drawer === d) {
      el.hide?.();
      setSheetOpen(false);
      return;
    }
    setDrawer(d);
    if (!sheetOpen) el.show?.(0);
    setSheetOpen(true);
  };
  /** 狭い画面: 引き出しのシートを指定の高さ（0: 半分・1: いっぱい）で開く（開いていれば高さだけ変える） */
  const showSheet = (d: Drawer, detent: number) => {
    const el = sheetRef.current as (HTMLElement & { show?: (detent?: number) => void }) | null;
    if (!el) return;
    setDrawer(d);
    el.show?.(detent);
    setSheetOpen(true);
  };
  const openDrawer = (d: Drawer) => {
    if (drawer === d) setDrawer(null);
    else {
      setDrawer(d);
      if (d === "comments" && layout !== "panel") setLayout("panel");
    }
  };

  useEffect(() => {
    if (tab) setDrawer(tab);
  }, [tab]);
  // ボトムシート（狭い画面）: 普段は閉じて紙面を画面いっぱいに使い、ツールバーの「コメント・版・情報」で開く
  // （利用者指示 2026-10-15。以前は下にタブだけの覗き見を常に出していた）。半分 → 全部、下に払うと閉じる。
  // 止まる高さとハンドルは属性でしか渡せないので、シートが DOM に入った時点で ref で設定する
  // （以前は effect で detents だけ設定していた。シートが後から現れると設定されず、ハンドルも出ず上下に動かせなかった）
  const attachSheet = useCallback((el: HTMLElement | null) => {
    sheetRef.current = el;
    if (!el) return;
    prepareBottomSheet(el);
    const onOpened = () => setSheetOpen(true);
    // シートを閉じたら、開いていたスレッドも閉じる（開き直すと一覧から。書きかけの返信は残る）
    const onClosed = () => {
      setSheetOpen(false);
      setOpenThreadId(null);
    };
    el.addEventListener("opened", onOpened);
    el.addEventListener("closed", onClosed);
    return () => {
      el.removeEventListener("opened", onOpened);
      el.removeEventListener("closed", onClosed);
      sheetRef.current = null;
    };
  }, []);

  // 広い画面でスレッドを開いたら、引き出しを一覧とスレッドが並ぶ幅まで広げる（閉じたら元の幅へ）。入りきらない狭さでは広げず、
  // スレッドは一覧に重ねて出る（CSS の container query）
  const paneBeforeThread = useRef<{ w: number | null } | null>(null);
  const wantWidePane = openThreadId !== null && drawer === "comments" && !mobile;
  useEffect(() => {
    if (wantWidePane) {
      if (!paneBeforeThread.current) paneBeforeThread.current = { w: paneW };
      const room = Math.max(240, bodyW - 24 - 360);
      const want = Math.min(THREAD_PANE_W, room);
      if (want >= THREAD_PANE_MIN && (paneW ?? defaultPane) < want) setPaneW(want);
    } else if (paneBeforeThread.current) {
      const before = paneBeforeThread.current.w;
      paneBeforeThread.current = null;
      setPaneW(drawer === null ? null : before);
    }
  }, [wantWidePane]);

  // コメントを選んだら（紙面のピン・範囲、URL の ?thread=、通知）、一覧が見える状態にしてからそのカードまでスクロールする。
  // 一覧の位置合わせは features/review/revealThread。ここでは「一覧を見せる」ところまで（狭い画面はシートを開き、広い画面は
  // 引き出しをコメントに切り替える）。選ぶたびに 1 回だけで、ライブ更新で動かさない
  const revealHandled = useRef<number | null>(null);
  useEffect(() => {
    if (!reveal || revealHandled.current === reveal.n) return;
    const t = allThreads.find((x) => x.id === reveal.id);
    if (!t) return; // 版のデータが届いたら、もう一度ここへ来る
    revealHandled.current = reveal.n;
    // 絞り込みで隠れているときは外す（解決済みは選択中の分だけ下の threads が出す）
    if (who !== "all" && (who === "bot") !== Boolean(t.origin)) setWho("all");
    if (mobile) {
      // スレッドを開くときはシートいっぱいに、一覧だけのときは半分に開く
      if (openThreadId === reveal.id) showSheet("comments", 1);
      else if (!(sheetOpen && drawer === "comments")) toggleSheet("comments");
    } else if ((layout === "panel" || openThreadId === reveal.id) && drawer !== "comments")
      setDrawer("comments");
  }, [reveal, allThreads]);
  useRevealThread(reveal, drawer === "comments" && (!mobile || sheetOpen));

  return {
    mobile,
    touch,
    compact,
    layout,
    setLayout,
    drawer,
    setDrawer,
    listScrolled,
    setListScrolled,
    artifactSheet,
    setArtifactSheet,
    paneW,
    setPaneW,
    lastDrawer,
    defaultPane,
    bodyW,
    setBodyEl,
    sheetOpen,
    setSheetComposeHost,
    sheetComposeHost,
    attachSheet,
    toggleSheet,
    showSheet,
    openDrawer,
  };
}
