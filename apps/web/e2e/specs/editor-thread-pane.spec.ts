import { expect, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 校正画面の引き出しの幅（Editor の状態の持ち主を分ける前後で同じに動くこと）
test.describe("スレッドを開いたときの引き出し", { tag: "@core" }, () => {
  test("広い画面でスレッドを開いても閉じても、引き出しの幅と紙面の大きさは変わらず、ビューアは作り直されない", async ({
    app,
  }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.freeComment("一つ目");
    await app.settle();
    const before = await app.editorGeometry();
    await app.rememberViewer();

    const panel = await app.openPanel(app.threads().first());
    expect(await app.editorGeometry()).toEqual(before);
    expect(await app.sameViewer()).toBe(true);

    await app.closePanel(panel);
    expect(await app.editorGeometry()).toEqual(before);
    expect(await app.sameViewer()).toBe(true);
  });
});
