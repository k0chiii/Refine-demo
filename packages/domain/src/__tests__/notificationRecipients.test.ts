import { describe, expect, it } from "vite-plus/test";
import type { CommentEvent } from "../comment/CommentThread.ts";
import {
  type NotificationContext,
  type NotificationEvent,
  notificationRecipients,
  RECIPIENT_RULES,
} from "../notification/recipients.ts";
import { NOTIFICATION_KIND_CATEGORY } from "../notification/preferences.ts";
import type { BotOrigin } from "../notation/autoProofread.ts";

const work = {
  creatorIds: ["creator"],
  managerIds: ["manager"],
  approverId: "approver",
  approverIds: ["approver", "approver2"],
};
const reviewers = [
  { reviewerId: "reviewer", state: "pending" as const },
  { reviewerId: "viewer", state: "viewed" as const },
  { reviewerId: "done", state: "responded" as const },
];
const reply = (id: string, actorId: string): CommentEvent => ({
  id,
  threadId: "t1",
  eventType: "replied",
  actorId,
  payload: { body: "返信" },
  createdAt: 1,
});
const deleted = (replyEventId: string): CommentEvent => ({
  threadId: "t1",
  eventType: "reply_deleted",
  actorId: "x",
  payload: { replyEventId },
  createdAt: 2,
});
const bot = { kind: "bot" } as BotOrigin;

/** 宛先の人だけ（並び順のまま） */
const to = (event: NotificationEvent, context: NotificationContext) =>
  notificationRecipients(event, context).map((r) => r.userId);

