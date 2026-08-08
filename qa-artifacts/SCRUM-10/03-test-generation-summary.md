# Test Generation Summary — SCRUM-10

_Produced by: Test Generator Agent (`.claude/agents/test-generator.md`)_
_Input: `02-test-cases.md`_

Jira Story ID: SCRUM-10
Story Title: Visual Regression Testing for Home Page

## Target Application

`https://www.automationexercise.com/` (from `playwright.config.ts`'s `baseURL`) — same target as
SCRUM-1–6.

## Tool Selection (resolves Clarification #2)

Playwright's built-in `expect(page).toHaveScreenshot()` / `expect(locator).toHaveScreenshot()` —
already part of this project's Playwright/TypeScript stack, no new dependency added. Playwright
manages baseline images itself (created on first run, stored alongside each spec file in a
`<spec-file-name>-snapshots/` folder), and its default `updateSnapshots: 'missing'` behavior
auto-creates a missing baseline on first run rather than silently reporting a false pass — this
resolved several of the design's open questions about tool mechanics (TC-SCRUM-10-001, -012, -017
inclusive/exclusive rule).

## Threshold Default (placeholder, not signed off)

`maxDiffPixelRatio: 0.02` (2%) is used as the default threshold everywhere a threshold is needed,
defined once in `tests/regression/fixtures/visual-regression.ts` (`VISUAL_DIFF_OPTIONS`). This is
a **placeholder pending real threshold sign-off** (Clarification #1 in
`qa-artifacts/SCRUM-10/01-requirement-analysis.md` was never answered) — it was not derived from
any product/design decision. When a real value is confirmed, update it in that one file rather
than per spec.

## New Shared Files

- `tests/regression/pages/HomePage.ts` — new Page Object. Locators for `header` (`#header`),
  `banner` (`#slider`), `productSection` (`.features_items`), `footer` (`#footer`), plus
  `waitForStableState()` (networkidle + fonts-ready wait, no arbitrary delay) and
  `pinBannerToFirstSlide()` (best-effort jQuery/Bootstrap carousel pause+reset).
  **Selector verification caveat**: this Test Generator Agent run had no browser/network tool
  available to confirm these against the live DOM (unlike SCRUM-2/3/4's page objects, which carry
  a "verified live" note from a session that did have that access). The selectors were authored
  from this target's documented, publicly known page structure and from patterns already
  confirmed live in `CartPage.ts` (`.product-image-wrapper` lives inside `.features_items`).
  **Recommend the Test Executor Agent's first run confirm each locator resolves to exactly one
  element and adjust `HomePage.ts` if not**, before treating any baseline captured with it as
  authoritative.
- `tests/regression/fixtures/visual-regression.ts` — `VISUAL_DIFF_OPTIONS` (shared threshold +
  `animations: 'disabled'`), `screenshotComparisonPasses()` (runs a `toHaveScreenshot()` call and
  returns whether it passed, without throwing — used by every negative/edge/boundary test that
  needs to assert the comparison mechanism itself correctly detects a mismatch), and
  `applyCalibratedVisualDiff()` (injects a solid-color overlay sized to a computed target
  diff-pixel-ratio, used by the boundary tests).

## Generated Files — Implementation Status

