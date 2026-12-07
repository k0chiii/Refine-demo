import { expect, test } from "../support/app";
import { submitWebLink } from "../support/scenarios";

// Web のライブ表示の校正
test.describe("Web のライブ表示", { tag: "@core" }, () => {
  test("サイトを埋め込めなくても、位置なしでコメントできる", async ({ app, page }) => {
    const { revisionPath } = await submitWebLink(app);
    await app.signInAs("mock-nogiku-reviewer");
    await app.go(revisionPath);
    // デモの URL は埋め込めない（ブリッジが無い）
    await page.locator(".wlive__refused").waitFor();
    await app.drawer("コメント");

    await app.freeComment("全体の配色を確認してください。");

    await expect(app.threads()).toHaveCount(1);
  });
});
