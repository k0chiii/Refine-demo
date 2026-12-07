import { type CommentThread, PROOFREADER_ID, type Principal, type RuleDraft } from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { grantWorkPermission, revokeWorkPermission } from "../usecases/acl.ts";
import { finalizeWork, reopenWork } from "../usecases/approvals.ts";
import { getProofreadingRun, submitProofreadSegments } from "../usecases/autoProofread.ts";
import { addRequiredCheck, completeRequiredCheck } from "../usecases/checks.ts";
import {
  assignThread,
  carryForwardThread,
  decideThread,
  postComment,
  replyToThread,
} from "../usecases/comments.ts";
import {
  decideRuleProposal,
  proposeRule,
  saveRule,
  setCategoryManager,
} from "../usecases/notation.ts";
import {
  assignReviewers,
  completeMyReview,
  markRevisionViewed,
  remindUpcomingDeadlines,
} from "../usecases/reviews.ts";
import {
  confirmSubmission,
  prepareSubmission,
  voidRevisionUseCase,
} from "../usecases/submissions.ts";
import { createInMemoryContext, type InMemoryContext } from "../testing/inMemory.ts";
import {
  HOUR,
  principals,
  seedLegacyCreatorApproverWork,
  seedWork,
  submitRevision,
  uploadVerifiedItem,
} from "../testing/scenario.ts";

/*
 * 通知の宛先を、受け取る人の表（domain notificationRecipients）へ移す前に、いまのユースケースが誰に送るかを固定する。
 * 職責（制作者・校了者・主管・校正者・部外者）× 操作した人 × 職責の重なりで、作られた行を「種類 宛先」で並べて比べる。
 */

const { manager, creator, approver, reviewer, stranger, sysadmin } = principals;
const short = (id: string) => (id === PROOFREADER_ID ? "bot" : id.replace(/^u_/, ""));

/** act の間に作られた通知の行（種類 宛先。並べ替え済み。同じ人に 2 行なら 2 つ並ぶ） */
async function sent(ctx: InMemoryContext, act: () => Promise<unknown>): Promise<string[]> {
  const seen = new Set(ctx.state.notifications.all().map((n) => n.id));
  await act();
  return ctx.state.notifications
    .all()
    .filter((n) => !seen.has(n.id))
    .map((n) => `${n.kind} ${short(n.recipientId)}`)
    .sort();
}

const rows = (kind: string, ...who: string[]) => who.map((w) => `${kind} ${w}`);
const sorted = (...lists: string[][]) => lists.flat().sort();

async function grant(
  ctx: InMemoryContext,
  workId: string,
  who: Principal,
  permission: "view" | "review" | "edit" | "manage",
) {
  await grantWorkPermission(ctx, sysadmin, {
    workId,
    principalType: "user",
    principalId: who.userId,
    permission,
  });
}

/** 制作者 creator・主管 manager（登録した人）・校了者 approver・校正者 reviewer（割当済み・review）。stranger は部外者 */
async function base(over: Parameters<typeof seedWork>[1] = {}) {
  const ctx = createInMemoryContext();
  const work = await seedWork(ctx, over);
  const revision = await submitRevision(ctx, work.id);
  await grant(ctx, work.id, reviewer, "review");
  await assignReviewers(ctx, manager, {
    revisionId: revision.id,
    reviewerIds: [reviewer.userId],
    reviewType: "general",
  });
  return { ctx, work, revision };
}

/** 職責が重なる制作物: 制作者が主管も兼ね、主管が校了者も兼ねる */
const overlapping = {
  managerIds: [creator.userId],
  approverIds: [approver.userId, manager.userId],
};

async function submitWithChecks(
  ctx: InMemoryContext,
  who: Principal,
  workId: string,
  checks: Array<{ assigneeId?: string }>,
) {
  const prepared = await prepareSubmission(ctx, who, {
    workId,
    kind: "standard",
    reviewType: "general",
    deadlineAt: ctx.clock.now() + 24 * HOUR,
    changeSummary: "",
    focusNotes: "",
    items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
    requiredChecks: checks.map((c, i) => ({
      type: i === 0 ? ("name" as const) : ("photo" as const),
      ...c,
    })),
  });
  await uploadVerifiedItem(ctx, who, { itemId: prepared.items[0]!.id, size: 1, sha256: "x" });
  return confirmSubmission(ctx, who, { sessionId: prepared.session.id });
}

