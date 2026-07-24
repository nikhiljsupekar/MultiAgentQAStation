# Multi-Agent QA Station

Turns a Jira story (project `SCRUM`, space "QA Testing") into executed, working Playwright/TypeScript tests and a QA summary report, via a six-agent pipeline.

## Pipeline

1. **Analysis** — fetches the story from Jira (`project = SCRUM`), extracts requirements/acceptance criteria/open questions, and transitions the story To Do → In Progress.
2. **Test-Case-Designer** — turns the analysis into detailed test cases (positive/negative/edge/boundary), a Test Case ID for each (`TC-<STORY-ID>-<seq>`), and a smoke/regression suite assignment.
3. **Test-Generator** — generates Playwright + TypeScript spec files from the test cases, tagged `@smoke`/`@regression` for `--grep` filtering.
4. **Test-Executor** — runs the generated specs.
5. **Test-Healer** — repairs failing test scripts (assumed broken automation, not product bugs) and re-runs them, capped at 2 attempts.
6. **Summary-Reporter** — produces the final pass/fail/coverage report and transitions the story to Done or back to In Review.

See [.claude/agents/](.claude/agents/) for the six agent definitions, and [docs/architecture.md](docs/architecture.md) for diagrams of how they hand off to each other and how execution actually gets triggered today.

## Project layout

- `qa-artifacts/<JIRA-STORY-ID>/` — the pipeline's per-story working output, one numbered file per stage:
  - `01-requirement-analysis.md` — Analysis Agent output.
  - `02-test-cases.md` — Test Case Designer Agent output (test cases + acceptance-criteria coverage mapping + coverage gaps).
  - `03-*` / `04-*` (added as later stages run) — execution and healing notes feeding into the final report.
- `tests/generated/<JIRA-STORY-ID>/` — Playwright + TypeScript spec files the Test Generator Agent writes from `02-test-cases.md`, one file per Test Case ID (e.g. `TC-SCRUM-1-001.spec.ts`). `tests/generated/pages/` and `tests/generated/fixtures/` hold shared page objects/fixtures.
- `reports/` — HTML/JSON Playwright reports and the Summary Reporter Agent's final Markdown QA summary.
- `requirements/` — reserved for any requirement supplied as a local file instead of a Jira story (not used for Jira-sourced stories like SCRUM-1..6, since those are read live from Jira).

## Local usage

```
npm install
npx playwright install
cp .env.example .env   # fill in TEST_USER_EMAIL / TEST_USER_PASSWORD

npx playwright test --grep @smoke        # quick check
npx playwright test --grep @regression   # full pass
npm run report
```

## CI

`.github/workflows/qa-pipeline.yml` runs the test suite on push/PR to `main`, uploads the Playwright report and QA summary as build artifacts, and publishes a full **Allure report** (with trend history across runs) to GitHub Pages:

**https://nikhiljsupekar.github.io/MultiAgentQAStation/**

Requires a one-time setup step: after the first CI run creates the `gh-pages` branch, enable it under the repo's **Settings → Pages → Source: Deploy from a branch → `gh-pages`**.
