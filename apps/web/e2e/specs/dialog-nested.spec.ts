import { expect, PAMPHLET, test } from "../support/app";

// ダイアログの中の部品（折りたたみなど）を開いて閉じても、ダイアログ自体は閉じない
test.describe("ダイアログの中の部品", { tag: "@core" }, () => {
  test("版の提出で詳細を開いて閉じても、提出のダイアログは開いたまま", async ({ app }) => {
    await app.signInAs("mock-nogiku-creator");
    await app.openWork(PAMPHLET);
    await app.btn("最初の版を提出").click();
    const header = app.dialog().locator('m3e-expansion-panel.checks-details [slot="header"]');
    await header.click();
    await app.settle();
    await header.click();
    await app.settle();
    await expect(app.dialog()).toHaveCount(1);
  });
});
