import type { api } from "@mf100/convex/api";
import {
  figmaDeepLink,
  isFigmaUrl,
  isWebLiveArtifact,
  textRangeAnchor,
  videoTimeAnchor,
  webElementAnchor,
  type Anchor,
  type NormalizedRect,
  type Viewport,
  type WebAnchorState,
  POST_MANIFEST_NAME,
} from "@mf100/domain";
import type { FunctionReturnType } from "convex/server";
import type { Dispatch, MutableRefObject, ReactNode, SetStateAction } from "react";
import type { OverlayThread } from "@/features/annotation/AnchorOverlay";
import type { FigmaDraft } from "@/features/annotation/FigmaEmbedViewer";
import { ImageViewer } from "@/features/annotation/ImageViewer";
import {
  FigmaEmbedViewer,
  PdfViewer,
  RichTextViewer,
  VideoViewer,
  WebLiveViewer,
} from "@/features/annotation/lazyViewers";
import { TextViewer } from "@/features/annotation/TextViewer";
import type { useArtifactBlob } from "@/features/annotation/useArtifactBlob";
import type { WebDraft } from "@/features/annotation/WebLiveViewer";
import type { useCompareSession } from "@/features/compare/useCompareSession";
import { PostReview } from "@/features/social/PostReview";
import { StatusText } from "@/ui/Chip";
import { Field, TextArea } from "@/ui/Field";
import { Loading } from "@/ui/Loading";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import type { Drawer } from "./search";

/** 紙面で選んだ位置（投稿欄を出し、投稿のときコメントの位置にする） */
export type Draft = {
  page?: number;
  rect?: NormalizedRect;
  point?: { x: number; y: number };
  range?: { start: number; end: number };
  box?: { x: number; y: number; w: number; h: number };
  /** 投稿欄に文字カーソルを移す（キーボード・ボタンで選んだ文字。マウスで選んだときは移さず、コピーできるまま） */
  focus?: boolean;
  /** 動画の時点（end があれば範囲）。rect・point と一緒なら、その時点の画面の位置 */
  time?: { start: number; end?: number };
  /** 動画で範囲を選んでいる途中（投稿欄はまだ出さない） */
  marking?: boolean;
  /** Web のライブ表示で押した要素（ブリッジが返した位置と、付けたときの端末） */
  web?: WebDraft;
  /** Figma の埋め込みのフレーム（「このフレームについて」） */
  figma?: FigmaDraft;
  /** 位置なしのコメント（ツールバーから） */
  free?: boolean;
  /** SNS 投稿のプレビューで選んだ位置（本文の添付の text_range・画像の添付の image_rect / image_pin）。そのままコメントの位置にする */
  anchor?: Anchor;
  /** 上の位置の呼び名（投稿欄に出す。「本文」「2 枚目の画像」）と、本文の引用文 */
  postPlace?: { label: string; quote?: string };
};

type RevisionData = NonNullable<FunctionReturnType<typeof api.revisions.get>>;
type WorkData = NonNullable<FunctionReturnType<typeof api.works.get>>;
type EditorArtifact = RevisionData["artifacts"][number];

/** 紙面に出す部品の種類。添付の種類（と外部リンクの行き先、SNS 投稿の台帳）で決まる */
export type ViewerKind =
  | "post"
  | "figma_embed"
  | "web_live"
  | "link"
  | "pdf"
  | "document"
  | "image"
  | "video"
  | "download";

export function viewerKindOf(
  a: Pick<EditorArtifact, "type" | "role" | "fileName" | "externalUrl">,
): ViewerKind {
  if (a.fileName === POST_MANIFEST_NAME) return "post";
  if (a.role === "external") {
    if (a.externalUrl && isFigmaUrl(a.externalUrl)) return "figma_embed";
    if (isWebLiveArtifact(a)) return "web_live";
    return "link";
  }
  if (a.type === "pdf" || a.type === "document" || a.type === "image" || a.type === "video")
    return a.type;
  return "download";
}

