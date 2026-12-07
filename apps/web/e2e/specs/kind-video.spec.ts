import { expect, fixture, PROMO_VIDEO, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 種類ごとの紙面: 動画の制作物（種類の登録表へ移す前後で同じに動くこと）
test.describe("動画の制作物", { tag: "@core" }, () => {
  test("動画の版を開くと動画が出て、止めた時点にコメントできる", async ({ app, page }) => {
    await submitFirstRevision(app, PROMO_VIDEO, [fixture("promo.webm")], () => app.videoReady());
    await app.drawer("コメント");

    const track = await page.locator(".vtl__track").boundingBox();
    if (!track) throw new Error("タイムラインが無い");
    await page.mouse.click(track.x + track.width * 0.25, track.y + track.height / 2);
    await page.locator(".vplayer").focus();
    await page.keyboard.press("t");
    await app.send("ここで字幕が切れます。");
    await expect(app.threads()).toHaveCount(1);
    await expect(page.locator(".vtl__mark")).not.toHaveCount(0);
  });
});