| Test Case ID | Status | Tags | Notes |
|---|---|---|---|
| TC-SCRUM-10-001 | Implemented | `@regression @critical` | Full-page baseline creation; asserts the snapshot file now exists on disk |
| TC-SCRUM-10-002 | Implemented | `@smoke @regression @critical` | Full-page comparison, unmodified page |
| TC-SCRUM-10-003 | Implemented | `@regression @critical` | Four region baselines (header/banner/product/footer) in one test |
| TC-SCRUM-10-004 | Implemented | `@regression @critical` | Header region comparison |
| TC-SCRUM-10-005 | Implemented | `@regression` | Banner region comparison; pins carousel to first slide before capture |
| TC-SCRUM-10-006 | Implemented | `@regression @critical` | Product section region comparison |
| TC-SCRUM-10-007 | Implemented | `@regression` | Footer region comparison |
| TC-SCRUM-10-008 | Implemented | `@regression @critical` | Establishes a baseline, injects a synthetic layout break, asserts the re-comparison against the same baseline correctly **fails** |
| TC-SCRUM-10-009 | Implemented | `@regression @critical` | Same pattern, header region |
| TC-SCRUM-10-010 | Implemented | `@regression @critical` | Same pattern, product section (broken/hidden product images) |
| TC-SCRUM-10-011 | Implemented | `@regression` | Same pattern, footer region |
| TC-SCRUM-10-012 | Implemented | `@regression` | Timestamped snapshot name guarantees "no existing baseline" precondition every run; asserts a baseline file is created (not a silent false pass); cleans up after itself |
| TC-SCRUM-10-013 | `test.fixme()` | `@regression @critical` | Dynamic-content masking/stubbing strategy (Clarification #5) is an undefined policy decision, not a value this agent can default — see reason below |
| TC-SCRUM-10-014 | Implemented | `@regression` | Captures at 1920x1080, re-compares at 1366x768 against the same baseline, asserts the mismatch (environment drift) |
| TC-SCRUM-10-015 | Implemented | `@regression` | Unsettled capture executed but not asserted (would itself be flaky by design); settled capture (networkidle + fonts-ready + `animations:'disabled'`, no arbitrary wait) is the deterministic, gated half |
| TC-SCRUM-10-016 | Implemented | `@regression` | Same comparison run twice in one test against the same baseline |
| TC-SCRUM-10-017 | `test.fixme()` | `@regression @critical` | Exact-threshold calibration is not reliably deterministic given antialiasing/sub-pixel noise — see reason below |
| TC-SCRUM-10-018 | Implemented | `@regression @critical` | `applyCalibratedVisualDiff(threshold - 0.005)`, asserts pass |
| TC-SCRUM-10-019 | Implemented | `@regression @critical` | `applyCalibratedVisualDiff(threshold + 0.005)`, asserts fail |
| TC-SCRUM-10-020 | Implemented | `@regression @critical` | Meta-assertion: this spec runs under the `regression` Playwright project and carries the `@regression` tag, by construction and machine-checked |
| TC-SCRUM-10-021 | `test.fixme()` | `@regression` | Suite-level report/isolation behavior is not assertable from inside a single spec — see reason below |

18 of 21 test cases automated with real, executing assertions. 3 marked `test.fixme()`.

## `test.fixme()` Reasons (no fabricated coverage)

- **TC-SCRUM-10-013** — Blocked on Clarification #5 (dynamic-content handling policy). The test
  case's own designed expected result branches on a choice nobody has made ("if masking is
  implemented → pass; if not → fail is expected"). Writing either as a hard assertion would
  fabricate an outcome rather than test one. Playwright's native `mask: [locator]` option is the
  natural mechanism once a masking decision is made.
- **TC-SCRUM-10-017** — Exact-threshold boundary. Even with the `maxDiffPixelRatio` default
  resolved, landing a synthetic CSS/DOM overlay on a live page at a diff ratio *exactly* equal to
  the threshold (not just close to it) is not reliably achievable given real screenshot capture's
  inherent sub-pixel/antialiasing noise. TC-018/019 (just-under/just-over) use the same
  calibration technique successfully because they use a deliberate safety margin that this
  zero-margin case cannot use by definition.
- **TC-SCRUM-10-021** — Suite-level report/failure-isolation behavior (does a failing visual test
  surface in the report without aborting sibling tests) cannot be expressed as a single in-browser
  Playwright assertion; it requires inspecting a full regression run's report artifacts after
  execution — the Test Executor Agent's responsibility, not the Generator's. Also partially
  blocked on Clarification #7 (exact "diff artifact" deliverable format).

## Design Decisions Worth Flagging

- **TC-008/009/010/011/014/019 use a "capture-then-mutate-then-recompare" pattern within a single
  test**, rather than relying on a pre-committed "broken" baseline image (which this session had
  no way to generate or commit, having no browser tool available). Each of these tests establishes
  its own local baseline from the real, unmodified page, then applies a synthetic change (CSS
  injection or a different viewport) and asserts the **same** comparison against that **same**
  baseline now fails. The outer test's assertion is on the visual-diff mechanism's own
  failure-detection correctness (AC5) — this does **not** hide any real application defect; there
  is no known real defect on this target's Home page today.
- A genuinely failed `toHaveScreenshot()` call has Playwright natively write actual/diff/expected
  images under `test-results/` — this satisfies "produces a diff artifact" (AC5) without any
  custom tooling, though the exact deliverable *format* question (Clarification #7) remains open
  for anything beyond that default.
- TC-SCRUM-10-020 resolves Clarification #8 (suite/runner integration point) by construction:
  these specs live under `tests/regression/SCRUM-10/`, in the same Playwright `regression` project
  as SCRUM-1–6, tagged `@regression` the same way.

## Jira Story to Test Case Mapping

SCRUM-10 → TC-SCRUM-10-001 through TC-SCRUM-10-021 (see `02-test-cases.md` Coverage Mapping for
the full AC1–AC7 traceability).

## Test Case to Playwright Test Mapping

| Jira Story | Test Case ID | Playwright Test File |
|---|---|---|
| SCRUM-10 | TC-SCRUM-10-001 | `tests/regression/SCRUM-10/TC-SCRUM-10-001.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-002 | `tests/regression/SCRUM-10/TC-SCRUM-10-002.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-003 | `tests/regression/SCRUM-10/TC-SCRUM-10-003.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-004 | `tests/regression/SCRUM-10/TC-SCRUM-10-004.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-005 | `tests/regression/SCRUM-10/TC-SCRUM-10-005.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-006 | `tests/regression/SCRUM-10/TC-SCRUM-10-006.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-007 | `tests/regression/SCRUM-10/TC-SCRUM-10-007.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-008 | `tests/regression/SCRUM-10/TC-SCRUM-10-008.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-009 | `tests/regression/SCRUM-10/TC-SCRUM-10-009.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-010 | `tests/regression/SCRUM-10/TC-SCRUM-10-010.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-011 | `tests/regression/SCRUM-10/TC-SCRUM-10-011.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-012 | `tests/regression/SCRUM-10/TC-SCRUM-10-012.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-013 | `tests/regression/SCRUM-10/TC-SCRUM-10-013.spec.ts` (fixme) |
| SCRUM-10 | TC-SCRUM-10-014 | `tests/regression/SCRUM-10/TC-SCRUM-10-014.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-015 | `tests/regression/SCRUM-10/TC-SCRUM-10-015.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-016 | `tests/regression/SCRUM-10/TC-SCRUM-10-016.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-017 | `tests/regression/SCRUM-10/TC-SCRUM-10-017.spec.ts` (fixme) |
| SCRUM-10 | TC-SCRUM-10-018 | `tests/regression/SCRUM-10/TC-SCRUM-10-018.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-019 | `tests/regression/SCRUM-10/TC-SCRUM-10-019.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-020 | `tests/regression/SCRUM-10/TC-SCRUM-10-020.spec.ts` |
| SCRUM-10 | TC-SCRUM-10-021 | `tests/regression/SCRUM-10/TC-SCRUM-10-021.spec.ts` (fixme) |

## Automation Limitations

1. `maxDiffPixelRatio: 0.02` is a placeholder default, not a signed-off product threshold
   (Clarification #1 still technically open at the value level, though the tool's own inclusive
   semantics resolve the inclusive/exclusive question).
2. `HomePage.ts` region locators were not confirmed against the live DOM in this session (no
   browser/network tool available to this agent run) — first-run verification recommended.
3. `pinBannerToFirstSlide()` is best-effort and assumes a jQuery/Bootstrap carousel implementation;
   it silently no-ops if that assumption doesn't hold, in which case TC-SCRUM-10-005/003's banner
   capture may still be subject to rotation-driven flakiness.
4. Baseline images themselves could not be generated/committed as part of this Generator run (no
   browser execution available here) — every spec will self-establish its own baseline on its
   first real execution by the Test Executor Agent, per Playwright's default `updateSnapshots:
   'missing'` behavior.
5. TC-SCRUM-10-013, -017, -021 are not automated — see `test.fixme()` reasons above.
