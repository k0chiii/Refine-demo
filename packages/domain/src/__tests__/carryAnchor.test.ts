import { describe, expect, it } from "vite-plus/test";
import type { Anchor } from "../comment/Anchor.ts";
import {
  canConfirmCarriedAnchor,
  canReplaceCarriedAnchor,
  type CarryArtifact,
  carryAnchor,
  confirmCarriedAnchor,
  replaceCarriedAnchor,
  type ReplaceArtifact,
} from "../comment/carryAnchor.ts";
import { planCarryForward } from "../comment/CommentThread.ts";
import { makeThread, T0 } from "./fixtures.ts";

const code = (c: string) => expect.objectContaining({ code: c });

const art = (id: string, over: Partial<CarryArtifact> = {}): CarryArtifact => ({
  id,
  type: "pdf",
  role: "source",
  fileName: "poster.pdf",
  ...over,
});
const rect = { x: 0.1, y: 0.1, w: 0.3, h: 0.2 };
const point = { x: 0.5, y: 0.5 };

describe("carryAnchor（持ち越しで位置を次版に置けるか）", () => {
  const cases: Array<{
    name: string;
    anchor: Anchor;
    from: CarryArtifact[];
    to: CarryArtifact[];
    expected: string | null;
  }> = [
    {
      name: "PDF 1 つ → PDF 1 つ（同じ名前）は置ける",
      anchor: { type: "pdf_rect", artifactId: "a1", page: 2, rect },
      from: [art("a1", { pageCount: 2 })],
      to: [art("b1", { pageCount: 2 })],
      expected: "b1",
    },
    {
      name: "PDF 1 つ → 名前を変えた PDF 1 つも置ける（その種類が 1 つずつ）",
      anchor: { type: "pdf_pin", artifactId: "a1", page: 1, point },
      from: [art("a1")],
      to: [art("b1", { fileName: "poster_v2.pdf" })],
      expected: "b1",
    },
    {
      name: "次版のページ数を超えるページは置かない",
      anchor: { type: "pdf_pin", artifactId: "a1", page: 3, point },
      from: [art("a1", { pageCount: 3 })],
      to: [art("b1", { pageCount: 2 })],
      expected: null,
    },
    {
      name: "次版のページ数が分からなければ置く",
      anchor: { type: "pdf_pin", artifactId: "a1", page: 3, point },
      from: [art("a1")],
      to: [art("b1")],
      expected: "b1",
    },
    {
      name: "次版に同じ種類の候補が 2 つあり、名前で決まらなければ置かない",
      anchor: { type: "pdf_rect", artifactId: "a1", page: 1, rect },
      from: [art("a1")],
      to: [art("b1", { fileName: "front.pdf" }), art("b2", { fileName: "back.pdf" })],
      expected: null,
    },
    {
      name: "候補が複数でも、同じ名前のものが 1 つなら置く",
      anchor: { type: "pdf_rect", artifactId: "a2", page: 1, rect },
      from: [art("a1", { fileName: "front.pdf" }), art("a2", { fileName: "back.pdf" })],
      to: [art("b1", { fileName: "front.pdf" }), art("b2", { fileName: "back.pdf" })],
      expected: "b2",
    },
    {
      name: "前版に同じ種類が 2 つあり、次版に同じ名前が無ければ置かない（並び順では決めない）",
      anchor: { type: "pdf_rect", artifactId: "a2", page: 1, rect },
      from: [art("a1", { fileName: "front.pdf" }), art("a2", { fileName: "back.pdf" })],
      to: [art("b1", { fileName: "front_v2.pdf" }), art("b2", { fileName: "back_v2.pdf" })],
      expected: null,
    },
    {
      name: "種類が違う（PDF → 画像）なら置かない",
      anchor: { type: "pdf_pin", artifactId: "a1", page: 1, point },
      from: [art("a1")],
      to: [art("b1", { type: "image", fileName: "poster.png" })],
      expected: null,
    },
    {
      name: "文章の範囲は置かない（版ごとに本文が変わる）",
      anchor: { type: "text_range", artifactId: "a1", start: 0, end: 3, quote: "あいう" },
      from: [art("a1", { type: "document", fileName: "copy.txt" })],
      to: [art("b1", { type: "document", fileName: "copy.txt" })],
      expected: null,
    },
    {
      name: "画像の矩形は置ける",
      anchor: { type: "image_rect", artifactId: "a1", rect },
      from: [art("a1", { type: "image", fileName: "poster.png" })],
      to: [art("b1", { type: "image", fileName: "poster.png" })],
      expected: "b1",
    },
    {
      name: "画像のピンは置ける",
      anchor: { type: "image_pin", artifactId: "a1", point },
      from: [art("a1", { type: "image", fileName: "poster.png" })],
      to: [art("b1", { type: "image", fileName: "poster.png" })],
      expected: "b1",
    },
    {
      name: "動画の時刻は置ける（長さは添付に記録が無いので見ない）",
      anchor: { type: "video_time", artifactId: "a1", start: 3, end: 6, rect },
      from: [art("a1", { type: "video", fileName: "promo.webm" })],
      to: [art("b1", { type: "video", fileName: "promo.webm" })],
      expected: "b1",
    },
    {
      name: "Figma のフレームは置かない（次版にフレームが残るか確かめられない）",
      anchor: { type: "figma_node", artifactId: "a1", fileKey: "abc", nodeId: "1:2" },
      from: [
        art("a1", {
          type: "external_link",
          role: "external",
          fileName: "Figma",
          externalUrl: "https://www.figma.com/design/abc/x",
        }),
      ],
      to: [
        art("b1", {
          type: "external_link",
          role: "external",
          fileName: "Figma",
          externalUrl: "https://www.figma.com/design/abc/x",
        }),
      ],
      expected: null,
    },
    {
      name: "前版の添付が見つからなければ置かない",
      anchor: { type: "pdf_pin", artifactId: "gone", page: 1, point },
      from: [art("a1")],
      to: [art("b1")],
      expected: null,
    },
  ];
  for (const c of cases)
    it(c.name, () => {
      const placed = carryAnchor(c.anchor, c.from, c.to);
      if (c.expected === null) expect(placed).toBeNull();
      else expect(placed).toEqual({ ...c.anchor, artifactId: c.expected });
    });

  it("位置の無いコメントは置かない", () => {
    expect(carryAnchor(undefined, [art("a1")], [art("b1")])).toBeNull();
  });
});

