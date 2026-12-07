import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test as base, expect, type Locator, type Page } from "@playwright/test";

/**
 * デモ版の画面を操る部品。e2e/screenshots.mjs の同名の関数を、spec から使えるように切り出したもの。
 * 画面の構造（M3E の部品・クラス名）に依存する知識はここに集め、spec は「誰が・何をして・どうなるか」だけを書く。
 * 画面が変わって壊れたら、まずここを直す（spec を書き換えて回るのではなく）
 */

export const FIXTURES = fileURLToPath(new URL("../fixtures/", import.meta.url));
export const fixture = (name: string) => resolve(FIXTURES, name);

/** デモのアカウント（apps/web/src/demo のシード） */
export type DemoUser =
  | "mock-nogiku-creator"
  | "mock-nogiku-reviewer"
  | "mock-nogiku-manager"
  | "mock-nogiku-approver"
  | "mock-nogiku-admin";

/** 制作物一覧の行（「局 › 担当」の入れ子のリストの項目） */
export const WORKS_ENTRY = ".works .works-table tbody tr";
/** シードの制作物 */
export const PAMPHLET = "MF100 公式パンフレット";
export const LONG_TITLE = "100nc_デザインガイドライン";
export const POSTER = "EVE 企画ポスター";
export const PROMO_VIDEO = "MF100 告知動画";
export const SITE = "公式サイト トップページ";
export const FIGMA_SCREENS = "公式サイト 画面デザイン（Figma）";
export const INSTAGRAM = "公式 Instagram 開催告知";
/** 提出前の確認（§58）。提出は止めないが、ふだんの提出に合わせて印を付けておく */
export const SELF_CHECKS = ["theme_font", "balance", "committee_output"] as const;

type Demo = {
  ensureSeeded(): Promise<void>;
  signIn(sub: string): Promise<void>;
  signOut(): Promise<void>;
  users(): Promise<{ sub: string; name: string }[]>;
};
type Router = { navigate(opts: { to: string; search?: Record<string, string> }): Promise<void> };
declare global {
  var __mf100demo: Demo | undefined;
  var __mf100router: Router | undefined;
}

export class App {
  constructor(readonly page: Page) {}

  /** サインイン画面を開き、デモのデータを用意する。各 spec の入口（データはページを読み直すたびに作り直される） */
  async start() {
    await this.page.goto("/signin");
    await this.ready();
    await this.page.evaluate(() => globalThis.__mf100demo!.ensureSeeded());
  }

  ready() {
    return this.page.waitForFunction(
      () => Boolean(globalThis.__mf100demo && globalThis.__mf100router),
      null,
      { timeout: 30_000 },
    );
  }

  /**
   * 画面が落ち着くまで待つ（2 フレーム経過し、有限の animation / transition が終わるまで。Shadow DOM 内も見る）。
   * M3E のメニューやダイアログは開閉の transition 中に押すと外れるので、その前に使う。
   * スクロール連動の animation（animation-timeline: scroll()）は終わらないので、document.timeline のものだけを見る
   */
  settle() {
    return this.page.evaluate(
      () =>
        new Promise<void>((done) => {
          const limit = performance.now() + 3000;
          const busy = () => {
            const roots: (Document | ShadowRoot)[] = [document];
            for (const r of roots)
              for (const el of r.querySelectorAll("*"))
                if (el.shadowRoot) roots.push(el.shadowRoot);
            return roots.some((r) =>
              r.getAnimations().some((a) => {
                const t = a.effect?.getComputedTiming();
                return (
                  a.timeline === document.timeline &&
                  a.playState === "running" &&
                  t !== undefined &&
                  t.iterations !== Infinity
                );
              }),
            );
          };
          const check = () =>
            !busy() || performance.now() > limit ? done() : requestAnimationFrame(check);
          requestAnimationFrame(() => requestAnimationFrame(check));
        }),
    );
  }

