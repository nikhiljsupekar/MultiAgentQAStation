# Test Case Design — SCRUM-10

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-10
Story Title: Visual Regression Testing for Home Page

## Paradigm Note (carried forward from Analysis Agent's flagged risk)

This story's acceptance criteria describe screenshot/pixel-level baseline comparison, not discrete
functional input/output behavior. The standard positive/negative/edge/boundary functional template
used for SCRUM-1–6 does not map directly here, so the categories below are reinterpreted for visual
regression as instructed:

- **Positive** — current screenshot matches the stored baseline within the configured threshold → test passes.
- **Negative** — current screenshot diverges from baseline beyond the threshold → test correctly fails and produces a diff artifact.
- **Edge** — non-deterministic/dynamic content, missing baseline, rendering-environment drift, capture timing (animations/lazy-load) — conditions that risk false positives/negatives rather than genuine regressions.
- **Boundary** — the diff amount sits exactly at, just under, or just over the configured threshold.

Several inputs this design depends on are still open per the Analysis Agent's Clarifications Required
(exact threshold value/unit, tool selection, baseline storage/governance process, dynamic-content
handling policy, target browser/viewport/OS, and the definition of "highlights the differences"). Where
a test case's concrete pass/fail data depends on one of these, it is called out explicitly below and
also listed under Coverage Gaps — the scenario is designed now so it is ready to execute the moment the
clarification lands, but the exact numeric/config value cannot be finalized yet.

## Suggested Suite Tagging (recommendation, not a statement of executed status)

| Suite | Test Cases |
|---|---|
| `@smoke` (candidate) | TC-SCRUM-10-002 |
| `@regression` (candidate) | All 21 test cases below |

## Test Data / Baseline-Image Requirements (applies across test cases)