describe("いまの宛先: 版の提出・専門確認の依頼", () => {
  it("提出は制作者・主管・校了者へ（提出した本人を除く）。校正者・部外者には送らない", async () => {
    const { ctx, work } = await base();
    expect(await sent(ctx, () => submitRevision(ctx, work.id))).toEqual(
      rows("revision_submitted", "approver", "manager"),
    );
    // edit の ACL で部外者が出すと、職責者の全員へ
    await grant(ctx, work.id, stranger, "edit");
    expect(await sent(ctx, () => submitRevision(ctx, work.id, { principal: stranger }))).toEqual(
      rows("revision_submitted", "approver", "creator", "manager"),
    );
  });

  it("職責が重なっても 1 人 1 行。旧データの制作者＝校了者も 1 行", async () => {
    const { ctx, work } = await base(overlapping);
    await grant(ctx, work.id, stranger, "edit");
    expect(await sent(ctx, () => submitRevision(ctx, work.id, { principal: stranger }))).toEqual(
      rows("revision_submitted", "approver", "creator", "manager"),
    );

    const legacy = createInMemoryContext();
    const w = await seedLegacyCreatorApproverWork(legacy);
    await grant(legacy, w.id, stranger, "edit");
    // 制作者が校了者でもある（approver が両方）。主管は登録した manager
    expect(await sent(legacy, () => submitRevision(legacy, w.id, { principal: stranger }))).toEqual(
      rows("revision_submitted", "approver", "manager"),
    );
  });

  it("提出時の専門確認は担当者へ確認ごとに 1 行（提出の通知とは別の行。本人が担当なら送らない）", async () => {
    const { ctx, work } = await base();
    expect(
      await sent(ctx, () =>
        submitWithChecks(ctx, creator, work.id, [
          { assigneeId: reviewer.userId },
          { assigneeId: reviewer.userId },
        ]),
      ),
    ).toEqual(
      sorted(
        rows("revision_submitted", "approver", "manager"),
        rows("check_requested", "reviewer", "reviewer"),
      ),
    );
    expect(
      await sent(ctx, () =>
        submitWithChecks(ctx, creator, work.id, [
          { assigneeId: manager.userId },
          { assigneeId: creator.userId },
          {},
        ]),
      ),
    ).toEqual(
      sorted(rows("revision_submitted", "approver", "manager"), rows("check_requested", "manager")),
    );
  });

  it("あとから足した専門確認は担当者へ。担当が本人なら送らない。完了は職責者へ（完了した本人を除く）", async () => {
    const { ctx, revision } = await base();
    const add = (who: Principal, assigneeId?: string) =>
      addRequiredCheck(ctx, who, {
        revisionId: revision.id,
        type: "name",
        ...(assigneeId ? { assigneeId } : {}),
      });
    expect(await sent(ctx, () => add(manager, reviewer.userId))).toEqual(
      rows("check_requested", "reviewer"),
    );
    expect(await sent(ctx, () => add(creator, creator.userId))).toEqual([]);
    expect(await sent(ctx, () => add(creator, stranger.userId))).toEqual(
      rows("check_requested", "stranger"),
    );
    expect(await sent(ctx, () => add(creator))).toEqual([]);

    const checks = await ctx.checks.listByRevision(revision.id);
    expect(
      await sent(ctx, () => completeRequiredCheck(ctx, reviewer, { checkId: checks[0]!.id })),
    ).toEqual(rows("check_completed", "approver", "creator", "manager"));
    expect(
      await sent(ctx, () => completeRequiredCheck(ctx, manager, { checkId: checks[3]!.id })),
    ).toEqual(rows("check_completed", "approver", "creator"));
  });
});

