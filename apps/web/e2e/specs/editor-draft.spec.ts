import { expect, fixture, PAMPHLET, test } from "../support/app";
import { submitFirstRevision, submitNextRevision } from "../support/scenarios";

// 紙面の書きかけのコメントが残る操作・消える操作（Editor の状態の持ち主を分ける前後で同じに動くこと）
test.describe("書きかけのコメント", { tag: "@core" }, () => {
  test("Esc は書きかけのある投稿欄を残し、空の投稿欄を閉じる", async ({ app, page }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");

    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await app.write("書きかけ");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await app.settle();
    expect(await app.draftText()).toBe("書きかけ");

    await app.write("");
    await page.locator(".viewer__stage").focus();
    await page.keyboard.press("Escape");
    await expect(page.locator(".compose-pop")).toHaveCount(0);

    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await page.locator(".viewer__stage").focus();
    await page.keyboard.press("Escape");
    await expect(page.locator(".compose-pop")).toHaveCount(0);
  });

  test("ほかのスレッドを選んでも開いても書きかけは残り、書いてもスレッドを開いてもビューアは作り直されない", async ({
    app,
  }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.freeComment("一つ目");
    await app.freeComment("二つ目");
    await expect(app.threads()).toHaveCount(2);

    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await app.rememberViewer();
    await app.write("書きかけ");
    expect(await app.sameViewer()).toBe(true);

    await app.threads().nth(0).locator(".thread__body").first().click();
    await app.settle();
    expect(await app.draftText()).toBe("書きかけ");

    const panel = await app.openPanel(app.threads().nth(1));
    expect(await app.draftText()).toBe("書きかけ");
    await app.closePanel(panel);
    expect(await app.draftText()).toBe("書きかけ");
    expect(await app.sameViewer()).toBe(true);
  });

  test("狭い画面との境をまたいで画面の幅を変えても書きかけは残る", async ({ app, page }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await app.write("書きかけ");

    await page.setViewportSize({ width: 500, height: 900 });
    await app.settle();
    expect(await app.draftText()).toBe("書きかけ");
    await page.setViewportSize({ width: 1440, height: 900 });
    await app.settle();
    expect(await app.draftText()).toBe("書きかけ");
  });

  test("添付を切り替えると書きかけは消え、次の投稿欄は空から始まる", async ({ app, page }) => {
    await submitFirstRevision(app, PAMPHLET, [fixture("sample.pdf"), fixture("poster.png")]);
    await app.drawer("コメント");
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await app.write("書きかけ");

    await app.pickArtifact("poster.png");
    await page.waitForSelector(".viewer__page img");
    await expect(page.locator(".compose-pop")).toHaveCount(0);
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    expect(await app.draftText()).toBe("");
  });

  test("版を切り替えると投稿欄は消え、戻って次に開いた投稿欄には書いた文字が残っている", async ({
    app,
    page,
  }) => {
    const { revisionPath } = await submitFirstRevision(app);
    const second = await submitNextRevision(app, 2);
    await app.drawer("コメント");
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    await app.write("第2版の書きかけ");

    await app.go(revisionPath);
    await app.pdfReady();
    await expect(page.locator(".compose-pop")).toHaveCount(0);

    // いまの振る舞い: 版を替えても書いた文字（投稿欄の保管場所）は消さない
    await app.go(second);
    await app.pdfReady();
    await app.markRect(0.2, 0.2, 0.5, 0.4);
    expect(await app.draftText()).toBe("第2版の書きかけ");
  });
});
