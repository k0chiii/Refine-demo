#!/usr/bin/env bash
# run.sh <workspace> <prompt-file> <transcript.jsonl>
# Repo text is the only instruction source: user CLAUDE.md, user plugins, hooks, MCP and auto memory are excluded.
set -uo pipefail
ws=$1 prompt=$2 out=$3
cd "$ws"
claude -p "$(cat "$prompt")" \
  --model claude-sonnet-5-5 \
  --setting-sources project,local \
  --settings '{"claudeMdExcludes":["'"$HOME"'/.claude/**"],"autoMemoryEnabled":false}' \
  --strict-mcp-config \
  --dangerously-skip-permissions \
  --output-format stream-json --verbose \
  </dev/null >"$out" 2>"${out%.jsonl}.stderr"
echo "exit=$?" >>"${out%.jsonl}.stderr"
