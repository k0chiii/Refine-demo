import { expect, PAMPHLET, test } from "../support/app";

// 締切・納期の入力（DateField）
test.describe("日付の入力", { tag: "@core" }, () => {
  test("カレンダーで日を選ぶと、入力欄はいったん空にならずにその日になる", async ({ app }) => {
    await app.signInAs("mock-nogiku-creator");
    await app.openWork(PAMPHLET);
    await app.btn("最初の版を提出").click();
    const field = app.dialog().locator(".date-field").first();
    await field.locator("m3e-date-input").waitFor();
    const before = await field
      .locator("m3e-date-input")
      .evaluate((el) => (el as unknown as { value: Date }).value.getDate());
    // 既定の期限（3 日後）の隣の日。今日より前は選べないので前へは戻らない
    const day = before < 28 ? before + 1 : before - 1;

    const sets = await app.pickDayFromCalendar(field, day);

    expect(sets).not.toContain(null);
    expect(sets.length).toBeGreaterThan(0);
    await expect
      .poll(() =>
        field
          .locator("m3e-date-input")
          .evaluate((el) => (el as unknown as { value: Date | null }).value?.getDate() ?? null),
      )
      .toBe(day);
  });
});
