import { expect, FIGMA_SCREENS, test } from "../support/app";

// 種類ごとの紙面: Figma の制作物（種類の登録表へ移す前後で同じに動くこと）
test.describe("Figma の制作物", { tag: "@core" }, () => {
  test("フレームの URL で出した版は取り込んだ画像と埋め込みで開け、それぞれにコメントできる", async ({
    app,
    page,
  }) => {
    const frame = "https://www.figma.com/design/AbCdEfGhIjKl/MF100-Web?node-id=12-34";
    await app.signInAs("mock-nogiku-creator");
    await app.openWork(FIGMA_SCREENS);
    await app.btn("最初の版を提出").click();
    const urls = 'm3e-dialog[open] textarea[placeholder^="https://www.figma.com"]';
    await page.waitForSelector(urls);
    await page.fill("m3e-dialog[open] textarea >> nth=1", "初稿。");
    await page.fill(urls, frame);
    await app.dialog().locator("m3e-button", { hasText: "提出する" }).click();
    await page.waitForURL(/\/v\/1$/, { timeout: 30_000 });
    await app.imageReady();
    await expect(page.locator(".origin-bar")).toBeVisible();
    await app.drawer("コメント");

    await app.commentOnRect(0.3, 0.2, 0.7, 0.3, "帯の色を合わせてください。");
    await expect(app.threads()).toHaveCount(1);
    await expect(page.locator(".viewer__overlay [data-anchor]")).not.toHaveCount(0);

    await app.pickArtifact(`Figma: ${frame}`);
    await page.waitForSelector(".figma-embed__iframe");
    await app.btn("このフレームにコメント").click();
    await app.send("このフレームの余白を見直してください。");
    await expect(app.threads()).toHaveCount(2);
    await expect(app.threads().locator(".thread__link")).toHaveCount(1);
  });
});