describe("planCarryForward と位置", () => {
  const src = makeThread({
    artifactId: "a1",
    anchor: { type: "pdf_pin", artifactId: "a1", page: 1, point },
  });

  it("添付を渡し、置けるなら次版の添付に付け替えて前版の位置の印を付ける", () => {
    const { target } = planCarryForward(src, "rev2", T0, { from: [art("a1")], to: [art("b1")] });
    expect(target).toMatchObject({
      anchor: { type: "pdf_pin", artifactId: "b1", page: 1, point },
      artifactId: "b1",
      anchorCarried: true,
      carriedFromThreadId: "t1",
    });
  });

  it("置けなければ今までどおり位置なしで、印も付けない", () => {
    const { target } = planCarryForward(src, "rev2", T0, {
      from: [art("a1")],
      to: [art("b1", { type: "image", fileName: "poster.png" })],
    });
    expect(target.anchor).toBeUndefined();
    expect(target.artifactId).toBeUndefined();
    expect(target.anchorCarried).toBeUndefined();
  });

  it("添付を渡さなければ位置なし", () => {
    const { target } = planCarryForward(src, "rev2", T0);
    expect(target.anchor).toBeUndefined();
    expect(target.anchorCarried).toBeUndefined();
  });
});

describe("位置を確認（前版の位置の印を外す）", () => {
  const carried = makeThread({
    anchor: { type: "pdf_pin", artifactId: "b1", page: 1, point },
    artifactId: "b1",
    anchorCarried: true,
  });
  const author = { isAuthor: true, canDecide: false };
  const decider = { isAuthor: false, canDecide: true };
  const other = { isAuthor: false, canDecide: false };

  it("投稿者・採否判断者は印を外せる。位置そのほかは変えない", () => {
    for (const who of [author, decider]) {
      const next = confirmCarriedAnchor(carried, who, "active");
      expect(next.anchorCarried).toBeUndefined();
      const { anchorCarried: _, ...rest } = carried;
      void _;
      expect(next).toEqual(rest);
    }
  });

  it("ほかの人・校了後・削除済みは外せない", () => {
    expect(() => confirmCarriedAnchor(carried, other, "active")).toThrowError(code("forbidden"));
    expect(() => confirmCarriedAnchor(carried, author, "finalized")).toThrowError(
      code("work_already_finalized"),
    );
    expect(() =>
      confirmCarriedAnchor({ ...carried, deletedAt: T0 }, author, "active"),
    ).toThrowError(code("comment_thread_deleted"));
  });

  it("印が無ければ何も変えない（何度押しても同じ）", () => {
    const once = confirmCarriedAnchor(carried, author, "active");
    expect(confirmCarriedAnchor(once, author, "active")).toEqual(once);
  });

  it("canConfirmCarriedAnchor: 印があり、外せる人で、校了前・削除前のときだけ真", () => {
    expect(canConfirmCarriedAnchor(carried, author, "active")).toBe(true);
    expect(canConfirmCarriedAnchor(carried, decider, "active")).toBe(true);
    expect(canConfirmCarriedAnchor(carried, other, "active")).toBe(false);
    expect(canConfirmCarriedAnchor(carried, author, "finalized")).toBe(false);
    expect(canConfirmCarriedAnchor({ ...carried, deletedAt: T0 }, author, "active")).toBe(false);
    expect(canConfirmCarriedAnchor(makeThread(), author, "active")).toBe(false);
  });
});

