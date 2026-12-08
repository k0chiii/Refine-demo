import {
  DomainError,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_KIND_CATEGORY,
  type NotificationCategory,
  notificationCategoryOf,
  type NotificationContentPolicy,
} from "@mf100/domain";
import { describe, expect, it } from "vite-plus/test";
import { grantWorkPermission, revokeWorkPermission } from "../usecases/acl.ts";
import type { AppContext, NotificationKind } from "../ports.ts";
import { planDelivery } from "../usecases/delivery.ts";
import { getNotificationPrefs, updateNotificationPrefs } from "../usecases/notificationPrefs.ts";
import { notify } from "../usecases/notifications.ts";
import {
  isPushSubscribed,
  recordPushResult,
  subscribePush,
  unsubscribePush,
} from "../usecases/push.ts";
import { createInMemoryContext } from "../testing/inMemory.ts";
import { principals, seedWork } from "../testing/scenario.ts";

/** 端末だけが使える環境で計画する（どの端末にも同じ内容を送る） */
async function planPush(
  ctx: AppContext,
  notificationId: string,
  policy?: NotificationContentPolicy,
) {
  const plan = await planDelivery(ctx, notificationId, {
    available: new Set(["push"]),
    origin: null,
    ...(policy ? { policy } : {}),
  });
  const targets = plan?.targets.flatMap((t) => (t.channel === "push" ? [t] : [])) ?? [];
  const [first] = targets;
  if (!first) return null;
  for (const t of targets) expect(t.payload).toEqual(first.payload);
  return { payload: first.payload, targets };
}

const sub = (n = 1) => ({
  endpoint: `https://fcm.googleapis.com/fcm/send/device-${n}`,
  p256dh: `B${"A".repeat(86)}`,
  auth: "A".repeat(22),
});

