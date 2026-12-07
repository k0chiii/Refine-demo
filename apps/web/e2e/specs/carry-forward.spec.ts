import { type App, expect, fixture, test } from "../support/app";
import { reviewerComments, submitFirstRevision, submitNextRevision } from "../support/scenarios";

// 旧 screenshots.mjs の 17（第2版の提出と、前版の未解決コメントの持ち越し）
test.describe("次の版への持ち越し", { tag: "@core" }, () => {
  test("第2版を出すと前版の未解決コメントが候補に出て、持ち越すと第2版のコメントになる", async ({
    app,
    page,
  }) => {
    const { revisionPath } = await submitFirstRevision(app);
    await reviewerComments(app, revisionPath, "凡例の文字が小さく、印刷時に読めません。");
    // あいさつだけのコメント（メッセージ）は持ち越しの候補に出ない
    await app.freeComment("おつかれさまです！");

    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await submitNextRevision(app, 2, "凡例の文字サイズを調整。");
    await app.drawer("コメント");

    const carry = page.locator('[aria-label="前版の未解決コメント"]');
    await expect(carry).toContainText("凡例の文字が小さく");
    await expect(carry.locator(".carry", { hasText: "おつかれさま" })).toHaveCount(0);
    const before = await app.threads().count();
    await carry.locator("m3e-button", { hasText: "この版へ持ち越す" }).first().click();
    await expect(app.threads()).toHaveCount(before + 1);
    await expect(app.threads().filter({ hasText: "凡例の文字が小さく" })).toHaveCount(1);
  });
});

// 持ち越したコメントの位置（F-07 / §3.2「人が確認するまでは確定しない」）
test.describe("持ち越したコメントの位置", { tag: "@core" }, () => {
  /** 校正者が第1版の紙面をなぞってコメントし、制作者が第2版を出してコメントの引き出しを開く */
  async function pinnedThenNext(app: App, files?: string[]) {
    const { revisionPath } = await submitFirstRevision(app);
    await app.signInAs("mock-nogiku-reviewer");
    await app.go(revisionPath);
    await app.pdfReady();
    await app.drawer("コメント");
    await app.commentOnRect(0.15, 0.12, 0.6, 0.22, "団体名の表記が規約と違います。");
    await expect(app.pins()).toHaveCount(1);

    await app.signInAs("mock-nogiku-creator");
    await app.go(revisionPath);
    await app.pdfReady();
    await submitNextRevision(app, 2, "団体名を直しました。", files);
    await app.drawer("コメント");
    await expect(app.threads()).toHaveCount(0);
  }

  test("同じ形の第2版へ持ち越すと第2版の紙面にピンが出て、前版の位置の印が付く。位置を確認すると印が外れる", async ({
    app,
    page,
  }) => {
    await pinnedThenNext(app);
    await app.carryForward("団体名の表記");
    await expect(app.threads()).toHaveCount(1);
    await expect(app.pins()).toHaveCount(1);
    const card = app.threads().first();
    await expect(app.carriedAnchorMarks(card)).toHaveCount(1);

    const panel = await app.openPanel(card);
    await expect(app.carriedAnchorMarks(panel)).toHaveCount(1);
    await app.confirmCarriedAnchor(panel);
    await expect(app.carriedAnchorMarks(page.locator("body"))).toHaveCount(0);
    await expect(app.pins()).toHaveCount(1);
  });

  test("第2版で同じ役目の添付が決まらないコメントは、今までどおり位置なしで持ち越す", async ({
    app,
    page,
  }) => {
    // 第1版の PDF（sample.pdf）と同じ名前の PDF が無く、PDF が 2 つある第2版
    await pinnedThenNext(app, [fixture("compare-v1.pdf"), fixture("compare-v2.pdf")]);
    await app.carryForward("団体名の表記");
    await expect(app.threads()).toHaveCount(1);
    await expect(app.pins()).toHaveCount(0);
    await expect(app.carriedAnchorMarks(page.locator("body"))).toHaveCount(0);
  });
});
