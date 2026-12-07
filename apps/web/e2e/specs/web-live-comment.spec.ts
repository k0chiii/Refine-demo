import { expect, test } from "../support/app";
import { submitWebLink } from "../support/scenarios";

// Web のライブ表示の校正。839px 以下の幅では、位置なしの投稿欄を画面の枠の中の層に出す
test.describe("Web のライブ表示", { tag: "@core" }, () => {
  test("サイトを埋め込めなくても、位置なしでコメントできる", async ({ app, page }) => {
    const { revisionPath } = await submitWebLink(app);
    await app.signInAs("mock-nogiku-reviewer");
    await page.setViewportSize({ width: 800, height: 900 });
    await app.go(revisionPath);
    // デモの URL は埋め込めない（ブリッジが無い）
    await page.locator(".wlive__refused").waitFor();
    await page
      .locator("m3e-toolbar.ws__toolbar")
      .getByRole("button", { name: /^コメント（/ })
      .click();
    await page.getByRole("button", { name: "全体へのコメント" }).click();
    await app.send("全体の配色を確認してください。");

    await expect(app.threads().filter({ hasText: "全体の配色を確認してください。" })).toHaveCount(
      1,
    );
  });
});
