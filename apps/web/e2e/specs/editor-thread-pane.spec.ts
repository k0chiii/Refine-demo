import { expect, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// 校正画面の引き出しの幅（エディタの状態の持ち主を分ける前後で同じに動くこと）
test.describe("スレッドを開いたときの引き出し", { tag: "@core" }, () => {
  test("広い画面でスレッドを開くと引き出しが一覧とスレッドの並ぶ幅に広がって紙面が縮み、閉じると元に戻る。ビューアは作り直されない", async ({
    app,
  }) => {
    await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.freeComment("一つ目");
    const before = await app.editorGeometry();
    expect(before.drawerWidth).toBe(412);
    await app.rememberViewer();

    await app.openPanel(app.threads().first());
    await expect.poll(async () => (await app.editorGeometry()).drawerWidth).toBe(740);
    // 紙面は幅に合わせ直されて縮む（いまの振る舞いを比で残す）
    await expect
      .poll(async () => (await app.editorGeometry()).paperWidth! / before.paperWidth!)
      .toBeCloseTo(340 / 668, 2);
    expect(await app.sameViewer()).toBe(true);

    await app.closePanel();
    await expect.poll(async () => (await app.editorGeometry()).drawerWidth).toBe(412);
    await expect.poll(async () => (await app.editorGeometry()).paperWidth).toBe(before.paperWidth);
    expect(await app.sameViewer()).toBe(true);
  });
});
