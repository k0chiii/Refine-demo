import { expect, test } from "../support/app";
import { reviewerComments, submitFirstRevision } from "../support/scenarios";

// 通知のベルは新しい 20 件だけを出す。それより古い未読が残っているあいだは「すべて既読にする」を出す
test.describe("通知のすべて既読", { tag: "@core" }, () => {
  test("出ている 20 件がすべて既読でも、古い未読が残っていればすべて既読にできる", async ({
    app,
    page,
  }) => {
    test.setTimeout(240_000);
    const { revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "1 件目の指摘。");
    for (let i = 2; i <= 21; i++) await app.freeComment(`${i} 件目の指摘。`);

    await app.signInAs("mock-nogiku-creator");
    await page.locator('.bell m3e-icon-button[aria-label^="通知"]').click();
    const menu = page.locator("#notif-menu");
    await expect(menu.locator(".notif")).toHaveCount(20);
    // 出ている 20 件を行の ✓ で既読にする（いちばん古い 1 件だけ未読で残る）
    for (let left = 19; left >= 0; left--) {
      await menu.locator(".notif--unread .notif-row__read").first().click();
      await expect(menu.locator(".notif--unread")).toHaveCount(left);
    }
    await expect(menu.locator(".notif--unread")).toHaveCount(0);
    await expect(page.locator('.bell m3e-icon-button[aria-label="通知（未読 1 件）"]')).toHaveCount(
      1,
    );

    const markAll = menu.locator("m3e-menu-item:not(.notif)", { hasText: "すべて既読にする" });
    await expect(markAll).toHaveCount(1);
    await markAll.click();
    await expect(page.locator('.bell m3e-icon-button[aria-label="通知"]')).toHaveCount(1);
  });
});