describe("受け取る人の表", () => {
  it("行の種類を持つ出来事はすべて表に載っている", () => {
    const kinds = new Set(Object.keys(NOTIFICATION_KIND_CATEGORY));
    // 返信・持ち越しは行の種類 comment_posted で送る。feedback_* は新しく作らない
    const sentAs = { comment_replied: "comment_posted", comment_carried: "comment_posted" };
    for (const type of Object.keys(RECIPIENT_RULES))
      expect(kinds.has(sentAs[type as keyof typeof sentAs] ?? type)).toBe(true);
  });

  it("版の提出: ピン留めした人。その版の校正者と提出した本人は除く。職責者には送らない", () => {
    expect(
      to(
        { type: "revision_submitted" },
        { actorId: "creator", work, reviewers, pinners: ["creator", "reviewer", "x", "manager"] },
      ),
    ).toEqual(["x", "manager"]);
    expect(to({ type: "revision_submitted" }, { actorId: "creator", work, reviewers })).toEqual([]);
  });

  it("専門確認の完了・再開: 制作者・主管・校了者の全員（操作した本人を除く）", () => {
    for (const type of ["check_completed", "work_reopened"] as const) {
      expect(to({ type }, { actorId: "creator", work, reviewers })).toEqual([
        "manager",
        "approver",
        "approver2",
      ]);
    }
  });

  it("校了・版の無効: 職責者とその版の校正者の全員（完了した人も）", () => {
    for (const type of ["work_finalized", "revision_voided"] as const)
      expect(to({ type }, { actorId: "approver", work, reviewers })).toEqual([
        "creator",
        "manager",
        "approver2",
        "reviewer",
        "viewer",
        "done",
      ]);
  });

  it("専門確認の依頼: 担当者だけ。本人が担当なら誰にも送らない", () => {
    const ev = { type: "check_requested", assigneeId: "reviewer" } as const;
    expect(to(ev, { actorId: "creator", work })).toEqual(["reviewer"]);
    expect(to(ev, { actorId: "reviewer", work })).toEqual([]);
  });

  it("割当: 今回新しく割り当てた人だけ", () => {
    expect(
      to(
        { type: "review_assigned", reviewerIds: ["a", "manager", "b"] },
        { actorId: "manager", work, reviewers },
      ),
    ).toEqual(["a", "b"]);
  });

  it("締切: 校正を完了していない校正者（操作した人はいない）", () => {
    expect(to({ type: "deadline_approaching" }, { actorId: null, reviewers })).toEqual([
      "reviewer",
      "viewer",
    ]);
  });

  it("新しいコメント: 制作者。メンションされた制作者には送らない（メンションだけ）", () => {
    const ctx = { actorId: "reviewer", work: { ...work, creatorIds: ["creator", "c2"] } };
    expect(to({ type: "comment_posted" }, ctx)).toEqual(["creator", "c2"]);
    expect(to({ type: "comment_posted" }, { ...ctx, mentioned: ["c2"] })).toEqual(["creator"]);
    expect(to({ type: "comment_posted" }, { ...ctx, actorId: "creator" })).toEqual(["c2"]);
  });

  it("メンション: メンションされた人（本人を除く）", () => {
    expect(
      to({ type: "mentioned" }, { actorId: "reviewer", mentioned: ["creator", "reviewer", "x"] }),
    ).toEqual(["creator", "x"]);
  });

  describe("返信", () => {
    const events = [reply("e1", "creator"), reply("e2", "manager"), reply("e3", "approver")];
    const thread = { authorId: "reviewer", events: [...events, deleted("e3")] };
    const all = () => true;

    it("投稿者とこれまでの返信者。返信した本人・メンションした人・削除した返信だけの人は除く", () => {
      expect(to({ type: "comment_replied" }, { actorId: "creator", thread, canSee: all })).toEqual([
        "reviewer",
        "manager",
      ]);
      expect(
        to(
          { type: "comment_replied" },
          { actorId: "reviewer", thread, mentioned: ["manager"], canSee: all },
        ),
      ).toEqual(["creator"]);
      expect(
        to(
          { type: "comment_replied" },
          { actorId: "reviewer", thread: { authorId: "reviewer" }, canSee: all },
        ),
      ).toEqual([]);
    });

    it("同じ人が何度返信しても 1 行（理由は投稿者と返信者をまとめる）", () => {
      expect(
        notificationRecipients(
          { type: "comment_replied" },
          {
            actorId: "manager",
            thread: { authorId: "reviewer", events: [reply("a", "reviewer"), reply("b", "c")] },
            canSee: all,
          },
        ),
      ).toEqual([
        { userId: "reviewer", reasons: ["thread_author", "thread_replier"] },
        { userId: "c", reasons: ["thread_replier"] },
      ]);
    });

    it("スレッドを購読した人にも送る（返信していなくても）", () => {
      expect(
        to(
          { type: "comment_replied" },
          {
            actorId: "creator",
            thread: { ...thread, subscribers: ["s", "reviewer", "creator"] },
            canSee: all,
          },
        ),
      ).toEqual(["reviewer", "manager", "s"]);
    });

    it("今見られない人には送らない。見られるかが分からなければ誰にも送らない", () => {
      const canSee = (id: string) => id !== "manager";
      expect(to({ type: "comment_replied" }, { actorId: "creator", thread, canSee })).toEqual([
        "reviewer",
      ]);
      expect(to({ type: "comment_replied" }, { actorId: "creator", thread })).toEqual([]);
    });

    it("自動校正の指摘の投稿者（システム）には送らない", () => {
      expect(
        to(
          { type: "comment_replied" },
          {
            actorId: "manager",
            thread: { authorId: "bot", origin: bot, events: [reply("a", "creator")] },
            canSee: all,
          },
        ),
      ).toEqual(["creator"]);
    });
  });

  it("採否: 投稿者と担当者（自動校正の指摘でも投稿者に送る。今のまま）", () => {
    expect(
      to(
        { type: "comment_decided" },
        { actorId: "creator", thread: { authorId: "reviewer", assigneeId: "x" } },
      ),
    ).toEqual(["reviewer", "x"]);
    expect(
      to(
        { type: "comment_decided" },
        { actorId: "creator", thread: { authorId: "bot", origin: bot } },
      ),
    ).toEqual(["bot"]);
  });

  it("担当の割当: 担当者。持ち越し: 元のコメントの投稿者", () => {
    const thread = { authorId: "reviewer", assigneeId: "manager" };
    expect(to({ type: "comment_assigned" }, { actorId: "creator", thread })).toEqual(["manager"]);
    expect(to({ type: "comment_assigned" }, { actorId: "manager", thread })).toEqual([]);
    expect(
      to({ type: "comment_assigned" }, { actorId: "creator", thread: { authorId: "reviewer" } }),
    ).toEqual([]);
    expect(to({ type: "comment_carried" }, { actorId: "creator", thread })).toEqual(["reviewer"]);
  });

  it("自動校正の終わり: 制作者の全員（操作した人はいない）", () => {
    expect(
      to(
        { type: "auto_proofread_done" },
        { actorId: null, work: { ...work, creatorIds: ["a", "b"] } },
      ),
    ).toEqual(["a", "b"]);
  });

  it("表記ルール: 提案はそのカテゴリの担当者、結果は提案者と賛同者", () => {
    const ruleManagers = [
      { userId: "m1", categoryCode: "A2" },
      { userId: "m2", categoryCode: "B" },
      { userId: "p", categoryCode: "A2" },
    ];
    expect(
      to({ type: "rule_proposed", categoryCode: "A2" }, { actorId: "p", ruleManagers }),
    ).toEqual(["m1"]);
    expect(
      to(
        { type: "rule_proposal_decided" },
        { actorId: "s1", proposal: { proposedBy: "p", supporters: ["s1", "s2"] } },
      ),
    ).toEqual(["p", "s2"]);
  });

  it("職責が重なっても 1 人 1 行。理由はまとめる", () => {
    expect(
      notificationRecipients(
        { type: "work_finalized" },
        {
          actorId: "approver",
          work: { creatorIds: ["a"], managerIds: ["a", "b"], approverId: "b" },
          reviewers: [
            { reviewerId: "a", state: "pending" },
            { reviewerId: "b", state: "responded" },
          ],
        },
      ),
    ).toEqual([
      { userId: "a", reasons: ["creator", "manager", "reviewer"] },
      { userId: "b", reasons: ["manager", "approver", "reviewer"] },
    ]);
  });

  it("出来事に要る事実が無ければ誰にも送らない", () => {
    expect(to({ type: "revision_submitted" }, { actorId: "x" })).toEqual([]);
    expect(to({ type: "comment_decided" }, { actorId: "x" })).toEqual([]);
  });
});
