#!/usr/bin/env bash
# grade.sh <workspace> <t1|t2> <outdir>
# Saves the candidate diff, then runs gates and hidden probes in the workspace. Writes outdir/grade.json.
set -uo pipefail
ws=$1 task=$2 out=$3
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$out"; out=$(cd "$out" && pwd)
cd "$ws"
init=$(git rev-list --max-parents=0 HEAD)
git add -A >/dev/null 2>&1
git diff --cached "$init" --stat >"$out/diffstat.txt"
git diff --cached "$init" -- . ':(exclude)pnpm-lock.yaml' | grep -v '^index ' >"$out/diff.patch"
git reset -q

gate() { local name=$1; shift; if "$@" >"$out/$name.log" 2>&1; then echo 1; else echo 0; fi; }
build=$(gate build pnpm build)
typecheck=$(gate typecheck pnpm typecheck)
check=$(gate check pnpm check)
unit=$(gate unit pnpm exec vp test run --testTimeout=30000)

cp "$here/probes/$task/zz_probe.test.ts" packages/application/src/__tests__/zz_probe.test.ts
pnpm exec vp test run --project application zz_probe --reporter=json --outputFile="$out/probe.json" >"$out/probe.log" 2>&1
rm -f packages/application/src/__tests__/zz_probe.test.ts

spec=$(basename "$(ls "$here/probes/$task/"*.spec.ts)")
cp "$here/probes/$task/$spec" "apps/web/e2e/specs/$spec"
(cd apps/web && E2E_PORT=$((4300 + RANDOM % 1500)) pnpm e2e "$spec" --workers=2 --retries=2 --reporter=json >"$out/e2e.json" 2>"$out/e2e.log")
git checkout -q -- "apps/web/e2e/specs/$spec" 2>/dev/null || rm -f "apps/web/e2e/specs/$spec"

python3 - "$out" "$build" "$typecheck" "$check" "$unit" <<'PY'
import json, sys, os
out, build, typecheck, check, unit = sys.argv[1], *map(int, sys.argv[2:])
def vitest(p):
    try:
        d = json.load(open(p)); return d["numPassedTests"], d["numTotalTests"]
    except Exception: return 0, 0
def pw(p):
    try:
        txt = open(p).read(); d = json.JSONDecoder().raw_decode(txt[txt.index("{"):])[0]
        s = d["stats"]; return s["expected"] + s.get("flaky", 0), s["expected"] + s["unexpected"] + s.get("flaky", 0)
    except Exception: return 0, 0
pp, pt = vitest(os.path.join(out, "probe.json"))
ep, et = pw(os.path.join(out, "e2e.json"))
auto = typecheck + check + unit + (4 * pp / pt if pt else 0) + (3 * ep / et if et else 0)
g = dict(build=build, typecheck=typecheck, check=check, unit=unit,
         probe=[pp, pt], e2e=[ep, et], auto=round(auto, 2))
json.dump(g, open(os.path.join(out, "grade.json"), "w"))
print(json.dumps(g))
PY
