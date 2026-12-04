import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/**
 * 「誰が何をできるか」は packages/domain の isAllowed に置く。application と Convex で役割の名簿を
 * 直接見て権限を決める行は、ここに数えた分から増やさない（減らすのは歓迎。減らしたら数も下げる）。
 * 2026-12 のアブレーションで、近くの canChangeCreators を真似て application に規則を書く失敗が繰り返し出た。
 */
const ALLOWED: Record<string, number> = {
  "apps/convex/convex/reviews.ts": 2,
  "apps/convex/convex/works.ts": 4,
  "packages/application/src/usecases/works.ts": 2,
};

const ROLE_CHECK =
  /(?:managerIds|creatorIds|reviewerIds|approverIds)\.includes\(\s*\w+\.userId|approversOf\(\w+\)\.includes\(\s*\w+\.userId/g;

const root = join(import.meta.dirname, "../../..");
const scanned = ["apps/convex/convex", "packages/application/src/usecases"];

function sources(dir: string): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === "_generated" ? [] : sources(path);
    return e.name.endsWith(".ts") && !e.name.endsWith(".test.ts") ? [path] : [];
  });
}

describe("権限の判断は domain に置く", () => {
  it("application と Convex で役割の名簿を見て権限を決める行が増えていない", () => {
    const counts = Object.fromEntries(
      scanned
        .flatMap(sources)
        .map((f) => [relative(root, join(root, f)), readFileSync(join(root, f), "utf8")] as const)
        .map(([f, src]) => [f, src.match(ROLE_CHECK)?.length ?? 0] as const)
        .filter(([, n]) => n > 0),
    );
    for (const [file, n] of Object.entries(counts))
      expect(
        n,
        `${file}: 役割の名簿を見る権限の判断は packages/domain の isAllowed（WorkAction）に足す`,
      ).toBeLessThanOrEqual(ALLOWED[file] ?? 0);
  });
});
