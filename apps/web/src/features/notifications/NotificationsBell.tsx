import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import { notificationPath, pushTagOf } from "@mf100/domain";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { formatJstShort } from "@/lib/format";
import { showDeviceNotification } from "@/lib/push";
import { useDevicePush } from "./useDevicePush";
import { useSystemNotificationSync } from "./useSystemNotificationSync";
import { useAction } from "@/lib/useAction";
import { useStableQuery } from "@/lib/useStableQuery";
import { M3eBottomSheet } from "@m3e/react/bottom-sheet";
import { M3eButton } from "@m3e/react/button";
import { M3eFilterChip } from "@m3e/react/chips";
import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";
import { M3eActionList, M3eListAction } from "@m3e/react/list";
import { M3eMenu, M3eMenuItem, M3eMenuItemCheckbox, M3eMenuTrigger } from "@m3e/react/menu";

const icon: Record<string, string> = {
  revision_submitted: "upload_file",
  review_assigned: "assignment_ind",
  comment_posted: "chat",
  comment_decided: "rule",
  comment_assigned: "person_pin",
  check_requested: "fact_check",
  check_completed: "task_alt",
  deadline_approaching: "alarm",
  work_finalized: "verified",
  work_reopened: "lock_open",
  revision_voided: "block",
  auto_proofread_done: "smart_toy",
  rule_proposed: "spellcheck",
  rule_proposal_decided: "rule",
  mentioned: "alternate_email",
  feedback_posted: "forum",
  feedback_mentioned: "alternate_email",
};

function useUnread() {
  return useQuery(api.notifications.unreadCount, {}) ?? 0;
}

/** 一覧に一度に足す数と、続きを読める深さ（サーバーの notifications.feed の上限と同じ） */
const PAGE = 20;
const MAX = 1000;

