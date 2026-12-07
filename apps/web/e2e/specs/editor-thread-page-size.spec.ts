import { expect, fixture, POSTER, PROMO_VIDEO, test, type App } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 利用者の指摘「コメントのスレッドを開くと絵が縮み、閉じると戻る」: 開く前・開いている間・閉じた後で紙面の大きさが同じ
async function sameSizeAcrossThread(app: App) {
  await app.drawer("コメント");
  await app.freeComment("一つ目");
  await app.settle();
  const before = await app.paperSize();
  expect(before.width).toBeGreaterThan(0);

  await app.openPanel(app.threads().first());
  await app.settle();
  expect(await app.paperSize()).toEqual(before);

  await app.closePanel();
  expect(await app.paperSize()).toEqual(before);
}

test.describe("スレッドを開いても紙面の大きさは変わらない", { tag: "@core" }, () => {
  test("PDF", async ({ app }) => {
    await submitFirstRevision(app);
    await sameSizeAcrossThread(app);
  });

  test("画像", async ({ app }) => {
    await submitFirstRevision(app, POSTER, [fixture("poster.png")], () => app.imageReady());
    await sameSizeAcrossThread(app);
  });

  test("動画", async ({ app }) => {
    await submitFirstRevision(app, PROMO_VIDEO, [fixture("promo.webm")], () => app.videoReady());
    await sameSizeAcrossThread(app);
  });
});
