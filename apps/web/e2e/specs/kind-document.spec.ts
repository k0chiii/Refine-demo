import { expect, LONG_TITLE, test } from "../support/app";
import { changeMediaType } from "../support/scenarios";

// 種類ごとの紙面: 文章の制作物（種類の登録表へ移す前後で同じに動くこと）。シードに無いので媒体を選び直して作る
test.describe("文章の制作物", { tag: "@core" }, () => {
  test("文章エディタで書いて出した版を開くと文章が出て、選んだ文字にコメントできる", async ({
    app,
    page,
  }) => {
    await changeMediaType(app, LONG_TITLE, "文章");
    await app.signInAs("mock-nogiku-creator");
    await app.openWork(LONG_TITLE);
    await app.btn("文章を書く").click();
    await page.waitForSelector(".doc[contenteditable=true]");
    await page.click(".doc");
    await page.keyboard.type("今年のテーマは百花繚乱です。");
    await page.waitForSelector(".write__status--saved");
    await app.btn("版として提出").click();
    await page.fill("m3e-dialog[open] textarea >> nth=0", "初稿。");
    await app.dialog().locator("m3e-button", { hasText: "アップロードを開始" }).click();
    await app.allVerified();
    await app.confirmRevision(1, () => page.waitForSelector(".rich-viewer__page .doc"));
    await app.drawer("コメント");

    await app.commentOnText("百花繚乱", "テーマ名にふりがなを付けてください。");
    await expect(app.threads()).toHaveCount(1);
    await expect(page.locator(".rich-viewer__page .text-anchor")).toHaveCount(1);
  });
});
