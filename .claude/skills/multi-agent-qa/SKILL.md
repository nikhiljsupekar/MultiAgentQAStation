---
name: multi-agent-qa
description: Turns a Jira story (project SCRUM, space "QA Testing") into designed, generated, executed, and reported Playwright tests, via a seven-agent per-story pipeline, plus a board-wide Test Plan Agent that runs first. Triggers on requests like "run the multi-agent QA station on SCRUM-2", "/multi-agent-qa SCRUM-3", "process the next story in the QA backlog".
---

# Multi-Agent QA Station

Orchestrates a Jira story through eight agent roles, each defined in its own file under `.claude/agents/`. This skill is the entry point and sequencing logic — it does not duplicate each agent's detailed instructions; read the agent files themselves for that.

## How this actually executes today

There is no working subagent dispatch for these files in this environment — `Agent` with a custom `subagent_type` (e.g. `analysis`) fails with "Agent type not found." So: **read each `.claude/agents/*.md` file in turn and act out that role directly**, in sequence, in the current session. Do not attempt to dispatch them as independent subagents. See `docs/architecture.md` for the full explanation and diagrams.

## Stage 0 — Board-wide Test Planning (runs first, every invocation)

`.claude/agents/test-planner.md` — before touching the requested story's own pipeline (before Analysis, before Test Case Design, before Execution), fetch **every** story currently on the Jira `SCRUM` board ("QA Testing" space), regardless of status (To Do / In Progress / In Review / Done), directly via Jira MCP. Merge that board-wide view with whatever richer detail already exists locally in `qa-artifacts/<STORY>/` for stories previously processed, then update the single master Test Plan: `docs/test-plan.html` and `docs/test-plan.pdf`. This stage never touches Jira status and does not require the requested story to have been analyzed yet — it runs even on a story that's never been through the pipeline before.

## Sequence (per-story, runs after Stage 0, for the specific story requested)

Follow these seven files in order. Each stage's output is the next stage's input — do not skip a stage or start one before the previous stage's output file exists.

1. `.claude/agents/analysis.md` — reads the Jira story, produces `qa-artifacts/<STORY>/01-requirement-analysis.md`, transitions the story To Do → In Progress.
2. `.claude/agents/test-case-designer.md` — produces `qa-artifacts/<STORY>/02-test-cases.md`.
3. `.claude/agents/test-generator.md` — produces `tests/regression/<STORY>/*.spec.ts` and `qa-artifacts/<STORY>/03-test-generation-summary.md`.
4. `.claude/agents/test-executor.md` — runs the suite, produces results.
5. `.claude/agents/test-healer.md` — only if step 4 has real failures. Skip straight to step 6 if everything passed.
6. `.claude/agents/bugcreator.md` — only for failures classified as `Application Bug` / `APPLICATION_BUG` by step 4 or step 5. Files a Jira ticket (issue type `Subtask`, parented to the Story) for each confirmed application defect. Skip if no application defects were found.
7. `.claude/agents/summary-reporter.md` — produces the final `qa-artifacts/<STORY>/0X-qa-summary-final.md`, includes any Bug Creator ticket keys, and transitions the Jira story to Done or In Review.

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
