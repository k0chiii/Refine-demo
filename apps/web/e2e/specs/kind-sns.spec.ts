import { expect, fixture, INSTAGRAM, test } from "../support/app";

// 種類ごとの紙面: SNS 投稿の制作物（種類の登録表へ移す前後で同じに動くこと）
test.describe("SNS 投稿の制作物", { tag: "@core" }, () => {
  test("投稿の編集から出した版を開くとプレビューが出て、画像の範囲にコメントできる", async ({
    app,
    page,
  }) => {
    await app.signInAs("mock-nogiku-creator");
    await app.openWork(INSTAGRAM);
    await app.btn("投稿を作る").click();
    await page.waitForSelector(".post-edit");
    await page.locator(".post-edit textarea").first().fill("第100回五月祭を開催します。");
    await page.setInputFiles('.post-edit input[type="file"]', [fixture("poster.png")]);
    await page.waitForSelector(".post-image__thumb");
    await app.btn("版として提出").click();
    await app.dialog().locator("m3e-button", { hasText: "アップロードを開始" }).click();
    await app.allVerified();
    await app.confirmRevision(1, () => page.waitForSelector(".sp-figure .sp-ig__slide .sp-marks"));
    await app.drawer("コメント");

    const layer = page.locator(".sp-figure .sp-ig__slide").first().locator(".sp-marks");
    await layer.scrollIntoViewIfNeeded();
    const b = await layer.boundingBox();
    if (!b) throw new Error("投稿の画像が無い");
    await page.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width * 0.6, b.y + b.height * 0.5, { steps: 8 });
    await page.mouse.up();
    await app.send("ロゴが小さいので大きくしてください。");
    await expect(app.threads()).toHaveCount(1);
    await expect(page.locator(".sp-figure .sp-mark--rect")).toHaveCount(1);
  });
});
