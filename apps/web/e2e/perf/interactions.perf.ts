import type { Page } from "@playwright/test";
import { test, PAMPHLET, WORKS_ENTRY } from "../support/app";
import { assignReviewer, submitFirstRevision } from "../support/scenarios";

const CPU = Number(process.env.CPU ?? 4);
const ROUNDS = Number(process.env.ROUNDS ?? 3);

/**
 * ready: 押したあと「その画面が使える」とみなす条件（ページ内で毎フレーム評価する式）
 * - settle: 押した瞬間（pointerdown / keydown の timeStamp）から ready が真になった最初のフレームまで
 * - paint: 押した瞬間から次の描画まで（Event Timing の duration の最大。INP と同じ量）
 * - tbt: その間の長いタスクの 50ms 超過分の合計
 */
type Sample = { settle: number; paint: number; tbt: number };
type Ix = {
  input: number | null;
  ev: [number, number][];
  lt: [number, number][];
};

async function install(page: Page) {
  await page.evaluate(() => {
    const g = globalThis as unknown as { __ix?: Ix };
    if (g.__ix) return;
    const ix: Ix = { input: null, ev: [], lt: [] };
    g.__ix = ix;
    for (const type of ["pointerdown", "keydown"])
      addEventListener(type, (e) => (ix.input ??= e.timeStamp), { capture: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) ix.ev.push([e.startTime, e.duration]);
    }).observe({ type: "event", durationThreshold: 16 } as PerformanceObserverInit);
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) ix.lt.push([e.startTime, e.duration]);
    }).observe({ type: "longtask" });
  });
}

