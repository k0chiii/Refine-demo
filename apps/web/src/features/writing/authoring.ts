import { workKindOf, type DraftFormat } from "@mf100/domain";

/** 作成画面の入口（文章エディタ・投稿の編集）。制作物の種類の下書きの形式で選ぶ */
const authoringScreens = {
  document: { to: "/works/$workId/write", icon: "edit_document", label: "文章を書く" },
  post: { to: "/works/$workId/post", icon: "post_add", label: "投稿を作る" },
} as const satisfies Record<DraftFormat, { to: string; icon: string; label: string }>;

export function authoringFor(mediaType: string | null | undefined) {
  const kind = workKindOf(mediaType);
  return {
    ...authoringScreens[kind.draftFormat],
    /** 版はこの作成画面からだけ出す（SNS 投稿は本文・画像・記録を 1 つの版にする。添付のダイアログを出さない） */
    only: kind.submitRoute === "post",
  };
}
