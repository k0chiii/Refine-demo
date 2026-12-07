import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { notificationPath, pushTagOf } from "@mf100/domain";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { formatJstShort } from "@/lib/format";
import { ChoiceGroup } from "@/ui/ChoiceGroup";
import { showDeviceNotification } from "@/lib/push";
import { useDevicePush } from "./useDevicePush";
import { useSystemNotificationSync } from "./useSystemNotificationSync";
import { notificationIcon } from "./notificationKinds";
import {
  useNotificationLongPressSheet,
  NotificationRowContextMenu,
  NotificationRowMoreTrigger,
  notificationActionItems,
  useNotificationRowContextOpen,
} from "./notificationRowMenu";
import { useAction } from "@/lib/useAction";
import { M3eBottomSheet } from "@m3e/react/bottom-sheet";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";
import { M3eActionList, M3eListAction } from "@m3e/react/list";
import { M3eMenu, M3eMenuItem, M3eMenuTrigger } from "@m3e/react/menu";

const icon = notificationIcon;

function useUnread() {
  return useQuery(api.notifications.unreadCount, {}) ?? 0;
}

/** 一覧の絞り込み: すべて（既読を含む最新）か未読だけ（古い未読も埋もれない。利用者指示 2026-11-04） */
type NotifFilter = "all" | "unread";

const filterChoices = [
  { value: "all", label: "すべて" },
  { value: "unread", label: "未読" },
] as const satisfies readonly { value: NotifFilter; label: string }[];

function NotifFilterGroup({
  value,
  onChange,
  inMenu = false,
}: {
  value: NotifFilter;
  onChange: (next: NotifFilter) => void;
  /** パネル（m3e-menu）の中: menu に置ける役割（group・menuitemradio）にする */
  inMenu?: boolean;
}) {
  return (
    <ChoiceGroup<NotifFilter>
      label="通知のフィルター"
      value={value}
      onChange={onChange}
      choices={filterChoices}
      className="notif-filter"
      inMenu={inMenu}
    />
  );
}

/**
 * 通知の一覧と操作（パネルとシートで共用）。主題（スレッド → 版 → 制作物）ごとに 1 項目。
 * 項目の既読は「主題に未読が 1 件も無い」こと。未読だけのときは未読の索引で新しい順に読む
 */
function useNotifications(filter: NotifFilter) {
  const navigate = useNavigate();
  const feed = useQuery(api.notifications.feed, {
    limit: 20,
    ...(filter === "unread" ? { unreadOnly: true } : {}),
  });
  const list = feed?.items.map((n) => ({
    ...n,
    readAt: n.unread ? undefined : (n.readAt ?? n.createdAt),
  }));
  const markRead = useMutation(api.notifications.markRead);
  const markUnread = useMutation(api.notifications.markUnread);
  const markAllRead = useMutation(api.notifications.markAllRead);
  const doMarkAll = useAction(async () => {
    await markAllRead({});
  });
  const doMarkUnread = useAction(async (notificationId: Id<"notifications">) => {
    await markUnread({ notificationId });
  });
  const doMarkReadOnly = useAction(async (notificationId: Id<"notifications">) => {
    await markRead({ notificationId });
  });
  const openOne = useAction(async (n: NonNullable<typeof list>[number]) => {
    if (n.readAt === undefined) await markRead({ notificationId: n.id as Id<"notifications"> });
    // 旧 FB の通知は、サーバーが移し先のコメント（版とスレッド）に付け替えて返す。移していないものは行き先を持たない
    if (n.revisionId)
      void navigate({
        to: "/revisions/$revisionId",
        params: { revisionId: n.revisionId },
        search: n.threadId ? { thread: n.threadId } : {},
      });
    else if (n.workId) void navigate({ to: "/works/$workId", params: { workId: n.workId } });
    else if (n.kind === "rule_proposed" || n.kind === "rule_proposal_decided")
      void navigate({ to: "/notation", search: { view: "proposals" } });
  });
  // 出している 20 件ではなくサーバーの未読数で見る（古い未読が残っていても「すべて既読にする」を消さない）
  const unread = useUnread();
  return { list, unread, doMarkAll, doMarkUnread, doMarkReadOnly, openOne };
}

/** 同じ主題の通知が 2 件以上なら件数を添える */
function NotifCount({ count }: { count: number }) {
  return count > 1 ? <span className="notif__count">・{count} 件</span> : null;
}

/**
 * 未読数のバッジ（M3 Badges: 大バッジは高さ 16、1 桁 16×16、2 桁以上は左右 4、角 8、最大 4 文字）。
 * 置き場所は親が決める（アイコンの枠の内側・上端後端）。
 */