describe("いまの宛先: 割当・締切", () => {
  it("割当は新しく割り当てた人だけ（割当済み・割り当てた本人を除く）", async () => {
    const { ctx, revision } = await base();
    expect(
      await sent(ctx, () =>
        assignReviewers(ctx, manager, {
          revisionId: revision.id,
          reviewerIds: [reviewer.userId, stranger.userId, manager.userId, creator.userId],
          reviewType: "general",
        }),
      ),
    ).toEqual(rows("review_assigned", "creator", "stranger"));
  });

  it("締切の知らせは校正を完了していない割当へ 1 回だけ（操作した人はいない）", async () => {
    const { ctx, revision } = await base();
    await assignReviewers(ctx, manager, {
      revisionId: revision.id,
      reviewerIds: [stranger.userId, creator.userId, manager.userId],
      reviewType: "general",
    });
    await markRevisionViewed(ctx, stranger, revision.id);
    await completeMyReview(ctx, creator, revision.id);
    ctx.clock.advance(20 * HOUR);
    expect(await sent(ctx, () => remindUpcomingDeadlines(ctx))).toEqual(
      rows("deadline_approaching", "manager", "reviewer", "stranger"),
    );
    expect(await sent(ctx, () => remindUpcomingDeadlines(ctx))).toEqual([]);
  });
});

describe("いまの宛先: 校了・再開・版の無効", () => {
  it("校了は職責者とその版の校正者へ（校了した本人を除く。重なっても 1 行）", async () => {
    const { ctx, work, revision } = await base(overlapping);
    await assignReviewers(ctx, manager, {
      revisionId: revision.id,
      reviewerIds: [creator.userId, approver.userId],
      reviewType: "general",
    });
    expect(
      await sent(ctx, () =>
        finalizeWork(ctx, approver, { workId: work.id, revisionId: revision.id }),
      ),
    ).toEqual(rows("work_finalized", "creator", "manager", "reviewer"));
    expect(
      await sent(ctx, () => reopenWork(ctx, manager, { workId: work.id, reason: "誤り" })),
    ).toEqual(rows("work_reopened", "approver", "creator"));
  });

  it("再開は職責者だけ（校正者には送らない）", async () => {
    const { ctx, work, revision } = await base();
    await finalizeWork(ctx, approver, { workId: work.id, revisionId: revision.id });
    expect(
      await sent(ctx, () => reopenWork(ctx, approver, { workId: work.id, reason: "誤り" })),
    ).toEqual(rows("work_reopened", "creator", "manager"));
  });

  it("版の無効は職責者とその版の校正者へ（無効にした本人を除く）", async () => {
    const { ctx, revision } = await base();
    await assignReviewers(ctx, manager, {
      revisionId: revision.id,
      reviewerIds: [stranger.userId, manager.userId],
      reviewType: "general",
    });
    expect(
      await sent(ctx, () =>
        voidRevisionUseCase(ctx, creator, { revisionId: revision.id, reason: "誤提出" }),
      ),
    ).toEqual(rows("revision_voided", "approver", "manager", "reviewer", "stranger"));
  });
});

