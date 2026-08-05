# Multi-Agent QA Station

Turns a Jira story (project `SCRUM`, space "QA Testing") into executed, working Playwright/TypeScript tests and a QA summary report, via an eight-agent pipeline.

![Multi-Agent QA Station — full end-to-end journey complete](docs/linkedin-part4-card.png)

## Pipeline

**Stage 0 — Test Plan** runs first, before any story is touched, and is the one agent that isn't scoped to a single story. It queries every issue on the Jira `SCRUM` board directly — To Do, In Progress, In Review, Done, all of it, not just stories the pipeline has already processed — and produces a single, versioned, IEEE 829-aligned master Test Plan for the whole application: [`docs/test-plan.html`](docs/test-plan.html) / [`docs/test-plan.pdf`](docs/test-plan.pdf). It's read-only against Jira and never transitions a story.

Then, for the requested story, seven stages run in sequence:

1. **Analysis** — fetches the story from Jira (`project = SCRUM`), extracts requirements/acceptance criteria/open questions, and transitions the story To Do → In Progress.
2. **Test-Case-Designer** — turns the analysis into detailed test cases (positive/negative/edge/boundary), a Test Case ID for each (`TC-<STORY-ID>-<seq>`), and a smoke/regression suite assignment.
3. **Test-Generator** — generates Playwright + TypeScript spec files from the test cases, one per Test Case ID, into `tests/regression/<STORY>/`.
4. **Test-Executor** — runs the generated specs.
5. **Test-Healer** — repairs failing test scripts (assumed broken automation, not product bugs) and re-runs them, capped at 2 attempts.
6. **Bug-Creator** — for any failure classified as an application defect, files a Jira ticket (issue type `Subtask`, parented to the originating Story — project `SCRUM` has no dedicated `Bug` type) instead of leaving it as just a failed test.
7. **Summary-Reporter** — produces the final pass/fail/coverage report (including any bug ticket keys filed) and transitions the story to Done or back to In Review.

See [.claude/agents/](.claude/agents/) for all eight agent definitions, and [docs/architecture.md](docs/architecture.md) for diagrams of how they hand off to each other and how execution actually gets triggered today.

![Live pipeline flow](docs/pipeline-flow.gif)

## STLC alignment

The pipeline maps onto the classic six-phase Software Testing Life Cycle — each phase below is the real agent and artifact that plays that role in this project, not a generic label:

| STLC Phase | Agent | Artifact |
|---|---|---|
| Requirement Analysis | Analysis Agent | `01-requirement-analysis.md` |
| Test Planning | Test Plan Agent | `docs/test-plan.html` |
| Test Case Development | Test-Case-Designer Agent | `02-test-cases.md` |
| Test Environment Setup | Test-Generator Agent | `tests/regression/*.spec.ts` |
| Test Execution | Test-Executor → Test-Healer → Bug-Creator | `reports/` · Jira Subtask |
| Test Cycle Closure | Summary-Reporter Agent | `qa-summary-final.md` → Jira Done |

![STLC phases mapped onto the pipeline](docs/stlc-flow.gif)

## Architecture layers

Mapped against a standard enterprise agentic-AI reference architecture — what's real in each layer, not aspirational:

| Layer | What's here |
|---|---|
| **Presentation** | [`docs/dashboard.html`](docs/dashboard.html) — static, generated from the database (`npm run dashboard`), same no-live-server pattern as `test-plan.html`. |
| **API Gateway** | [`gateway/`](gateway/) — a local Express server: API-key auth, per-IP rate limiting, structured request logging, a read API over the database, and a trigger-queue webhook (`npm run gateway`). See [`gateway/README.md`](gateway/README.md) for the one thing it honestly can't do. |
| **AI Orchestration** | `.claude/skills/multi-agent-qa/SKILL.md` — the fixed 8-stage sequence, cross-cutting rules, retry caps. |
| **LLM Intelligence** | Claude, playing each of the 8 agent personas in `.claude/agents/*.md` sequentially in one session — see `docs/architecture.md` for the honest limitation (no true parallel subagent dispatch today). |
| **Enterprise API Integration** | Jira Cloud via Atlassian MCP (search/read/create/transition/comment) and GitHub Actions/GitHub API. |
| **Data & Knowledge** | [`db/qastation.db`](db/) — SQLite (`node:sqlite`, no native dependency) tracking runs, test cases, executions, defects, and coverage snapshots. `db/schema.sql` / `db/client.cjs` / `db/backfill.cjs`. |
| **Monitoring & Governance** | [`docs/governance-policy.md`](docs/governance-policy.md) — the guardrails that already exist behaviorally in the agent files (Bug-Creator can never close/transition an issue, target switches need human approval, retry caps), stated as one versioned policy — plus the `agent_decisions` table as an auditable decision log, surfaced on the dashboard. |

## Project layout

