import {
  listMyNotifications,
  listNotificationFeed,
  markAllNotificationsRead,
  markNotificationRead,
  markNotificationUnread,
  markSubjectRead,
  markUnreadNotificationsRead,
} from "@mf100/application";
import type { NotificationSubjectRef } from "@mf100/domain";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, type MutationCtx, mutation, query } from "./_generated/server";
import { createAppContext, createReadContext } from "./lib/adapters.ts";
import { runUseCase } from "./lib/errors.ts";
import { requireUser } from "./lib/principal.ts";

/**
 * 自分宛のアプリ内通知（F-11 最小通知）。新しい順。
 * 今見られない制作物の通知は文面と ID を伏せて返す（§5.2-10。listMyNotifications が判定する）。
 * 上限はベルの「続きを表示」で読める深さ（20 件ずつ足す）。
 */
export const list = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const { principal } = await requireUser(ctx);
    return runUseCase(() =>
      listMyNotifications(createReadContext(ctx.db), principal, Math.min(limit ?? 50, 1000)),
    );
  },
});

/**
 * ベルの一覧: 主題（スレッド → 版 → 制作物）ごとに 1 項目（件数と、未読が残っているか）。新しい順に limit 件の窓でまとめる。
 * 見られない制作物の通知は 1 件ずつ伏せた項目にする（listNotificationFeed）。窓より古い通知があれば hasMore
 */
export const feed = query({
  args: { limit: v.optional(v.number()), unreadOnly: v.optional(v.boolean()) },
  handler: async (ctx, { limit, unreadOnly }) => {
    const { principal } = await requireUser(ctx);
    return runUseCase(() =>
      listNotificationFeed(createReadContext(ctx.db), principal, {
        limit: Math.max(1, Math.min(limit ?? 20, 1000)),
        unreadOnly: unreadOnly === true,
      }),
    );
  },
});

export const unreadCount = query({
  args: {},
  handler: async (ctx) => {
    const { principal } = await requireUser(ctx);
    return createReadContext(ctx.db).notifications.countUnread(principal.userId);
  },
});

/** 通知を開いた: その通知と、同じ主題（スレッド → 版 → 制作物）の自分の未読を既読にする。多ければ続きを予約する */
export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, { notificationId }) => {
    const { principal } = await requireUser(ctx);
    const r = await runUseCase(() =>
      markNotificationRead(createAppContext(ctx), principal, notificationId),
    );
    if (r.hasMore) await continueSubject(ctx, principal.userId, r.subject, r.asOf);
    return null;
  },
});

/** 未読に戻す（一覧の項目＝その主題のいちばん新しい通知）。通知は作らず、端末にも送らない */
export const markUnread = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, { notificationId }) => {
    const { principal } = await requireUser(ctx);
    return runUseCase(async () => {
      await markNotificationUnread(createAppContext(ctx), principal, notificationId);
      return null;
    });
  },
});

const subjectArg = v.object({
  level: v.union(v.literal("thread"), v.literal("revision"), v.literal("work")),
  id: v.string(),
});

/** 同じ主題の既読の続きを予約する（1 トランザクションの書込み上限に収める） */
async function continueSubject(
  ctx: MutationCtx,
  userId: string,
  subject: NotificationSubjectRef,
  asOf: number,
) {
  if (subject.level === "notification") return;
  await ctx.scheduler.runAfter(0, internal.notifications.continueMarkSubjectRead, {
    userId,
    subject: { level: subject.level, id: subject.id },
    asOf,
  });
}

/** 同じ主題の既読の続き（内部用。userId は markRead・comments.markRead が認証済みの本人から渡す） */
export const continueMarkSubjectRead = internalMutation({
  args: { userId: v.string(), subject: subjectArg, asOf: v.number() },
  handler: async (ctx, { userId, subject, asOf }): Promise<number> => {
    const r = await markSubjectRead(createAppContext(ctx), userId, subject, asOf);
    if (r.hasMore) await continueSubject(ctx, userId, subject, asOf);
    return r.marked;
  },
});

/**
 * すべて既読。未読の索引から押した時刻までの未読を 1 回分（上限つき）既読にし、残りがあれば
 * 同じ時刻で続きを予約する（1 トランザクションの書込み上限に収める）。この回で既読にした件数を返す。
 */
export const markAllRead = mutation({
  args: {},
  handler: async (ctx): Promise<number> => {
    const { principal } = await requireUser(ctx);
    const r = await runUseCase(() => markAllNotificationsRead(createAppContext(ctx), principal));
    if (r.hasMore)
      await ctx.scheduler.runAfter(0, internal.notifications.continueMarkAllRead, {
        userId: principal.userId,
        asOf: r.asOf,
      });
    return r.marked;
  },
});

/** 「すべて既読」の続き（内部用。userId は markAllRead が認証済みの本人から渡す） */
export const continueMarkAllRead = internalMutation({
  args: { userId: v.string(), asOf: v.number() },
  handler: async (ctx, { userId, asOf }): Promise<number> => {
    const r = await markUnreadNotificationsRead(createAppContext(ctx), userId, asOf);
    if (r.hasMore)
      await ctx.scheduler.runAfter(0, internal.notifications.continueMarkAllRead, {
        userId,
        asOf,
      });
    return r.marked;
  },
});
