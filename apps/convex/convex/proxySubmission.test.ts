import { defaultSubmissionPolicy } from "@mf100/domain";
import { describe, expect, it, vi } from "vite-plus/test";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { createCast, createHarness, HOUR, uploadVerified, type TestUser } from "../test/harness";

// 代理提出を認めたときの Convex の経路（ポリシーは lib/policies.ts の 1 か所から渡る）
vi.mock("./lib/policies.ts", () => ({
  submissionPolicy: { ...defaultSubmissionPolicy, proxySubmission: "manager" },
}));

const code = (c: string) => expect.objectContaining({ data: expect.objectContaining({ code: c }) });
const REASON = "制作者が締切に間に合わないため引き取った";

async function setup() {
  const t = createHarness();
  const cast = await createCast(t);
  // 主管 manager は校了者でもある。校了者は manager と approver で、どちらか 1 人の宣言で校了
  const workId = (await cast.manager.as.mutation(api.works.create, {
    title: "代理提出",
    purpose: "",
    category: "印刷物",
    mediaType: "pdf",
    year: 100,
    creatorIds: [cast.creator.id],
    approverIds: [cast.manager.id, cast.approver.id],
  })) as Id<"works">;
  await cast.admin.as.mutation(api.acl.grant, {
    workId,
    principalType: "user",
    principalId: cast.reviewer.id,
    permission: "review",
  });
  return { t, cast, workId };
}

async function prepareUploaded(user: TestUser, workId: Id<"works">) {
  const prepared = await user.as.mutation(api.submissions.prepare, {
    workId,
    kind: "standard",
    reviewType: "general",
    deadlineAt: Date.now() + 48 * HOUR,
    changeSummary: "",
    focusNotes: "",
    items: [{ fileName: "a.pdf", mimeType: "application/pdf", type: "pdf", role: "source" }],
  });
  for (const it of prepared.items) await uploadVerified(user, it.id, { size: 1, sha256: "x" });
  return prepared.sessionId as Id<"uploadSessions">;
}

describe("Convex 統合: 代理提出（提出のポリシーが manager のとき）", () => {
  it("主管は理由を付けて版を出せる。版の一覧に理由が出て、理由が無ければ確定しない", async () => {
    const { cast, workId } = await setup();
    const empty = await prepareUploaded(cast.manager, workId);
    await expect(
      cast.manager.as.mutation(api.submissions.confirm, { sessionId: empty }),
    ).rejects.toThrowError(code("revision_requirements_unmet"));

    const sessionId = await prepareUploaded(cast.manager, workId);
    const { revisionId } = await cast.manager.as.mutation(api.submissions.confirm, {
      sessionId,
      proxyReason: REASON,
    });

    const seen = await cast.reviewer.as.query(api.works.get, { workId });
    expect(seen.submissionPolicy.proxySubmission).toBe("manager");
    const revision = seen.revisions.find((r) => r.id === revisionId)!;
    expect(revision.submittedBy).toBe(cast.manager.id);
    expect(revision.proxyReason).toBe(REASON);

    const manager = await cast.manager.as.query(api.works.get, { workId });
    expect(manager.can).toMatchObject({ submit: false, proxySubmit: true });
    const creator = await cast.creator.as.query(api.works.get, { workId });
    expect(creator.can).toMatchObject({ submit: true, proxySubmit: false });
    const rev = await cast.manager.as.query(api.revisions.get, { revisionId });
    expect(rev.can.void).toBe(true);
  });

  it("版を出した校了者は独立確認が無いと校了できず、校正者の独立確認のあとは校了できる", async () => {
    const { cast, workId } = await setup();
    const sessionId = await prepareUploaded(cast.manager, workId);
    const { revisionId } = await cast.manager.as.mutation(api.submissions.confirm, {
      sessionId,
      proxyReason: REASON,
    });
    const finalize = () =>
      cast.manager.as.mutation(api.approvals.finalize, {
        workId,
        revisionId: revisionId as Id<"revisions">,
      });
    await expect(finalize()).rejects.toThrowError(code("approval_self_approval_not_allowed"));
    const status = await cast.manager.as.query(api.approvals.confirmationStatus, { workId });
    expect(status).toMatchObject({ required: true, requiredForMe: true });
    await cast.reviewer.as.mutation(api.approvals.confirm, {
      revisionId: revisionId as Id<"revisions">,
    });
    expect(await finalize()).toMatchObject({ finalized: true });
  });
});
