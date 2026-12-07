import { describe, expect, it } from "vite-plus/test";
import { latestReplies } from "../comment/activity.ts";
import { type CommentEvent, planReplyEdit } from "../comment/CommentThread.ts";
import { projectThreadEvents } from "../comment/deletion.ts";
import { natureWithReplies } from "../comment/nature.ts";
import { makeThread } from "./fixtures.ts";

const code = (c: string) => expect.objectContaining({ code: c });

const reply = (
  id: string,
  actorId: string,
  payload: Record<string, unknown> = {},
): CommentEvent => ({
  id,
  threadId: "t1",
  eventType: "replied",
  actorId,
  payload: { body: "返信", ...payload },
  createdAt: 10,
});
const edited = (replyEventId: string, body: string, createdAt = 20): CommentEvent => ({
  id: `edit-${createdAt}`,
  threadId: "t1",
  eventType: "reply_edited",
  actorId: "creator",
  payload: { replyEventId, body, bodyFormat: "markdown" },
  createdAt,
});

describe("返信の訂正（コメントの訂正と同じ規則: 本人だけ・校了前。原文は残る）", () => {
  const events = [reply("e1", "creator"), reply("e2", "reviewer")];

  it("返信した本人だけ訂正できる。追記する訂正の記録を返す", () => {
    expect(planReplyEdit(events, "e1", "creator", "active", "直した", "markdown")).toEqual({
      replyEventId: "e1",
      body: "直した",
      bodyFormat: "markdown",
    });
    expect(planReplyEdit(events, "e1", "creator", "active", "平文")).toEqual({
      replyEventId: "e1",
      body: "平文",
    });
    expect(() => planReplyEdit(events, "e1", "reviewer", "active", "x")).toThrowError(
      code("comment_edit_not_author"),
    );
  });

  it("校了後・存在しない・削除済みの返信は訂正できない", () => {
    expect(() => planReplyEdit(events, "e1", "creator", "finalized", "x")).toThrowError(
      code("work_already_finalized"),
    );
    expect(() => planReplyEdit(events, "nope", "creator", "active", "x")).toThrowError(
      code("comment_reply_not_found"),
    );
    const gone: CommentEvent = {
      threadId: "t1",
      eventType: "reply_deleted",
      actorId: "creator",
      payload: { replyEventId: "e1" },
      createdAt: 30,
    };
    expect(() => planReplyEdit([...events, gone], "e1", "creator", "active", "x")).toThrowError(
      code("comment_reply_not_found"),
    );
  });

  it("本文は新しい返信と同じ検査: 空は添付があるときだけ、書式は検査する", () => {
    expect(() => planReplyEdit(events, "e1", "creator", "active", "  ")).toThrowError(
      code("forbidden"),
    );
    const withFile = [reply("e3", "creator", { fileIds: ["f1"] })];
    expect(planReplyEdit(withFile, "e3", "creator", "active", "")).toEqual({
      replyEventId: "e3",
      body: "",
    });
    expect(() => planReplyEdit(events, "e1", "creator", "active", "x", "html")).toThrowError(
      code("comment_body_format_invalid"),
    );
  });
});

describe("訂正した返信の見え方", () => {
  const events: CommentEvent[] = [
    { id: "e0", threadId: "t1", eventType: "created", actorId: "reviewer", createdAt: 1 },
    reply("e1", "creator", { body: "初め" }),
    edited("e1", "二度目", 20),
    edited("e1", "三度目", 30),
  ];

  it("latestReplies は最後の訂正の本文を出す", () => {
    expect(latestReplies(events)).toMatchObject([
      { id: "e1", body: "三度目", bodyFormat: "markdown" },
    ]);
  });

  it("projectThreadEvents: 返信は今の本文と訂正前の本文（古い順）を持ち、訂正の記録は並べない。訂正できるのは本人だけ", () => {
    const view = projectThreadEvents(events, "creator", "active");
    expect(view.map((e) => e.eventType)).toEqual(["created", "replied"]);
    expect(view[1]).toMatchObject({
      id: "e1",
      payload: { body: "三度目", bodyFormat: "markdown" },
      previousBodies: [{ body: "初め" }, { body: "二度目", bodyFormat: "markdown" }],
      can: { delete: true, edit: true },
    });
    expect(projectThreadEvents(events, "reviewer", "active")[1]!.can).toEqual({
      delete: false,
      edit: false,
    });
    expect(projectThreadEvents(events, "creator", "finalized")[1]!.can).toEqual({
      delete: false,
      edit: false,
    });
    // 管理者は削除できるが、訂正は本人だけ
    expect(projectThreadEvents(events, "admin", "active", { isSystemAdmin: true })[1]!.can).toEqual(
      { delete: true, edit: false },
    );
  });

  it("訂正していない返信は訂正前の本文を持たない", () => {
    const view = projectThreadEvents([reply("e1", "creator")], "creator", "active");
    expect(view[0]!.previousBodies).toBeUndefined();
  });

  it("あいさつの返信を依頼に訂正すると、自動のメッセージは指摘に戻る（性質は訂正後の本文で見る）", () => {
    const note = makeThread({ nature: "note", natureSource: "rule", body: "ありがとう" });
    const thanks = [reply("e1", "creator", { body: "ありがとうございます！" })];
    expect(natureWithReplies(note, latestReplies(thanks, Infinity))).toBe(note);
    const asked = [...thanks, edited("e1", "日付を直してください")];
    expect(natureWithReplies(note, latestReplies(asked, Infinity))).toMatchObject({
      nature: "finding",
      natureSource: "default",
    });
  });
});