describe("持ち越したコメントの位置を置き直す", () => {
  const marked = makeThread({
    revisionId: "rev2",
    carriedFromThreadId: "t0",
    anchor: { type: "pdf_pin", artifactId: "b1", page: 1, point },
    artifactId: "b1",
    anchorCarried: true,
  });
  const unplaced = makeThread({ revisionId: "rev2", carriedFromThreadId: "t0" });
  const author = { isAuthor: true, canDecide: false };
  const decider = { isAuthor: false, canDecide: true };
  const other = { isAuthor: false, canDecide: false };
  const pdf: ReplaceArtifact = {
    id: "b1",
    revisionId: "rev2",
    type: "pdf",
    role: "source",
    fileName: "poster.pdf",
  };
  const image: ReplaceArtifact = {
    id: "b2",
    revisionId: "rev2",
    type: "image",
    role: "source",
    fileName: "a.png",
  };
  const newRect: Anchor = { type: "pdf_rect", artifactId: "b1", page: 2, rect };

  it("前版の位置の印があるコメントは、新しい位置に置き換わり印が外れる。本文・採否ほかは変えない", () => {
    for (const who of [author, decider]) {
      const next = replaceCarriedAnchor(marked, newRect, pdf, who, "active");
      const { anchorCarried: _, anchor: _a, ...rest } = marked;
      void _;
      void _a;
      expect(next).toEqual({ ...rest, anchor: newRect, artifactId: "b1" });
    }
  });

  it("位置が無いまま持ち越したコメントにも位置を置ける（画像・動画も）", () => {
    const pin: Anchor = { type: "image_pin", artifactId: "b2", point };
    expect(replaceCarriedAnchor(unplaced, pin, image, author, "active")).toMatchObject({
      anchor: pin,
      artifactId: "b2",
    });
    const video: ReplaceArtifact = { ...pdf, id: "b3", type: "video", fileName: "a.mp4" };
    const at: Anchor = { type: "video_time", artifactId: "b3", start: 3 };
    expect(replaceCarriedAnchor(unplaced, at, video, decider, "active").anchor).toEqual(at);
  });

  it("ほかの人・校了後・削除済みは置き直せない", () => {
    expect(() => replaceCarriedAnchor(marked, newRect, pdf, other, "active")).toThrowError(
      code("forbidden"),
    );
    expect(() => replaceCarriedAnchor(marked, newRect, pdf, author, "finalized")).toThrowError(
      code("work_already_finalized"),
    );
    expect(() =>
      replaceCarriedAnchor({ ...marked, deletedAt: T0 }, newRect, pdf, author, "active"),
    ).toThrowError(code("comment_thread_deleted"));
  });

  it("持ち越していないコメントと、位置を確かめた持ち越しのコメントは置き直せない", () => {
    const own = makeThread({ revisionId: "rev2" });
    expect(() => replaceCarriedAnchor(own, newRect, pdf, author, "active")).toThrowError(
      code("forbidden"),
    );
    const { anchorCarried: _, ...confirmed } = marked;
    void _;
    expect(() => replaceCarriedAnchor(confirmed, newRect, pdf, author, "active")).toThrowError(
      code("forbidden"),
    );
  });

  it("位置は PDF・画像・動画のものだけ。範囲が不正なもの、ほかの版・種類の合わない添付は拒否", () => {
    const text: Anchor = { type: "text_range", artifactId: "b1", start: 0, end: 3, quote: "abc" };
    expect(() => replaceCarriedAnchor(marked, text, pdf, author, "active")).toThrowError(
      code("anchor_invalid"),
    );
    const bad: Anchor = { type: "pdf_rect", artifactId: "b1", page: 0, rect };
    expect(() => replaceCarriedAnchor(marked, bad, pdf, author, "active")).toThrowError(
      code("anchor_invalid"),
    );
    const otherRevision = { ...pdf, revisionId: "rev1" };
    expect(() =>
      replaceCarriedAnchor(marked, newRect, otherRevision, author, "active"),
    ).toThrowError(code("anchor_artifact_mismatch"));
    const imagePin: Anchor = { type: "image_pin", artifactId: "b1", point };
    expect(() => replaceCarriedAnchor(marked, imagePin, pdf, author, "active")).toThrowError(
      code("anchor_artifact_mismatch"),
    );
    expect(() => replaceCarriedAnchor(marked, newRect, null, author, "active")).toThrowError(
      code("anchor_artifact_mismatch"),
    );
    const elsewhere: Anchor = { ...newRect, artifactId: "b9" };
    expect(() => replaceCarriedAnchor(marked, elsewhere, pdf, author, "active")).toThrowError(
      code("anchor_artifact_mismatch"),
    );
  });

  it("canReplaceCarriedAnchor: 持ち越しで印があるか位置が無く、置き直せる人で、校了前・削除前のときだけ真", () => {
    expect(canReplaceCarriedAnchor(marked, author, "active")).toBe(true);
    expect(canReplaceCarriedAnchor(unplaced, decider, "active")).toBe(true);
    expect(canReplaceCarriedAnchor(marked, other, "active")).toBe(false);
    expect(canReplaceCarriedAnchor(marked, author, "finalized")).toBe(false);
    expect(canReplaceCarriedAnchor({ ...marked, deletedAt: T0 }, author, "active")).toBe(false);
    expect(canReplaceCarriedAnchor(makeThread(), author, "active")).toBe(false);
    const { anchorCarried: _, ...confirmed } = marked;
    void _;
    expect(canReplaceCarriedAnchor(confirmed, author, "active")).toBe(false);
  });
});
