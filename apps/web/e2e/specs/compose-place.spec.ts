import { expect, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// コメントの入力位置（紙面上・サイドパネル）。選ばなければ広い画面はサイドパネル、狭い画面は紙面上（画面下の欄。§101）
test.describe("コメントの入力位置", { tag: "@core" }, () => {
  test("広い画面はサイドパネルが既定で、紙面上に切り替えても書きかけは残り、読み直しても紙面上のまま", async ({
    app,
    page,
  }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await expect(app.composer("drawer")).toHaveCount(1);
    await expect(app.composer("viewer")).toHaveCount(0);
    await app.write("書きかけ");

    await page.locator(".ws__toolbar .ws__more").click();
    await page.getByRole("menuitemradio", { name: "紙面上" }).click();
    await app.settle();
    await expect(app.composer("drawer")).toHaveCount(0);
    await expect(app.composer("viewer")).toHaveCount(1);
    expect(await app.draftText()).toBe("書きかけ");

    await page.reload();
    await app.ready();
    await page.evaluate(() => globalThis.__mf100demo!.ensureSeeded());
    await submitFirstRevision(app);
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await expect(app.composer("viewer")).toHaveCount(1);
    await expect(app.composer("drawer")).toHaveCount(0);
  });

  test.describe("狭い画面", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("紙面上（画面下）が既定で、サイドパネルにするとシートの下で書く", async ({
      app,
      page,
    }) => {
      await submitFirstRevision(app);
      await app.markRect(0.2, 0.2, 0.5, 0.4);
      await expect(app.composer("docked")).toHaveCount(1);
      await app.composer().locator(".rt__content").click();
      await page.keyboard.press("Escape");
      await expect(app.composer()).toHaveCount(0);

      await page.locator(".ws__toolbar .ws__zoom").click();
      await page.getByRole("menuitemradio", { name: "サイドパネル" }).click();
      await app.settle();
      await app.markRect(0.2, 0.2, 0.5, 0.4);
      await expect(app.composer("docked")).toHaveCount(0);
      await expect(page.locator(".ws__sheet .compose-pop--embedded")).toHaveCount(1);
    });
  });
});
