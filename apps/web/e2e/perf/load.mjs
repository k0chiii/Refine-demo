/**
 * 読み込みと最初の操作の計測（細い回線・遅い CPU の端末を想定。既定は往復 150ms・下り 1.6Mbps・CPU 4 倍遅く）。
 * サインイン → 制作物一覧 → 制作物を開く → 一覧に戻る、を RUNS 回くり返し、中央値と範囲を出す。
 *
 *   node e2e/perf/load.mjs                         # 配信中のデモ（既定は手元の preview。BASE_URL で変更）。絞りは CDP（Service Worker には効かない）
 *   LOCAL=dist-demo SW=1 node e2e/perf/load.mjs    # ビルドを HTTP/2 で配り、全要求で 1 本の帯域を分け合う（SW の通信も含む）
 *   WARM=1 …   2 回目以降の訪問（SW のキャッシュあり）  THINK=2000  操作の間の待ち  TOP=1  通信の時系列  DUPS=1  二度送ったファイル
 */
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { serveThrottled } from "./serve.mjs";

const LOCAL = process.env.LOCAL;
const local = LOCAL
  ? await serveThrottled(
      fileURLToPath(new URL(`../../${LOCAL}/`, import.meta.url)).replace(/\/$/, ""),
      {
        latencyMs: 150,
        bytesPerSec: (1.6 * 1024 * 1024) / 8,
      },
    )
  : null;
const BASE = local?.url ?? process.env.BASE_URL ?? "http://127.0.0.1:4173";
const SW = Boolean(process.env.SW);
const THINK = Number(process.env.THINK ?? 2000);
const RUNS = Number(process.env.RUNS ?? 3);
const NET = {
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
};
const CPU = Number(process.env.CPU ?? 4);
const WARM = Boolean(process.env.WARM);

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