/** Editor が紙面の部品に渡すもの（状態の持ち主は Editor） */
export interface MainEnv {
  artifact: EditorArtifact;
  data: RevisionData;
  workData: WorkData;
  blob: ReturnType<typeof useArtifactBlob>;
  /** 文章の添付を復号したもの（別の添付のものは使わない） */
  text: { artifactId: string; body: string; html?: string } | null;
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
  setActiveThreadId: (id: string | null) => void;
  resetCompose: () => void;
  setArtifactId: (id: string) => void;
  setPaintedFor: (id: string) => void;
  viewerProps: {
    threads: OverlayThread[];
    activeThreadId: string | null;
    onSelectThread: (id: string) => void;
    canComment: boolean;
  };
  compareWith: string | null;
  cmp: ReturnType<typeof useCompareSession>;
  page: number;
  setPage: (n: number) => void;
  setPageCount: (n: number) => void;
  scale: number;
  rotation: 0;
  besideWidth: number;
  pdfLimits: MutableRefObject<{ fit: number; max: number } | null>;
  setZoom: (z: number) => void;
  videoSeek: { t: number; key: number } | null;
  webFocus: { anchor: Extract<Anchor, { type: "web_element" }>; key: number } | null;
  setWebStates: (states: ReadonlyMap<string, WebAnchorState>) => void;
  postReveal: number;
  setPostReveal: Dispatch<SetStateAction<number>>;
  mobile: boolean;
  drawer: Drawer | null;
  openDrawer: (d: Drawer) => void;
  inPage: (vp: Viewport, n?: number) => ReactNode;
  gutter: (vp: Viewport, n?: number) => ReactNode;
  textGutter: (positions: Map<string, number>, height: number) => ReactNode;
  compose: (vp: Viewport | null, box: Draft["box"] | null, n?: number) => ReactNode;
  composePost: (at: { x: number; y: number }) => ReactNode;
  externalNote: string;
  setExternalNote: (note: string) => void;
  doRecordExternal: { run: () => Promise<unknown>; pending: boolean };
}

/** 版の比較の左の枠（比べる相手の版。コメントは付けない） */
export interface CompareEnv {
  artifact: EditorArtifact;
  blob: ReturnType<typeof useArtifactBlob>;
  /** 比べる相手の見出し（別の制作物なら「題名・版」） */
  label: string | null;
  scale: number;
  rotation: 0;
  cmp: ReturnType<typeof useCompareSession>;
}

interface ViewerSpec {
  /** 添付の実体を取得して出すか（取得の失敗と待ちは Editor がまとめて出す） */
  file: boolean;
  /** 実体を全部受け取る前から出せるか（PDF は受け取りながら開く） */
  streams: boolean;
  /** ツールバーで拡大・縮小できるか */
  zooms: boolean;
  main: (env: MainEnv) => ReactNode;
  /** 版の比較の左の枠。無ければ比較できない */
  compare?: (env: CompareEnv) => ReactNode;
  /** 紙面で選んだ位置からコメントの位置を作る（作れなければ undefined。位置なしのコメントになる） */
  anchor?: (artifactId: string, draft: Draft, text: MainEnv["text"]) => Anchor | undefined;
}

/** 外部リンク（ライブ表示・Figma の埋め込み・ただのリンク）で選んだ要素・フレーム */
function externalAnchor(artifactId: string, draft: Draft): Anchor | undefined {
  if (draft.web) return webElementAnchor(artifactId, draft.web.place);
  if (draft.figma)
    return {
      type: "figma_node",
      artifactId,
      fileKey: draft.figma.fileKey,
      nodeId: draft.figma.nodeId,
      ...(draft.figma.nodeName ? { nodeName: draft.figma.nodeName } : {}),
    };
  return undefined;
}

/** 比較の左の枠は読むだけ（コメントの印も投稿欄も出さない） */
const readOnly = () => ({
  threads: [],
  activeThreadId: null,
  onSelectThread: () => undefined,
  canComment: false,
});

export function cannotCompare(): ReactNode {
  return <div className="empty">この形式は比較できません</div>;
}

/** 外部での議論の結果の記録（F-10 / CM-04）。ライブ表示・Figma の埋め込みでも下に残す */
function externalRecord({
  viewerProps,
  externalNote,
  setExternalNote,
  doRecordExternal,
}: MainEnv): ReactNode {
  return viewerProps.canComment ? (
    <div className="external external--record">
      <Field label="外部での議論の結果" hint="外部で議論した結論は合意事項としてコメントに残ります">
        <TextArea value={externalNote} onChange={(e) => setExternalNote(e.target.value)} />
      </Field>
      <div className="row">
        <span className="spacer" />
        <M3eButton
          variant="tonal"
          disabled={doRecordExternal.pending || !externalNote.trim()}
          onClick={() => void doRecordExternal.run()}
        >
          合意事項として記録
        </M3eButton>
      </div>
    </div>
  ) : null;
}

