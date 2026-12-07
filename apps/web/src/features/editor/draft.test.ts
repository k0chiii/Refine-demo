import { describe, expect, it } from "vite-plus/test";
import {
  draftOf,
  draftReducer,
  noDraft,
  repositioningOf,
  type DraftEvent,
  type DraftState,
} from "./draft";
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

describe("持ち越したコメントの位置を選び直す", () => {
  const start: DraftEvent = { type: "repositionStarted", threadId: "t1" };
  type Choosing = Extract<DraftState, { kind: "repositioning" }>;
  // 選び直したあとに戻す書きかけ（なし・位置を選んでいる・書いている）
  const r = {
    none: { kind: "none" },
    picking: { kind: "picking", draft: marking },
    writing: { kind: "writing", draft: rect },
    writingPost: { kind: "writing", draft: postPlace },
  } satisfies Record<string, Choosing["resume"]>;
  const choosing = (resume: Choosing["resume"] = r.none): Choosing => ({
    kind: "repositioning",
    threadId: "t1",
    draft: null,
    resume,
  });

  it("始めると位置を選ぶ段になり、書きかけ（位置と段）は終わったあとに戻す。送っている途中は始めない", () => {
    for (const s of Object.values(r)) expect(run(s, start)).toEqual(choosing(s));
    expect(run(sending, start)).toBe(sending);
    // 選んでいる途中にほかのコメントで始め直すと、そのコメントに替わる（戻す書きかけは同じ）
    expect(run(choosing(r.writing), { type: "repositionStarted", threadId: "t2" })).toEqual({
      ...choosing(r.writing),
      threadId: "t2",
    });
  });

  it("位置を選ぶと置き直しを送る段へ。動画の範囲をなぞっている途中は選ぶ段のまま", () => {
    expect(run(choosing(r.writing), { type: "placed", draft: pin })).toEqual({
      kind: "repositionSending",
      threadId: "t1",
      draft: pin,
      resume: r.writing,
    });
    expect(run(choosing(), { type: "placed", draft: marking })).toEqual({
      ...choosing(),
      draft: marking,
    });
    const done: Draft = { time: { start: 3, end: 5 } };
    expect(run({ ...choosing(), draft: marking }, { type: "placed", draft: done }).kind).toBe(
      "repositionSending",
    );
  });

  it("位置なし・SNS 投稿のプレビューの位置では置き直さない（選ぶ段のまま）", () => {
    expect(run(choosing(), { type: "placed", draft: { free: true } })).toEqual(choosing());
    expect(run(choosing(), { type: "placed", draft: postPlace })).toEqual(choosing());
  });

  it("置き直せたら、始める前の書きかけに戻る。送れなかったら位置を選ぶ段に戻る", () => {
    const sendingIt: DraftState = {
      kind: "repositionSending",
      threadId: "t1",
      draft: pin,
      resume: r.writing,
    };
    expect(run(sendingIt, { type: "repositioned" })).toBe(r.writing);
    expect(run(sendingIt, { type: "repositionFailed" })).toEqual(choosing(r.writing));
    // 送っている途中に届いたほかの位置は受けない
    expect(run(sendingIt, { type: "placed", draft: rect })).toBe(sendingIt);
    for (const s of [none, writing, choosing()]) {
      expect(run(s, { type: "repositioned" })).toBe(s);
      expect(run(s, { type: "repositionFailed" })).toBe(s);
    }
  });

  it("取り消す（Esc・キャンセル）と始める前の書きかけに戻る。添付・版が替わっても終わる", () => {
    expect(run(choosing(r.writing), { type: "cancelled" })).toBe(r.writing);
    expect(run(choosing(r.writing), { type: "artifactChanged" })).toBe(r.writing);
    expect(run(choosing(r.writingPost), { type: "artifactChanged" })).toEqual(none);
    expect(run(choosing(r.writing), { type: "revisionChanged" })).toEqual(none);
    // ビューアが選択を外しただけなら、選ぶ段のまま
    expect(run({ ...choosing(), draft: marking }, { type: "cleared" })).toEqual(choosing());
  });

  it("選んでいるあいだ、コメントの投稿は進まない", () => {
    for (const type of ["sendStarted", "sent", "sendFailed"] as const)
      expect(run(choosing(r.writing), { type })).toEqual(choosing(r.writing));
  });

  it("ビューアに渡す位置は、なぞっている途中の範囲だけ（投稿欄は出さない）。置き直しの対象を返す", () => {
    expect(draftOf(choosing(r.writing))).toBeNull();
    expect(draftOf({ ...choosing(), draft: marking })).toBe(marking);
    expect(
      draftOf({ kind: "repositionSending", threadId: "t1", draft: pin, resume: r.none }),
    ).toBeNull();
    expect(repositioningOf(choosing())).toEqual({ threadId: "t1", draft: null, sending: false });
    expect(
      repositioningOf({ kind: "repositionSending", threadId: "t1", draft: pin, resume: r.none }),
    ).toEqual({ threadId: "t1", draft: pin, sending: true });
    for (const s of [none, picking, writing, sending]) expect(repositioningOf(s)).toBeNull();
  });
});