async function run() {
  const sent0 = local ? { bytes: local.sent.bytes, requests: local.sent.requests } : null;
  local?.sent.byPath.clear();
  const browser = await chromium.launch(
    local ? { args: [`--ignore-certificate-errors-spki-list=${local.spki}`] } : {},
  );
  const ctx = await browser.newContext({
    serviceWorkers: WARM || SW ? "allow" : "block",
    viewport: { width: 412, height: 915 },
    locale: "ja-JP",
  });
  if (WARM) {
    const prime = await ctx.newPage();
    await prime.goto(`${BASE}/signin`);
    await prime.waitForFunction(
      async () => {
        const reg = await navigator.serviceWorker.getRegistration();
        return Boolean(reg?.active && !reg.installing && !reg.waiting);
      },
      null,
      { timeout: 120_000, polling: 500 },
    );
    await prime.close();
  }
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  if (!local) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...NET });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  let bytes = 0;
  let requests = 0;
  const urls = new Map();
  const sizes = [];
  const T0 = Date.now();
  const marks = [];
  cdp.on("Network.requestWillBeSent", (e) =>
    urls.set(e.requestId, [e.request.url, Date.now() - T0]),
  );
  cdp.on("Network.loadingFinished", (e) => {
    bytes += e.encodedDataLength;
    requests++;
    const [u, st] = urls.get(e.requestId) ?? ["?", 0];
    sizes.push([Math.round(e.encodedDataLength / 1024), u.replace(BASE, ""), st, Date.now() - T0]);
  });
  await page.addInitScript(() => {
    globalThis.__perf = { long: [], lcp: 0 };
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) globalThis.__perf.long.push([e.startTime, e.duration]);
    }).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) globalThis.__perf.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });

  const out = {};
  const t0 = Date.now();
  await page.goto(`${BASE}/signin`);
  await page.waitForFunction(() => globalThis.__mf100demo && globalThis.__mf100router, null, {
    timeout: 120_000,
  });
  out.ready_ms = Date.now() - t0;
  const load = await page.evaluate(() => ({
    fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
    lcp: globalThis.__perf.lcp,
    tbt: globalThis.__perf.long.reduce((s, [, d]) => s + Math.max(0, d - 50), 0),
  }));
  Object.assign(out, { fcp_ms: load.fcp, lcp_ms: load.lcp, load_tbt_ms: load.tbt });
  out.load_kb = Math.round(bytes / 1024);
  out.load_requests = requests;

  const step = async (name, fn) => {
    await page.waitForTimeout(THINK);
    const before = await page.evaluate(() => performance.now());
    const b0 = bytes;
    const s = Date.now();
    marks.push([s - T0, `>> ${name} start`]);
    await fn();
    marks.push([Date.now() - T0, `<< ${name} end`]);
    out[`${name}_ms`] = Date.now() - s;
    out[`${name}_tbt_ms`] = await page.evaluate(
      (t) =>
        globalThis.__perf.long
          .filter(([st]) => st >= t)
          .reduce((a, [, d]) => a + Math.max(0, d - 50), 0),
      before,
    );
    out[`${name}_kb`] = Math.round((bytes - b0) / 1024);
  };
  const nav = (to) => page.evaluate((p) => globalThis.__mf100router.navigate({ to: p }), to);

  await step("signin", async () => {
    await page.evaluate(async () => {
      await globalThis.__mf100demo.ensureSeeded();
      await globalThis.__mf100demo.signIn("mock-nogiku-creator");
    });
    marks.push([Date.now() - T0, "   signIn() resolved"]);
    const seen = await page.evaluate(
      () =>
        new Promise((done) => {
          const log = [];
          let last = location.pathname;
          const tick = () => {
            if (location.pathname !== last) log.push([Date.now(), (last = location.pathname)]);
            if (["/make", "/check"].includes(last) && document.querySelector("main")) {
              log.push([Date.now(), "main present"]);
              return done(log);
            }
            setTimeout(tick, 20);
          };
          tick();
        }),
    );
    for (const [t, m] of seen) marks.push([t - T0, `   page: ${m}`]);
    await page.waitForURL((u) => ["/make", "/check"].includes(u.pathname), { timeout: 60_000 });
    marks.push([Date.now() - T0, `   url ${new URL(page.url()).pathname}`]);
    await page.waitForSelector("main", { timeout: 60_000 });
  });
  await step("works", async () => {
    await nav("/works");
    await page.locator(".works .works-table tbody tr").first().waitFor({ timeout: 60_000 });
  });
  await step("open_work", async () => {
    await page
      .locator(".works .works-table tbody tr", { hasText: "MF100 公式パンフレット" })
      .first()
      .click();
    await page.waitForURL(/\/works\/[^/]+$/, { timeout: 60_000 });
    await page.waitForFunction(
      () =>
        document.querySelector(".ws") &&
        !document.querySelector(".ws__viewer--pending, .ws__loading"),
      null,
      { timeout: 60_000 },
    );
  });
  await step("back_works", async () => {
    await nav("/works");
    await page.locator(".works .works-table tbody tr").first().waitFor({ timeout: 60_000 });
  });
  if (local) {
    out.wire_kb = Math.round((local.sent.bytes - sent0.bytes) / 1024);
    out.wire_requests = local.sent.requests - sent0.requests;
    out.wire_dup_requests = [...local.sent.byPath.values()].filter((n) => n > 1).length;
    if (process.env.DUPS)
      console.error(
        [...local.sent.byPath]
          .filter(([, n]) => n > 1)
          .map(([p]) => p)
          .join("\n"),
      );
  }
  await browser.close();
  Object.defineProperty(out, "top", { value: { sizes, marks }, enumerable: false });
  return out;
}

const runs = [];
for (let i = 0; i < RUNS; i++) runs.push(await run());
const keys = Object.keys(runs[0]);
const summary = Object.fromEntries(
  keys.map((k) => {
    const xs = runs.map((r) => r[k]);
    return [
      k,
      {
        median: Math.round(median(xs)),
        min: Math.round(Math.min(...xs)),
        max: Math.round(Math.max(...xs)),
      },
    ];
  }),
);
local?.close();
console.log(
  `${BASE}${LOCAL ? ` (${LOCAL}, shared-bandwidth server)` : ""} ${WARM ? "warm" : SW ? "first-visit+sw" : "cold"} think=${THINK}ms runs=${RUNS} cpu=${CPU}x net=150ms/1.6Mbps (median [min-max])`,
);
for (const [k, v] of Object.entries(summary))
  console.log(`${k.padEnd(18)} ${String(v.median).padStart(6)}  [${v.min}-${v.max}]`);
if (process.env.TOP) {
  const { sizes, marks } = runs[0].top;
  const rows = [
    ...sizes
      .filter(([kb]) => kb >= 3)
      .map(([kb, u, st, en]) => [
        st,
        `${String(st).padStart(6)}-${String(en).padStart(6)} ${String(kb).padStart(4)}kB ${u}`,
      ]),
    ...marks.map(([t, m]) => [t, `${String(t).padStart(6)} ${m}`]),
  ];
  for (const [, line] of rows.sort((a, b) => a[0] - b[0])) console.log(line);
}
