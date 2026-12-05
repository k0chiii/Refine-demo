import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";
import base from "../../playwright.config";

const web = fileURLToPath(new URL("../../", import.meta.url));

/**
 * 画面操作の反応の計測（e2e/perf/*.perf.ts）。E2E と同じデモ版・同じ部品（e2e/support/app.ts）で、
 * CPU を絞って操作ごとの時間を測り、表にして出す。合否は見ない（PR の E2E には入れない）
 *
 *   pnpm --filter @mf100/web build:demo
 *   E2E_PREBUILT=1 pnpm exec playwright test -c e2e/perf/playwright.config.ts
 *   CPU=4 ROUNDS=3 …（既定）
 */
export default defineConfig({
  ...base,
  testDir: ".",
  testMatch: "*.perf.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 5 * 60_000,
  reporter: [["list"]],
  // トレースの記録（DOM のスナップショット）はページの中で動き、操作ごとに数十 ms を足すので切る
  use: { ...base.use, trace: "off", screenshot: "off" },
  outputDir: "../out/perf-results",
  // webServer の既定の作業ディレクトリは設定ファイルの場所。デモのビルド（apps/web/dist-demo）を配るため apps/web で動かす
  ...(base.webServer && !Array.isArray(base.webServer)
    ? { webServer: { ...base.webServer, cwd: web } }
    : {}),
});
