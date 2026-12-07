import { expect, SITE, test } from "../support/app";

// 種類ごとの紙面: Web の制作物（種類の登録表へ移す前後で同じに動くこと）
test.describe("Web の制作物", { tag: "@core" }, () => {
  test("サイトの URL で出した版を開くとライブ表示が出て、長押しした要素にコメントできる", async ({
    app,
    page,
  }) => {
    await app.signInAs("mock-nogiku-creator");
    await app.openWork(SITE);
    await app.btn("最初の版を提出").click();
    await page.waitForSelector('m3e-dialog[open] input[type="url"]');
    await page.fill("m3e-dialog[open] textarea >> nth=0", "初稿。");
    const origin = new URL(page.url()).origin;
    await page.fill('m3e-dialog[open] input[type="url"]', `${origin}/demo-site/index.html`);
    await app.dialog().locator("m3e-button", { hasText: "提出する" }).click();
    await page.waitForURL(/\/v\/1$/, { timeout: 15_000 });
    await page.waitForSelector(".wlive__marks", { timeout: 15_000 });
    await app.drawer("コメント");

    // サイトの中の要素を長押しする（ライブ表示の iframe の中のポインタ操作）
    await page
      .frameLocator(".wlive__frame")
      .locator("#events h2")
      .first()
      .evaluate(async (el) => {
        el.scrollIntoView({ block: "center" });
        const r = el.getBoundingClientRect();
        const at = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
        const fire = (type: string) =>
          el.dispatchEvent(
            new PointerEvent(type, {
              ...at,
              button: 0,
              bubbles: true,
              cancelable: true,
              pointerId: 1,
            }),
          );
        fire("pointerdown");
        await new Promise((r) => setTimeout(r, 700));
        fire("pointerup");
      });
    await app.send("見出しを揃えてください。");
    await expect(app.threads()).toHaveCount(1);
    await expect(page.locator(".wlive__marks .anchor-pin")).toHaveCount(1);
  });
});
