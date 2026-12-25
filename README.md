# playwright-ts-entities-mcp-ui-tests (v1.0.0)

Playwright + TypeScript E2E testing project for the **REGON** search form, demonstrating how to cleanly separate **AI-assisted MCP accessibility-snapshot exploration** (*design-time*) from **deterministic, zero-LLM regression execution** (*runtime*).

## Po Polsku

Projekt testów E2E w Playwright + TypeScript dla formularza wyszukiwania podmiotów po numerze REGON,pokazujący, jak wyraźnie oddzielić eksplorację drzewa dostępności (snapshotów) MCP z udziałem AI (*design-time* - na etapie projektowania) od deterministycznego wykonywania regresji bez użycia LLM (*runtime* - w czasie wykonania).
---

## Overview & Design Philosophy

Non-deterministic AI agent loops running directly inside CI/CD pipelines may be serious problem. 
This project solves that by enforcing a strict boundary between exploration and execution:

- **Design-time (`npm run spec:generate`):** Uses `@modelcontextprotocol/sdk` over `stdio` to connect to `@playwright/mcp@latest`, navigate to the REGON search form, capture a lightweight accessibility tree (`browser_snapshot`), and assemble a draft test using typed role contracts (`agents/*.agent.ts`).
- **Human-in-the-loop review:** Drafts are written to `tests/generated/regon-search.draft.spec.ts` (ignored by Git and Playwright) so unstable or session-bound references never pollute the main suite. Reviewed semantic locators and assertions are promoted manually to `tests/regon-search.spec.ts`.
- **Runtime (`npm test`):** Runs purely deterministic Playwright tests against the target portal with **zero MCP or LLM calls**, predictable execution time, zero token spend, and full HTML reports plus traces on first failure.

---

## Scope

- **Target application:** `https://wyszukiwarkaregon.stat.gov.pl/appBIR/index.aspx`
- **Feature scope:** Exclusively searching by REGON number (e.g., `000000000`, valid 9/14-digit flows, invalid format checks). 
- **Tech stack:** Playwright (`@playwright/test`), TypeScript (`strict: true`), `@modelcontextprotocol/sdk`, `tsx`, Node.js ESM (`"type": "module"`).

---

## Quick Start & CLI Commands

### One-time Setup (after cloning)
```bash
npm install
npx playwright install chromium
```

### Daily & Presentation Workflow
```bash
# 1. Validate TypeScript & agent contracts (no emit)
npm run agents:check

# 2. Explore live DOM via Playwright MCP and generate a draft spec
npm run spec:generate

# 3. Run deterministic E2E regression tests (skips tests/generated/)
npm test

# 4. Open the interactive HTML report (and Trace Viewer on failures)
npx playwright show-report
```

| Command | Role | What it does |
| --- | --- | --- |
| `npm run agents:check` | Shared quality gate | Runs `tsc --noEmit` across configs, agent contracts, scripts, and tests. No LLM calls. |
| `npm run spec:generate` | Design-time MCP drafting | Connects to `@playwright/mcp` over `stdio`, saves `.mcp-artifacts/regon-snapshot.txt`, and writes `tests/generated/regon-search.draft.spec.ts`. |
| `npm test` | Deterministic runtime | Runs `tests/regon-search.spec.ts` in headless Chromium; ignores `tests/generated/`. |
| `npx playwright show-report` | Reporting | Serves the HTML report from `playwright-report/` with traces captured on first failure. |

---

## Key Limitations & Caveats

- **External state portal:** GUS BIR enforces sessions, rate limits, occasional CAPTCHA challenges, and DOM updates outside our control (ASP.NET WebForms).
- **Repeatability of drafting:** `npm run spec:generate` hits the live portal and relies on `@playwright/mcp@latest`, making it less deterministic than `npm test`. Draft artifacts (`tests/generated/*.draft.spec.ts` and `.mcp-artifacts/regon-snapshot.txt`) are overwritten on every run and should stay gitignored.
- **Current AI scope:** `agents/planner.agent.ts` and `agents/generator.agent.ts` currently serve as typed role contracts and deterministic templates (injecting MCP snapshot hints as comments). No external LLM API key is required to run this repository.

---

## CI Integration — Possible Options

Because static type-checking, MCP exploration, and deterministic test execution are decoupled, GitHub Actions pipelines can be split into independent **jobs** based on speed, stability, and team maturity.

