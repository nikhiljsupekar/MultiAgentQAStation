---
name: multi-agent-qa
description: Turns a Jira story (project SCRUM, space "QA Testing") into designed, generated, executed, and reported Playwright tests, via a seven-agent per-story pipeline, plus a board-wide Test Plan Agent that runs first. Triggers on requests like "run the multi-agent QA station on SCRUM-2", "/multi-agent-qa SCRUM-3", "process the next story in the QA backlog".
---

# Multi-Agent QA Station

Orchestrates a Jira story through eight agent roles, each defined in its own file under `.claude/agents/`. This skill is the entry point and sequencing logic — it does not duplicate each agent's detailed instructions; read the agent files themselves for that.

## How this executes

Dispatch each stage as an independent subagent via the `Agent` tool, using that agent's `name:` field as `subagent_type` (e.g. `subagent_type: "Analysis Agent"`, `subagent_type: "Test Plan Agent"`). Dispatch is supported in this environment — confirmed working 2026-08-06. (An earlier version of this doc said dispatch failed with "Agent type not found" and had the orchestrator read each `.claude/agents/*.md` file and act it out directly in the current session instead — that limitation no longer holds, and the workaround is retired. See `docs/architecture.md` for the full history and diagrams.)

Each subagent starts with a **clean context**: no memory of this conversation, of prior stages, or of anything outside its own `.claude/agents/*.md` file plus whatever you put in the dispatch prompt. So every dispatch prompt must be self-contained — always state the Jira Story ID explicitly, and always give the exact file path(s) the stage needs as input (each agent file describes what to *do* with that input, not where to find it, since that used to rely on implicit same-session continuity).

Run stages **in foreground, one at a time, in the order below** (`run_in_background: false`). Never dispatch the next stage before the current one's output file exists on disk, and never fan stages out in parallel — each stage's output is a hard input dependency for the next.

## Stage 0 — Board-wide Test Planning (runs first, every invocation)

Dispatch `subagent_type: "Test Plan Agent"` before touching the requested story's own pipeline (before Analysis, before Test Case Design, before Execution). Prompt: fetch **every** story currently on the Jira `SCRUM` board ("QA Testing" space), regardless of status (To Do / In Progress / In Review / Done), and update the single master Test Plan (`docs/test-plan.html` / `docs/test-plan.pdf`), merging in whatever richer detail already exists locally in `qa-artifacts/<STORY>/` for stories previously processed. This stage never touches Jira status and does not require the requested story to have been analyzed yet — it runs even on a story that's never been through the pipeline before.

## Sequence (per-story, runs after Stage 0, for the specific story requested)

Dispatch these seven subagents in order. Each stage's output file must exist before the next stage is dispatched; give each dispatch prompt the Jira Story ID and the exact input path called out below.

1. **`subagent_type: "Analysis Agent"`** — prompt: process Jira Story `<STORY>`. Produces `qa-artifacts/<STORY>/01-requirement-analysis.md`; transitions the story To Do → In Progress.
2. **`subagent_type: "Test Case Designer Agent"`** — prompt: process Jira Story `<STORY>`; its requirement analysis is at `qa-artifacts/<STORY>/01-requirement-analysis.md`. Produces `qa-artifacts/<STORY>/02-test-cases.md`.
3. **`subagent_type: "Test Generator Agent"`** — prompt: process Jira Story `<STORY>`; its test case design is at `qa-artifacts/<STORY>/02-test-cases.md`. Produces `tests/regression/<STORY>/*.spec.ts` and `qa-artifacts/<STORY>/03-test-generation-summary.md`.
4. **`subagent_type: "Test Executor Agent"`** — prompt: run the suite for Jira Story `<STORY>` (specs at `tests/regression/<STORY>/`, plus `tests/smoke/`). Produces execution results and Playwright reports.
5. **`subagent_type: "Test Healer Agent"`** — only if step 4 reported real failures; skip straight to step 6 if everything passed. Prompt: heal the failing tests for `<STORY>`, including the failed test names, error messages, and evidence paths (screenshots/traces) that step 4 reported.
6. **`subagent_type: "Bug Creator Agent"`** — only for failures classified `Application Bug` / `APPLICATION_BUG` by step 4 or step 5; skip if none. Prompt: file a Jira ticket for each confirmed defect, including the Story ID, Test Case ID, and evidence from steps 4/5.
7. **`subagent_type: "Summary Reporter Agent"`** — prompt: compile the final report for `<STORY>`, pointing it at `01-requirement-analysis.md`, `02-test-cases.md`, `03-test-generation-summary.md`, the execution results from step 4, the healing results from step 5 (if it ran), and any Bug Creator ticket keys from step 6 (if it ran). Produces `qa-artifacts/<STORY>/0X-qa-summary-final.md`; transitions the Jira story to Done or In Review.