function Badge({ unread }: { unread: number }) {
  if (unread <= 0) return null;
  return (
    <span className="badge" aria-label={`未読 ${unread} 件`}>
      {unread > 999 ? "999+" : unread}
    </span>
  );
}

/** 下部ナビゲーションバー用: アイコン（24）とその枠に錨したバッジ。 */
function Icon({ slot }: { slot?: string }) {
  const unread = useUnread();
  return (
    <span slot={slot} className="nav-icon">
      <M3eIcon name="notifications" className={unread > 0 ? "icon--filled" : ""} />
      <Badge unread={unread} />
    </span>
  );
}

/**
 * アプリバー用のベル。アイコンボタン（容器 40・タッチ 48・アイコン 24）の**外**にバッジを置く。
 * M3E のアイコンボタンは中身を容器で切り取るため、中に置くとバッジが欠ける。
 * medium 以上はメニュー（menuId）、compact はボトムシートを開く（onOpen）。どちらもアカウントの隣。
 */
function Bell({ menuId, onOpen }: { menuId?: string; onOpen?: () => void }) {
  const unread = useUnread();
  return (
    <span slot="trailing" className="bell">
      <M3eIconButton
        aria-label={unread > 0 ? `通知（未読 ${unread} 件）` : "通知"}
        {...(onOpen ? { onClick: onOpen } : {})}
      >
        <M3eIcon name="notifications" className={unread > 0 ? "icon--filled" : ""} />
        {menuId ? <M3eMenuTrigger htmlFor={menuId} /> : null}
      </M3eIconButton>
      <Badge unread={unread} />
    </span>
  );
}

/**
 * ポインタで押す印。行（m3e-list-action）は素の click を自分で受けて開くので、React の合成イベントではなく
 * 素のリスナーで止める（React は root で受けるため、stopPropagation しても行には届いてしまう）
 */
function PointerReadToggle({
  slot,
  onClick,
  icon: iconName,
  label,
}: {
  slot?: string | undefined;
  onClick: () => void;
  icon: string;
  label: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const latest = useRef(onClick);
  latest.current = onClick;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (e: Event) => e.stopPropagation();
    const click = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
      latest.current();
    };
    el.addEventListener("pointerdown", stop);
    el.addEventListener("pointerup", stop);
    el.addEventListener("click", click);
    return () => {
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("pointerup", stop);
      el.removeEventListener("click", click);
    };
  }, []);
  return (
    <span
      ref={ref}
      {...(slot ? { slot } : {})}
      className="notif-row__read notif-row__read--pointer"
      aria-hidden="true"
      title={label}
    >
      <M3eIcon name={iconName} />
    </span>
  );
}

/**
 * 行の 既読⇄未読 の切り替え（利用者指示 2026-11-05）。未読の行は ✓（既読にする）、既読の行は「未読にする」。
 * 行を開かずにその通知だけ切り替える（押しても画面は移らない）。
 * pointerOnly: 行そのものがボタン（m3e-list-action）のときは、中にボタンを入れ子にしない（a11y nested-interactive）。
 * ポインタで押せる印だけにし、キーボード・読み上げでは行を開く／「すべて既読にする」／長押しのメニューで切り替える
 */
export function ReadToggle({
  title,
  read,
  onToggle,
  slot,
  pointerOnly = false,
}: {
  title: string;
  /** いま既読か（既読なら「未読にする」を出す） */
  read: boolean;
  onToggle: () => void;
  slot?: string;
  pointerOnly?: boolean;
}) {
  const iconName = read ? "mark_chat_unread" : "done";
  const label = read ? "未読にする" : "既読にする";
  if (pointerOnly)
    return <PointerReadToggle slot={slot} onClick={onToggle} icon={iconName} label={label} />;
  return (
    <M3eIconButton
      {...(slot ? { slot } : {})}
      className="notif-row__read"
      aria-label={`${title} を${label}`}
      title={label}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      <M3eIcon name={iconName} />
    </M3eIconButton>
  );
}

/**
 * medium 以上の通知パネル（F-11 最小通知 / D8）。M3 の Scaffold では「浮遊する一時的なペイン」。幅は推奨値 360。
 * 押した通知は既読にして、対象（その版のエディタ）へ飛ぶ。
 */