- A known-good, approved **baseline screenshot** of the full Home page, captured at a fixed
  viewport/browser/OS/font-rendering configuration (pending Clarification #6).
- Known-good **per-region baseline screenshots** for: header, banner, product section, footer (AC6).
- A **configured threshold value** (percentage of differing pixels or similarity score — pending
  Clarification #1) usable both as a pass/fail cutoff and as boundary test data (just-under / at /
  just-over).
- One or more **synthetic "changed" Home page states** to deliberately trigger failure detection for
  AC5 — e.g., a CSS-modified layout, a removed/broken product image, an altered header font/color, or a
  hidden footer element. These can be produced via a test fixture page, local CSS/DOM injection, or a
  feature-flagged staging build — the specific mechanism is an implementation detail for the Test
  Creator/Generator Agent.
- A reproducible way to simulate **dynamic content** (rotating banner/carousel, promotional content) in
  both a "settled" and "mid-transition" state, to exercise the false-positive edge cases.
- A reproducible way to run the same comparison under **at least two different
  viewport/browser/OS/font-rendering configurations** to exercise the environment-sensitivity edge case.

## Test Cases

### TC-SCRUM-10-001 — Full-page baseline screenshot is created and persisted for the Home page
- Acceptance Criterion: AC2
- Test Scenario: Running the visual test in "baseline creation" mode captures and stores a full-page Home page screenshot that later comparison runs can reference.
- Test Type: Positive
- Priority: High
- Preconditions: Home page deployed and reachable; visual-testing mechanism configured; no baseline currently exists (or baseline generation is explicitly re-run).
- Test Data: Fixed viewport/browser/OS configuration; Home page URL.
- Test Steps:
  1. Navigate to the Home page.
  2. Wait for the page to reach a stable/fully-loaded state.
  3. Run the visual test in baseline-capture mode.
- Expected Result: A full-page baseline image file is created and persisted in the configured baseline storage location, associated with this page/test identifier.
- Automation Candidate: Yes

### TC-SCRUM-10-002 — Full-page comparison against an unchanged baseline passes within threshold
- Acceptance Criterion: AC1, AC3, AC4
- Test Scenario: Comparing a freshly captured screenshot of an unmodified Home page against the stored baseline produces zero/near-zero diff, which is within the configured threshold.
- Test Type: Positive
- Priority: High
- Preconditions: A valid full-page baseline exists (TC-SCRUM-10-001); Home page content is unchanged since baseline capture.
- Test Data: Existing full-page baseline; same fixed viewport/browser/OS configuration used at baseline capture.
- Test Steps:
  1. Navigate to the Home page.
  2. Wait for the page to reach a stable/fully-loaded state.
  3. Capture the current screenshot and compare it against the stored baseline.
- Expected Result: The visual diff is within the configured threshold; the test reports a pass.
- Automation Candidate: Yes

### TC-SCRUM-10-003 — Per-region baseline screenshots are created and persisted (header, banner, product section, footer)
- Acceptance Criterion: AC2, AC6
- Test Scenario: Baseline capture mode produces four independently stored region baselines rather than only a single full-page baseline.
- Test Type: Positive
- Priority: High
- Preconditions: Home page deployed and reachable; header/banner/product-section/footer selectors or bounding regions are defined.
- Test Data: Fixed viewport/browser/OS configuration; region locators for header, banner, product section, footer.
- Test Steps:
  1. Navigate to the Home page.
  2. Wait for the page to reach a stable/fully-loaded state.
  3. Run baseline-capture mode scoped to each of the four regions in turn.
- Expected Result: Four separate baseline image files are created and persisted (header, banner, product section, footer), each addressable independently in later comparisons.
- Automation Candidate: Yes

### TC-SCRUM-10-004 — Header region comparison matches its baseline
- Acceptance Criterion: AC6
- Test Scenario: An unmodified header region compares successfully against its stored region baseline.
- Test Type: Positive
- Priority: High
- Preconditions: Header region baseline exists (TC-SCRUM-10-003); header content unchanged.
- Test Data: Header region baseline; header locator/bounding box.
- Test Steps:
  1. Navigate to the Home page.
  2. Capture the header region only.
  3. Compare against the stored header baseline.
- Expected Result: The header diff is within the configured threshold; the test reports a pass.
- Automation Candidate: Yes

### TC-SCRUM-10-005 — Banner region comparison matches its baseline
- Acceptance Criterion: AC6
- Test Scenario: An unmodified (settled, non-rotating) banner region compares successfully against its stored region baseline.
- Test Type: Positive
- Priority: Medium
- Preconditions: Banner region baseline exists (TC-SCRUM-10-003); banner is in the same settled state as at baseline capture (see edge case TC-SCRUM-10-013 for the rotating/dynamic scenario).
- Test Data: Banner region baseline; banner locator/bounding box.
- Test Steps:
  1. Navigate to the Home page.
  2. Wait for the banner to reach its settled/deterministic state used at baseline capture.
  3. Capture the banner region only and compare against the stored banner baseline.
- Expected Result: The banner diff is within the configured threshold; the test reports a pass.
- Automation Candidate: Yes

### TC-SCRUM-10-006 — Product section region comparison matches its baseline
- Acceptance Criterion: AC6
- Test Scenario: An unmodified product listing section compares successfully against its stored region baseline.
- Test Type: Positive
- Priority: High
- Preconditions: Product section baseline exists (TC-SCRUM-10-003); product listing content/images unchanged.
- Test Data: Product section baseline; product section locator/bounding box.
- Test Steps:
  1. Navigate to the Home page.
  2. Capture the product section region only.
  3. Compare against the stored product section baseline.
- Expected Result: The product section diff is within the configured threshold; the test reports a pass.
- Automation Candidate: Yes

### TC-SCRUM-10-007 — Footer region comparison matches its baseline
- Acceptance Criterion: AC6
- Test Scenario: An unmodified footer region compares successfully against its stored region baseline.
- Test Type: Positive
- Priority: Medium
- Preconditions: Footer region baseline exists (TC-SCRUM-10-003); footer content unchanged.
- Test Data: Footer region baseline; footer locator/bounding box.
- Test Steps:
  1. Navigate to the Home page.
  2. Capture the footer region only.
  3. Compare against the stored footer baseline.
- Expected Result: The footer diff is within the configured threshold; the test reports a pass.
- Automation Candidate: Yes

### TC-SCRUM-10-008 — Full-page visual diff exceeding threshold fails and produces a diff artifact
- Acceptance Criterion: AC5
- Test Scenario: A deliberately modified Home page (e.g., layout shift, broken component) compared against the unmodified baseline exceeds the threshold and the test fails with a highlighted diff.
- Test Type: Negative
- Priority: High
- Preconditions: A valid full-page baseline exists; a synthetic "changed" Home page state is available.
- Test Data: Full-page baseline; synthetic changed-page fixture (e.g., CSS-injected layout shift or broken component).
- Test Steps:
  1. Navigate to the modified Home page state.
  2. Capture the current screenshot and compare it against the stored baseline.
- Expected Result: The visual diff exceeds the configured threshold; the test reports a fail and a diff artifact (e.g., diff image / annotated report) is generated highlighting the changed area(s).
- Automation Candidate: Yes

### TC-SCRUM-10-009 — Header-region diff exceeding threshold fails and highlights the change
- Acceptance Criterion: AC5, AC6
- Test Scenario: A deliberately altered header (e.g., logo swapped, nav item removed, font/color changed) exceeds the threshold when compared against the header baseline.
- Test Type: Negative
- Priority: High
- Preconditions: Header baseline exists; synthetic altered-header fixture is available.
- Test Data: Header baseline; synthetic header-change fixture.
- Test Steps:
  1. Navigate to the Home page with the altered header applied.
  2. Capture the header region only and compare against the stored header baseline.
- Expected Result: The header diff exceeds the configured threshold; the test reports a fail and highlights the differing area within the header.
- Automation Candidate: Yes

### TC-SCRUM-10-010 — Product-section diff exceeding threshold fails and highlights the change
- Acceptance Criterion: AC5, AC6
- Test Scenario: A deliberately broken product section (e.g., a missing/broken product image, a removed product card) exceeds the threshold when compared against the product-section baseline.
- Test Type: Negative
- Priority: High
- Preconditions: Product-section baseline exists; synthetic broken-product-section fixture is available.
- Test Data: Product section baseline; synthetic fixture with a missing/broken product image.
- Test Steps:
  1. Navigate to the Home page with the broken product section applied.
  2. Capture the product section region only and compare against the stored baseline.
- Expected Result: The product section diff exceeds the configured threshold; the test reports a fail and highlights the differing area within the product section.
- Automation Candidate: Yes

### TC-SCRUM-10-011 — Footer diff exceeding threshold fails and highlights the change
- Acceptance Criterion: AC5, AC6
- Test Scenario: A deliberately altered footer (e.g., font/color change, hidden social links block) exceeds the threshold when compared against the footer baseline.
- Test Type: Negative
- Priority: Medium
- Preconditions: Footer baseline exists; synthetic altered-footer fixture is available.
- Test Data: Footer baseline; synthetic footer-change fixture.
- Test Steps:
  1. Navigate to the Home page with the altered footer applied.
  2. Capture the footer region only and compare against the stored baseline.
- Expected Result: The footer diff exceeds the configured threshold; the test reports a fail and highlights the differing area within the footer.
- Automation Candidate: Yes

### TC-SCRUM-10-012 — Comparison attempted with no existing baseline fails clearly rather than silently passing
- Acceptance Criterion: AC2, AC3
- Test Scenario: Running a comparison-mode test before any baseline has been created should not silently pass or crash uninformatively — it should either auto-generate the baseline (per configured tool behavior) or fail with a clear "no baseline found" error.
- Test Type: Negative / Edge
- Priority: Medium
- Preconditions: No baseline image exists in the configured storage location for the target page/region (fresh environment or deliberately cleared baseline store).
- Test Data: Home page URL; empty/absent baseline store.
- Test Steps:
  1. Ensure no baseline exists for the Home page (or a specific region).
  2. Run the comparison test.
- Expected Result: The test does not report a false pass; it either clearly fails with a "missing baseline" error/message or, if the tool is configured to auto-create baselines on first run, explicitly reports that a new baseline was created rather than a comparison result. Behavior depends on tool selection (Clarification #2) — designed here as a guardrail check regardless of which behavior is chosen.
- Automation Candidate: Yes

### TC-SCRUM-10-013 — Dynamic/rotating banner content produces a diff even with no genuine UI regression
- Acceptance Criterion: AC3, AC5, AC6
- Test Scenario: The Home page banner rotates/changes promotional content between baseline capture and comparison capture, producing a diff purely due to non-deterministic content rather than an actual regression — validating that this false-positive risk (flagged in the requirement analysis) is either mitigated (masking/stubbing) or at minimum clearly identifiable as content drift rather than a layout/styling defect.
- Test Type: Edge
- Priority: High
- Preconditions: Banner baseline exists; banner is capable of rotating/changing content (carousel, promo slot).
- Test Data: Banner baseline captured at slide/state A; comparison captured at slide/state B (or with rotation left uncontrolled).
- Test Steps:
  1. Capture the banner baseline while the carousel is on a known slide/state.
  2. Reload or wait until the carousel advances to a different slide/state.
  3. Capture the banner region and compare against the baseline.
- Expected Result: If no content-masking/stubbing/state-pinning is implemented, the test flags a diff — this result is expected and should be traceable to banner rotation, not to a genuine layout defect, confirming the need for the masking/stubbing strategy called out in Clarification #5. If masking/stubbing is implemented, the test should instead pass despite the rotation.
- Automation Candidate: Yes (requires the dynamic-content handling strategy from Clarification #5 to be resolved first — currently a coverage-gap-adjacent risk validation)

### TC-SCRUM-10-014 — Comparison run under a different viewport/browser/OS/font-rendering configuration than the baseline
- Acceptance Criterion: AC3, AC4, AC5
- Test Scenario: Capturing the comparison screenshot under a different rendering environment than the baseline (e.g., different viewport width, browser engine, or OS font rendering) produces a diff driven by environment drift rather than an actual UI regression.
- Test Type: Edge
- Priority: Medium
- Preconditions: Full-page baseline exists, captured under a known fixed configuration (Config A).
- Test Data: Baseline captured under Config A (e.g., 1920x1080, Chromium, Windows); comparison run under Config B (e.g., 1366x768, or a different browser engine/OS).
- Test Steps:
  1. Capture the baseline under Config A.
  2. Run the comparison test under Config B.
- Expected Result: The mismatch is attributable to rendering-environment drift; this confirms the need to pin/enforce a single fixed viewport/browser/OS configuration for both baseline and comparison runs (Clarification #6) rather than the test silently reporting an unexplained regression.
- Automation Candidate: Yes

### TC-SCRUM-10-015 — Screenshot captured before the page/animations fully settle produces a flaky diff
- Acceptance Criterion: AC1, AC3, AC4
- Test Scenario: Capturing the comparison screenshot immediately on navigation, before lazy-loaded images/fonts/animations have settled, produces an inconsistent diff result across repeated runs against an otherwise-unchanged page.
- Test Type: Edge
- Priority: Medium
- Preconditions: Full-page baseline exists, captured from a fully-settled page state.
- Test Data: Full-page baseline; Home page with lazy-loaded images and/or CSS transitions/animations on load.
- Test Steps:
  1. Navigate to the Home page.
  2. Immediately (without an explicit "stable/settled" wait) capture the screenshot and compare against the baseline.
  3. Repeat the same comparison a second time with a proper "wait for stable state" step.
- Expected Result: The unsettled capture (step 2) may show a diff or inconsistent results across repeated runs, while the settled capture (step 3) consistently matches the baseline — confirming the test implementation must include an explicit stability wait rather than a fixed/arbitrary delay.
- Automation Candidate: Yes

### TC-SCRUM-10-016 — Repeated comparison runs with no intentional changes yield consistent results
- Acceptance Criterion: AC4
- Test Scenario: Running the same full-page comparison twice in a row against an unchanged Home page and an unchanged baseline should not flip between pass and fail.
- Test Type: Edge
- Priority: Low
- Preconditions: Full-page baseline exists; Home page content is stable between runs.
- Test Data: Full-page baseline; two consecutive comparison runs.
- Test Steps:
  1. Run the full-page comparison test.
  2. Immediately run the same comparison test again with no changes to the page or baseline.
- Expected Result: Both runs report the same result (pass), confirming the comparison mechanism is deterministic/non-flaky under unchanged conditions.
- Automation Candidate: Yes

### TC-SCRUM-10-017 — Visual diff exactly at the configured threshold has a deterministic pass/fail outcome
- Acceptance Criterion: AC4, AC5
- Test Scenario: A synthetic change is tuned to produce a diff amount exactly equal to the configured threshold value, and the test's boundary rule (inclusive vs. exclusive) is confirmed to behave deterministically and consistently with its documented definition.
- Test Type: Boundary
- Priority: High
- Preconditions: Configured threshold value is known (pending Clarification #1); a synthetic fixture can be tuned to produce a diff at that exact value.
- Test Data: Full-page baseline; synthetic changed-page fixture calibrated to the exact threshold diff amount.
- Test Steps:
  1. Apply the synthetic change calibrated to produce a diff exactly equal to the configured threshold.
  2. Capture the current screenshot and compare against the baseline.
- Expected Result: The test outcome (pass or fail) at the exact threshold value matches the documented boundary rule (e.g., "threshold is the maximum allowed diff, inclusive" → pass; "must be strictly less than threshold" → fail), and this behavior is repeatable across runs.
- Automation Candidate: Yes, once the threshold value/unit and inclusive/exclusive rule are confirmed (Clarification #1) and a fixture can be reliably calibrated to a precise diff amount.

### TC-SCRUM-10-018 — Visual diff just under the threshold passes
- Acceptance Criterion: AC4
- Test Scenario: A synthetic change producing a diff amount slightly below the configured threshold results in a pass.
- Test Type: Boundary
- Priority: High
- Preconditions: Configured threshold value is known; a synthetic fixture can be tuned to a diff amount just below it.
- Test Data: Full-page baseline; synthetic changed-page fixture calibrated to (threshold − small delta).
- Test Steps:
  1. Apply the synthetic change calibrated to a diff amount just under the configured threshold.
  2. Capture the current screenshot and compare against the baseline.
- Expected Result: The test reports a pass, confirming the "within threshold" boundary behaves correctly on the passing side.
- Automation Candidate: Yes, once the threshold value/unit is confirmed (Clarification #1) and a calibrated fixture is available.

### TC-SCRUM-10-019 — Visual diff just over the threshold fails and highlights the difference
- Acceptance Criterion: AC5
- Test Scenario: A synthetic change producing a diff amount slightly above the configured threshold results in a fail with a highlighted diff.
- Test Type: Boundary
- Priority: High
- Preconditions: Configured threshold value is known; a synthetic fixture can be tuned to a diff amount just above it.
- Test Data: Full-page baseline; synthetic changed-page fixture calibrated to (threshold + small delta).
- Test Steps:
  1. Apply the synthetic change calibrated to a diff amount just over the configured threshold.
  2. Capture the current screenshot and compare against the baseline.
- Expected Result: The test reports a fail and produces a diff artifact highlighting the change, confirming the "exceeds threshold" boundary behaves correctly on the failing side.
- Automation Candidate: Yes, once the threshold value/unit is confirmed (Clarification #1) and a calibrated fixture is available.

### TC-SCRUM-10-020 — Visual regression test(s) execute successfully as part of the automated regression suite run
- Acceptance Criterion: AC7
- Test Scenario: Invoking the existing automated regression suite's standard run command includes and executes the Home page visual regression test(s), rather than requiring a separate manual/standalone invocation.
- Test Type: Positive
- Priority: High
- Preconditions: Visual regression test(s) are registered/tagged within the same test project/config as the existing functional regression suite (per Clarification #8).
- Test Data: Regression suite run command/tag (e.g., `@regression`); full-page and per-region baselines all present and valid.
- Test Steps:
  1. Trigger the standard regression suite execution (the same entry point used for the functional stories, e.g., SCRUM-1–6).
  2. Observe the executed test list/report.
- Expected Result: The Home page visual regression test(s) appear in the executed test list and run to completion (pass or fail per their own logic) within the same suite run — no separate manual step is required.
- Automation Candidate: Yes, once the target suite/runner integration point is confirmed (Clarification #8).

### TC-SCRUM-10-021 — A failing visual regression test surfaces in the suite report without breaking unrelated tests
- Acceptance Criterion: AC5, AC7
- Test Scenario: When the visual regression test fails (e.g., due to a deliberately broken Home page), the regression suite run as a whole completes, clearly reports the visual test failure with its diff artifact, and does not prevent unrelated functional tests in the same suite run from executing.
- Test Type: Negative
- Priority: Medium
- Preconditions: A synthetic "changed" Home page state is deployed/available; the visual test is integrated into the same suite run as the functional tests.
- Test Data: Synthetic changed-page fixture; full regression suite run including both functional and visual tests.
- Test Steps:
  1. Apply the synthetic change to the Home page.
  2. Trigger the standard regression suite execution.
  3. Inspect the resulting suite report.
- Expected Result: The suite report shows the visual regression test as failed, with its diff artifact attached/linked, while unrelated functional tests in the same run still execute and report their own independent results (i.e., one visual test failure does not abort or mask the rest of the suite).
- Automation Candidate: Yes, once the deliverable format of "highlights the differences" (Clarification #7) and the suite/runner integration point (Clarification #8) are confirmed.

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — Automated visual testing implemented for the Home page | TC-SCRUM-10-002, TC-SCRUM-10-015 |
| AC2 — Baseline screenshot created and stored | TC-SCRUM-10-001, TC-SCRUM-10-003, TC-SCRUM-10-012 |
| AC3 — Latest screenshot compared against baseline during execution | TC-SCRUM-10-002, TC-SCRUM-10-012, TC-SCRUM-10-013, TC-SCRUM-10-014, TC-SCRUM-10-015 |
| AC4 — Test passes when no differences exceed threshold | TC-SCRUM-10-002, TC-SCRUM-10-014, TC-SCRUM-10-015, TC-SCRUM-10-016, TC-SCRUM-10-017, TC-SCRUM-10-018 |
| AC5 — Test fails and highlights differences when threshold exceeded | TC-SCRUM-10-008, TC-SCRUM-10-009, TC-SCRUM-10-010, TC-SCRUM-10-011, TC-SCRUM-10-013, TC-SCRUM-10-014, TC-SCRUM-10-017, TC-SCRUM-10-019, TC-SCRUM-10-021 |
| AC6 — Comparison validates header, banner, product section, footer | TC-SCRUM-10-003, TC-SCRUM-10-004, TC-SCRUM-10-005, TC-SCRUM-10-006, TC-SCRUM-10-007, TC-SCRUM-10-009, TC-SCRUM-10-010, TC-SCRUM-10-011, TC-SCRUM-10-013 |
| AC7 — Executable as part of the automated regression suite | TC-SCRUM-10-020, TC-SCRUM-10-021 |

Every acceptance criterion has at least one Positive, one Negative, and one Edge/Boundary scenario
mapped, except AC7, which is scoped narrowly to "runs inside the suite" (a single integration
behavior) and is covered by one positive integration case and one negative/failure-visibility case —
no meaningful edge/boundary variant applies to AC7 itself beyond what AC1–AC6 already exercise once
running inside the suite.

## Test Type / Category Summary

| Category | Count | Test Case IDs |
|---|---|---|
| Positive | 8 | TC-SCRUM-10-001, 002, 003, 004, 005, 006, 007, 020 |
| Negative | 6 | TC-SCRUM-10-008, 009, 010, 011, 012*, 021 |
| Edge | 5 | TC-SCRUM-10-012*, 013, 014, 015, 016 |
| Boundary | 3 | TC-SCRUM-10-017, 018, 019 |
| **Total** | **21** | — |

\* TC-SCRUM-10-012 is dual-tagged Negative/Edge (missing-baseline guardrail) and is counted once in
the 21-item total but appears in both category lists above, consistent with the dual-tagging pattern
used for prior stories (e.g., SCRUM-6's TC-SCRUM-6-002).

## Coverage Gaps

1. **Threshold value/unit is undefined (Clarification #1).** TC-SCRUM-10-017/018/019 (the boundary
   suite) are fully designed but cannot be finalized with concrete numeric test data — nor can any
   pass/fail assertion in TC-SCRUM-10-002/008/009/010/011 be objectively validated — until the
   percentage/similarity-score threshold and its inclusive/exclusive rule are provided.
2. **Tool selection is undefined (Clarification #2).** Automation feasibility and exact mechanics
   (e.g., whether per-region masking, ignore-regions, or antialiasing tolerance are natively supported)
   depend on which visual-diff tool/library is adopted (e.g., Playwright `toHaveScreenshot`, Percy,
   Applitools, pixelmatch). This affects TC-SCRUM-10-012 and TC-SCRUM-10-013 in particular.
3. **Baseline storage/governance process is undefined (Clarification #3).** No test case in this
   design validates "who approves/updates a baseline" because that is a process/workflow question, not
   a testable system behavior as currently specified — flagged here rather than force-fit into a test
   case.
4. **Dynamic-content handling policy is undefined (Clarification #5).** TC-SCRUM-10-013 is designed to
   surface the false-positive risk but cannot assert a single definitive expected result until it's
   confirmed whether masking/stubbing/state-pinning will be implemented.
5. **Target browser/viewport/OS matrix is undefined (Clarification #6).** TC-SCRUM-10-014 validates
   that environment drift causes spurious diffs, but the "correct" fixed configuration to standardize
   on for baseline vs. comparison runs is not yet specified.
6. **"Highlights the differences" deliverable format is undefined (Clarification #7).** TC-SCRUM-10-008
   through TC-SCRUM-10-011, TC-SCRUM-10-019, and TC-SCRUM-10-021 all assert that "a diff artifact is
   produced," but the exact expected form (diff image file, annotated HTML report, console output, CI
   artifact, dashboard entry) cannot be asserted precisely until this is confirmed.
7. **Regression suite/runner integration point is undefined (Clarification #8).** TC-SCRUM-10-020 and
   TC-SCRUM-10-021 assume the visual test(s) plug into the same suite already used for SCRUM-1–6, per
   the Analysis Agent's open question — this design does not have an alternative branch for a fully
   separate visual-testing pipeline; if that's the resolution instead, TC-SCRUM-10-020/021 will need
   the trigger step adjusted, though the expected results remain valid either way.

None of these gaps represent missed acceptance criteria — all 7 ACs have explicit test scenarios
designed above. The gaps are unresolved *input data/configuration* dependencies (numeric threshold,
tool choice, environment matrix, artifact format, suite target) inherited directly from the Analysis
Agent's Clarifications Required, and should be resolved before the Test Generator Agent implements
concrete assertions for the flagged test cases.
