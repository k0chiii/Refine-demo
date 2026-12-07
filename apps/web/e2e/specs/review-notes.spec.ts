import { expect, test } from "../support/app";
import { assignReviewer, reviewerComments, submitFirstRevision } from "../support/scenarios";

// 校正完了・校了に添える一言（計画 R1 2026-12-05。おつかれさま・校了しますをコメントのスレッドに書かない）
test.describe("校正完了・校了の一言", { tag: "@core" }, () => {
  test("校正者が一言を添えて校正完了にすると、制作者の「情報」の校正者の一覧に出る", async ({
    app,
  }) => {
    const { workPath, revisionPath } = await submitFirstRevision(app);
    await assignReviewer(app, workPath);
    const note = "おつかれさまです。表紙の配色だけ見ました";

    await app.signInAs("mock-nogiku-reviewer");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.completeReview(note);
    // 一言はコメントにならない
    await app.drawer("コメント");
    await expect(app.threads()).toHaveCount(0);

    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("情報");
    await expect(app.reviewerNotes()).toHaveText([note]);
  });

  test("校了者が一言を添えて校了すると、校了履歴に出る", async ({ app }) => {
    const { workPath } = await submitFirstRevision(app);
    const note = "おつかれさまでした。校了します";

    await app.signInAs("mock-nogiku-approver");
    await app.go(workPath);
    await app.pdfReady();
    await app.drawer("情報");
    await app.btn("校了を宣言").click();
    await app.finalizeNoteField().fill(note);
    await app.dialog().locator("m3e-button", { hasText: "校了を確定する" }).click();
    await expect(app.dialog()).toHaveCount(0, { timeout: 15_000 });

    const history = app.approvalHistory();
    await expect(history.rows).toHaveCount(1);
    await expect(history.notes).toHaveCount(1);
    await expect(history.notes.first()).toContainText(note);
  });

  test("未解決のコメントが残るとき、一言だけでは校了できない（例外校了の理由にならない）", async ({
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
    // 校了されない（ダイアログが残り、履歴も無い）
    await app.settle();
    await expect(dialog).toBeVisible();
    await expect(app.approvalHistory().rows).toHaveCount(0);

    await dialog.getByLabel("例外校了の理由").fill("団体名は規約で確認済み。次年度の版で直す");
    await confirm.click();
    await expect(dialog).toHaveCount(0, { timeout: 15_000 });
    // 理由と一言は別々に残る
    await expect(app.approvalHistory().rows).toHaveCount(1);
    await expect(app.approvalHistory().notes).toHaveCount(1);
  });
});
