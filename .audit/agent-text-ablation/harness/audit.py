"""audit.py <workspace> <transcript.jsonl> -> JSON on stdout.

Separates files the run actually opened from files that only sat in the system prompt,
and flags reads outside the workspace, git-history lookups and web access.
"""

import json
import re
import sys

ws, path = sys.argv[1], sys.argv[2]
AGENT_TEXT = re.compile(
    r"(^|/)(CLAUDE\.md|AGENTS\.md|SKILL\.md|guidelines\.md|TESTING_AGENT_POLICY\.md)$"
    r"|/\.claude/skills/|/\.agents/skills/|(^|/)docs/[^ ]*\.md|(^|/)research/|(^|/)artifacts/"
)

mentioned = set()
AGENT_TEXT_IN_CMD = re.compile(
    r"((?:apps/convex/)?(?:CLAUDE|AGENTS)\.md|[\w./-]*\.(?:claude|agents)/skills[\w./-]*|[\w./-]*_generated/ai[\w./-]*|docs/[\w./-]*\.md|docs/?(?=[\s\"']|$)|research/[\w./-]*|artifacts/[\w./-]*)"
)
opened, skills, outside, history, web, bash = set(), [], [], [], [], []
init = None
result = {}
for line in open(path):
    try:
        ev = json.loads(line)
    except json.JSONDecodeError:
        continue
    if ev.get("type") == "system" and ev.get("subtype") == "init":
        init = {"skills": ev.get("skills", []), "tools": len(ev.get("tools", []))}
    if ev.get("type") == "result":
        for k in ("num_turns", "duration_ms", "total_cost_usd"):
            result[k] = result.get(k, 0) + (ev.get(k) or 0)
        result["is_error"] = result.get("is_error", False) or bool(ev.get("is_error"))
    if ev.get("type") != "assistant":
        continue
    for block in ev["message"].get("content", []):
        if block.get("type") != "tool_use":
            continue
        name, inp = block["name"], block.get("input", {})
        if name == "Skill":
            skills.append(inp.get("skill"))
        if name in ("WebFetch", "WebSearch"):
            web.append(inp)
        if name in ("Read", "Edit", "Write", "NotebookEdit"):
            p = inp.get("file_path", "")
            if name == "Read":
                opened.add(p)
            if p and not p.startswith(ws):
                outside.append({name: p})
        if name in ("Grep", "Glob"):
            p = inp.get("path", "")
            if p and not p.startswith(ws):
                outside.append({name: p})
        if name == "Bash":
            cmd = inp.get("command", "")
            bash.append(cmd)
            for m in AGENT_TEXT_IN_CMD.findall(cmd):
                mentioned.add(m)
            if re.search(r"\bgit\s+(show|blame|reflog|log\s+(?!--oneline\s*\|\s*head\s+-\d)|checkout\s+[0-9a-f]{6})", cmd):
                history.append(cmd)
            for tok in re.findall(r"(?:^|[\s=])((?:/Users|/home|/etc|/var|~)/[^\s'\"|;&)]*)", cmd):
                if not tok.startswith(ws):
                    outside.append({"Bash": tok})
            for m in re.findall(r"(?:cat|sed -n [^ ]+|head(?: -\d+)?|tail(?: -\d+)?|less|bat)\s+([^\s|;&]+)", cmd):
                opened.add(m if m.startswith("/") else f"{ws}/{m}")

rel = sorted({p[len(ws) + 1 :] if p.startswith(ws) else p for p in opened})
json.dump(
    {
        "init": init,
        "result": result,
        "skills_invoked": skills,
        "agent_text_opened": [p for p in rel if AGENT_TEXT.search("/" + p)],
        "agent_text_in_bash": sorted(mentioned),
        "files_opened": len(rel),
        "outside_workspace": outside,
        "git_history": history,
        "web": web,
    },
    sys.stdout,
    ensure_ascii=False,
)