## Data & Knowledge layer — record every run, not just the markdown narrative

`qa-artifacts/*.md` is the human-readable narrative; `db/qastation.db` (SQLite via `node:sqlite`, see `db/client.cjs`) is the queryable system of record the dashboard and gateway both read from. After each pipeline invocation completes stage 7, record what happened:

```bash
node db/client.cjs run:start <STORY> full-pipeline
node db/client.cjs decision:log <STORY> "<Agent Name>" "<one-line decision summary>" <0|1 requires-human-review>
node db/client.cjs run:finish <run_id> completed "<Final QA Status>"
```

For test-case-level and coverage-snapshot detail beyond what the CLI's quick commands cover, use `db/client.cjs`'s exported functions (`upsertTestCase`, `recordExecution`, `recordDefect`, `recordCoverageSnapshot`) directly, the same way `db/backfill.cjs` does — that file is the reference example. Then regenerate the dashboard: `npm run dashboard` (writes `docs/dashboard.html`).

## Cross-cutting rules (not owned by any single agent)

- **Retry cap**: steps 4 and 5 may loop at most twice (Executor → Healer → Executor → Healer → Executor) before step 5 must stop attempting fixes and escalate any still-failing test as `REQUIRES_HUMAN_REVIEW` in the final report.
- **Jira status is the pipeline's state machine**: never pick up a story that isn't sitting in `To Do`. Only the Analysis Agent (step 1) and Summary-Reporter Agent (step 7) transition Jira status — no other stage touches it, including Stage 0. The Bug Creator Agent (step 6) only creates tickets/comments; it never transitions any issue.
- **Target application risk**: before generating automation, confirm the target app is actually reachable by an automated browser (some sites block headless Chromium — this happened on SCRUM-1 with the originally-specified target). If blocked, stop and ask before picking a substitute target; don't silently swap it.
- **Don't fabricate coverage**: if a described behavior can't be verified against the real target, mark that test case `test.fixme()` with a reason, not a fake passing assertion.
- **Test Plan is a single master document, refreshed every run**: Stage 0 never creates a second or per-story test plan file — it always reads and updates the one `docs/test-plan.html`/`docs/test-plan.pdf`, versioning and appending to its own revision history each invocation.

## Output locations

- `docs/test-plan.html` / `docs/test-plan.pdf` — the master IEEE 829 Test Plan, refreshed from the full Jira board at the start of every invocation (Stage 0).
- `qa-artifacts/<STORY>/` — numbered per-stage markdown output for the per-story pipeline (stages 1–7).
- `tests/regression/<STORY>/` — generated Playwright specs, one per Test Case ID. This is the full, exhaustive suite.
- `tests/regression/pages/`, `tests/regression/fixtures/` — shared Page Objects and test data, reused across stories and by the smoke suite.
- `tests/smoke/` — a small, hand-maintained set of true end-to-end journey tests (not per-story generated output). Runs first; regression is skipped entirely if smoke fails (Playwright project `dependencies` in `playwright.config.ts`).
- `reports/` — Playwright HTML/JSON output.
- `db/qastation.db` — the Data & Knowledge layer's system of record (runs, test cases, executions, defects, coverage snapshots, agent decisions). See `db/schema.sql`.
- `docs/dashboard.html` — the Presentation layer, generated from the database via `npm run dashboard`.
- `docs/governance-policy.md` — the Monitoring & Governance layer's policy document.
- `gateway/` — the API Gateway layer (`npm run gateway`): authenticated read API over the database, plus a trigger-queue webhook. See `gateway/README.md` for what it can and can't do.

See [`qa-artifacts/SCRUM-1/`](../../../qa-artifacts/SCRUM-1/) for a complete, real example of everything this pipeline produces for one story.
