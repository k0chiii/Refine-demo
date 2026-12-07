import { expect, fixture, POSTER, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 種類ごとの紙面: 画像の制作物（種類の登録表へ移す前後で同じに動くこと）
test.describe("画像の制作物", { tag: "@core" }, () => {
  test("画像の版を開くと画像が描かれ、なぞった範囲にコメントできる", async ({ app, page }) => {
    await submitFirstRevision(app, POSTER, [fixture("poster.png")], () => app.imageReady());
    await app.drawer("コメント");

    await app.commentOnRect(0.2, 0.2, 0.6, 0.5, "ロゴを大きくしてください。");
    await expect(app.threads()).toHaveCount(1);
    await expect(page.locator(".viewer__overlay [data-anchor]")).not.toHaveCount(0);
  });
});
