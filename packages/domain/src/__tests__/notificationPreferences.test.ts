import { describe, expect, it } from "vite-plus/test";
import {
  DEFAULT_NOTIFICATION_PREFS,
  DomainError,
  isCategoryMuted,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_KIND_CATEGORY,
  normalizeNotificationPrefs,
  notificationCategoryOf,
  storedNotificationPrefs,
  validateNotificationPrefsPatch,
} from "../index.ts";

describe("通知の分類", () => {
  it("すべての種類が分類に入り、分類は決まった一覧のどれか", () => {
    for (const [kind, category] of Object.entries(NOTIFICATION_KIND_CATEGORY)) {
      expect(NOTIFICATION_CATEGORIES).toContain(category);
      expect(notificationCategoryOf(kind)).toBe(category);
    }
  });

  it("メンション・返信・割当・期限・ルールの提案に振り分け、知らない種類は「その他」", () => {
    expect(notificationCategoryOf("mentioned")).toBe("mention");
    expect(notificationCategoryOf("feedback_mentioned")).toBe("mention");
    expect(notificationCategoryOf("comment_posted")).toBe("reply");
    expect(notificationCategoryOf("feedback_posted")).toBe("reply");
    expect(notificationCategoryOf("comment_decided")).toBe("decision");
    expect(notificationCategoryOf("review_assigned")).toBe("assignment");
    expect(notificationCategoryOf("check_requested")).toBe("assignment");
    expect(notificationCategoryOf("deadline_approaching")).toBe("deadline");
    expect(notificationCategoryOf("rule_proposed")).toBe("rule");
    expect(notificationCategoryOf("something_new")).toBe("other");
  });
});

describe("通知の受け取り方", () => {
  it("既定は内容を表示・止めているのは採否だけ", () => {
    expect(normalizeNotificationPrefs(null)).toEqual(DEFAULT_NOTIFICATION_PREFS);
    expect(DEFAULT_NOTIFICATION_PREFS).toEqual({
      showPreview: true,
      mutedCategories: ["decision"],
    });
    expect(isCategoryMuted(DEFAULT_NOTIFICATION_PREFS, "comment_decided")).toBe(true);
    expect(isCategoryMuted(DEFAULT_NOTIFICATION_PREFS, "comment_posted")).toBe(false);
  });

  it("採否を一度も切り替えていない人は、前からある行でも採否を止める。保存した切り替えが勝つ", () => {
    // 採否の分類ができる前に保存した行（enabledCategories が無い）
    expect(normalizeNotificationPrefs({ showPreview: false, mutedCategories: [] })).toEqual({
      showPreview: false,
      mutedCategories: ["decision"],
    });
    expect(normalizeNotificationPrefs({ mutedCategories: ["reply"] }).mutedCategories).toEqual([
      "reply",
      "decision",
    ]);
    // オンにした・オフにした
    expect(
      normalizeNotificationPrefs({ mutedCategories: [], enabledCategories: ["decision"] })
        .mutedCategories,
    ).toEqual([]);
    expect(
      normalizeNotificationPrefs({ mutedCategories: ["decision"], enabledCategories: [] })
        .mutedCategories,
    ).toEqual(["decision"]);
  });

  it("保存する形: 既定でオフの分類は、オンならオンにしたものとして残す", () => {
    expect(storedNotificationPrefs({ showPreview: true, mutedCategories: [] })).toEqual({
      showPreview: true,
      mutedCategories: [],
      enabledCategories: ["decision"],
    });
    expect(storedNotificationPrefs(DEFAULT_NOTIFICATION_PREFS)).toEqual({
      showPreview: true,
      mutedCategories: ["decision"],
      enabledCategories: [],
    });
    const on = storedNotificationPrefs({ showPreview: true, mutedCategories: ["mention"] });
    expect(normalizeNotificationPrefs(on)).toEqual({
      showPreview: true,
      mutedCategories: ["mention"],
    });
  });

  it("保存された分類は重複と知らないものを除き、決まった順にそろえる", () => {
    expect(
      normalizeNotificationPrefs({
        mutedCategories: ["other", "mention", "mention", "x"],
        enabledCategories: ["decision"],
      }).mutedCategories,
    ).toEqual(["mention", "other"]);
  });

  it("利用者が送った分類に知らないものがあれば受け付けない", () => {
    expect(() => validateNotificationPrefsPatch({ mutedCategories: ["mention", "x"] })).toThrow(
      DomainError,
    );
    expect(validateNotificationPrefsPatch({ showPreview: false })).toEqual({ showPreview: false });
    // 送ってきた一覧に既定でオフの分類を足さない（足すとオンにできない）
    expect(validateNotificationPrefsPatch({ mutedCategories: ["mention"] })).toEqual({
      mutedCategories: ["mention"],
    });
    expect(validateNotificationPrefsPatch({})).toEqual({});
  });

  it("止めた分類の種類だけ止める", () => {
    const prefs = normalizeNotificationPrefs({ mutedCategories: ["reply"] });
    expect(isCategoryMuted(prefs, "comment_posted")).toBe(true);
    expect(isCategoryMuted(prefs, "mentioned")).toBe(false);
    expect(isCategoryMuted(prefs, "unknown_kind")).toBe(false);
    const other = normalizeNotificationPrefs({ mutedCategories: ["other"] });
    expect(isCategoryMuted(other, "unknown_kind")).toBe(true);
  });
});
