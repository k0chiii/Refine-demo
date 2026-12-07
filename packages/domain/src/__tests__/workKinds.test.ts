import { describe, expect, it } from "vite-plus/test";
import {
  assertGraphicHasReviewableFile,
  defaultMediaTypeFor,
  draftFormatFor,
  graphicMediaTypes,
  isGraphicMediaType,
  mediaTypes,
  submitRouteFor,
  workGenres,
  workSubGenres,
  type MediaType,
} from "../index.ts";

/**
 * 制作物の種類（媒体）ごとに、いまの domain の関数が返すものを表で固定する（種類の登録表へ移す前後で変わらないこと）。
 * 種類を足したら、この表にも行を足して答えを決める
 */
const today: Record<
  MediaType,
  { submitRoute: string; draftFormat: string; graphic: boolean; subGenres: string[] }
> = {
  pdf: {
    submitRoute: "upload",
    draftFormat: "document",
    graphic: true,
    subGenres: [
      "print_flyer",
      "print_other",
      "print_banner",
      "print_booklet",
      "slide",
      "solid_decoration",
      "print_large",
      "print_decoration",
      "goods",
    ],
  },
  image: {
    submitRoute: "upload",
    draftFormat: "document",
    graphic: true,
    subGenres: [
      "digital_web",
      "digital_youtube",
      "digital_other",
      "resource_icon",
      "graphic_other",
    ],
  },
  document: {
    submitRoute: "write",
    draftFormat: "document",
    graphic: false,
    subGenres: ["pr_text", "plan_text", "web_copy", "form", "text_other"],
  },
  sns: { submitRoute: "post", draftFormat: "post", graphic: false, subGenres: ["digital_sns"] },
  video: { submitRoute: "upload", draftFormat: "document", graphic: false, subGenres: ["video"] },
  web: {
    submitRoute: "upload",
    draftFormat: "document",
    graphic: false,
    subGenres: ["web_design"],
  },
  figma: {
    submitRoute: "upload",
    draftFormat: "document",
    graphic: false,
    subGenres: ["committee_screen"],
  },
  other: { submitRoute: "upload", draftFormat: "document", graphic: false, subGenres: [] },
};

const onlyIndd = [{ type: "other" as const, role: "source" as const, fileName: "p.indd" }];

describe("制作物の種類ごとの答え（特性の固定）", () => {
  it("表はすべての種類を持つ", () => {
    expect(Object.keys(today).sort()).toEqual([...mediaTypes].sort());
  });

  describe.each(mediaTypes)("%s", (mediaType) => {
    const want = today[mediaType];
    it("提出の入口", () => {
      expect(submitRouteFor(mediaType)).toBe(want.submitRoute);
    });
    it("下書きの形式", () => {
      expect(draftFormatFor(mediaType)).toBe(want.draftFormat);
    });
    it("グラフィック制作物か（.ai・.indd を受け、紙面に出せるファイルを求める）", () => {
      expect(isGraphicMediaType(mediaType)).toBe(want.graphic);
      expect(graphicMediaTypes.includes(mediaType)).toBe(want.graphic);
      const check = () => assertGraphicHasReviewableFile(mediaType, onlyIndd);
      if (want.graphic) expect(check).toThrow();
      else expect(check).not.toThrow();
    });
    it("この種類を既定にする小ジャンル", () => {
      expect(
        workSubGenres.filter((s) => defaultMediaTypeFor(s.code) === mediaType).map((s) => s.code),
      ).toEqual(want.subGenres);
    });
  });

  it("グラフィック制作物の並び", () => {
    expect(graphicMediaTypes).toEqual(["pdf", "image"]);
  });

  it("媒体の値でないもの・無いものはグラフィック制作物ではない", () => {
    for (const v of [undefined, "", "unknown", "constructor", "toString"])
      expect(isGraphicMediaType(v)).toBe(false);
  });

  it("大ジャンルだけのときの既定の種類", () => {
    expect(Object.fromEntries(workGenres.map((g) => [g, defaultMediaTypeFor(null, g)]))).toEqual({
      graphic: "image",
      ui: "web",
      video: "video",
      text_ja: "document",
      text_foreign: "document",
    });
  });
});