- `qa-artifacts/<JIRA-STORY-ID>/` — the pipeline's per-story working output, one numbered file per stage:
  - `01-requirement-analysis.md` — Analysis Agent output.
  - `02-test-cases.md` — Test Case Designer Agent output (test cases + acceptance-criteria coverage mapping + coverage gaps).
  - `03-*` / `04-*` (added as later stages run) — execution and healing notes feeding into the final report.
- `tests/smoke/` — a small, hand-maintained set of true end-to-end journey tests. Runs first; gates the regression suite (skipped entirely if smoke fails).
- `tests/regression/<JIRA-STORY-ID>/` — the full, exhaustive suite: Playwright + TypeScript spec files the Test Generator Agent writes from `02-test-cases.md`, one file per Test Case ID (e.g. `TC-SCRUM-1-001.spec.ts`). `tests/regression/pages/` and `tests/regression/fixtures/` hold shared page objects/fixtures, reused by the smoke suite too.
- `reports/` — HTML/JSON Playwright reports and the Summary Reporter Agent's final Markdown QA summary.
- `docs/test-plan.html` / `docs/test-plan.pdf` — the Test Plan Agent's master IEEE 829 Test Plan, refreshed from the full Jira board on every run.
- `docs/pipeline-flow.gif` / `docs/stlc-flow.gif` — animated visuals of the live agent pipeline and the STLC-phase mapping shown above.
- `requirements/` — reserved for any requirement supplied as a local file instead of a Jira story (not used for Jira-sourced stories like SCRUM-1..6, since those are read live from Jira).
- `db/` — the Data & Knowledge layer: `schema.sql`, `client.cjs` (data access + CLI), `backfill.cjs` (seeds real SCRUM-1..6 history), `qastation.db` (SQLite file, committed as the live system of record).
- `gateway/` — the API Gateway layer: `server.cjs` (Express, auth, rate limiting, read API, trigger webhook), `README.md` (endpoints + honest limitations).
- `scripts/build-dashboard.cjs` — generates `docs/dashboard.html` from the database.
- `docs/dashboard.html` — the Presentation layer.
- `docs/governance-policy.md` — the Monitoring & Governance layer's policy document.

## Local usage

```
npm install
npx playwright install
cp .env.example .env   # fill in TEST_USER_EMAIL / TEST_USER_PASSWORD

npx playwright test                      # smoke first, then regression (skipped if smoke fails)
npx playwright test --project=smoke      # quick check
npx playwright test --project=regression # full pass
npm run report

npm run db:backfill    # (re)seed db/qastation.db from known SCRUM-1..6 history
npm run dashboard      # regenerate docs/dashboard.html from the database
npm run gateway        # start the local API gateway on :4400
```

## CI

`.github/workflows/qa-pipeline.yml` runs on push/PR to `main` as two gated jobs: **smoke** runs first, and **regression** only starts if smoke passes (`needs: smoke`) — a broken build fails fast without waiting on the full suite. Every run produces three reports: the built-in Playwright HTML report, a [Monocart](https://github.com/cenfun/monocart-reporter) report (`reports/monocart/`, a modern single-file sortable/filterable view, uploaded as a build artifact), and a full **Allure report** (with trend history across runs) published to GitHub Pages:

**https://nikhiljsupekar.github.io/MultiAgentQAStation/**

Requires a one-time setup step: after the first CI run creates the `gh-pages` branch, enable it under the repo's **Settings → Pages → Source: Deploy from a branch → `gh-pages`**.

### Email notifications

The pipeline sends a notification email after every run:

- ✅ on a successful run (tests passed, Allure report published).
- ❌ on a failed run or reported test failures (check the Jira `SCRUM` board — the Bug Creator Agent may have already filed a ticket for any application defect).

It currently points at a **disposable [Ethereal Email](https://ethereal.email) sandbox account**, not a real mailbox — this is a throwaway test SMTP catcher (no signup needed), used so no real credentials (Gmail or otherwise) sit in the repo. Mail sent this way never reaches `nikhiljsupekar@gmail.com` or any real inbox; to view what was "sent," log in at [ethereal.email/login](https://ethereal.email/login) with the same user/pass as the `MAIL_USERNAME`/`MAIL_PASSWORD` secrets below — each run's email will be sitting in that inbox. Ethereal accounts are session-scoped and can expire; if login stops working, generate a fresh one (`curl -X POST https://api.nodemailer.com/user -H "Content-Type: application/json" -d '{"requestor":"nodemailer","version":"6.9.0"}'`) and update the two secrets.

Set these two repo secrets under **Settings → Secrets and variables → Actions**:

- `MAIL_USERNAME` — the Ethereal test account address.
- `MAIL_PASSWORD` — the Ethereal test account password.

Without these secrets set, the email steps will fail (they don't block the rest of the pipeline, which already completed by that point). When you're ready for real delivery to your actual inbox, swap `server_address`/`server_port` in `.github/workflows/qa-pipeline.yml` for a real provider (Gmail app password, SendGrid, Mailgun, etc.) and update the two secrets accordingly.