function NotifMenuPanelRow({
  n,
  openOne,
  onMarkRead,
  onMarkUnread,
}: {
  n: NonNullable<ReturnType<typeof useNotifications>["list"]>[number];
  openOne: ReturnType<typeof useNotifications>["openOne"];
  onMarkRead: (id: Id<"notifications">) => void;
  onMarkUnread: (id: Id<"notifications">) => void;
}) {
  const menuId = `notif-ctx-${n.id}`;
  const ctxOpen = useNotificationRowContextOpen(menuId);
  return (
    <M3eMenuItem
      className={`notif ${n.readAt === undefined ? "notif--unread" : ""}`}
      data-kind={n.kind}
      data-count={n.count}
      onClick={() => void openOne.run(n)}
      onContextMenu={ctxOpen.onContextMenu}
      onKeyDown={ctxOpen.onKeyDown}
    >
      <M3eIcon slot="icon" name={icon[n.kind] ?? "notifications"} />
      <span className="notif__body">
        <span className="notif__title">
          {n.readAt === undefined ? <span className="sr-only">未読 </span> : null}
          {n.title}
        </span>
        <span className="notif__sub">{n.body}</span>
        <span className="notif__time">
          {formatJstShort(n.createdAt)}
          <NotifCount count={n.count} />
        </span>
      </span>
      <span slot="trailing-icon" className="notif-row__actions">
        {/* 開かずに 既読⇄未読 を切り替えるボタンを常に出す（利用者指示 2026-11-05） */}
        <ReadToggle
          title={n.title}
          read={n.readAt !== undefined}
          onToggle={() =>
            (n.readAt === undefined ? onMarkRead : onMarkUnread)(n.id as Id<"notifications">)
          }
        />
        <NotificationRowMoreTrigger
          n={{ id: n.id, readAt: n.readAt, title: n.title }}
          menuId={menuId}
        />
      </span>
    </M3eMenuItem>
  );
}

function Menu({ id }: { id: string }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<NotifFilter>("all");
  const { list, unread, doMarkAll, doMarkUnread, doMarkReadOnly, openOne } =
    useNotifications(filter);
  const handlers = {
    markRead: (notificationId: Id<"notifications">) => void doMarkReadOnly.run(notificationId),
    markUnread: (notificationId: Id<"notifications">) => void doMarkUnread.run(notificationId),
  };
  return (
    <>
      <M3eMenu id={id} positionX="before" className="notif-menu">
        <div className="notif-menu__header">
          <span className="label-large">通知</span>
          <span className="spacer" />
          <NotifFilterGroup value={filter} onChange={setFilter} inMenu />
        </div>
        {unread > 0 ? (
          <M3eMenuItem disabled={doMarkAll.pending} onClick={() => void doMarkAll.run()}>
            <M3eIcon slot="icon" name="done_all" />
            すべて既読にする
          </M3eMenuItem>
        ) : null}
        {/* 全画面の通知（制作物・種類で絞り込める）。menu の中なので menu item で置く */}
        <M3eMenuItem
          onClick={() =>
            void navigate({
              to: "/notifications",
              search: filter === "unread" ? { unread: true } : {},
            })
          }
        >
          <M3eIcon slot="icon" name="fullscreen" />
          すべての通知
        </M3eMenuItem>
        {!list || list.length === 0 ? (
          <p className="muted small notif-menu__empty">
            {filter === "unread" ? "未読の通知はありません" : "通知はありません"}
          </p>
        ) : (
          list.map((n) => (
            <NotifMenuPanelRow
              key={n.id}
              n={n}
              openOne={openOne}
              onMarkRead={handlers.markRead}
              onMarkUnread={handlers.markUnread}
            />
          ))
        )}
      </M3eMenu>
      {(list ?? []).map((n) => (
        <NotificationRowContextMenu
          key={`ctx-${n.id}`}
          menuId={`notif-ctx-${n.id}`}
          items={notificationActionItems({ id: n.id, readAt: n.readAt, title: n.title }, handlers)}
        />
      ))}
    </>
  );
}

/**
 * compact の通知。M3 の Scaffold では「下端にドックしたペイン」＝モーダルのボトムシート（半分 → 全部）。
 * 下部バーの「通知」から開き、外側を押す・下へ払う・通知を押すと閉じる。
 */
function Sheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<NotifFilter>("all");
  const { list, unread, doMarkAll, doMarkUnread, doMarkReadOnly, openOne } =
    useNotifications(filter);
  const { sheetHandlers, sheet } = useNotificationLongPressSheet({
    markRead: (notificationId) => void doMarkReadOnly.run(notificationId),
    markUnread: (notificationId) => void doMarkUnread.run(notificationId),
  });
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current as
      | (HTMLElement & { show?: (d?: number) => void; hide?: () => void })
      | null;
    if (!el) return;
    el.setAttribute("detents", "half full");
    if (open) {
      const id = requestAnimationFrame(() => el.show?.(0));
      return () => cancelAnimationFrame(id);
    }
    el.hide?.();
    return;
  }, [open]);
  return (
    <M3eBottomSheet
      ref={ref as never}
      modal
      hideable
      handle
      handleLabel="通知"
      className="notif-sheet"
      onClosed={onClose}
    >
      <div slot="header" className="notif-sheet__header">
        <span className="title-small">通知</span>
        <span className="spacer" />
        <M3eIconButton
          aria-label="すべての通知を開く"
          onClick={() => {
            onClose();
            void navigate({
              to: "/notifications",
              search: filter === "unread" ? { unread: true } : {},
            });
          }}
        >
          <M3eIcon name="fullscreen" />
        </M3eIconButton>
        {unread > 0 ? (
          <M3eButton
            variant="text"
            disabled={doMarkAll.pending}
            onClick={() => void doMarkAll.run()}
          >
            すべて既読にする
          </M3eButton>
        ) : null}
      </div>
      <div className="notif-sheet__filter">
        <NotifFilterGroup value={filter} onChange={setFilter} />
      </div>
      {!list || list.length === 0 ? (
        <p className="muted notif-sheet__empty">
          {filter === "unread" ? "未読の通知はありません" : "通知はありません"}
        </p>
      ) : (
        <M3eActionList className="list notif-list" aria-label="通知">
          {list.map((n) => (
            <M3eListAction
              key={n.id}
              className={`list__item notif ${n.readAt === undefined ? "notif--unread" : ""}`}
              data-kind={n.kind}
              data-count={n.count}
              onClick={() => {
                onClose();
                void openOne.run(n);
              }}
              {...sheetHandlers(n)}
            >
              <M3eIcon slot="leading" name={icon[n.kind] ?? "notifications"} />
              <span className="list__headline notif__title">
                {n.readAt === undefined ? <span className="sr-only">未読 </span> : null}
                {n.title}
              </span>
              <span slot="supporting-text">
                {n.body}
                <span className="notif__time">
                  　{formatJstShort(n.createdAt)}
                  <NotifCount count={n.count} />
                </span>
              </span>
              <ReadToggle
                slot="trailing"
                pointerOnly
                title={n.title}
                read={n.readAt !== undefined}
                onToggle={() =>
                  void (n.readAt === undefined ? doMarkReadOnly : doMarkUnread).run(
                    n.id as Id<"notifications">,
                  )
                }
              />
            </M3eListAction>
          ))}
        </M3eActionList>
      )}
      {sheet}
    </M3eBottomSheet>
  );
}

/**
 * アプリアイコンの件数を未読の通知の数に合わせ、既読になった通知を端末から閉じる（useSystemNotificationSync）。
 * 端末の通知（Web Push）を押して開いたとき（?from_notification=。まとめた通知はカンマ区切り）は
 * その通知を既読にして、印を URL から消す。描画はしない。シェルに 1 つだけ置く
 */
function AppBadge() {
  const { isAuthenticated } = useConvexAuth();
  const markRead = useMutation(api.notifications.markRead);
  useEffect(() => {
    if (!isAuthenticated) return;
    const url = new URL(window.location.href);
    const ids = (url.searchParams.get("from_notification") ?? "").split(",").filter(Boolean);
    if (ids.length === 0) return;
    url.searchParams.delete("from_notification");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    for (const id of ids.slice(0, 20))
      void markRead({ notificationId: id as Id<"notifications"> }).catch(() => undefined);
  }, [isAuthenticated]);
  // サインアウトの途中（認証が外れた直後）に問い合わせない
  useSystemNotificationSync(isAuthenticated);

  // 端末の通知（この端末から出したもの）を押したとき: 開いているアプリの中で画面を移す（読み込み直さない。デモの中身を保つ）
  const router = useRouter();
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { type?: string; url?: string; id?: string | null } | null;
      if (d?.type !== "mf100-notification-open" || typeof d.url !== "string") return;
      if (d.id && isAuthenticated)
        void markRead({ notificationId: d.id as Id<"notifications"> }).catch(() => undefined);
      router.history.push(d.url);
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [isAuthenticated]);

  // デモ（サーバー無し）: 通知をオンにしていれば、新しく届いた通知をこの端末のバナーで出す（Web Push の代わり）
  const local = useDevicePush();
  const list = useQuery(
    api.notifications.list,
    isAuthenticated && local.local && local.on ? { limit: 20 } : "skip",
  );
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!list) return;
    if (seen.current === null) {
      // 開いた時点で届いていたものは出さない（新しく来たものだけ）
      seen.current = new Set(list.map((n) => n.id));
      return;
    }
    for (const n of list) {
      if (seen.current.has(n.id)) continue;
      seen.current.add(n.id);
      if (n.readAt !== undefined) continue;
      void showDeviceNotification({
        title: n.title,
        body: n.body ?? "",
        url: notificationPath(n),
        tag: pushTagOf(n),
        notificationId: n.id,
        createdAt: n.createdAt,
        inApp: true,
      });
    }
  }, [list]);
  return null;
}

export const NotificationsBell = { Icon, Bell, Menu, Sheet, AppBadge };
