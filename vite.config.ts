import { defineConfig } from "vite-plus";

/**
 * Vite+ ワークスペースルート設定。
 * - fmt / lint はこのルート設定がワークスペース全体に適用される（パッケージ側で上書き不可）。
 * - test.projects で各パッケージの Vitest 設定を束ね、`vp test` 一発で全テストを実行する。
 */
export default defineConfig({
  create: {
    defaultTemplate: "mf100-package",
    templates: [
      {
        name: "mf100-package",
        description: "Source-exported TypeScript domain/application package",
        template: "./templates/create-package",
      },
    ],
  },
  run: {
    tasks: {
      "verify-static": { command: "vp check", dependsOn: ["@mf100/web#bundle-web"], cache: false },
    },
  },
  staged: { "*.{ts,tsx,js,mjs,json,jsonc,md,yaml,yml}": "vp check" },
  defaultPackage: "./apps/web",
  fmt: {
    semi: true,
    singleQuote: false,
    printWidth: 100,
    trailingComma: "all",
    ignorePatterns: [
      // `npx convex dev` が再生成する。lint と同じく整形対象にしない
      "apps/convex/convex/_generated/**",
      "apps/api/worker-configuration.d.ts",
      // `npx convex ai-files install` が置くベンダー文書。プロジェクトの整形規則で書き換えない
      "apps/convex/.agents/**",
      "apps/convex/.claude/**",
      // Claude Code の作業用ワークツリー（リポジトリの複製）
      ".claude/**",
      "research/**",
    ],
  },
  lint: {
    ignorePatterns: [
      "**/dist/**",
      "**/dist-demo/**",
      "**/node_modules/**",
      "apps/convex/convex/_generated/**",
      "apps/api/worker-configuration.d.ts",
      "apps/web/src/routeTree.gen.ts",
      ".wrangler/**",
      ".claude/**",
      "research/**",
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {},
    overrides: [
      {
        files: ["packages/domain/src/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: ["@mf100/*", "convex", "convex/*", "**/apps/**", "**/application/**"],
                  message: "domain は他の層・Convex に依存しない（apps → application → domain）",
                },
              ],
            },
          ],
        },
      },
      {
        files: ["packages/application/src/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: ["@mf100/*", "!@mf100/domain", "convex", "convex/*", "**/apps/**"],
                  message: "application は domain だけに依存する（apps → application → domain）",
                },
              ],
            },
          ],
        },
      },
      {
        files: ["apps/web/e2e/specs/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              paths: [
                {
                  name: "@playwright/test",
                  importNames: ["test", "expect"],
                  message: "spec は ../support/app の test / expect を使う（画面の部品は app.ts に集める）",
                },
              ],
            },
          ],
          "no-restricted-properties": [
            "error",
            {
              property: "waitForTimeout",
              message: "固定の待ちは使わない。expect の自動の待ち・expect.poll・app.settle() を使う",
            },
          ],
        },
      },
    ],
  },
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "lcov"],
      reportsDirectory: "coverage",
      exclude: ["**/_generated/**", "**/test/**", "**/e2e/**", "**/routeTree.gen.ts"],
    },
    projects: ["packages/*", "apps/convex", "apps/api", "apps/cloudflare", "apps/web"],
  },
});
