import { expect, test } from "../support/app";
import { submitFirstRevision } from "../support/scenarios";

// URL の ?thread= とスレッドのパネル（Editor の状態の持ち主を分ける前後で同じに動くこと）
test.describe("スレッドへのリンク", { tag: "@core" }, () => {
  test("?thread= で開くとそのスレッドが開き、戻る・進むで前後のスレッドが開き直る", async ({
    app,
    page,
  }) => {
    const { revisionPath } = await submitFirstRevision(app);
    await app.drawer("コメント");
    await app.freeComment("一つ目");
    await app.freeComment("二つ目");
    await expect(app.threads()).toHaveCount(2);
    const [first, second] = await app.threadIds();

    await app.go("/works");
    await app.go(`${revisionPath}?thread=${first}`);
    await expect.poll(() => app.openedThread()).toBe(first);
    await app.go(`${revisionPath}?thread=${second}`);
    await expect.poll(() => app.openedThread()).toBe(second);

    await page.goBack();
    await expect.poll(() => app.openedThread()).toBe(first);
    await page.goForward();
    await expect.poll(() => app.openedThread()).toBe(second);
  });
});