function cannotPreview(blob: MainEnv["blob"], fileName: string): ReactNode {
  return (
    <div className="empty">
      この形式はブラウザ内でプレビューできません
      {blob.url ? (
        <a href={blob.url} download={fileName}>
          ダウンロード
        </a>
      ) : null}
    </div>
  );
}

/** 文章の添付（書式付きの HTML と平文）。投稿欄と範囲の扱いは同じ */
function documentMain(env: MainEnv): ReactNode {
  const { artifact, text, compareWith, scale, viewerProps, draft, setDraft, setActiveThreadId } =
    env;
  // 文章は復号が済むまで出さない（済む前に「この形式は…」が一瞬見えていた）
  if (text?.artifactId !== artifact.id)
    return compareWith ? <Loading label="文章を読み込んでいます" /> : null;
  const shared = {
    scale,
    artifactId: artifact.id,
    ...viewerProps,
    draft: draft?.range ? { ...draft.range, ...(draft.box ? { box: draft.box } : {}) } : null,
    onDraft: (r: { start: number; end: number; box?: Draft["box"]; focus?: boolean } | null) => {
      setDraft(
        r
          ? {
              range: { start: r.start, end: r.end },
              ...(r.box ? { box: r.box } : {}),
              ...(r.focus ? { focus: true } : {}),
            }
          : null,
      );
      setActiveThreadId(null);
    },
    inPage: env.compose(null, draft?.box ?? null),
    renderGutter: env.textGutter,
    ...(compareWith ? env.cmp.textProps("right") : {}),
  };
  return text.html !== undefined ? (
    <RichTextViewer html={text.html} {...shared} />
  ) : (
    <TextViewer text={text.body} {...shared} />
  );
}

/**
 * 紙面の部品の登録表。Editor は添付の種類をここで引いて紙面を出す（種類ごとの条件分岐を持たない）。
 * 比較の枠・位置の作り方も種類ごとにここへ足す
 */