describe("端末への通知（Web Push）", () => {
  it("同じ端末をほかの人が登録し直すと付け替わる（前の人の通知を出さない）", async () => {
    const ctx = createInMemoryContext();
    await subscribePush(ctx, principals.reviewer, { ...sub(), device: "iPhone" });
    await subscribePush(ctx, principals.creator, sub());
    expect(ctx.state.pushSubscriptions.all()).toHaveLength(1);
    expect(await isPushSubscribed(ctx, principals.reviewer, sub().endpoint)).toBe(false);
    expect(await isPushSubscribed(ctx, principals.creator, sub().endpoint)).toBe(true);
    // 他人の購読は解除できない
    expect(await unsubscribePush(ctx, principals.reviewer, sub().endpoint)).toBe(false);
    expect(await unsubscribePush(ctx, principals.creator, sub().endpoint)).toBe(true);
    expect(ctx.state.pushSubscriptions.all()).toHaveLength(0);
  });

  it("知らない宛先は登録しない", async () => {
    const ctx = createInMemoryContext();
    await expect(
      subscribePush(ctx, principals.reviewer, { ...sub(), endpoint: "https://example.com/push" }),
    ).rejects.toBeInstanceOf(DomainError);
  });

  it("受信者の端末ごとに、題名と制作物名だけを送る計画を作る", async () => {
    const ctx = createInMemoryContext();
    const work = await seedWork(ctx, { title: "夏のポスター" });
    await grantWorkPermission(ctx, principals.sysadmin, {
      workId: work.id,
      userIds: [principals.stranger.userId],
      permission: "review",
    });
    await subscribePush(ctx, principals.stranger, sub(1));
    await subscribePush(ctx, principals.stranger, sub(2));
    await notify(ctx, [principals.stranger.userId], null, {
      kind: "work_reopened",
      title: "校了を取り消しました",
      body: "『夏のポスター』・理由: 誤字（確認観点など）",
      workId: work.id,
    });
    const n = ctx.state.notifications.all()[0]!;
    const plan = await planPush(ctx, n.id);
    expect(plan?.targets).toHaveLength(2);
    expect(plan?.payload).toMatchObject({
      url: `/works/${work.id}`,
      id: n.id,
      tag: work.id,
      badge: 1,
      createdAt: n.createdAt,
    });
    expect(plan?.payload.title).toContain("夏のポスター");
    expect(JSON.stringify(plan?.payload)).not.toContain("誤字");

    // ACL を取り消しても制作物名は載せる（105A）
    await revokeWorkPermission(ctx, principals.sysadmin, {
      workId: work.id,
      userId: principals.stranger.userId,
    });
    const afterRevoke = await planPush(ctx, n.id);
    expect(afterRevoke?.payload.title).toContain("夏のポスター");
    expect(afterRevoke?.payload.url).toBe(`/works/${work.id}`);
  });

  describe("送り主・抜粋・設定", () => {
    async function setup() {
      const ctx = createInMemoryContext();
      ctx.state.names.set(principals.reviewer.userId, "本郷 校正");
      const work = await seedWork(ctx, { title: "夏のポスター" });
      await grantWorkPermission(ctx, principals.sysadmin, {
        workId: work.id,
        userIds: [principals.stranger.userId],
        permission: "review",
      });
      await subscribePush(ctx, principals.stranger, sub());
      const post = async (kind: "comment_posted" | "review_assigned" = "comment_posted") => {
        await notify(ctx, [principals.stranger.userId], principals.reviewer.userId, {
          kind,
          title: "題名",
          body: "『夏のポスター』・本郷 校正さん: 相談です",
          preview: "相談です",
          workId: work.id,
          threadId: "thr-1",
        });
        return ctx.state.notifications.all().at(-1)!;
      };
      return { ctx, work, post };
    }

    it("送り主の名前と抜粋を載せ、同じスレッドの通知は同じ印でまとまる", async () => {
      const { ctx, post } = await setup();
      const a = await post();
      const b = await post();
      expect(a.actorId).toBe(principals.reviewer.userId);
      const pa = (await planPush(ctx, a.id))!.payload;
      const pb = (await planPush(ctx, b.id))!.payload;
      expect(pa.body).toContain("本郷 校正");
      expect(pa.body).toContain("相談です");
      expect(pa.tag).toBe("thr-1");
      expect(pb.tag).toBe(pa.tag);
      expect(pb.id).toBe(b.id);
    });

    it("「通知に内容を表示」を切ると、送り主と抜粋を載せない（アプリ内の通知は残る）", async () => {
      const { ctx, post } = await setup();
      const n = await post();
      await updateNotificationPrefs(ctx, principals.stranger, { showPreview: false });
      const payload = (await planPush(ctx, n.id))!.payload;
      expect(JSON.stringify(payload)).not.toMatch(/本郷|相談です/);
      expect(ctx.state.notifications.get(n.id)?.preview).toBe("相談です");
      // ポリシー側で止めても同じ
      await updateNotificationPrefs(ctx, principals.stranger, { showPreview: true });
      const byPolicy = (await planPush(ctx, n.id, {
        showWorkTitle: true,
        showPreview: false,
      }))!;
      expect(JSON.stringify(byPolicy.payload)).not.toMatch(/本郷|相談です/);
    });

    it("止めた分類の通知は端末に送らない。ほかの分類は送る", async () => {
      const { ctx, post } = await setup();
      const comment = await post("comment_posted");
      const assigned = await post("review_assigned");
      await updateNotificationPrefs(ctx, principals.stranger, { mutedCategories: ["reply"] });
      expect(await planPush(ctx, comment.id)).toBeNull();
      expect(await planPush(ctx, assigned.id)).not.toBeNull();
      // アプリ内の通知は消えない
      expect(ctx.state.notifications.get(comment.id)).toBeDefined();
      await updateNotificationPrefs(ctx, principals.stranger, { mutedCategories: [] });
      expect(await planPush(ctx, comment.id)).not.toBeNull();
    });

    it("ACL を取り消しても端末通知に制作物名・送り主・抜粋を載せる（105A）", async () => {
      const { ctx, work, post } = await setup();
      const n = await post();
      await revokeWorkPermission(ctx, principals.sysadmin, {
        workId: work.id,
        userId: principals.stranger.userId,
      });
      const payload = (await planPush(ctx, n.id))!.payload;
      expect(JSON.stringify(payload)).toMatch(/夏のポスター|本郷|相談です/);
      expect(payload.url).toBe(`/works/${work.id}`);
    });

    it("通知作成時に送り主と抜粋を保存する（105A）", async () => {
      const ctx = createInMemoryContext();
      ctx.state.names.set(principals.reviewer.userId, "本郷 校正");
      const work = await seedWork(ctx, { title: "極秘" });
      await ctx.works.update({ ...work });
      await notify(ctx, [principals.stranger.userId], principals.reviewer.userId, {
        kind: "comment_posted",
        title: "t",
        body: "b",
        preview: "相談です",
        workId: work.id,
      });
      const n = ctx.state.notifications.all()[0]!;
      expect(n.actorId).toBe(principals.reviewer.userId);
      expect(n.preview).toBe("相談です");
    });
  });

  describe("通知の受け取り方（利用者ごと）", () => {
    it("既定は内容を表示・採否だけ止める。渡した項目だけ変わり、本人の設定だけを読み書きする", async () => {
      const ctx = createInMemoryContext();
      expect(await getNotificationPrefs(ctx, principals.reviewer)).toEqual({
        showPreview: true,
        mutedCategories: ["decision"],
        channels: [],
      });
      await updateNotificationPrefs(ctx, principals.reviewer, {
        mutedCategories: ["rule", "mention"],
      });
      const after = await updateNotificationPrefs(ctx, principals.reviewer, { showPreview: false });
      expect(after).toEqual({
        showPreview: false,
        mutedCategories: ["mention", "rule"],
        channels: [],
      });
      expect(await getNotificationPrefs(ctx, principals.creator)).toEqual({
        showPreview: true,
        mutedCategories: ["decision"],
        channels: [],
      });
    });

    it("採否をオンにして保存すると、ほかの項目を変えても採否はオンのまま", async () => {
      const ctx = createInMemoryContext();
      await updateNotificationPrefs(ctx, principals.reviewer, { mutedCategories: ["rule"] });
      await updateNotificationPrefs(ctx, principals.reviewer, { showPreview: false });
      expect((await getNotificationPrefs(ctx, principals.reviewer)).mutedCategories).toEqual([
        "rule",
      ]);
      // 前からある行（enabledCategories が無い）は採否を止めて読む
      await ctx.notificationPrefs.save({
        userId: principals.creator.userId,
        showPreview: true,
        mutedCategories: [],
        channels: [],
        updatedAt: 0,
      });
      expect((await getNotificationPrefs(ctx, principals.creator)).mutedCategories).toEqual([
        "decision",
      ]);
    });

    it("知らない分類は保存しない", async () => {
      const ctx = createInMemoryContext();
      await expect(
        updateNotificationPrefs(ctx, principals.reviewer, { mutedCategories: ["nope"] }),
      ).rejects.toBeInstanceOf(DomainError);
      expect(ctx.state.notificationPrefs.size).toBe(0);
    });

    it("notify に渡す通知の種類はすべて分類に入っている", () => {
      // NotificationKind に種類を足したら、domain の NOTIFICATION_KIND_CATEGORY にも足さないと型が通らない
      const categories: Record<NotificationKind, NotificationCategory> = NOTIFICATION_KIND_CATEGORY;
      for (const kind of Object.keys(categories)) {
        expect(NOTIFICATION_KIND_CATEGORY).toHaveProperty(kind);
        expect(NOTIFICATION_CATEGORIES).toContain(notificationCategoryOf(kind));
      }
      expect(Object.keys(categories).length).toBeGreaterThan(0);
    });
  });

  it("購読が無い・既読の通知は送らない", async () => {
    const ctx = createInMemoryContext();
    await notify(ctx, [principals.reviewer.userId], null, {
      kind: "rule_proposed",
      title: "t",
      body: "b",
    });
    const n = ctx.state.notifications.all()[0]!;
    expect(await planPush(ctx, n.id)).toBeNull();
    await subscribePush(ctx, principals.reviewer, sub());
    expect(await planPush(ctx, n.id)).not.toBeNull();
    ctx.state.notifications.put({ ...n, readAt: ctx.clock.now() });
    expect(await planPush(ctx, n.id)).toBeNull();
  });

  it("宛先が無くなったら購読を消し、成功で失敗回数を戻す", async () => {
    const ctx = createInMemoryContext();
    const s = await subscribePush(ctx, principals.reviewer, sub());
    expect(await recordPushResult(ctx, s.id, 500)).toBe("kept");
    expect(ctx.state.pushSubscriptions.get(s.id)?.failureCount).toBe(1);
    expect(await recordPushResult(ctx, s.id, 201)).toBe("kept");
    expect(ctx.state.pushSubscriptions.get(s.id)?.failureCount).toBe(0);
    expect(await recordPushResult(ctx, s.id, 410)).toBe("deleted");
    expect(await recordPushResult(ctx, s.id, 201)).toBe("missing");
  });

  it("失敗回数が変わらない成功は購読を書かない（同じ端末への配信が並んでも書き込みがぶつからない）", async () => {
    const ctx = createInMemoryContext();
    const s = await subscribePush(ctx, principals.reviewer, sub());
    const writes: number[] = [];
    const update = ctx.pushSubscriptions.update.bind(ctx.pushSubscriptions);
    ctx.pushSubscriptions.update = async (next) => {
      writes.push(next.failureCount);
      await update(next);
    };
    const before = ctx.state.pushSubscriptions.get(s.id);
    expect(await recordPushResult(ctx, s.id, 201)).toBe("kept");
    expect(writes).toEqual([]);
    expect(ctx.state.pushSubscriptions.get(s.id)).toEqual(before);

    expect(await recordPushResult(ctx, s.id, 503)).toBe("kept");
    expect(await recordPushResult(ctx, s.id, 201)).toBe("kept");
    expect(writes).toEqual([1, 0]);
    expect(ctx.state.pushSubscriptions.get(s.id)?.failureCount).toBe(0);
  });
});
