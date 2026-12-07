import { describe, expect, it } from "vite-plus/test";
import { draftOf, draftReducer, noDraft, type DraftEvent, type DraftState } from "./draft";
import type { Draft } from "./viewers";

const rect: Draft = { page: 1, rect: { x: 0.1, y: 0.1, w: 0.2, h: 0.2 } };
const pin: Draft = { page: 2, point: { x: 0.3, y: 0.4 } };
const marking: Draft = { time: { start: 3 }, marking: true };
const postPlace: Draft = {
  anchor: { type: "image_pin", artifactId: "a1", point: { x: 0.5, y: 0.5 } },
  postPlace: { label: "1 枚目の画像" },
};

const none: DraftState = noDraft;
const picking: DraftState = { kind: "picking", draft: marking };
const writing: DraftState = { kind: "writing", draft: rect };
const writingPost: DraftState = { kind: "writing", draft: postPlace };
const sending: DraftState = { kind: "sending", draft: rect };
const all = { none, picking, writing, writingPost, sending };

const run = (s: DraftState, e: DraftEvent) => draftReducer(s, e);

describe("書きかけのコメントの状態", () => {
  it("位置を選ぶと書く段に、動画の範囲をなぞっている途中なら位置を選んでいる段になる（どの段からでも）", () => {
    for (const s of Object.values(all)) {
      expect(run(s, { type: "placed", draft: pin })).toEqual({ kind: "writing", draft: pin });
      const mark: Draft = { time: { start: 1 }, marking: true };
      expect(run(s, { type: "placed", draft: mark })).toEqual({ kind: "picking", draft: mark });
    }
    // 位置なしのコメントも書く段から
    expect(run(none, { type: "placed", draft: { free: true } }).kind).toBe("writing");
  });

  it("なぞり終えると、位置を選んでいる段から書く段へ移る", () => {
    const done: Draft = { time: { start: 3, end: 5 } };
    expect(run(picking, { type: "placed", draft: done })).toEqual({ kind: "writing", draft: done });
  });

  it("同じ位置をもう一度受けても段は変わらない（送っている途中も）", () => {
    expect(run(writing, { type: "placed", draft: rect })).toBe(writing);
    expect(run(sending, { type: "placed", draft: rect })).toBe(sending);
  });

  it("選択を外す・取り消す・版が替わると、どの段からでも書きかけは無くなる", () => {
    for (const type of ["cleared", "cancelled", "revisionChanged"] as const)
      for (const s of Object.values(all)) expect(run(s, { type })).toEqual(none);
  });

  it("添付が替わると、SNS 投稿のプレビューで選んだ位置だけを捨てる", () => {
    expect(run(writingPost, { type: "artifactChanged" })).toEqual(none);
    expect(run({ kind: "sending", draft: postPlace }, { type: "artifactChanged" })).toEqual(none);
    for (const s of [none, picking, writing, sending])
      expect(run(s, { type: "artifactChanged" })).toBe(s);
  });

  it("送り始めると書く段から送っている段へ。ほかの段では何も起きない", () => {
    expect(run(writing, { type: "sendStarted" })).toEqual({ kind: "sending", draft: rect });
    for (const s of [none, picking, sending]) expect(run(s, { type: "sendStarted" })).toBe(s);
  });

  it("送り終えると送ったものは無くなる。送っている途中に選び直した位置は残る", () => {
    expect(run(sending, { type: "sent" })).toEqual(none);
    expect(run(none, { type: "sent" })).toBe(none);
    const repicked = run(sending, { type: "placed", draft: pin });
    expect(repicked).toEqual({ kind: "writing", draft: pin });
    expect(run(repicked, { type: "sent" })).toBe(repicked);
    for (const s of [picking, writing, writingPost]) expect(run(s, { type: "sent" })).toBe(s);
  });

  it("送れなかったら書く段に戻り、位置は残る。ほかの段では何も起きない", () => {
    expect(run(sending, { type: "sendFailed" })).toEqual({ kind: "writing", draft: rect });
    for (const s of [none, picking, writing, writingPost])
      expect(run(s, { type: "sendFailed" })).toBe(s);
  });

  it("ビューアに渡す位置は、書きかけが無ければ null、あれば受けたものそのもの", () => {
    expect(draftOf(none)).toBeNull();
    expect(draftOf(picking)).toBe(marking);
    expect(draftOf(writing)).toBe(rect);
    expect(draftOf(sending)).toBe(rect);
  });
});