### Minimal Option (2 jobs — recommended baseline)
Best for solo portfolios and small teams. Keeps every PR fast and reliable.
1. **`typecheck`:** Checks out code, sets up Node, runs `npm ci` and `npm run agents:check` (fails fast in seconds).
2. **`e2e-tests`:** Runs after `typecheck` passes (`needs: typecheck`). Installs Chromium (`npx playwright install --with-deps chromium`), executes `npm test`, and uploads `playwright-report/` and `test-results/` as artifacts (`if: always()`).

*Note: `spec:generate` is intentionally excluded from PR pipelines to avoid external flakiness and unnecessary overhead.*

### Target Option (3–4 jobs — balanced team setup)
Adds stronger isolation and scheduled checks against the external GUS BIR portal.
1. **`static-checks`:** Runs `npm run agents:check` (plus linting/formatting when added).
2. **`e2e-chromium`:** Deterministic `npm test` on Chromium, triggered on PRs and pushes to `main`.
3. **`mcp-smoke-scheduled`:** Runs `npm run spec:generate` on a **cron schedule** (e.g., weekly) or `workflow_dispatch`. Uploads `.mcp-artifacts/regon-snapshot.txt` and `tests/generated/regon-search.draft.spec.ts` as artifacts to spot DOM changes early without blocking PRs.
4. **`report-publish` (optional):** Publishes the HTML report artifact or posts a summary to the PR.

---

## Expansion Roadmap (Variants A, B, C)

After establishing the minimal baseline (`.gitignore`, artifact hygiene, and a 1-job `agents:check` workflow), choose one of the three independent tracks below as your second axis of development.

### Variant A: E2E Test Quality & Maintainability
Best for demonstrating classic E2E engineering against real-world ASP.NET WebForms behavior.
- **Page Object Model:** Extract REGON form locators, search actions, and validation/CAPTCHA handling into `tests/pages/regon-search.page.ts`.
- **Edge-case matrix & WebForms stability:** Add tests for 9- and 14-digit REGON numbers, invalid checksums, empty inputs, whitespace, and "no results" messages; capture screenshots/console logs only on failure.
- **Human-in-the-loop checklist:** Link `tests/generated/*.draft.spec.ts` to a review checklist for promoting approved locators and assertions into `tests/regon-search.spec.ts`.
- **Mature CI/CD & ADR:** Split fast `agents:check` (PRs) from scheduled/manual E2E runs (`workflow_dispatch` / `schedule`) and add a short ADR explaining zero-LLM runtime execution.

### Variant B: Real AI-Assisted Planner & Generator (MCP + LLM)
Best for showcasing agentic workflow integration with strict cost and repeatability guardrails.
- **MCP client hardening & hygiene:** Pin `@playwright/mcp` to a fixed version (replacing `@latest`), add explicit cleanup/signal handling (`SIGINT`/`SIGTERM`) in `scripts/generate-regon-spec.ts`, and keep `.mcp-artifacts/` and `tests/generated/*.draft.spec.ts` out of Git.
- **Limit MCP tool surface (`--caps`):** Restrict enabled MCP modules to only what the REGON form needs to reduce context noise.
- **Real Planner → Generator LLM step:** Connect an optional LLM call (outside `npm test`) over the captured MCP snapshot, validating output with `npm run agents:check` before saving the draft.
- **Human-in-the-loop Pull Request gate:** Open draft diffs as a PR/report instead of silently overwriting files.

### Variant C: Playwright CLI & Context-Cost Optimization
Best for comparing exploration strategies (`MCP` vs `CLI` vs pure `@playwright/test`).
- **Disk-based CLI exploration (`playwright-cli`):** Add a parallel script alongside `scripts/generate-regon-spec.ts` that writes accessibility snapshots and tables directly to disk.
- **Snapshot filtering & compression:** Trim snapshots to relevant nodes (REGON field, search button, error messages) before sending them to an LLM to prevent context bloat in long loops.
- **Decision matrix in `README.md`:** Document a structured comparison of *MCP vs CLI vs pure `@playwright/test`* covering interactivity, context cost, and runtime cost.
- **Consolidation with E2E quality & CI:** Reuse shared Page Objects, keep `npm test` free of LLM/CLI overhead, and schedule snapshot/E2E runs as non-blocking CI jobs.