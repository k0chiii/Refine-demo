import { expect, fixture, PROMO_VIDEO, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// コメントの入力位置（端末ごとの設定）: 紙面上（選んだ位置のそば。既定）とサイドパネル（コメントの一覧の上）
test.describe("コメントの入力位置", { tag: "@core" }, () => {
  test("サイドパネルにすると、位置を選べば閉じていた一覧が開いてその上に投稿欄が出る。書きかけのまま設定を変えても投稿欄は 1 つで文字は残り、コメントは選んだ位置に付く", async ({
    app,
    page,
  }) => {
    await submitFirstRevision(app);
    await app.closeDrawer();
    await app.composeAt("pane");

    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await expect(page.locator(".drawer")).toBeVisible();
    expect(await app.composerPlace()).toBe("pane");
    const picked = await app.markBox(".anchor-draft");
    expect(picked).toMatchObject({ x: 0.2, y: 0.2 });
    await app.write("書きかけ");

    await app.composeAt("page");
    await expect(app.composers()).toHaveCount(1);
    expect(await app.composerPlace()).toBe("page");
    expect(await app.draftText()).toBe("書きかけ");
    await app.composeAt("pane");
    await expect(app.composers()).toHaveCount(1);
    expect(await app.composerPlace()).toBe("pane");
    expect(await app.draftText()).toBe("書きかけ");
    expect(await app.markBox(".anchor-draft")).toEqual(picked);

    await app.send("書きかけ");
    await expect(app.threads()).toHaveCount(1);
    expect(await app.markBox(".anchor-rect")).toEqual(picked);
  });

  test("サイドパネルにした入力位置は読み直しても残る", async ({ app }) => {
    await submitFirstRevision(app);
    await app.composeAt("pane");

    await app.start();
    await submitFirstRevision(app);
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    expect(await app.composerPlace()).toBe("pane");
  });

  test("狭い画面でもサイドパネルにすると、位置を選べばシートが開いて一覧の上に投稿欄が出て、投稿できる", async ({
    app,
    page,
  }) => {
    await submitFirstRevision(app);
    await page.setViewportSize({ width: 390, height: 844 });
    await app.settle();
    await app.composeAt("pane");

    await app.markRect(0.2, 0.2, 0.6, 0.3);
    await expect(page.locator("m3e-bottom-sheet.ws__sheet[open]")).toHaveCount(1);
    expect(await app.composerPlace()).toBe("pane");
    await expect(page.locator(".anchor-draft")).toHaveCount(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);

    await app.send("余白を広げてください。");
    await expect(app.threads()).toHaveCount(1);
  });

  for (const where of ["page", "pane"] as const) {
    test(`キーボードだけで位置を選び、書いて、投稿できる（${where}）`, async ({ app, page }) => {
      await submitFirstRevision(app, PROMO_VIDEO, [fixture("promo.webm")], () => app.videoReady());
      await app.drawer("コメント");
      await app.composeAt(where);

      await page.locator(".vplayer").focus();
      await page.keyboard.press("c");
      await expect(page.locator(".compose-pop .rt__content")).toBeFocused();
      expect(await app.composerPlace()).toBe(where);
      await page.keyboard.type("ここで字幕が切れます。");
      await page.keyboard.press("ControlOrMeta+Enter");
      await expect(app.composers()).toHaveCount(0);
      await expect(app.threads()).toHaveCount(1);
      await expect(page.locator(".vplayer")).toBeFocused();
    });
  }
});
