import type { DraftFormat } from "../document/DocumentDraft.ts";
import type { ArtifactType } from "../revision/Artifact.ts";
import type { SubmitRoute } from "./submitTarget.ts";
import type { MediaType } from "./Work.ts";

/**
 * 版提出ダイアログで受けるもの（利用者指示 2026-10-17「区分に応じて提出画面を分けたい。web ならリンクだけでいい」）。
 * - site_url: ファイルは無く、サイトの URL だけ（校正者はライブ表示の上でコメントする）
 * - figma_frames: ファイルは無く、フレームの URL だけ（取り込んで画像の添付にし、URL は外部リンクとしても残す）
 * - graphic_files: PDF・画像・Illustrator（.ai）・InDesign（.indd）。紙面に出せるファイルを 1 つ以上求める
 *   （グラフィック制作物。利用者指示 2026-10-19）
 * - video_files: 動画のファイルだけ
 * - files: ファイル（文章エディタ・投稿の編集が作った下書きを最初から入れて開く）
 * - files_and_link: ファイルと、あれば外部リンク
 */
export type SubmitInputKind =
  | "site_url"
  | "figma_frames"
  | "graphic_files"
  | "video_files"
  | "files"
  | "files_and_link";

/** 制作物の種類（媒体）ごとの違い。種類で分かれる判断は媒体の値を比べずにここを読む */
export interface WorkKindSpec {
  submitInput: SubmitInputKind;
  /** 「版を提出」から開く入口 */
  submitRoute: SubmitRoute;
  /** アプリ内で書く下書きの形式。作成画面（文章エディタ・投稿の編集）もこれで選ぶ */
  draftFormat: DraftFormat;
  /** 版を開いたとき先に紙面に出す添付の種類（動画に表紙の画像を添えて出しても動画を出す） */
  preferredArtifact?: ArtifactType;
  /** 投稿する SNS アカウントを制作物に持つか */
  socialProfile: boolean;
}

export const workKinds: Record<MediaType, WorkKindSpec> = {
  pdf: {
    submitInput: "graphic_files",
    submitRoute: "upload",
    draftFormat: "document",
    socialProfile: false,
  },
  image: {
    submitInput: "graphic_files",
    submitRoute: "upload",
    draftFormat: "document",
    socialProfile: false,
  },
  document: {
    submitInput: "files",
    submitRoute: "write",
    draftFormat: "document",
    socialProfile: false,
  },
  sns: {
    submitInput: "files",
    submitRoute: "post",
    draftFormat: "post",
    socialProfile: true,
  },
  video: {
    submitInput: "video_files",
    submitRoute: "upload",
    draftFormat: "document",
    preferredArtifact: "video",
    socialProfile: false,
  },
  web: {
    submitInput: "site_url",
    submitRoute: "upload",
    draftFormat: "document",
    socialProfile: false,
  },
  figma: {
    submitInput: "figma_frames",
    submitRoute: "upload",
    draftFormat: "document",
    socialProfile: false,
  },
  other: {
    submitInput: "files_and_link",
    submitRoute: "upload",
    draftFormat: "document",
    socialProfile: false,
  },
};

/** 媒体の値から種類を引く。知らない値と未読み込みは「その他」と同じに扱う（これまでの分岐の既定と同じ） */
export function workKindOf(mediaType: string | null | undefined): WorkKindSpec {
  return mediaType && Object.hasOwn(workKinds, mediaType)
    ? workKinds[mediaType as MediaType]
    : workKinds.other;
}
