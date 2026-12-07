import { expect, test, type Locator } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

/** SVG の塗りの不透明度（color-mix の結果を読む） */
const fillAlpha = (el: Locator) =>
  el.evaluate((n) => {
    const c = getComputedStyle(n).fill;
    const m = /\/\s*([\d.]+)\s*\)$/.exec(c) ?? /rgba\([^)]*,\s*([\d.]+)\)$/.exec(c);
    return m ? Number(m[1]) : 1;
  });

// 紙面の範囲コメントの印
test.describe("範囲の印", { tag: "@core" }, () => {
  test("選んでいない範囲は地が薄く下の絵柄が見え、選んだ範囲はそれより濃い", async ({
    app,
    page,
  }) => {
    const { revisionPath } = await submitFirstRevision(app);
    await app.signInAs("mock-nogiku-reviewer");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    await app.commentOnRect(0.1, 0.1, 0.4, 0.3, "見出しの位置を確認してください。");
    await app.commentOnRect(0.5, 0.5, 0.8, 0.7, "写真の明るさを確認してください。");
    await app.threads().first().click();
    await app.settle();

    const resting = page.locator(".anchor-rect:not(.anchor-rect--active)").first();
    const active = page.locator(".anchor-rect--active").first();
    await expect(active).toHaveCount(1);
    const r = await fillAlpha(resting);
    expect(r).toBeLessThanOrEqual(0.08);
    expect(await fillAlpha(active)).toBeGreaterThan(r);
  });
});
