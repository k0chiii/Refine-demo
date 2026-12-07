import { expect, test } from "../support/app";
import { reviewerComments, submitFirstRevision } from "../support/scenarios";

// 通知は主題（スレッド → 版 → 制作物）ごとに 1 項目。既読も主題ごと
test.describe("通知の主題", { tag: "@core" }, () => {
  test("同じスレッドへの返信は件数つきの 1 項目。スレッドを開くと既読になり、未読に戻せる", async ({
    app,
    page,
  }) => {
    test.setTimeout(240_000);
    const { revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "凡例の文字の大きさを確認してください。");
    const threadA = () => app.threads().filter({ hasText: "凡例" });

    // 制作者がスレッドに 3 回返信する（校正者に返信の通知が 3 件）
    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    const panel = await app.openPanel(threadA());
    for (let i = 1; i <= 3; i++) await app.replyInPanel(panel, `${i} 回目の返信。`);

    await app.signInAs("mock-nogiku-reviewer");
    const menu = page.locator("#notif-menu");
    const a = menu.locator('.notif[data-count="3"]');
    const openBell = async () => {
      await page.locator('.bell m3e-icon-button[aria-label^="通知"]').click();
      await menu.locator(".notif").first().waitFor();
      await app.settle();
    };
    await app.go("/check");
    await openBell();
    await expect(a).toHaveCount(1);
    await expect(a).toHaveClass(/notif--unread/);
    await expect(menu.locator(".notif")).toHaveCount(1);
    await page.keyboard.press("Escape");

    // ベルを通らずにスレッドを開くと、そのスレッドの通知はまとめて既読
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    await app.openPanel(threadA());
    await openBell();
    await expect(a).not.toHaveClass(/notif--unread/);
    await expect(menu.locator(".notif--unread")).toHaveCount(0);

    // 未読に戻す: 項目がまた未読（項目は増えない）
    await a.locator(".notif-row__read").click();
    await expect(a).toHaveClass(/notif--unread/);
    await expect(menu.locator(".notif")).toHaveCount(1);
  });
});