export const viewers: Record<ViewerKind, ViewerSpec> = {
  post: {
    file: false,
    streams: false,
    zooms: false,
    main: (env) => {
      const { artifact, data, workData, viewerProps, draft } = env;
      return (
        <div className="post-review-wrap">
          <PostReview
            manifestArtifactId={artifact.id}
            artifacts={data.artifacts}
            isFinal={workData.work.finalRevisionId === data.revision.id}
            workTitle={workData.work.title}
            socialProfileId={workData.work.socialProfileId}
            revisionLabel={data.revision.label}
            annotate={{
              threads: viewerProps.threads,
              activeThreadId: viewerProps.activeThreadId,
              revealKey: env.postReveal,
              canComment: viewerProps.canComment,
              draftAnchor: draft?.anchor ?? null,
              onSelectThread: (id) => {
                viewerProps.onSelectThread(id);
                env.setPostReveal((n) => n + 1);
                // 「ピンの高さに並べる」「ピンだけ」のレイアウトでも、開いたコメントのカードが見えるように
                if (!env.mobile && env.drawer !== "comments") env.openDrawer("comments");
              },
              onDraft: (d) => {
                if (!d) {
                  env.resetCompose();
                  return;
                }
                env.setDraft({
                  anchor: d.anchor,
                  postPlace: { label: d.label, ...(d.quote ? { quote: d.quote } : {}) },
                });
                env.setActiveThreadId(null);
              },
              renderCompose: env.composePost,
            }}
          />
        </div>
      );
    },
  },
  figma_embed: {
    file: false,
    streams: false,
    zooms: false,
    anchor: externalAnchor,
    main: (env) => {
      const { artifact, data, viewerProps } = env;
      const frames = data.artifacts.flatMap((a) =>
        a.role === "external" && a.externalUrl && isFigmaUrl(a.externalUrl)
          ? [{ id: a.id, externalUrl: a.externalUrl }]
          : [],
      );
      return (
        <FigmaEmbedViewer
          frames={frames}
          currentId={artifact.id}
          onSwitch={(id) => {
            env.setArtifactId(id);
            env.resetCompose();
          }}
          threads={viewerProps.threads}
          canComment={viewerProps.canComment}
          onCommentFrame={(d) => {
            env.setDraft({ figma: d });
            env.setActiveThreadId(null);
          }}
          renderInPage={(vp) => env.compose(vp, null)}
          footer={externalRecord(env)}
          onReady={() => env.setPaintedFor(artifact.id)}
        />
      );
    },
  },
  web_live: {
    file: false,
    streams: false,
    zooms: false,
    anchor: externalAnchor,
    main: (env) => {
      const { artifact, data } = env;
      const url = artifact.externalUrl ?? "";
      return (
        <WebLiveViewer
          url={url}
          artifactId={artifact.id}
          label={`${data.revision?.label ?? "この版"}の外部リンク「${url}」`}
          {...env.viewerProps}
          draft={env.draft?.web ?? null}
          onDraft={(d) => {
            env.setDraft(d ? { web: d } : null);
            env.setActiveThreadId(null);
          }}
          focusRequest={env.webFocus}
          onStates={env.setWebStates}
          renderInPage={(vp, box) => env.compose(vp, box)}
          footer={externalRecord(env)}
          onReady={() => env.setPaintedFor(artifact.id)}
        />
      );
    },
  },
  link: {
    file: false,
    streams: false,
    zooms: false,
    anchor: externalAnchor,
    main: (env) => {
      const url = env.artifact.externalUrl ?? "";
      return (
        <div className="external">
          <a href={url || "#"} target="_blank" rel="noreferrer noopener">
            <M3eIcon name="open_in_new" style={{ fontSize: 16, verticalAlign: "middle" }} /> {url}
          </a>
          <p className="muted small">
            外部ツール上のコメントは同期されません。結論はここに記録してください。
          </p>
          {externalRecord(env)}
        </div>
      );
    },
  },
  pdf: {
    file: true,
    streams: true,
    zooms: true,
    anchor: (artifactId, draft) => {
      if (!draft.page) return undefined;
      if (draft.rect) return { type: "pdf_rect", artifactId, page: draft.page, rect: draft.rect };
      if (draft.point) return { type: "pdf_pin", artifactId, page: draft.page, point: draft.point };
      return undefined;
    },
    main: (env) => {
      const { artifact, blob, draft, compareWith, cmp } = env;
      return (
        <PdfViewer
          download={blob.download}
          artifactId={artifact.id}
          onReady={() => env.setPaintedFor(artifact.id)}
          {...env.viewerProps}
          draft={draft?.page ? (draft as Draft & { page: number }) : null}
          onDraft={(d) => {
            env.setDraft(d);
            env.setActiveThreadId(null);
          }}
          page={env.page}
          onPageChange={env.setPage}
          scale={env.scale}
          besideWidth={env.besideWidth}
          onZoom={(z, l) => {
            env.pdfLimits.current = l ?? null;
            env.setZoom(z);
          }}
          rotation={env.rotation}
          onPageCount={env.setPageCount}
          renderInPage={
            compareWith
              ? (vp, n) => (
                  <>
                    {cmp.pageOverlay("right", vp, n)}
                    {env.inPage(vp, n)}
                  </>
                )
              : env.inPage
          }
          renderGutter={env.gutter}
          {...(compareWith ? cmp.pdfProps("right") : {})}
        />
      );
    },
    compare: ({ artifact, blob, scale, rotation, cmp }) => (
      <PdfViewer
        download={blob.download}
        artifactId={artifact.id}
        {...readOnly()}
        draft={null}
        onDraft={() => undefined}
        page={1}
        scale={scale}
        rotation={rotation}
        renderInPage={(vp, n) => cmp.pageOverlay("left", vp, n)}
        {...cmp.pdfProps("left")}
      />
    ),
  },
  document: {
    file: true,
    streams: false,
    zooms: true,
    main: documentMain,
    anchor: (artifactId, draft, text) =>
      draft.range && text?.artifactId === artifactId
        ? textRangeAnchor(artifactId, text.body, draft.range.start, draft.range.end)
        : undefined,
    compare: ({ artifact, scale, cmp }) => {
      if (!cmp.otherText) return <Loading label="比較する版の文章を読み込んでいます" />;
      return cmp.otherText.html !== undefined ? (
        <RichTextViewer
          html={cmp.otherText.html}
          scale={scale}
          artifactId={artifact.id}
          {...readOnly()}
          draft={null}
          onDraft={() => undefined}
          {...cmp.textProps("left")}
        />
      ) : (
        <TextViewer
          text={cmp.otherText.body}
          scale={scale}
          artifactId={artifact.id}
          {...readOnly()}
          draft={null}
          onDraft={() => undefined}
          {...cmp.textProps("left")}
        />
      );
    },
  },
  image: {
    file: true,
    streams: false,
    zooms: true,
    anchor: (artifactId, draft) => {
      if (draft.rect) return { type: "image_rect", artifactId, rect: draft.rect };
      if (draft.point) return { type: "image_pin", artifactId, point: draft.point };
      return undefined;
    },
    main: (env) => {
      const { artifact, blob, data, draft, compareWith } = env;
      if (!blob.url) return cannotPreview(blob, artifact.fileName);
      const image = (
        <ImageViewer
          url={blob.url}
          artifactId={artifact.id}
          onReady={() => env.setPaintedFor(artifact.id)}
          alt={`${data.revision?.label ?? "この版"}の添付「${artifact.fileName}」`}
          {...env.viewerProps}
          draft={draft?.rect || draft?.point ? draft : null}
          onDraft={(d) => {
            env.setDraft(d);
            env.setActiveThreadId(null);
          }}
          scale={env.scale}
          besideWidth={env.besideWidth}
          onZoom={(z) => {
            env.pdfLimits.current = null;
            env.setZoom(z);
          }}
          {...(compareWith ? env.cmp.imageProps("right") : {})}
          renderInPage={env.inPage}
          renderGutter={env.gutter}
        />
      );
      const origin = artifact.origin;
      if (origin?.kind !== "figma" || compareWith) return image;
      // Figma から取り込んだフレーム（FG-02〜04）: 由来と、そのノードへのリンク。座標は画像基準のまま
      const link = figmaDeepLink({
        kind: "design",
        fileKey: origin.fileKey,
        nodeId: origin.nodeId,
      });
      return (
        <div className="origin-wrap">
          <div className="origin-bar" role="note">
            <StatusText icon="design_services">
              Figma: {origin.nodeName ?? origin.nodeId}
              {origin.lastModified
                ? `（${new Date(origin.lastModified).toLocaleString("ja-JP", { dateStyle: "short", timeStyle: "short" })} 取得）`
                : ""}
            </StatusText>
            <span className="spacer" />
            <a className="link-button" href={link} target="_blank" rel="noreferrer noopener">
              <M3eIcon name="open_in_new" />
              Figma で開く
            </a>
          </div>
          {image}
        </div>
      );
    },
    compare: ({ artifact, blob, label, scale, cmp }) =>
      blob.url ? (
        <ImageViewer
          url={blob.url}
          artifactId={artifact.id}
          alt={`${label ?? "比較する版"}の添付「${artifact.fileName}」`}
          {...readOnly()}
          draft={null}
          onDraft={() => undefined}
          scale={scale}
          {...cmp.imageProps("left")}
        />
      ) : (
        cannotCompare()
      ),
  },
  video: {
    file: true,
    streams: false,
    zooms: false,
    anchor: (artifactId, draft) =>
      draft.time
        ? videoTimeAnchor(artifactId, draft.time, { rect: draft.rect, point: draft.point })
        : undefined,
    main: (env) => {
      const { artifact, blob, data, draft } = env;
      if (!blob.url) return cannotPreview(blob, artifact.fileName);
      return (
        <VideoViewer
          url={blob.url}
          artifactId={artifact.id}
          onReady={() => env.setPaintedFor(artifact.id)}
          label={`${data.revision?.label ?? "この版"}の添付「${artifact.fileName}」`}
          {...env.viewerProps}
          draft={draft?.time ? draft : null}
          onDraft={(d) => {
            env.setDraft(d);
            env.setActiveThreadId(null);
          }}
          seekRequest={env.videoSeek}
          besideWidth={env.besideWidth}
          renderInPage={env.inPage}
          renderGutter={env.gutter}
        />
      );
    },
    compare: ({ artifact, blob, label }) =>
      blob.url ? (
        <VideoViewer
          url={blob.url}
          artifactId={artifact.id}
          label={`${label ?? "比較する版"}の添付「${artifact.fileName}」`}
          {...readOnly()}
          draft={null}
          onDraft={() => undefined}
        />
      ) : (
        cannotCompare()
      ),
  },
  download: {
    file: true,
    streams: false,
    zooms: false,
    main: (env) => cannotPreview(env.blob, env.artifact.fileName),
  },
};