async function measure(page: Page, act: () => Promise<unknown>, ready: string): Promise<Sample> {
  await page.evaluate(() => {
    (globalThis as unknown as { __ix: Ix }).__ix.input = null;
  });
  const watcher = page.evaluate(
    (src) =>
      new Promise<Sample>((done, fail) => {
        const g = globalThis as unknown as { __ix: Ix };
        // ready はこのファイルに書いた式。ページの中で毎フレーム評価するため文字列で渡す
        // oxlint-disable-next-line no-implied-eval
        const pred = new Function(`return (${src});`) as () => boolean;
        const limit = performance.now() + 30_000;
        const tick = () => {
          const now = performance.now();
          if (g.__ix.input !== null && pred()) {
            const t = g.__ix.input;
            // 次の描画まで待ってから Event Timing を読む（エントリは描画のあとに届く）
            return requestAnimationFrame(() =>
              setTimeout(() => {
                const paint = Math.max(
                  0,
                  ...g.__ix.ev.filter(([s]) => s >= t - 1).map(([, d]) => d),
                );
                const tbt = g.__ix.lt
                  .filter(([s]) => s >= t && s <= now)
                  .reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
                done({ settle: now - t, paint, tbt });
              }, 50),
            );
          }
          if (now > limit) return fail(new Error(`ready にならない: ${src}`));
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    ready,
  );
  await act();
  return watcher;
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? NaN;
const notLoading = `!document.querySelector("main.shell__content .loading")`;
const at = (path: string, extra = "true") =>
  `location.pathname === ${JSON.stringify(path)} && ${notLoading} && (${extra})`;

test("画面操作の反応", async ({ app, page }) => {
  const { workPath } = await submitFirstRevision(app);
  await assignReviewer(app, workPath);
  await app.signInAs("mock-nogiku-reviewer");
  await install(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });

  const results = new Map<string, Sample[]>();
  const profiled = process.env.PROFILE?.split(",") ?? [];
  const record = async (name: string, act: () => Promise<unknown>, ready: string) => {
    const profile = profiled.includes(name) && results.has(name);
    const traced = process.env.TRACE?.split(",").includes(name) && results.has(name);
    const events: { name: string; dur?: number; ph: string }[] = [];
    if (traced) {
      cdp.on("Tracing.dataCollected", (e) => events.push(...(e.value as unknown as typeof events)));
      await cdp.send("Tracing.start", {
        categories: "devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing",
        transferMode: "ReportEvents",
      });
    }
    if (profile)
      await cdp
        .send("Profiler.enable")
        .then(() => cdp.send("Profiler.setSamplingInterval", { interval: 100 }))
        .then(() => cdp.send("Profiler.start"));
    results.set(name, [...(results.get(name) ?? []), await measure(page, act, ready)]);
    if (traced) {
      const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
      await cdp.send("Tracing.end");
      await done;
      const sum = new Map<string, [number, number]>();
      for (const e of events)
        if (e.ph === "X" && e.dur) {
          const [t, c] = sum.get(e.name) ?? [0, 0];
          sum.set(e.name, [t + e.dur / 1000, c + 1]);
        }
      console.log(
        `trace ${name}:`,
        [...sum]
          .sort((a, b) => b[1][0] - a[1][0])
          .slice(0, 18)
          .map(([k, [t, c]]) => `${k} ${t.toFixed(1)}ms×${c}`)
          .join(" | "),
      );
    }
    if (profile) {
      const { profile: p } = await cdp.send("Profiler.stop");
      const file = `e2e/out/perf-${name.replace(/[^\p{L}\p{N}]+/gu, "_")}-${results.get(name)!.length}.cpuprofile`;
      await import("node:fs/promises").then((fs) => fs.writeFile(file, JSON.stringify(p)));
    }
    await app.settle();
  };
  const rail = (to: string) => () =>
    page.locator(`.shell__rail m3e-nav-item[data-to="${to}"]`).click();
  const tab = (label: string) => () =>
    page.locator(".drawer .pane-tabs m3e-tab", { hasText: label }).first().click();
  const drawerShows = (label: string) =>
    `[...document.querySelectorAll(".drawer .pane-tabs m3e-tab")].some((t) => t.hasAttribute("selected") && t.textContent.includes(${JSON.stringify(label)})) && document.querySelector(".drawer__body")`;

  for (let round = 0; round < ROUNDS; round++) {
    await record(
      "移動 制作",
      rail("/make"),
      at("/make", `document.querySelector("main.shell__content > *")`),
    );
    await record(
      "移動 校正",
      rail("/check"),
      at("/check", `document.querySelector("main.shell__content > *")`),
    );
    await record(
      "移動 表記ルール",
      rail("/notation"),
      at("/notation", `document.querySelector("main.shell__content > *")`),
    );
    await record(
      "移動 制作物",
      rail("/works"),
      at("/works", `document.querySelector(${JSON.stringify(WORKS_ENTRY)})`),
    );

    const sortState = `document.querySelector(".works .works-table .mf-table__th[aria-sort]")?.getAttribute("aria-sort")`;
    const before = await page.evaluate(`(${sortState})`);
    await record(
      "一覧 並べ替え",
      () => page.locator(".works .works-table .mf-table__th[aria-sort] .mf-table__sort").click(),
      `${sortState} !== ${JSON.stringify(before)}`,
    );
    await record(
      "一覧 絞り込みメニュー",
      () => page.locator(".works__team--production").click(),
      `document.querySelector("#works-production-menu m3e-menu-item-radio")?.checkVisibility()`,
    );
    await page.keyboard.press("Escape");
    await app.settle();

    await record(
      "制作物を開く（紙面まで）",
      () => page.locator(WORKS_ENTRY, { hasText: PAMPHLET }).first().click(),
      `(document.querySelector(".viewer__page canvas")?.width ?? 0) > 0`,
    );
    for (const label of ["版", "情報", "コメント"])
      await record(`引き出し ${label}`, tab(label), drawerShows(label));

    await record(
      "コメント 入力欄を開く",
      () => page.getByRole("button", { name: "全体へのコメント" }).click(),
      `document.querySelector(".compose-pop .rt__content")`,
    );
    await page.fill(".compose-pop .rt__content", `計測 ${round}`);
    const n = await app.threads().count();
    await record(
      "コメント 送信",
      () => page.locator(".compose-pop .rt__send").click(),
      `document.querySelectorAll(".comments .thread").length > ${n} && !document.querySelector(".compose-pop")`,
    );
    // 下の行は選んだカードにだけ出る
    await app.threads().first().locator(".thread__body").first().click();
    await record(
      "スレッドを開く",
      () => app.threadOpener(app.threads().first()).click(),
      `document.querySelector(".thread-panel")`,
    );
    await page.keyboard.press("Escape");
    await app.settle();
    await app.go("/check");
  }

  const rows = [...results].map(([name, xs]) => {
    const warm = xs.slice(1);
    const r = (k: keyof Sample) => Math.round(median(warm.map((x) => x[k])));
    return {
      操作: name,
      "初回 settle": Math.round(xs[0]!.settle),
      settle: r("settle"),
      "settle 範囲": `${Math.round(Math.min(...warm.map((x) => x.settle)))}-${Math.round(Math.max(...warm.map((x) => x.settle)))}`,
      paint: r("paint"),
      tbt: r("tbt"),
    };
  });
  console.log(
    `\nWeb Worker: ${page
      .workers()
      .map((w) => w.url().split("/").pop())
      .join(", ")}`,
  );
  console.log(`\nCPU ${CPU}x, rounds ${ROUNDS}（settle・paint・tbt は 2 回目以降の中央値、ms）`);
  console.table(rows);
  if (process.env.PERF_JSON) console.log(JSON.stringify(rows));
});