  /**
   * SPA 内で移動する（デモのデータはメモリ上にあるので page.goto で読み直すと消える）。
   * 校正画面を離れるときの「校正を完了しますか？」は「あとで」で閉じて進む
   */
  async go(path: string) {
    const page = this.page;
    const nav = page.evaluate(
      (p) => {
        const [to, q] = p.split("?");
        const search = q ? Object.fromEntries(new URLSearchParams(q)) : undefined;
        return globalThis.__mf100router!.navigate(search ? { to: to!, search } : { to: to! });
      },
      path.replace(/^https?:\/\/[^/]+/, ""),
    );
    let moved = false;
    const leave = page.locator("m3e-dialog[open]", { hasText: "校正を完了しますか？" });
    const watch = (async () => {
      while (!moved) {
        if (await leave.count()) {
          await leave.locator("m3e-button", { hasText: "あとで" }).click();
          return;
        }
        await page.waitForTimeout(100);
      }
    })();
    try {
      await nav;
    } finally {
      moved = true;
    }
    await watch;
    await this.settle();
  }

  /** 別の人としてサインインし直す（入口の振り分けが終わり /make・/check に着くまで待つ） */
  async signInAs(sub: DemoUser) {
    await this.page.evaluate(() => globalThis.__mf100demo!.signOut());
    await this.go("/signin");
    await this.page.evaluate(async (s) => {
      await globalThis.__mf100demo!.ensureSeeded();
      await globalThis.__mf100demo!.signIn(s);
    }, sub);
    await this.page.waitForURL((u) => ["/make", "/check"].includes(u.pathname), {
      timeout: 10_000,
    });
    await this.settle();
  }

  async user(sub: DemoUser) {
    const all = await this.page.evaluate(() => globalThis.__mf100demo!.users());
    const u = all.find((x) => x.sub === sub);
    if (!u) throw new Error(`デモのユーザーがいない: ${sub}`);
    return u;
  }

  btn(text: string) {
    return this.page.locator("m3e-button", { hasText: text }).first();
  }

  dialog() {
    return this.page.locator("m3e-dialog[open]");
  }

  /** ユーザー選択 UI（UserPicker）で名前を検索して 1 人（または 1 グループ）選ぶ */
  async pickUser(scope: Locator, name: string) {
    const input = scope.locator(".picker__input").first();
    await input.click();
    await input.fill(name);
    await this.page
      .getByRole("option", { name: new RegExp(name) })
      .first()
      .click();
    await this.settle();
  }

