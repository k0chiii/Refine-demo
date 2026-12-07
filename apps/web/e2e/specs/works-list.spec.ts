import { expect, test, WORKS_ENTRY } from "../support/app";

// 旧 screenshots.mjs の 02・02b・02c（制作物一覧の絞り込みと並べ替え）
test.describe("制作物一覧", { tag: "@smoke" }, () => {
  test.beforeEach(async ({ app }) => {
    await app.signInAs("mock-nogiku-creator");
    await app.go("/works");
    await app.page.locator(WORKS_ENTRY).first().waitFor();
  });

  test("制作担当で絞り込むと、その担当の制作物だけになる（URL にも残る）", async ({
    app,
    page,
  }) => {
    const rows = page.locator(WORKS_ENTRY);
    const site = page.locator(WORKS_ENTRY, { hasText: "公式サイト トップページ" });
    await expect(site).toHaveCount(1);
    const all = await rows.count();

    await page.locator(".works__team--production").click();
    await app.settle();
    await page
      .locator("#works-production-menu m3e-menu-item-radio", { hasText: "広報局 › デザイン担当" })
      .click();

    await expect(page).toHaveURL(/production=/);
    await expect(site).toHaveCount(1);
    await expect.poll(() => rows.count()).toBeLessThan(all);
  });

  test("見出しを押すと昇順、もう一度で降順に並べ替わる", async ({ page }) => {
    const sorted = page.locator(".works .works-table .mf-table__th[aria-sort]");
    // 既定は校正の締切の昇順
    await expect(sorted).toHaveCount(1);
    await expect(sorted).toHaveAttribute("aria-sort", "ascending");

    await page.locator(".works .works-table .mf-table__th .mf-table__sort").nth(3).click();
    await expect(page).toHaveURL(/sort=deadline/);
    await expect(sorted).toHaveCount(1);
    await expect(sorted).toHaveAttribute("aria-sort", "ascending");

    await sorted.locator(".mf-table__sort").click();
    await expect(page).toHaveURL(/dir=desc/);
    await expect(sorted).toHaveAttribute("aria-sort", "descending");
  });

  test("並べ替えのメニューで担当順にできる", async ({ app, page }) => {
    await app.signInAs("mock-nogiku-manager");
    await app.go("/works");
    await page.locator(WORKS_ENTRY).first().waitFor();
    await page.locator(".works__sort").click();
    await app.settle();
    await page.locator("#works-sort-menu m3e-menu-item-radio").nth(4).click();
    await expect(page).toHaveURL(/sort=owner/);
  });
});

// 一覧のフィルターは URL にあり、端末に覚えて、戻る・ナビゲーションで開き直しても残る。制作者・校了者でも絞れる
test.describe("制作物一覧のフィルター", { tag: "@core" }, () => {
  const EVE = "EVE 企画ポスター";

  test.beforeEach(async ({ app }) => {
    await app.signInAs("mock-nogiku-creator");
    await app.go("/works");
    await app.page.locator(WORKS_ENTRY).first().waitFor();
  });

  test("状態で絞ってから制作物を開き、一覧へ戻ってもフィルターが残る", async ({ app, page }) => {
    const active = app.worksLifecycleChip("進行中");
    await active.click();
    await expect(page).toHaveURL(/lifecycle=active/);
    await expect(active).toHaveJSProperty("selected", true);

    await page.locator(WORKS_ENTRY, { hasText: EVE }).click();
    await page.waitForURL(/\/works\/[^/]+$/);
    await app.settle();
    await app.backToWorksList();

    await expect(page).toHaveURL(/lifecycle=active/);
    await expect(active).toHaveJSProperty("selected", true);
  });

  test("担当で絞ってからナビゲーションで離れ、戻ってもフィルターが残る", async ({ app, page }) => {
    const rows = page.locator(WORKS_ENTRY);
    const all = await rows.count();
    await page.locator(".works__team--production").click();
    await app.settle();
    await page
      .locator("#works-production-menu m3e-menu-item-radio", { hasText: "広報局 › デザイン担当" })
      .click();
    await expect.poll(() => rows.count()).toBeLessThan(all);
    const filtered = await rows.count();

    await app.navTo("/make");
    await app.navTo("/works");

    await expect(page).toHaveURL(/production=/);
    await rows.first().waitFor();
    await expect(rows).toHaveCount(filtered);
  });

  test("校了者・制作者で絞ると、その人が担う制作物だけになる（AND）", async ({ app, page }) => {
    const rows = page.locator(WORKS_ENTRY);
    const all = await rows.count();
    const manager = await app.user("mock-nogiku-manager");
    const creator = await app.user("mock-nogiku-creator");
    const reviewer = await app.user("mock-nogiku-reviewer");

    // シードで主管が校了者に入っているのは EVE 企画ポスターだけ
    await app.filterWorksByPerson("approver", manager.name);
    await expect(page).toHaveURL(/approver=/);
    await expect(rows).toHaveCount(1);
    await expect(rows.filter({ hasText: EVE })).toHaveCount(1);
    await expect(page.locator(".works__person--approver")).toHaveJSProperty("selected", true);

    // シードの制作者は全件 mock-nogiku-creator。重ねても EVE だけ
    await app.filterWorksByPerson("creator", creator.name);
    await expect(page).toHaveURL(/creator=/);
    await expect(rows).toHaveCount(1);

    // 校了者を外して、制作物の無い人を制作者にすると 0 件
    await app.go("/works");
    await rows.first().waitFor();
    await expect(rows).toHaveCount(all);
    await app.filterWorksByPerson("creator", reviewer.name);
    await expect(page.locator(".works .empty")).toBeVisible();
    await expect(rows).toHaveCount(0);
  });

  test("フィルターを解除すると URL からも覚え書きからも消える", async ({ app, page }) => {
    const rows = page.locator(WORKS_ENTRY);
    const all = await rows.count();
    const manager = await app.user("mock-nogiku-manager");
    await app.worksLifecycleChip("進行中").click();
    await app.filterWorksByPerson("approver", manager.name);
    await expect(rows).toHaveCount(1);

    await app.clearWorksFilter();
    await expect(page).not.toHaveURL(/lifecycle=|approver=/);
    await expect(rows).toHaveCount(all);
    await expect(page.locator(".works__clear")).toHaveCount(0);

    await app.navTo("/make");
    await app.navTo("/works");
    await rows.first().waitFor();
    await expect(page).not.toHaveURL(/lifecycle=|approver=/);
    await expect(rows).toHaveCount(all);
  });
});
