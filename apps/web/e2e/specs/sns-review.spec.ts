import { expect, test } from "../support/app";
import { submitSnsPost } from "../support/scenarios";

// SNS 投稿の校正画面
test.describe("SNS 投稿の校正", { tag: "@core" }, () => {
  test("画像ごとの表示に切り替えたあと、投稿のプレビューに戻れる", async ({ app, page }) => {
    await submitSnsPost(app);
    const more = page.locator(".ws__more");
    const items = page.locator("#viewer-more-menu m3e-menu-item-radio");
    const preview = page.locator(".post-preview");
    await expect(preview).toHaveCount(1);

    // 添付の並びから画像を選ぶ
    await more.click();
    await app.settle();
    await items.filter({ hasText: ".png" }).first().click();
    await app.settle();
    await expect(preview).toHaveCount(0);

    // 投稿のプレビューに戻す
    await more.click();
    await app.settle();
    await page
      .locator("#viewer-more-menu")
      .getByRole("menuitemradio", { name: "投稿プレビュー" })
      .click();
    await app.settle();
    await expect(preview).toHaveCount(1);
  });
});