describe("いまの宛先: コメント", () => {
  const post = (ctx: InMemoryContext, who: Principal, revisionId: string, mentions?: string[]) =>
    postComment(ctx, who, {
      revisionId,
      body: "誤字",
      kind: "correction",
      severity: "minor",
      ...(mentions ? { mentions } : {}),
    });

  it("新しいコメントは制作者へ。メンションされた人には「メンション」だけ（制作者がメンションされたら重ねない）", async () => {
    const { ctx, revision } = await base(overlapping);
    expect(await sent(ctx, () => post(ctx, reviewer, revision.id))).toEqual(
      rows("comment_posted", "creator"),
    );
    // 制作者が書いても制作者自身には送らない
    expect(await sent(ctx, () => post(ctx, creator, revision.id))).toEqual([]);
    expect(
      await sent(ctx, () =>
        post(ctx, stranger, revision.id, [creator.userId, manager.userId, stranger.userId]),
      ),
    ).toEqual(rows("mentioned", "creator", "manager"));
    expect(await sent(ctx, () => post(ctx, approver, revision.id, [reviewer.userId]))).toEqual(
      sorted(rows("comment_posted", "creator"), rows("mentioned", "reviewer")),
    );
  });

  it("返信は投稿者とこれまでに返信した人へ（返信した本人・メンションされた人を除く。制作者は参加していなければ送らない）", async () => {
    const { ctx, revision } = await base();
    const t = await post(ctx, reviewer, revision.id);
    const reply = (who: Principal, mentions?: string[]) =>
      replyToThread(ctx, who, { threadId: t.id, body: "返信", ...(mentions ? { mentions } : {}) });
    expect(await sent(ctx, () => reply(stranger))).toEqual(rows("comment_posted", "reviewer"));
    expect(await sent(ctx, () => reply(manager))).toEqual(
      rows("comment_posted", "reviewer", "stranger"),
    );
    expect(await sent(ctx, () => reply(reviewer, [stranger.userId, creator.userId]))).toEqual(
      sorted(rows("comment_posted", "manager"), rows("mentioned", "creator", "stranger")),
    );
  });

  it("返信: 今は制作物を見られない参加者には送らない（伏せた行も作らない）", async () => {
    const { ctx, work, revision } = await base({ confidentiality: "restricted" });
    await grant(ctx, work.id, stranger, "view");
    const t = await post(ctx, reviewer, revision.id);
    await replyToThread(ctx, stranger, { threadId: t.id, body: "返信" });
    await revokeWorkPermission(ctx, sysadmin, {
      workId: work.id,
      principalType: "user",
      principalId: stranger.userId,
    });
    expect(
      await sent(ctx, () => replyToThread(ctx, creator, { threadId: t.id, body: "返信" })),
    ).toEqual(rows("comment_posted", "reviewer"));
  });

  it("採否は投稿者と担当者へ（決めた本人を除く。同じ人なら 1 行）", async () => {
    const { ctx, revision } = await base();
    const t = await post(ctx, reviewer, revision.id);
    expect(
      await sent(ctx, () => decideThread(ctx, creator, { threadId: t.id, action: "acknowledged" })),
    ).toEqual(rows("comment_decided", "reviewer"));
    await assignThread(ctx, creator, { threadId: t.id, assigneeId: stranger.userId });
    expect(
      await sent(ctx, () => decideThread(ctx, creator, { threadId: t.id, action: "accepted" })),
    ).toEqual(rows("comment_decided", "reviewer", "stranger"));
    await assignThread(ctx, creator, { threadId: t.id, assigneeId: reviewer.userId });
    expect(
      await sent(ctx, () => decideThread(ctx, creator, { threadId: t.id, action: "resolved" })),
    ).toEqual(rows("comment_decided", "reviewer"));

    const own = await post(ctx, creator, revision.id);
    await assignThread(ctx, creator, { threadId: own.id, assigneeId: creator.userId });
    expect(
      await sent(ctx, () =>
        decideThread(ctx, creator, { threadId: own.id, action: "rejected", reason: "x" }),
      ),
    ).toEqual([]);
  });

  it("担当の割当は担当者へ（割り当てた本人を除く）", async () => {
    const { ctx, revision } = await base();
    const t = await post(ctx, reviewer, revision.id);
    expect(
      await sent(ctx, () =>
        assignThread(ctx, creator, { threadId: t.id, assigneeId: manager.userId }),
      ),
    ).toEqual(rows("comment_assigned", "manager"));
    expect(
      await sent(ctx, () =>
        assignThread(ctx, creator, { threadId: t.id, assigneeId: creator.userId }),
      ),
    ).toEqual([]);
    expect(
      await sent(ctx, () => assignThread(ctx, creator, { threadId: t.id, assigneeId: null })),
    ).toEqual([]);
  });

  it("自動校正の指摘の採否・持ち越しは、投稿者（システム）の行を作る", async () => {
    const { ctx, revision } = await base();
    const bot = await ctx.threads.insert(botThread(revision.id));
    expect(
      await sent(ctx, () =>
        decideThread(ctx, creator, { threadId: bot.id, action: "acknowledged" }),
      ),
    ).toEqual(rows("comment_decided", "bot"));
    const next = await submitRevision(ctx, revision.workId);
    expect(
      await sent(ctx, () =>
        carryForwardThread(ctx, creator, { threadId: bot.id, targetRevisionId: next.id }),
      ),
    ).toEqual(rows("comment_posted", "bot"));
  });

  it("持ち越しは元のコメントの投稿者へ（持ち越した本人を除く）", async () => {
    const { ctx, revision } = await base();
    const t = await post(ctx, reviewer, revision.id);
    const own = await post(ctx, creator, revision.id);
    const next = await submitRevision(ctx, revision.workId);
    expect(
      await sent(ctx, () =>
        carryForwardThread(ctx, creator, { threadId: t.id, targetRevisionId: next.id }),
      ),
    ).toEqual(rows("comment_posted", "reviewer"));
    expect(
      await sent(ctx, () =>
        carryForwardThread(ctx, creator, { threadId: own.id, targetRevisionId: next.id }),
      ),
    ).toEqual([]);
  });
});

