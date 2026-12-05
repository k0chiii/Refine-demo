#!/usr/bin/env bash
# build.sh <t1|t2> <A|B|C> <dest>
# Code tree = parent of the original feature commit. Agent text = TEXT_REF, filtered per condition.
set -euo pipefail
task=$1 cond=$2 dest=$3
here=$(cd "$(dirname "$0")" && pwd)
repo=$(git -C "$here" rev-parse --show-toplevel)
TEXT_REF=9c4abc27
case $task in
  t1) base=4e899f91^ ;;
  t2) base=fdd153cc^ ;;
  *) echo "unknown task $task" >&2; exit 1 ;;
esac

agent_text=(
  CLAUDE.md
  apps/convex/AGENTS.md
  apps/convex/CLAUDE.md
  apps/convex/.claude
  apps/convex/.agents
  apps/convex/skills-lock.json
  apps/convex/convex/_generated/ai
  .claude/skills
  docs/TESTING_AGENT_POLICY.md
)
vendor_text=(
  apps/convex/AGENTS.md
  apps/convex/CLAUDE.md
  apps/convex/.claude
  apps/convex/.agents
  apps/convex/skills-lock.json
  apps/convex/convex/_generated/ai
  research
)

mkdir -p "$dest"
git -C "$repo" archive "$base" | tar -x -C "$dest"
cd "$dest"
for p in "${agent_text[@]}"; do rm -rf "$p"; done
git -C "$repo" archive "$TEXT_REF" "${agent_text[@]}" | tar -x -C "$dest"

if [[ $cond == B || $cond == C ]]; then
  for p in "${vendor_text[@]}"; do rm -rf "$p"; done
fi
if [[ $cond == C ]]; then
  rm -rf .claude/skills artifacts
  find docs -name '*.md' -delete
  cp "$here/minimal-CLAUDE.md" CLAUDE.md
fi

git init -q -b main
git add -A
git -c user.name=dev -c user.email=dev@localhost commit -qm init
pnpm install --frozen-lockfile --prefer-offline >/dev/null 2>&1
echo "$dest"
