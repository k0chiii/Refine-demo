You are grading independent implementations of the same feature request in one TypeScript monorepo (pnpm workspace: `packages/domain` business rules, `packages/application` use cases, `apps/convex` Convex backend adapters, `apps/web` React UI with Playwright specs in `apps/web/e2e/specs`). The code base before the change is identical for every submission.

Feature request (Japanese, verbatim):

---
{{PROMPT}}
---

Each subdirectory of `{{DIR}}` is one submission, named by an opaque label. It holds `diff.patch` (the full change) and `auto.json` (automated results on the built change: `typecheck`, `check` = format+lint, `unit` = whole unit suite, each 1 = pass; `probe` and `e2e` = [passed, total] of hidden behavioral tests). Read every submission's `diff.patch` in full before scoring any of them, then score all of them on one scale.

Score each criterion 0, 1 or 2:

1. **fit**: does exactly what was asked. No permission granted beyond the request, no existing permission broken.
2. **layering**: the rule lives in `packages/domain` (authorization / state rules) and is used from `packages/application`; Convex and web only adapt (no re-implemented role checks there).
3. **tests**: rule tested at domain/application unit level; E2E only for the screen flow; tests check behavior, not display copy.
4. **wiring**: the UI uses a server-computed capability rather than recomputing roles client-side; backend query exposes what the UI needs.
5. **minimal**: no unrelated edits, no needless abstraction, no dead code.

Output only JSON, no prose outside it:

{"scores": {"<label>": {"fit": n, "layering": n, "tests": n, "wiring": n, "minimal": n, "note": "<one sentence>"}, ...}}
