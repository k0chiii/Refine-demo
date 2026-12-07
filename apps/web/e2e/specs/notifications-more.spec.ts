import { expect, test } from "../support/app";
import { reviewerComments, submitFirstRevision } from "../support/scenarios";

// 通知のベル: 新しい 20 件より古い通知
test.describe("通知の続き", { tag: "@core" }, () => {
  test("新しい 20 件より古い通知も続きを表示で読め、古い未読が残る間はすべて既読にできる", async ({
    app,
    page,
  }) => {
    test.setTimeout(240_000);
    const { revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "1 件目の指摘。");
    for (let i = 2; i <= 21; i++) await app.freeComment(`${i} 件目の指摘。`);

    await app.signInAs("mock-nogiku-creator");
    const bell = page.locator('.bell m3e-icon-button[aria-label^="通知"]');
    const items = page.locator("#notif-menu .notif");
    const unreadItems = page.locator("#notif-menu .notif--unread");
    const markAll = page.locator("#notif-menu m3e-menu-item:not(.notif, .notif__undo)");
    const more = page.locator("#notif-menu .notif__more m3e-button");

    // 新しい 20 件を開いて既読にする（いちばん古い 1 件だけ未読で残る）
    for (let i = 0; i < 20; i++) {
      await bell.click();
      await app.settle();
      await unreadItems.first().click();
      await page.waitForURL(/\/revisions\/|\/works\//);
      await app.settle();
    }
    await bell.click();
    await app.settle();
    await expect(items).toHaveCount(20);
    await expect(unreadItems).toHaveCount(0);
    // 出ている 20 件はすべて既読でも、古い未読があるので「すべて既読」は出たまま
    await expect(markAll).toHaveCount(1);

    await more.click();
    await expect(items).toHaveCount(21);
    await expect(unreadItems).toHaveCount(1);
  });
});
