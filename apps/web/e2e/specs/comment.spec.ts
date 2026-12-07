import { expect, test } from "../support/app";
import { assignReviewer, reviewerComments, submitFirstRevision } from "../support/scenarios";

// 旧 screenshots.mjs の 08（紙面にコメント）
test.describe("紙面へのコメント", { tag: "@smoke" }, () => {
  test("校正者が「校正」の行から開き、なぞってコメント・位置なしのコメントを付けられる", async ({
    app,
    page,
  }) => {
    const { workPath } = await submitFirstRevision(app);
    await assignReviewer(app, workPath);

    await app.signInAs("mock-nogiku-reviewer");
    await app.go("/check");
    await page.locator("m3e-list-action", { hasText: "MF100 公式パンフレット" }).first().click();
    await page.waitForURL(/\/works\//);
    await app.pdfReady();
    await app.drawer("コメント");

    await app.commentOnRect(0.15, 0.12, 0.6, 0.22, "団体名の表記が規約と違います。");
    await expect(app.threads()).toHaveCount(1);
    // なぞったコメントは紙面に印が出る
    await expect(page.locator(".viewer__overlay [data-anchor]")).not.toHaveCount(0);

    await app.freeComment("凡例の文字が小さく、印刷時に読めない可能性があります。");
    await expect(app.threads()).toHaveCount(2);
    await expect(app.threads().filter({ hasText: "凡例の文字が小さく" })).toHaveCount(1);
  });
});

// 返信の訂正・削除（§5.2-9 内容修正は編集履歴を残す。返信もコメントと同じ規則）
test.describe("返信の訂正と削除", { tag: "@core" }, () => {
  test("自分の返信は訂正でき訂正済みの印が付く。人の返信は操作できない。自分の返信は削除できる", async ({
    app,
  }) => {
    const { revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "凡例の文字が小さく、印刷時に読めません。");
    let panel = await app.openPanel(app.threads().first());
    await app.replyIn(panel, "表紙の団体名も確認します。");

    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    panel = await app.openPanel(app.threads().first());
    await app.replyIn(panel, "文字を大きくしまs");
    const [theirs, mine] = [app.replyItems(panel).nth(0), app.replyItems(panel).nth(1)];
    // 人の返信には操作が無い（自分の返信には有る）
    await expect(app.replyMenuButton(mine)).toHaveCount(1);
    await expect(app.replyMenuButton(theirs)).toHaveCount(0);

    await app.editReply(mine, "文字を大きくします");
    await expect(mine).toContainText("文字を大きくします");
    await expect(app.editedMarks(mine)).toHaveCount(1);
    await expect(app.editedMarks(theirs)).toHaveCount(0);

    await app.deleteReply(mine);
    await expect(app.replyItems(panel)).toHaveCount(1);
  });
});
