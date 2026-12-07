import { expect, test } from "../support/app";
import { reviewerComments, submitFirstRevision } from "../support/scenarios";

// 通知は主題（スレッド → 版 → 制作物）ごとに 1 項目。既読も主題ごと
test.describe("通知の主題", { tag: "@core" }, () => {
  test("スレッドごとに件数つきの 1 項目。スレッドを開くとその項目だけ既読になり、未読に戻せる", async ({
    app,
    page,
  }) => {
    const { revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "凡例の文字の大きさを確認してください。");
    await app.freeComment("表の罫線の太さを確認してください。");
    const threadA = () => app.threads().filter({ hasText: "凡例" });
    const threadB = () => app.threads().filter({ hasText: "罫線" });

    // 制作者がスレッド A に 3 回、B に 1 回返信する（校正者に返信の通知が 4 件）
    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    let panel = await app.openPanel(threadA());
    for (let i = 1; i <= 3; i++) await app.replyInPanel(panel, `${i} 回目の返信。`);
    await app.closePanel(panel);
    panel = await app.openPanel(threadB());
    await app.replyInPanel(panel, "直しました。");

    await app.signInAs("mock-nogiku-reviewer");
    const menu = page.locator("#notif-menu");
    const a = menu.locator('.notif[data-count="3"]');
    const b = menu.locator('.notif[data-count="1"]');
    const openBell = async () => {
      await page.locator('.bell m3e-icon-button[aria-label^="通知"]').click();
      await menu.locator(".notif").first().waitFor();
      await app.settle();
    };
    await app.go("/check");
    await openBell();
    await expect(menu.locator(".notif")).toHaveCount(2);
    await expect(a).toHaveClass(/notif--unread/);
    await expect(b).toHaveClass(/notif--unread/);
    await page.keyboard.press("Escape");

    // ベルを通らずにスレッド A を開くと、A の通知はまとめて既読。B は未読のまま
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    await app.openPanel(threadA());
    await openBell();
    await expect(a).not.toHaveClass(/notif--unread/);
    await expect(menu.locator(".notif--unread")).toHaveCount(1);

    // 未読に戻す: 項目がまた未読（項目は増えない）
    await a.locator(".notif-row__read").click();
    await expect(a).toHaveClass(/notif--unread/);
    await expect(menu.locator(".notif")).toHaveCount(2);

    // ベルから B を開くと、B のスレッドが開いて B が既読になる
    await b.click();
    await expect(app.page.locator(".thread-panel")).toContainText("罫線");
    await openBell();
    await expect(b).not.toHaveClass(/notif--unread/);
    await expect(a).toHaveClass(/notif--unread/);
  });
});