  /**
   * 日付の欄（DateField）のカレンダーから、表示中の月の日を選んで決定する。
   * 選ぶあいだに入力欄へ入った値を順に返す（M3E の date-input の value の代入を記録する）
   */
  async pickDayFromCalendar(scope: Locator, day: number) {
    const page = this.page;
    const input = scope.locator("m3e-date-input").first();
    await input.evaluate((el) => {
      const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")!;
      const sets: (number | null)[] = [];
      (el as unknown as { __sets: typeof sets }).__sets = sets;
      Object.defineProperty(el, "value", {
        configurable: true,
        get() {
          return desc.get!.call(this);
        },
        set(v: Date | null) {
          sets.push(v ? v.getTime() : null);
          desc.set!.call(this, v);
        },
      });
    });
    const toggle = scope.locator("m3e-datepicker-toggle").first();
    const pickerId = await toggle.evaluate((el) => (el as unknown as { htmlFor: string }).htmlFor);
    await scope.locator("m3e-icon-button:has(m3e-datepicker-toggle)").first().click();
    await this.settle();
    // 決定は操作の並びの最後（取り消し・決定）
    const picker = page.locator(`m3e-datepicker[id="${pickerId}"]`);
    // カレンダーは前後の月も描いている（切り替えの動き）。いま見えている枠の中の日を押す
    const cells = picker.getByText(String(day), { exact: true });
    const frame = await picker.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    });
    for (const box of await Promise.all((await cells.all()).map((c) => c.boundingBox()))) {
      if (!box) continue;
      const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
      if (cx < frame.x || cx > frame.x + frame.w || cy < frame.y || cy > frame.y + frame.h)
        continue;
      await page.mouse.click(cx, cy);
      break;
    }
    await picker.locator(".actions m3e-button").last().click();
    await this.settle();
    return input.evaluate((el) => (el as unknown as { __sets: (number | null)[] }).__sets);
  }

  /** 下部ナビ・レールの入口を押して移る（一覧のフィルターの覚え書きは、この道で効く） */
  async navTo(to: "/make" | "/check" | "/works") {
    await this.page.locator(`m3e-nav-item[data-to="${to}"]`).click();
    await this.page.waitForURL((u) => u.pathname === to);
    await this.settle();
  }

  /** 制作物一覧の状態のチップ（進行中・保留・校了） */
  worksLifecycleChip(label: string) {
    return this.page.locator(".works__controls m3e-filter-chip", { hasText: label });
  }

  /** 制作物一覧の制作者・校了者のフィルター: チップからダイアログを開き、名前で 1 人選ぶ */
  async filterWorksByPerson(role: "creator" | "approver", name: string) {
    await this.page.locator(`.works__person--${role}`).click();
    await this.page.waitForSelector('m3e-dialog[open] input[role="combobox"]');
    await this.settle();
    await this.pickUser(this.dialog(), name);
    await this.page.waitForSelector("m3e-dialog[open]", { state: "detached" });
    await this.settle();
  }

  /** 制作物一覧のフィルターを解除する */
  async clearWorksFilter() {
    await this.page.locator(".works__clear").click();
    await this.settle();
  }

  /** エディタのアプリバーの戻るで制作物一覧へ戻る */
  async backToWorksList() {
    await this.page.locator('m3e-icon-button[aria-label="制作物一覧へ戻る"]').click();
    await this.page.waitForURL((u) => u.pathname === "/works");
    await this.page.locator(WORKS_ENTRY).first().waitFor();
    await this.settle();
  }

  /** PDF の最初のページが描かれるまで待つ */
  pdfReady() {
    return this.page.waitForFunction(
      () => (document.querySelector<HTMLCanvasElement>(".viewer__page canvas")?.width ?? 0) > 0,
      null,
      { timeout: 30_000 },
    );
  }

  /** 制作物一覧から題名で開き、そのパスを返す */
  async openWork(title: string) {
    await this.go("/works");
    const entry = this.page.locator(WORKS_ENTRY, { hasText: title }).first();
    await entry.click();
    await this.page.waitForURL(/\/works\/[^/]+$/);
    await this.settle();
    return new URL(this.page.url()).pathname;
  }

  /**
   * 版提出ダイアログを開いてファイルを置き、転送と検証が終わるまで待つ（確定はしない）。
   * beforeStart は「アップロードを開始」の前に入力を足すところ（専門確認・提出前の確認など）
   */
  async uploadRevision(
    buttonText: "最初の版を提出" | "新しい版を提出",
    files: string[],
    summary: string,
    beforeStart?: () => Promise<void>,
  ) {
    const page = this.page;
    await this.btn(buttonText).click();
    await page.waitForSelector('m3e-dialog[open] input[type="file"]');
    await page.setInputFiles('m3e-dialog[open] input[type="file"]', files);
    await page.fill("m3e-dialog[open] textarea >> nth=0", summary);
    if (beforeStart) await beforeStart();
    await this.dialog().locator("m3e-button", { hasText: "アップロードを開始" }).click();
    await expect(page.locator(".upload-item__state--verified")).toHaveCount(files.length, {
      timeout: 30_000,
    });
  }

  /** 提出前の確認（3 つ）に印を付ける */
  async tickSelfChecks() {
    for (const id of SELF_CHECKS)
      await this.dialog().locator(`m3e-checkbox#self-check-${id}`).click();
  }

  /** 画像の紙面が描かれるまで待つ */
  imageReady() {
    return this.page.waitForFunction(
      () => (document.querySelector<HTMLImageElement>(".viewer__page img")?.naturalWidth ?? 0) > 0,
      null,
      { timeout: 30_000 },
    );
  }

  /** 動画の長さが分かるまで待つ */
  videoReady() {
    return this.page.waitForFunction(
      () => (document.querySelector<HTMLVideoElement>(".vplayer video")?.readyState ?? 0) >= 1,
      null,
      { timeout: 30_000 },
    );
  }

  /**
   * 提出を確定して、その版（/v/<n>）の紙面が描かれるまで待つ。版の URL を返す。
   * ready は紙面の描き終わりの待ち方（既定は PDF）
   */
  async confirmRevision(n: number, ready: () => Promise<unknown> = () => this.pdfReady()) {
    await this.dialog().locator("m3e-button", { hasText: "提出を確定する" }).click();
    await this.page.waitForURL(new RegExp(`/v/${n}$`), { timeout: 15_000 });
    await ready();
    return new URL(this.page.url()).pathname;
  }

  /** 転送と検証が全部の項目で済むまで待つ（項目の数が決まっていない提出。SNS 投稿など） */
  async allVerified() {
    const items = this.page.locator("m3e-dialog[open] .upload-item");
    await expect(items).not.toHaveCount(0);
    await expect
      .poll(
        async () =>
          (await items.count()) ===
          (await this.page.locator("m3e-dialog[open] .upload-item__state--verified").count()),
        { timeout: 30_000 },
      )
      .toBe(true);
  }

  /** エディタの引き出し（コメント／版／情報）を開く */
  async drawer(label: "コメント" | "版" | "情報") {
    const page = this.page;
    const bar = page.locator(".ws__side-toolbar");
    if (await bar.isVisible()) {
      await bar.locator(`m3e-icon-button[aria-label^="${label}"]`).click();
    } else {
      const tab = page.locator(".drawer .pane-tabs m3e-tab", { hasText: label }).first();
      if ((await tab.getAttribute("selected")) === null) await tab.click();
    }
    await page.waitForSelector(".drawer__body");
    await this.settle();
  }

  /** 表示中の版を無効にする（「版」の引き出しから。理由が要る） */
  async voidShownRevision(reason: string) {
    await this.drawer("版");
    await this.page.locator("m3e-button.versions__void").click();
    await this.dialog().locator("textarea").fill(reason);
    await this.dialog().locator("m3e-button", { hasText: "無効化する" }).click();
    await this.page.waitForSelector("m3e-dialog[open]", { state: "detached" });
  }

  /** 紙面をなぞって（範囲）その場の投稿欄からコメントする。座標は紙面の幅・高さに対する割合 */
  async commentOnRect(x0: number, y0: number, x1: number, y1: number, body: string) {
    const page = this.page;
    const box = await page.locator(".viewer__overlay").first().boundingBox();
    if (!box) throw new Error("紙面が表示されていない");
    await page.mouse.move(box.x + box.width * x0, box.y + box.height * y0);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * x1, box.y + box.height * y1, { steps: 8 });
    await page.mouse.up();
    await this.send(body);
  }

  /** 書式付きの文章の紙面で文字を選び、その場の投稿欄からコメントする */
  async commentOnText(needle: string, body: string) {
    await this.page.evaluate((n) => {
      const root = document.querySelector(".rich-viewer__page .doc")!;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const i = t.textContent!.indexOf(n);
        if (i < 0) continue;
        const range = document.createRange();
        range.setStart(t, i);
        range.setEnd(t, i + n.length);
        getSelection()!.removeAllRanges();
        getSelection()!.addRange(range);
        document
          .querySelector(".rich-viewer__wrap")!
          .dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
        return;
      }
      throw new Error(`紙面に「${n}」が無い`);
    }, needle);
    await this.send(body);
  }

  /** 添付を切り替える（下部ツールバーのピンのボタンのメニュー） */
  async pickArtifact(name: string) {
    await this.page.locator('.ws__toolbar m3e-icon-button[aria-label="コメントの表示"]').click();
    await this.page
      .locator("#viewer-more-menu m3e-menu-item-radio:visible", { hasText: name })
      .first()
      .click();
    await this.settle();
  }

  /** 位置なしのコメント（コメントの一覧の下の入口） */
  async freeComment(body: string) {
    await this.page.locator(".comments__free").click();
    await this.send(body);
  }

  async send(body: string) {
    const page = this.page;
    await page.waitForSelector(".compose-pop .rt__content");
    await page.fill(".compose-pop .rt__content", body);
    await page.locator(".compose-pop .rt__send").click();
    await page.waitForSelector(".compose-pop", { state: "detached" });
  }

  threads() {
    return this.page.locator(".comments .thread");
  }

  /** 開いているスレッドのパネルから返信する */
  async reply(body: string) {
    const page = this.page;
    const field = page.locator(".thread-panel__composer .rt__content");
    await field.fill(body);
    await page.locator(".thread-panel__composer .rt__send").click();
    await expect(field).toHaveText("");
    await this.settle();
  }

  /**
   * アプリバーのベルから通知の一覧を開く（広い画面は Menu、compact は Bottom sheet）。
   * 返す部品: 項目（主題ごと。件数は data-count）、未読の項目、未読に戻す、未読のみ、閉じる
   */
  async openNotifications() {
    const page = this.page;
    const compact = (page.viewportSize()?.width ?? 1440) < 600;
    await page.locator('.bell m3e-icon-button[aria-label^="通知"]').click();
    const scope = page.locator(compact ? "m3e-bottom-sheet.notif-sheet[open]" : "#notif-menu");
    if (compact) await scope.waitFor();
    else await page.waitForSelector("#notif-menu .notif-menu__header:visible");
    await this.settle();
    return {
      items: scope.locator(".notif"),
      unread: scope.locator(".notif--unread"),
      /** 件数が n の項目 */
      withCount: (n: number) => scope.locator(`.notif[data-count="${n}"]`),
      /** 件数が n の項目の「未読に戻す」（既読の項目だけにある） */
      undoWithCount: (n: number) =>
        scope.locator(`.notif-row:has(> .notif[data-count="${n}"]) .notif__undo`),
      unreadOnly: scope.locator(
        compact ? "m3e-filter-chip" : "m3e-menu-item-checkbox.notif__filter",
      ),
      close: async () => {
        await page.keyboard.press("Escape");
        await (compact ? scope.waitFor({ state: "detached" }) : this.settle());
        await this.settle();
      },
    };
  }

  /** 一覧のカードの下の行を押してスレッドのパネルを開く */
  async openPanel(card: Locator) {
    await card.locator(".thread__footer").click();
    await this.page.waitForSelector(".thread-panel");
    await this.settle();
    return this.page.locator(".thread-panel");
  }

  /** スレッドのパネルを閉じる（一覧だけに戻る）。一覧に重なっているときは「戻る」、一覧の隣に並んでいるときは「閉じる」 */
  async closePanel() {
    await this.page.locator(".thread-panel__back:visible, .thread-panel__close:visible").click();
    await this.page.waitForSelector(".thread-panel", { state: "detached" });
    await this.settle();
  }

  /** コメントの一覧（スレッドのパネルが一覧に重なると隠れる） */
  threadList() {
    return this.page.locator(".comments__main");
  }

  /** フォーカスのある一覧のカードのスレッドの ID（カードの外なら null） */
  focusedThreadCard() {
    return this.page.evaluate(
      () =>
        document.activeElement?.closest(".comments .thread")?.getAttribute("data-thread-id") ??
        null,
    );
  }

  /** 引き出しの幅を、紙面との間のハンドルをドラッグして変える */
  async resizeDrawer(width: number) {
    const page = this.page;
    const handle = await page.locator(".ws__handle").boundingBox();
    const from = (await this.editorGeometry()).drawerWidth;
    if (!handle || from === null) throw new Error("引き出しが開いていない");
    const x = handle.x + handle.width / 2;
    const y = handle.y + handle.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - (width - from), y, { steps: 8 });
    await page.mouse.up();
    await expect.poll(async () => (await this.editorGeometry()).drawerWidth).toBe(width);
  }

  /** 引き出しを閉じる（紙面との間のハンドルを押す） */
  async closeDrawer() {
    await this.page.locator(".ws__handle").click();
    await this.page.waitForSelector(".drawer", { state: "detached" });
    await this.settle();
  }

  /** 紙面（PDF の 1 ページ目・画像・動画）の表示の大きさ */
  paperSize() {
    return this.page.evaluate(() => {
      const r = document
        .querySelector(".viewer__page canvas, .viewer__page img, .vplayer video")
        ?.getBoundingClientRect();
      return { width: r?.width ?? 0, height: r?.height ?? 0 };
    });
  }

  /**
   * コメントの入力位置を選ぶ（ツールバーの「コメントの表示」のメニュー。狭い画面で倍率のメニューがあればそちら）。
   * page = 紙面上、pane = サイドパネル
   */
  async composeAt(where: "page" | "pane") {
    const more = this.page.locator('.ws__toolbar m3e-icon-button[aria-label="コメントの表示"]');
    await ((await more.count()) ? more : this.page.locator(".ws__toolbar .ws__zoom")).click();
    await this.settle();
    await this.page
      .locator('m3e-menu-item-group[aria-label="コメントの入力位置"] m3e-menu-item-radio:visible')
      .nth(where === "page" ? 0 : 1)
      .click();
    await this.settle();
  }

  /** 投稿欄（書きかけは 1 つだけのはず） */
  composers() {
    return this.page.locator(".compose-pop");
  }

  /** 投稿欄のある場所。pane = コメントの一覧の上、page = それ以外（紙面のそば・画面下・シートの下） */
  composerPlace() {
    return this.page.evaluate(() => {
      const el = document.querySelector(".compose-pop");
      return el ? (el.closest(".comments") ? "pane" : "page") : null;
    });
  }

  /** 紙面の上の印の位置（紙面の幅・高さに対する割合）。書いている位置は ".anchor-draft"、付いたコメントの範囲は ".anchor-rect" */
  markBox(selector: ".anchor-draft" | ".anchor-rect") {
    return this.page.evaluate((sel) => {
      const svg = document.querySelector(".viewer__overlay")?.getBoundingClientRect();
      const r = document.querySelector(`.viewer__overlay ${sel}`)?.getBoundingClientRect();
      if (!svg || !r) return null;
      const n = (v: number) => Math.round(v * 100) / 100;
      return {
        x: n((r.x - svg.x) / svg.width),
        y: n((r.y - svg.y) / svg.height),
        w: n(r.width / svg.width),
        h: n(r.height / svg.height),
      };
    }, selector);
  }

  /** パネルで開いているスレッドの ID（開いていなければ null） */
  openedThread() {
    return this.page.evaluate(
      () =>
        document.querySelector("[data-thread-panel]")?.getAttribute("data-thread-panel") ?? null,
    );
  }

  /** 一覧のカードのスレッドの ID（上から順） */
  threadIds() {
    return this.threads().evaluateAll((els) => els.map((e) => e.getAttribute("data-thread-id")!));
  }

  /** 紙面をなぞって範囲を選び、その場の投稿欄が出るまで待つ（投稿はしない）。座標は紙面に対する割合 */
  async markRect(x0: number, y0: number, x1: number, y1: number) {
    const page = this.page;
    const box = await page.locator(".viewer__overlay").first().boundingBox();
    if (!box) throw new Error("紙面が表示されていない");
    await page.mouse.move(box.x + box.width * x0, box.y + box.height * y0);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * x1, box.y + box.height * y1, { steps: 8 });
    await page.mouse.up();
    await page.waitForSelector(".compose-pop .rt__content");
  }

  /** 投稿欄に書く（投稿はしない）。書いた文字が入力欄から投稿欄の保管場所に届く（送るボタンの塗りが変わる）まで待つ */
  async write(body: string) {
    const field = this.page.locator(".compose-pop .rt__content");
    if (body) await field.fill(body);
    else {
      // 空にするのはキーで（fill("") は入力欄の中身だけ消えて、書きかけに届かないことがある）
      await field.click();
      await this.page.keyboard.press("ControlOrMeta+a");
      await this.page.keyboard.press("Backspace");
    }
    await expect(this.page.locator(".compose-pop .rt__send")).toHaveAttribute(
      "variant",
      body.trim() ? "filled" : "tonal",
    );
  }

  /** 紙面の上の投稿欄に書いてある文字（投稿欄が無ければ null） */
  draftText() {
    return this.page.evaluate(
      () => document.querySelector(".compose-pop .rt__content")?.textContent ?? null,
    );
  }

  /** 引き出しの幅・紙面（PDF の 1 ページ目）の大きさ・紙面のスクロール位置 */
  editorGeometry() {
    return this.page.evaluate(() => {
      const drawer = document.querySelector(".drawer")?.getBoundingClientRect();
      const paper = document.querySelector(".viewer__page canvas")?.getBoundingClientRect();
      const stage = document.querySelector<HTMLElement>(".viewer__stage");
      return {
        drawerWidth: drawer?.width ?? null,
        paperWidth: paper?.width ?? null,
        paperHeight: paper?.height ?? null,
        scrollTop: stage?.scrollTop ?? null,
        scrollLeft: stage?.scrollLeft ?? null,
      };
    });
  }

  /** いまの PDF のビューアと 1 ページ目の canvas を覚える（作り直されたかを sameViewer で見る） */
  rememberViewer() {
    return this.page.evaluate(() => {
      const g = globalThis as { __viewerNodes?: Element[] };
      g.__viewerNodes = [
        document.querySelector(".ws__viewer .viewer")!,
        document.querySelector(".viewer__page canvas")!,
      ];
    });
  }

  /** rememberViewer で覚えたビューアと canvas が、そのまま画面にあるか */
  sameViewer() {
    return this.page.evaluate(() => {
      const nodes = (globalThis as { __viewerNodes?: Element[] }).__viewerNodes ?? [];
      return (
        nodes.length === 2 &&
        nodes[0] === document.querySelector(".ws__viewer .viewer") &&
        nodes[1] === document.querySelector(".viewer__page canvas")
      );
    });
  }

  /** 紙面のコメントの印（ピン・範囲） */
  pins() {
    return this.page.locator(".viewer__overlay [data-anchor]");
  }

  /** 前版の未解決コメントの欄から、本文で選んで今の版へ持ち越す */
  async carryForward(text: string) {
    const carry = this.page.locator('[aria-label="前版の未解決コメント"]');
    await carry
      .locator(".carry", { hasText: text })
      .locator("m3e-button", { hasText: "この版へ持ち越す" })
      .click();
    await expect(carry.locator(".carry", { hasText: text })).toHaveCount(0);
  }

  /** カード・パネルの「前版の位置」の印（持ち越して、まだ誰も位置を確かめていない） */
  carriedAnchorMarks(scope: Locator) {
    return scope.locator(".thread__carried-anchor");
  }

  /** パネルの「位置を確認」 */
  async confirmCarriedAnchor(panel: Locator) {
    await panel.locator("m3e-button.thread__confirm-anchor").click();
    await this.settle();
  }

  /** 「位置を変更」の途中の案内（紙面の上。キャンセルのボタンがある） */
  replacingNotice() {
    return this.page.locator(".ws__replacing");
  }

  /** パネルの「⋮」から「位置を変更」を選び、案内が出るまで待つ（狭い画面は操作のシートから） */
  async startReplacingAnchor(panel: Locator) {
    await panel.locator("m3e-icon-button.thread__more").click();
    await this.settle();
    const sheetItem = this.page
      .locator(".action-sheet m3e-list-action:visible")
      .filter({ hasText: "位置を変更" });
    const menuItem = this.page.locator("m3e-menu-item.thread__replace-anchor:visible");
    await sheetItem.or(menuItem).first().click();
    await this.replacingNotice().waitFor();
  }

  /** 紙面をなぞる（投稿欄は待たない）。座標は紙面に対する割合 */
  async dragOnPage(x0: number, y0: number, x1: number, y1: number) {
    const box = await this.page.locator(".viewer__overlay").first().boundingBox();
    if (!box) throw new Error("紙面が表示されていない");
    await this.page.mouse.move(box.x + box.width * x0, box.y + box.height * y0);
    await this.page.mouse.down();
    await this.page.mouse.move(box.x + box.width * x1, box.y + box.height * y1, { steps: 8 });
    await this.page.mouse.up();
  }

  /** 校正者がアプリバーの「校正を完了」から完了にする（一言は任意）。完了の印が出るまで待つ */
  async completeReview(note?: string) {
    await this.page.locator("m3e-button.ws__complete").click();
    await this.page.waitForSelector("m3e-dialog[open] textarea.complete-review__note");
    await this.settle();
    if (note !== undefined)
      await this.dialog().locator("textarea.complete-review__note").fill(note);
    await this.dialog().locator('[slot="actions"] m3e-button[variant="filled"]').click();
    await this.page.waitForSelector("m3e-dialog[open]", { state: "detached" });
    await this.page.locator(".ws__done").waitFor();
    await this.settle();
  }

  /** 「情報」の校正者の一覧に出る、校正完了の一言 */
  reviewerNotes() {
    return this.page.locator('[aria-label="校正者"] .info-tab__note');
  }

  /** 「情報」の校了履歴の行と、そこに出る一言 */
  approvalHistory() {
    const section = this.page.locator('[aria-label="校了履歴"]');
    return { rows: section.locator("li"), notes: section.locator(".info-tab__note") };
  }

  /** 校了のダイアログの一言の欄（例外校了の理由とは別の欄） */
  finalizeNoteField() {
    return this.dialog().locator("textarea.finalize__note");
  }

  /** 「情報」の、表示中の版へのリアクション（付いた絵文字のチップと「付ける」ボタン） */
  revisionReactions() {
    const section = this.page.locator(".revision-reactions");
    return {
      section,
      chips: section.locator("m3e-filter-chip"),
      add: section.locator("m3e-icon-button.thread__react"),
    };
  }

  /** 表示中の版に、メニューの nth 番目の絵文字でリアクションを付ける（まだ付いていない絵文字を選ぶ） */
  async reactToRevision(nth: number) {
    const { section, chips, add } = this.revisionReactions();
    const before = await chips.count();
    // 引き出しのスクロールが止まってから開く（スクロールするとメニューは閉じる）
    await section.scrollIntoViewIfNeeded();
    await this.settle();
    await add.click();
    await section.locator(".reaction-menu m3e-menu-item").nth(nth).click();
    await expect(chips).toHaveCount(before + 1);
    await this.settle();
  }

  /** パネルの返信欄から返信する（返信の件数が 1 つ増えるまで待つ） */
  async replyIn(panel: Locator, body: string) {
    const items = panel.locator(".thread__replyitem");
    const before = await items.count();
    await panel.locator(".thread-panel__composer .rt__content").fill(body);
    await panel.locator(".thread-panel__composer .rt__send").click();
    await expect(items).toHaveCount(before + 1);
  }

  /** パネルの返信（古い順） */
  replyItems(panel: Locator) {
    return panel.locator(".thread__replyitem");
  }

  /** 返信の「⋮」（返信の操作）。本人・削除できる人にだけ出る */
  replyMenuButton(item: Locator) {
    return item.locator("m3e-icon-button.thread__reply-more");
  }

  /** 返信の「⋮」から操作を選ぶ（広い画面の Menu） */
  async replyAction(item: Locator, label: "訂正" | "削除") {
    await this.replyMenuButton(item).click();
    await this.settle();
    await item.locator("m3e-menu m3e-menu-item", { hasText: label }).click();
    await this.settle();
  }

  /** 返信を訂正する（「⋮」→「訂正」→ 本文を入れ替えて保存） */
  async editReply(item: Locator, body: string) {
    await this.replyAction(item, "訂正");
    const field = item.locator(".rt__content");
    await field.fill(body);
    await item.locator(".rt__send").click();
    await expect(field).toHaveCount(0);
  }

  /** 返信の「訂正済み」の印（押すと訂正前の本文が出る） */
  editedMarks(item: Locator) {
    return item.locator(".thread__edited");
  }

  /** 返信を削除する（「⋮」→「削除」→ 確認） */
  async deleteReply(item: Locator) {
    await this.replyAction(item, "削除");
    await this.dialog().locator("m3e-button.thread__confirm-delete").click();
    await this.page.waitForSelector("m3e-dialog[open]", { state: "detached" });
  }

  /** アプリバーの「比較」から版や操作を選ぶ（広い画面は Menu、compact は Bottom sheet） */
  async compareWith(label: string) {
    const page = this.page;
    const compact = (page.viewportSize()?.width ?? 1440) < 600;
    await page.locator('.shell__appbar m3e-icon-button[aria-label^="比較"]').click();
    if (compact) await page.waitForSelector("m3e-bottom-sheet.compare-sheet[open]");
    else await page.waitForSelector("#compare-menu m3e-menu-item:visible");
    await this.settle();
    const item = compact
      ? page.locator("m3e-bottom-sheet.compare-sheet m3e-list-action", { hasText: label }).first()
      : page.locator("#compare-menu m3e-menu-item:visible", { hasText: label }).first();
    await item.click();
    await this.settle();
  }
}

/** spec の入口: `app` は新しいデモのデータでサインイン画面まで開いた状態で渡る */
export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    page.on("pageerror", (e) => console.error("[pageerror]", e.message));
    const app = new App(page);
    await app.start();
    await use(app);
  },
});
export { expect, type Locator };
