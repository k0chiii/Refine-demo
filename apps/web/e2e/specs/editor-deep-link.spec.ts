import { expect, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// URL の ?thread= とスレッドのパネル（エディタの状態の持ち主を分ける前後で同じに動くこと）。
// URL から開いても一覧のカードから開いても、引き出しの幅は変わらない
test.describe("スレッドへのリンク", { tag: "@core" }, () => {
  test("?thread= で開くとそのスレッドが開き、戻る・進むで前後のスレッドが開き直る。カードから開いたときと引き出しの幅は同じ", async ({
    app,
    page,
  }) => {
    const { revisionPath } = await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.freeComment("一つ目");
    await app.freeComment("二つ目");
    await expect(app.threads()).toHaveCount(2);
    const [first, second] = await app.threadIds();
    const { drawerWidth } = await app.editorGeometry();

    await app.go("/works");
    await app.go(`${revisionPath}?thread=${first}`);
    await expect.poll(() => app.openedThread()).toBe(first);
    expect((await app.editorGeometry()).drawerWidth).toBe(drawerWidth);
    await app.go(`${revisionPath}?thread=${second}`);
    await expect.poll(() => app.openedThread()).toBe(second);

    await page.goBack();
    await expect.poll(() => app.openedThread()).toBe(first);
    await page.goForward();
    await expect.poll(() => app.openedThread()).toBe(second);

    await app.closePanel();
    await app.openPanel(app.threads().first());
    expect((await app.editorGeometry()).drawerWidth).toBe(drawerWidth);
  });
});
