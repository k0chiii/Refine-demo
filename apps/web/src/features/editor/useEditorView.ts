import type { Anchor } from "@mf100/domain";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_ZOOM_LIMITS,
  PINCH_MIN,
  stepScale,
  usePinchZoom,
  type ZoomLimits,
} from "@/lib/usePinchZoom";

/**
 * コメントの印を隠している制作物（このタブのあいだ・メモリだけ）。版・ページを替えても保ち、制作物を離れたら戻す。
 * 版の URL を替えるとエディタが作り直されることがあるので、モジュールで覚えて作り直しの最初の描画で読む
 */
let marksHiddenFor: string | null = null;

/**
 * 紙面の見え方: 倍率（ピンチ・ツールバーの − ＋）・ページ・印を隠すか・コメントの位置へ移す要求・比較の重ね方
 */
export function useEditorView({
  workId,
  artifactId,
  artifactType,
}: {
  workId: string;
  artifactId: string | null;
  artifactType: string | undefined;
}) {
  /** コメントの印（ピン・範囲・文字の強調・動画の印）を一時的に隠している（コメントそのものは消さない・一覧も隠さない） */
  const [marksHidden, setMarksHidden] = useState(() => marksHiddenFor === workId);
  useEffect(() => {
    marksHiddenFor = marksHidden ? workId : null;
    return () => {
      marksHiddenFor = null;
    };
  }, [marksHidden, workId]);
  /** SNS のプレビューでコメントの位置へ移して強調する合図（カード・印を押すたびに増える） */
  const [postReveal, setPostReveal] = useState(0);
  /** 動画の再生位置を移す（コメントのカードを押したとき）。key が変わるたびに移す */
  const [videoSeek, setVideoSeek] = useState<{ t: number; key: number } | null>(null);
  /** Web のライブ表示でその要素へ移す（カードを押したとき。端末も合わせる） */
  const [webFocus, setWebFocus] = useState<{
    anchor: Extract<Anchor, { type: "web_element" }>;
    key: number;
  } | null>(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  // 紙面の倍率は「幅に合わせた大きさ」に掛ける値（1 ＝ 左右の余白が同じ）。表示する数値は実寸比（zoom）
  const [scale, setScale] = useState(1);
  const [zoom, setZoom] = useState<number | null>(null);
  // 校正物はピンチでも拡大縮小できる（アプリ全体は拡大しない）
  // 要素は読み込みが終わってから描かれるので、ref ではなく state で受ける（最初の描画時にはまだ無い）
  const [viewerEl, setViewerEl] = useState<HTMLDivElement | null>(null);
  // PDF の拡大の上限は実寸比 1000%（紙面が大きいときはその分下げる）。PdfViewer が知らせる「幅に合わせた大きさの実寸比」で、
  // 倍率（scale）の上限に直す。PDF 以外（画像・文章）は従来どおり PINCH_MAX
  const pdfLimits = useRef<{ fit: number; max: number } | null>(null);
  const zoomLimits = useCallback((): ZoomLimits => {
    const l = pdfLimits.current;
    return l && l.fit > 0
      ? { min: PINCH_MIN, max: Math.max(1, l.max / l.fit) }
      : DEFAULT_ZOOM_LIMITS;
  }, []);
  usePinchZoom(viewerEl, scale, setScale, zoomLimits);
  // 添付を切り替えたら倍率は幅に合わせた大きさに戻す（画像で拡大した倍率が文章に持ち越されて 220% から始まっていた）
  useEffect(() => {
    setScale(1);
    pdfLimits.current = null;
  }, [artifactId]);
  // 回転ボタンは利用者判断で外した（2026-10-14）。原稿は正位置で校正する。ビューアの回転機能自体は残す
  const rotation = 0 as const;
  // 文章は倍率をそのまま表示（PDF・画像はビューアが実寸比を返す）
  useEffect(() => {
    if (artifactType === "document") setZoom(scale);
  }, [scale, artifactType]);
  /** 画像の比較を重ねて見る（左右に並べる代わりに） */
  const [swipe, setSwipe] = useState(false);

  const zoomStep = (dir: 1 | -1) => setScale((s) => stepScale(s, dir, zoomLimits()));
  const atMinZoom = scale <= zoomLimits().min + 0.001;
  const atMaxZoom = scale >= zoomLimits().max - 0.001;

  return {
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
    setZoom,
    setViewerEl,
    pdfLimits,
    rotation,
    swipe,
    setSwipe,
    zoomStep,
    atMinZoom,
    atMaxZoom,
  };
}
