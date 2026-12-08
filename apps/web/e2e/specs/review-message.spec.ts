import { expect, test } from "../support/app";
import { assignReviewer, reviewerComments, submitFirstRevision } from "../support/scenarios";

// 校正完了・校了に添えるメッセージ（あいさつを採否のいる指摘として書かずに済むように）。
// 校正完了のメッセージは位置なしのコメントになる（利用者回答 2026-12-07）。数え方・規則は単体で確かめる
test.describe("校正完了・校了のメッセージ", { tag: "@core" }, () => {
  test("校正者がメッセージを添えて校正を完了すると、位置なしのコメントとして版に残る", async ({
    app,
  }) => {
    const { workPath, revisionPath } = await submitFirstRevision(app);
    await assignReviewer(app, workPath);

    await app.signInAs("mock-nogiku-reviewer");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.completeReview("おつかれさまです。表紙の配色だけ見ました");

    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    await expect(app.threads()).toHaveCount(1);
    await expect(app.pins()).toHaveCount(0);
  });

  test("校了の一言は校了履歴に残る。未解決が残るとき、一言だけでは校了できない", async ({
    app,
  }) => {
    const { workPath, revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "表紙の団体名を確認してください。");

    await app.signInAs("mock-nogiku-approver");
    await app.go(workPath);
    await app.pdfReady();
    await app.drawer("情報");
    await app.btn("校了を宣言").click();
    const dialog = app.dialog();
    const confirm = dialog.locator("m3e-button", { hasText: "校了を確定する" });
    await app.finalizeNoteField().fill("訂正シールで対応するので校了します");
    await confirm.click();
    await app.settle();
    await expect(dialog).toBeVisible();
    await expect(app.approvalHistory().rows).toHaveCount(0);

    await dialog.getByLabel("例外校了の理由").fill("団体名は規約で確認済み。次年度の版で直す");
    await confirm.click();
    await expect(dialog).toHaveCount(0, { timeout: 15_000 });
    await expect(app.approvalHistory().rows).toHaveCount(1);
    await expect(app.approvalHistory().notes).toHaveCount(1);
  });
});
