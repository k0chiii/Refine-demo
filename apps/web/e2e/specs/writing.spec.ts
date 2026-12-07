import { expect, test } from "../support/app";

// 文章エディタ
test.describe("文章を書く", { tag: "@core" }, () => {
  test("行頭の「# 」が見出しになった直後に取り消すと、見出しをやめて打った「# 」が残る", async ({
    app,
    page,
  }) => {
    await app.signInAs("mock-nogiku-creator");
    await app.go("/write");
    await page.locator(".list__headline").first().click();
    await page.waitForURL(/\/write$/);
    const doc = page.locator(".ProseMirror.doc");
    await doc.waitFor();
    await app.settle();
    await doc.click();
    await page.keyboard.press("ControlOrMeta+End");
    await page.keyboard.press("Enter");
    await page.keyboard.type("# ");
    await expect(doc.locator("h1")).toHaveCount(1);

    await page.keyboard.press("ControlOrMeta+z");

    await expect(doc.locator("h1")).toHaveCount(0);
    await expect(doc.locator("p").last()).toHaveText(/^#\s*$/);
  });
});
