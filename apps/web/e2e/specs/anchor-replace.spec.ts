import { type App, expect, test } from "../support/app";
import { submitFirstRevision, submitNextRevision } from "../support/scenarios";

// 持ち越したコメントの位置を選び直す（「位置を変更」。計画 R1 2026-12-05）。
// 誰が・どの状態で選び直せるかと、PDF・画像・動画以外の位置を拒否することは単体（domain・application・Convex）で確かめる
test.describe("持ち越したコメントの位置を変更", { tag: "@core" }, () => {
  /** 校正者が第1版の紙面をなぞってコメントし、制作者が第2版へ持ち越してスレッドのパネルを開く（制作者は採否判断者） */
  async function carriedThreadPanel(app: App) {
    const { revisionPath } = await submitFirstRevision(app);
    await app.signInAs("mock-nogiku-reviewer");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    await app.commentOnRect(0.15, 0.12, 0.6, 0.22, "団体名の表記が規約と違います。");

    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await submitNextRevision(app, 2, "団体名を直しました。");
    await app.drawer("コメント");
    await app.carryForward("団体名の表記");
    await expect(app.pins()).toHaveCount(1);
    const panel = await app.openPanel(app.threads().first());
    await expect(app.carriedAnchorMarks(panel)).toHaveCount(1);
    return panel;
  }

  for (const where of ["page", "pane"] as const)
    test(`入力位置が${where === "page" ? "紙面上" : "サイドパネル"}でも、選び直した位置に移り、前版の位置の印が外れて履歴に残る。書きかけのコメントは残る`, async ({
      app,
    }) => {
      const panel = await carriedThreadPanel(app);
      await app.composeAt(where);
      const before = await app.markBox(".anchor-rect");
      const events = await panel.locator(".thread__event").count();
      // 別のコメントを書きかけておく（サイドパネルでは、投稿欄を出すためにスレッドのパネルが閉じる。開き直す）
      await app.markRect(0.2, 0.7, 0.4, 0.8);
      await app.write("書きかけのコメント");
      const opened = async () =>
        (await app.openedThread()) ? panel : app.openPanel(app.threads().first());

      await app.startReplacingAnchor(await opened());
      // 選んでいるあいだ投稿欄は出さない
      await expect(app.composers()).toHaveCount(0);
      await app.dragOnPage(0.3, 0.45, 0.8, 0.55);
      await expect(app.replacingNotice()).toHaveCount(0);

      // 書きかけは同じ場所に、同じ文字で戻る
      await expect(app.composers()).toHaveCount(1);
      expect(await app.composerPlace()).toBe(where);
      expect(await app.draftText()).toBe("書きかけのコメント");

      await expect.poll(() => app.markBox(".anchor-rect")).not.toEqual(before);
      await expect(app.pins()).toHaveCount(1);
      await expect(app.carriedAnchorMarks(app.page.locator("body"))).toHaveCount(0);
      await expect((await opened()).locator(".thread__event")).toHaveCount(events + 1);
    });

  test("Esc・キャンセルでやめると、位置も前版の位置の印も変わらない", async ({ app }) => {
    const panel = await carriedThreadPanel(app);
    const before = await app.markBox(".anchor-rect");
    const events = await panel.locator(".thread__event").count();

    await app.startReplacingAnchor(panel);
    await app.page.keyboard.press("Escape");
    await expect(app.replacingNotice()).toHaveCount(0);

    await app.startReplacingAnchor(panel);
    await app.replacingNotice().locator("m3e-button").click();
    await expect(app.replacingNotice()).toHaveCount(0);

    // やめたあとに紙面をなぞると、ふつうのコメントの投稿欄が出る（位置は変えない）
    await app.markRect(0.3, 0.45, 0.8, 0.55);
    expect(await app.markBox(".anchor-rect")).toEqual(before);
    await expect(app.carriedAnchorMarks(panel)).toHaveCount(1);
    await expect(panel.locator(".thread__event")).toHaveCount(events);
  });
});
