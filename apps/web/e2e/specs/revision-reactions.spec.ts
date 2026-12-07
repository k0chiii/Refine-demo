import { expect, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 版へのリアクション（計画 R1 2026-12-05。「見ました」をコメントのスレッドに書かずに済むように）。
// 無効化した版に付けられないことは単体（domain・application・Convex）で確かめる
test.describe("版へのリアクション", { tag: "@core" }, () => {
  test("見られる人が版にリアクションを付け、ほかの人にも見える。校了後も付けられる", async ({
    app,
  }) => {
    const { workPath, revisionPath } = await submitFirstRevision(app);

    await app.signInAs("mock-nogiku-reviewer");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("情報");
    await app.reactToRevision(0);

    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("情報");
    const { chips } = app.revisionReactions();
    await expect(chips).toHaveCount(1);
    // 同じ絵文字を押すと自分も付く（チップは増えない）。もう一度押すと外れる
    await chips.first().click();
    await app.settle();
    await expect(chips).toHaveCount(1);
    await chips.first().click();
    await app.settle();
    await expect(chips).toHaveCount(1);
    await app.reactToRevision(3);
    await expect(chips).toHaveCount(2);

    // 校了した後も付けられる
    await app.signInAs("mock-nogiku-approver");
    await app.go(workPath);
    await app.pdfReady();
    await app.drawer("情報");
    await app.btn("校了を宣言").click();
    await app.dialog().locator("m3e-button", { hasText: "校了を確定する" }).click();
    await expect(app.dialog()).toHaveCount(0, { timeout: 15_000 });
    await expect(app.approvalHistory().rows).toHaveCount(1);
    await app.reactToRevision(4);
    await expect(app.revisionReactions().chips).toHaveCount(3);
  });
});
