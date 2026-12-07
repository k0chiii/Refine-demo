import { expect, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 校正画面のスレッドのパネル: 開いても閉じても引き出しの幅と紙面の大きさは変わらない（利用者の指摘「スレッドを開くと絵が縮む」）
test.describe("スレッドを開いたときの引き出し", { tag: "@core" }, () => {
  test("広い画面でスレッドを開いても閉じても引き出しの幅と紙面の大きさは変わらず、スレッドは一覧に重なる。戻る・Esc で一覧へ戻り、フォーカスは開いたカードへ戻る", async ({
    app,
    page,
  }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.freeComment("一つ目");
    const before = await app.editorGeometry();
    await app.rememberViewer();
    const card = app.threads().first();
    const [id] = await app.threadIds();

    const panel = await app.openPanel(card);
    await expect(panel).toBeFocused();
    await expect(app.threadList()).toBeHidden();
    await app.settle();
    expect(await app.editorGeometry()).toEqual(before);

    await app.closePanel();
    expect(await app.focusedThreadCard()).toBe(id);
    expect(await app.editorGeometry()).toEqual(before);

    await app.openPanel(card);
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    expect(await app.focusedThreadCard()).toBe(id);
    await app.settle();
    expect(await app.editorGeometry()).toEqual(before);
    expect(await app.sameViewer()).toBe(true);
  });

  test("スレッドが一覧の隣に並ぶのは利用者が引き出しをその幅まで広げたときだけで、開いても閉じても幅と紙面は変わらない", async ({
    app,
  }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.freeComment("一つ目");
    await app.resizeDrawer(760);
    await app.settle();
    const before = await app.editorGeometry();
    expect(before.drawerWidth).toBe(760);

    const panel = await app.openPanel(app.threads().first());
    await expect(app.threadList()).toBeVisible();
    await expect(panel).toBeVisible();
    await app.settle();
    expect(await app.editorGeometry()).toEqual(before);

    await app.closePanel();
    expect(await app.editorGeometry()).toEqual(before);
  });
});
