import { describe, expect, it } from "vite-plus/test";
import { api } from "./_generated/api";
import { createCast, createHarness } from "../test/harness";

const code = (c: string) => expect.objectContaining({ data: expect.objectContaining({ code: c }) });

describe("Convex 統合: 通知の受け取り方", () => {
  it("既定は内容を表示・止めるのは採否だけ。渡した項目だけ変わり、本人の設定だけが変わる", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    expect(await cast.reviewer.as.query(api.notificationPrefs.get, {})).toEqual({
      showPreview: true,
      mutedCategories: ["decision"],
    });
    await cast.reviewer.as.mutation(api.notificationPrefs.update, {
      mutedCategories: ["deadline", "mention"],
    });
    expect(
      await cast.reviewer.as.mutation(api.notificationPrefs.update, { showPreview: false }),
    ).toEqual({ showPreview: false, mutedCategories: ["mention", "deadline"] });
    expect(await cast.reviewer.as.query(api.notificationPrefs.get, {})).toEqual({
      showPreview: false,
      mutedCategories: ["mention", "deadline"],
    });
    expect(await cast.creator.as.query(api.notificationPrefs.get, {})).toEqual({
      showPreview: true,
      mutedCategories: ["decision"],
    });
  });

  it("採否の分類ができる前に保存した行は書き換えず、採否だけ既定（止める）で読む。オンにすれば残る", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    const old = { userId: cast.reviewer.id, showPreview: false, mutedCategories: [], updatedAt: 1 };
    const id = await t.run((ctx) => ctx.db.insert("notificationPrefs", old));
    expect(await cast.reviewer.as.query(api.notificationPrefs.get, {})).toEqual({
      showPreview: false,
      mutedCategories: ["decision"],
    });
    expect(await t.run((ctx) => ctx.db.get(id))).toMatchObject(old);
    expect(await t.run((ctx) => ctx.db.get(id))).not.toHaveProperty("enabledCategories");

    await cast.reviewer.as.mutation(api.notificationPrefs.update, { mutedCategories: [] });
    expect(await cast.reviewer.as.query(api.notificationPrefs.get, {})).toEqual({
      showPreview: false,
      mutedCategories: [],
    });
  });

  it("知らない分類は保存しない", async () => {
    const t = createHarness();
    const cast = await createCast(t);
    await expect(
      cast.reviewer.as.mutation(api.notificationPrefs.update, { mutedCategories: ["nope"] }),
    ).rejects.toEqual(code("notification_prefs_invalid"));
  });
});