/** 通知の一覧と操作（パネルとシートで共用） */
function useNotifications() {
  const navigate = useNavigate();
  const [limit, setLimit] = useState(PAGE);
  const [unreadOnly, setUnreadOnly] = useState(false);
  // 続きを読むあいだも、届くまで今の一覧を出しておく。一覧は主題（スレッド → 版 → 制作物）ごとの 1 項目
  const feed = useStableQuery(api.notifications.feed, { limit, unreadOnly });
  const list = feed?.items;
  const markRead = useMutation(api.notifications.markRead);
  const markUnread = useMutation(api.notifications.markUnread);
  const markAllRead = useMutation(api.notifications.markAllRead);
  const doMarkAll = useAction(async () => {
    await markAllRead({});
  });
  const openOne = useAction(async (n: NonNullable<typeof list>[number]) => {
    // 中身の通知が既読でも、同じ主題に未読があればまとめて既読にする
    if (n.unread) await markRead({ notificationId: n.id as Id<"notifications"> });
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
  // 「すべて既読」は、出している分ではなくサーバーの未読数で出す（古い未読が残っていても消えないように）
  const unread = useUnread();
  const undoRead = useAction(async (n: NonNullable<typeof list>[number]) => {
    await markUnread({ notificationId: n.id as Id<"notifications"> });
  });
  const more = feed?.hasMore && limit < MAX ? () => setLimit((l) => l + PAGE) : null;
  const toggleUnreadOnly = () => {
    setUnreadOnly((v) => !v);
    setLimit(PAGE);
  };
  return { list, unread, doMarkAll, openOne, undoRead, more, unreadOnly, toggleUnreadOnly };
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

/** 主題にまとめた通知の数（1 件なら出さない） */
function Count({ n }: { n: number }) {
  return n > 1 ? <span className="notif__count">・{n} 件</span> : null;
}

/**
 * medium 以上の通知パネル（F-11 最小通知 / D8）。M3 の Scaffold では「浮遊する一時的なペイン」。幅は推奨値 360。
 * 押した通知は既読にして、対象（その版のエディタ）へ飛ぶ。
 */
function Menu({ id }: { id: string }) {
  const { list, unread, doMarkAll, openOne, undoRead, more, unreadOnly, toggleUnreadOnly } =
    useNotifications();
  return (
    <M3eMenu id={id} positionX="before" className="notif-menu">
      <div className="notif-menu__header">
        <span className="label-large">通知</span>
      </div>
      {/* 絞り込み・未読に戻すではメニューを閉じない（既定は押すと閉じる） */}
      <M3eMenuItemCheckbox
        className="notif__filter"
        checked={unreadOnly}
        onClickCapture={(e) => {
          e.preventDefault();
          toggleUnreadOnly();
        }}
      >
        未読のみ
      </M3eMenuItemCheckbox>
      {unread > 0 ? (
        <M3eMenuItem disabled={doMarkAll.pending} onClick={() => void doMarkAll.run()}>
          <M3eIcon slot="icon" name="done_all" />
          すべて既読にする
        </M3eMenuItem>
      ) : null}
      {!list || list.length === 0 ? (
        <p className="muted small notif-menu__empty">通知はありません</p>
      ) : (
        list.map((n) => (
          <div key={n.id} className="notif-row">
            <M3eMenuItem
              className={`notif ${n.unread ? "notif--unread" : ""}`}
              data-count={n.count}
              onClick={() => void openOne.run(n)}
            >
              <M3eIcon slot="icon" name={icon[n.kind] ?? "notifications"} />
              <span className="notif__body">
                <span className="notif__title">
                  {n.unread ? <span className="sr-only">未読 </span> : null}
                  {n.title}
                </span>
                <span className="notif__sub">{n.body}</span>
                <span className="notif__time">
                  {formatJstShort(n.createdAt)}
                  <Count n={n.count} />
                </span>
              </span>
            </M3eMenuItem>
            {n.unread ? null : (
              <M3eMenuItem
                className="notif__undo"
                aria-label="未読に戻す"
                disabled={undoRead.pending}
                onClickCapture={(e) => {
                  e.preventDefault();
                  void undoRead.run(n);
                }}
              >
                <M3eIcon slot="icon" name="mail" />
              </M3eMenuItem>
            )}
          </div>
        ))
      )}
      {more ? (
        <div className="notif__more">
          <M3eButton variant="text" onClick={more}>
            続きを表示
          </M3eButton>
        </div>
      ) : null}
    </M3eMenu>
  );
}

/**
 * compact の通知。M3 の Scaffold では「下端にドックしたペイン」＝モーダルのボトムシート（半分 → 全部）。
 * 下部バーの「通知」から開き、外側を押す・下へ払う・通知を押すと閉じる。
 */
function Sheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { list, unread, doMarkAll, openOne, undoRead, more, unreadOnly, toggleUnreadOnly } =
    useNotifications();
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
        {/* 切り替えのボタン（aria-pressed）として読ませる */}
        <M3eFilterChip role="button" selected={unreadOnly} onClick={toggleUnreadOnly}>
          未読のみ
        </M3eFilterChip>
        <span className="spacer" />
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
      {!list || list.length === 0 ? (
        <p className="muted notif-sheet__empty">通知はありません</p>
      ) : (
        <M3eActionList className="list notif-list" aria-label="通知">
          {list.map((n) => (
            // 行を一覧の項目にし、開く操作と「未読に戻す」をその中に並べる（一覧の直下にボタンを置かない）
            <div key={n.id} role="listitem" className="notif-row">
              <M3eListAction
                role="none"
                className={`list__item notif ${n.unread ? "notif--unread" : ""}`}
                data-count={n.count}
                onClick={() => {
                  onClose();
                  void openOne.run(n);
                }}
              >
                <M3eIcon slot="leading" name={icon[n.kind] ?? "notifications"} />
                <span className="list__headline notif__title">
                  {n.unread ? <span className="sr-only">未読 </span> : null}
                  {n.title}
                </span>
                <span slot="supporting-text">
                  {n.body}
                  <span className="notif__time">
                    　{formatJstShort(n.createdAt)}
                    <Count n={n.count} />
                  </span>
                </span>
              </M3eListAction>
              {n.unread ? null : (
                <M3eIconButton
                  className="notif__undo"
                  aria-label="未読に戻す"
                  disabled={undoRead.pending}
                  onClick={() => void undoRead.run(n)}
                >
                  <M3eIcon name="mail" />
                </M3eIconButton>
              )}
            </div>
          ))}
        </M3eActionList>
      )}
      {more ? (
        <div className="notif__more">
          <M3eButton variant="text" onClick={more}>
            続きを表示
          </M3eButton>
        </div>
      ) : null}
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