function botThread(revisionId: string): Omit<CommentThread, "id"> {
  return {
    revisionId,
    authorId: PROOFREADER_ID,
    body: "表記",
    kind: "correction",
    severity: "minor",
    resolution: "open",
    createdAt: 0,
    origin: {
      kind: "bot",
      detector: "rule",
      ruleId: "A1-0001",
      ruleRevision: 1,
      runId: "run",
      fingerprint: "fp",
      confidence: "high",
      needsReview: false,
      original: "5月祭",
      suggestion: "五月祭",
      textSource: "pdf_text",
    },
  } as Omit<CommentThread, "id">;
}

const rule: RuleDraft = {
  ruleId: "A1-0001",
  categoryCode: "A1",
  title: "五月祭",
  description: "固有名詞は漢数字",
  correct: ["五月祭"],
  incorrect: [],
  patterns: ["[5５]月祭"],
  exceptions: [],
  language: "ja",
  scopes: [],
  years: [],
  priority: 0,
  strictness: "required",
  enabled: true,
};

describe("いまの宛先: 自動校正・表記ルール", () => {
  it("自動校正の終わりは制作者の全員へ（動かした人が制作者でも送る。操作した人はいない）", async () => {
    const ctx = createInMemoryContext();
    await saveRule(ctx, sysadmin, { rule });
    const work = await seedWork(ctx, {
      notationCategories: ["A1"],
      creatorIds: [creator.userId, stranger.userId],
    });
    const rev = await submitRevision(ctx, work.id);
    const run = (await getProofreadingRun(ctx, creator, rev.id)).run!;
    expect(
      await sent(ctx, () =>
        submitProofreadSegments(ctx, creator, {
          runId: run.id,
          artifactId: run.artifacts[0]!.artifactId,
          segments: [
            {
              kind: "page",
              page: 1,
              text: "5月祭",
              boxes: [{ start: 0, end: 3, rect: { x: 0.1, y: 0.1, w: 0.5, h: 0.04 } }],
            },
          ],
        }),
      ),
    ).toEqual(rows("auto_proofread_done", "creator", "stranger"));
  });

  it("提案はそのカテゴリの担当者へ（提案した本人を除く）。結果は提案者と賛同者へ（決めた本人を除く）", async () => {
    const ctx = createInMemoryContext();
    for (const who of [manager, reviewer])
      await setCategoryManager(ctx, sysadmin, {
        userId: who.userId,
        categoryCode: "A2",
        assigned: true,
      });
    await setCategoryManager(ctx, sysadmin, {
      userId: approver.userId,
      categoryCode: "B",
      assigned: true,
    });
    const input = {
      kind: "new" as const,
      categoryCode: "A2",
      title: "いただく",
      correct: ["いただく"],
      incorrect: ["頂く"],
      reason: "補助動詞",
    };
    let proposalId = "";
    expect(
      await sent(ctx, async () => {
        proposalId = (await proposeRule(ctx, reviewer, input)).proposal.id;
      }),
    ).toEqual(rows("rule_proposed", "manager"));
    // 賛同（同じ提案）は通知しない
    expect(await sent(ctx, () => proposeRule(ctx, stranger, input))).toEqual([]);
    expect(await sent(ctx, () => proposeRule(ctx, creator, input))).toEqual([]);
    expect(
      await sent(ctx, () => decideRuleProposal(ctx, manager, { proposalId, decision: "reject" })),
    ).toEqual(rows("rule_proposal_decided", "creator", "reviewer", "stranger"));
  });
});
