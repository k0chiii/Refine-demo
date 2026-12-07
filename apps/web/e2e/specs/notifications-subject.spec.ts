import { expect, test } from "../support/app";
import { reviewerComments, submitFirstRevision } from "../support/scenarios";

// 通知は主題（スレッド → 版 → 制作物）ごとに 1 項目。既読も主題ごと
test.describe("通知の主題", { tag: "@core" }, () => {
  test("同じスレッドへの返信は件数つきの 1 項目。スレッドを開くと既読、未読に戻す・未読のみも使える", async ({
    app,
    page,
  }) => {
    test.setTimeout(240_000);
    const { revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "凡例の文字の大きさを確認してください。");
    await app.freeComment("見出しの書体を確認してください。");
    const threadA = () => app.threads().filter({ hasText: "凡例" });
    const threadB = () => app.threads().filter({ hasText: "見出し" });

    // 制作者がスレッド A に 3 回、B に 1 回返信する（校正者に返信の通知が A 3 件・B 1 件）
    await app.signInAs("mock-nogiku-creator");
    for (const [thread, n] of [
      [threadA, 3],
      [threadB, 1],
    ] as const) {
      await app.go(revisionPath);
      await app.pdfReady();
      await app.drawer("コメント");
      await app.openPanel(thread());
      for (let i = 1; i <= n; i++) await app.reply(`${i} 回目の返信。`);
      // スレッドは一覧に重なるので、次のスレッドのカードを押す前に一覧へ戻る（同じ版へ移ってもパネルは開いたまま）
      await app.closePanel();
    }

    await app.signInAs("mock-nogiku-reviewer");
    let bell = await app.openNotifications();
    await expect(bell.withCount(3)).toHaveCount(1);
    await expect(bell.withCount(3)).toHaveClass(/notif--unread/);
    await expect(bell.unread).toHaveCount(2);
    await bell.close();

    // ベルを通らずにスレッド A を開くと、A の通知はまとめて既読
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    await app.openPanel(threadA());
    bell = await app.openNotifications();
    await expect(bell.withCount(3)).not.toHaveClass(/notif--unread/);
    await expect(bell.unread).toHaveCount(1);

    // 未読のみ: 既読の A は出ない。戻すと出る
    const all = await bell.items.count();
    await bell.unreadOnly.click();
    await expect(bell.items).toHaveCount(1);
    await expect(bell.withCount(3)).toHaveCount(0);
    await bell.unreadOnly.click();
    await expect(bell.items).toHaveCount(all);

    // 未読に戻す: A がまた未読（項目は増えない）
    await bell.undoWithCount(3).click();
    await expect(bell.withCount(3)).toHaveClass(/notif--unread/);
    await expect(bell.unread).toHaveCount(2);
    await expect(bell.items).toHaveCount(all);
    await bell.close();

    // compact（ボトムシート）でも同じ操作ができる。compact の校正画面にはベルが無いので、校正の一覧から開く
    await page.setViewportSize({ width: 390, height: 844 });
    await app.go("/check");
    bell = await app.openNotifications();
    await expect(bell.withCount(3)).toHaveCount(1);
    await bell.withCount(3).click();
    await page.waitForURL(/\/revisions\/|\/works\//);
    await app.go("/check");
    bell = await app.openNotifications();
    await expect(bell.withCount(3)).not.toHaveClass(/notif--unread/);
    await bell.unreadOnly.click();
    await expect(bell.withCount(3)).toHaveCount(0);
    await expect(bell.items).toHaveCount(1);
    await bell.unreadOnly.click();
    await expect(bell.items).toHaveCount(all);
    await bell.undoWithCount(3).click();
    await expect(bell.withCount(3)).toHaveClass(/notif--unread/);
    await expect(bell.unread).toHaveCount(2);
  });
});
