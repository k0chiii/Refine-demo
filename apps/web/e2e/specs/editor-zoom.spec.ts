import { expect, fixture, PAMPHLET, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 紙面の倍率とスクロール位置（Editor の状態の持ち主を分ける前後で同じに動くこと）
test.describe("紙面の倍率", { tag: "@core" }, () => {
  test("ツールバーとキーボードで拡大してスクロールしたあとコメントしても、倍率とスクロール位置はそのまま", async ({
    app,
    page,
  }) => {
    await submitFirstRevision(app, PAMPHLET, [fixture("compare-v1.pdf")]);
    await app.drawer("コメント");
    const start = await app.editorGeometry();

    const zoomIn = page.locator('.ws__toolbar m3e-icon-button[aria-label="拡大"]');
    await zoomIn.click();
    await expect
      .poll(async () => (await app.editorGeometry()).paperWidth!)
      .toBeGreaterThan(start.paperWidth!);
    const clicked = await app.editorGeometry();
    await zoomIn.focus();
    await page.keyboard.press("Enter");
    await expect
      .poll(async () => (await app.editorGeometry()).paperWidth!)
      .toBeGreaterThan(clicked.paperWidth!);
    await app.settle();

    await page.locator(".viewer__stage").evaluate((s) => {
      s.scrollTop = 300;
      s.scrollLeft = 100;
    });
    await expect.poll(async () => (await app.editorGeometry()).scrollTop).toBe(300);
    const zoomed = await app.editorGeometry();

    await app.commentOnRect(0.3, 0.3, 0.4, 0.35, "倍率を変えたままのコメント");
    await expect(app.threads()).toHaveCount(1);
    await app.settle();
    expect(await app.editorGeometry()).toEqual(zoomed);
  });
});
