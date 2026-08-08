# QA Automation Summary — SCRUM-10 (Final)

_Produced by: Summary Reporter Agent (`.claude/agents/summary-reporter.md`)_
_Inputs: `01-requirement-analysis.md`, `02-test-cases.md`, `03-test-generation-summary.md`, combined execution + healing run, Bug Creator Agent output (SCRUM-11)._

Jira Story ID: SCRUM-10
Story Title: Visual Regression Testing for Home Page

## Summary Table

| Field | Value |
|---|---|
| Sprint Name | SCRUM Sprint 1 |
| Total Jira Stories | 11 tracked to date (SCRUM-1–6 functional stories; SCRUM-7, SCRUM-8 filed defects; SCRUM-10 this story; SCRUM-11 newly filed defect). SCRUM-9 has not appeared in this pipeline's `qa-artifacts/` and is out of scope for this report. |
| Stories Processed | 7 (SCRUM-1, 2, 3, 4, 5, 6, 10) |
| Stories Pending | 0 known in this pipeline's tracked backlog |
| Total Acceptance Criteria | 7 (AC1–AC7, all preserved verbatim from Jira) |
| Total Test Cases | 21 |
| Positive Test Cases | 8 (TC-001, 002, 003, 004, 005, 006, 007, 020) |
| Negative Test Cases | 6 (TC-008, 009, 010, 011, 012*, 021) |
| Edge Test Cases | 5 (TC-012*, 013, 014, 015, 016) |
| Boundary Test Cases | 3 (TC-017, 018, 019) |
| Automation Candidates | 21 (all 21 test cases flagged automatable in design, 3 conditionally on open clarifications) |
| Automated Tests | 18 (real, executing Playwright assertions) |
| Manual Tests | 3 (TC-013, TC-017, TC-021 — `test.fixme()`, blocked on undefined process/policy decisions, not automated by choice) |
| Total Tests Executed | 21 (18 ran with real assertions + 3 `fixme` registered/skipped in the suite run) |
| Passed Tests | 8 — **all 8 passed only after healing; 0 tests passed on first run** |
| Failed Tests | 10 |
| Skipped Tests | 3 (`test.fixme()`: TC-013, 017, 021) |
| Flaky Tests | 0 (no test showed intermittent/non-deterministic results; every failure was deterministically root-caused to an automation defect, a confirmed application defect, or an unresolved structural/tooling conflict) |
| Successfully Healed Tests | 8 — TC-004, 005, 009, 010, 011, 015, 018, 020 |
| Unresolved Failures | 1 — TC-SCRUM-10-012 (2-attempt healing cap exhausted; classified REQUIRES_HUMAN_REVIEW; no bug ticket filed, not confirmed as an application defect) |
| Application Bugs | 9 test cases (TC-001, 002, 003, 006, 007, 008, 014, 016, 019), all tied to **one** consolidated root cause |
| Jira Bug Tickets Filed | **SCRUM-11** — Subtask, parent SCRUM-10, labels `bug` + `automation-detected`; consolidates all 9 affected test cases under a single defect |
| Automation Bugs | 8 identified and **resolved** via healing (automation-noise/automation-bug fixes) — 0 outstanding automation bugs |
| Environment Issues | 1 flagged, unresolved — third-party `monocart-reporter` tooling limitation, a contributing factor to TC-SCRUM-10-012 remaining unresolved (alongside a structural Playwright missing-baseline-behavior conflict) |
| Human Review Required | **Yes** — (1) TC-SCRUM-10-012's exhausted healing cap, and (2) SCRUM-11's triage/priority decision and fix |
| Acceptance Criteria Coverage | 7/7 (100%) **designed**; see per-AC pass/fail breakdown below — currently uneven, weakest at AC2 (0% passing) |
| Test Case Coverage | 18/21 (85.7%) automated and executed; 3/21 (14.3%) not automated pending unresolved process/policy clarifications |
| Automation Coverage | 18/21 (85.7%) of all designed test cases; 18/18 (100%) of the automation candidates that were not blocked by open clarifications |
| Coverage Gaps | See "Coverage Gaps" section below |
| Recommendations | See "Recommendations" section below |
| Final QA Status | **REQUIRES HUMAN REVIEW** |

\* TC-SCRUM-10-012 is dual-tagged Negative/Edge and counted once in the 21-item total.

## Traceability

`Jira Story SCRUM-10 → 7 Acceptance Criteria → 21 Test Cases → 18 Playwright specs (3 test.fixme) → Execution Result → Healing Result → Bug Ticket (SCRUM-11, where applicable) → Final Status`

| Test Case | AC(s) | Playwright Spec | Execution Result | Healing Result | Bug Ticket |
|---|---|---|---|---|---|
| TC-SCRUM-10-001 | AC2 | `TC-SCRUM-10-001.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-002 | AC1, AC3, AC4 | `TC-SCRUM-10-002.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-003 | AC2, AC6 | `TC-SCRUM-10-003.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-004 | AC6 | `TC-SCRUM-10-004.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-005 | AC6 | `TC-SCRUM-10-005.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-006 | AC6 | `TC-SCRUM-10-006.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-007 | AC6 | `TC-SCRUM-10-007.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-008 | AC5 | `TC-SCRUM-10-008.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-009 | AC5, AC6 | `TC-SCRUM-10-009.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-010 | AC5, AC6 | `TC-SCRUM-10-010.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-011 | AC5, AC6 | `TC-SCRUM-10-011.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-012 | AC2, AC3 | `TC-SCRUM-10-012.spec.ts` | Failed | REQUIRES_HUMAN_REVIEW (cap exhausted) | none filed |
| TC-SCRUM-10-013 | AC3, AC5, AC6 | `TC-SCRUM-10-013.spec.ts` | Skipped (`fixme`) | N/A — not automated by design | — |
| TC-SCRUM-10-014 | AC3, AC4, AC5 | `TC-SCRUM-10-014.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-015 | AC1, AC3, AC4 | `TC-SCRUM-10-015.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-016 | AC4 | `TC-SCRUM-10-016.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-017 | AC4, AC5 | `TC-SCRUM-10-017.spec.ts` | Skipped (`fixme`) | N/A — not automated by design | — |
| TC-SCRUM-10-018 | AC4 | `TC-SCRUM-10-018.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-019 | AC5 | `TC-SCRUM-10-019.spec.ts` | Failed | APPLICATION_BUG | SCRUM-11 |
| TC-SCRUM-10-020 | AC7 | `TC-SCRUM-10-020.spec.ts` | Passed (healed) | HEALED | — |
| TC-SCRUM-10-021 | AC5, AC7 | `TC-SCRUM-10-021.spec.ts` | Skipped (`fixme`) | N/A — not automated by design | — |

## Acceptance Criteria Coverage Detail (currently-passing basis, post-healing)

| AC | Mapped Test Cases | Currently Passing | Currently Failing | Skipped (fixme) | Notes |
|---|---|---|---|---|---|
| AC1 | TC-002, TC-015 | 1 (TC-015, healed) | 1 (TC-002, app bug) | 0 | 50% passing |
| AC2 | TC-001, TC-003, TC-012 | 0 | 3 (TC-001, TC-003 app bug; TC-012 human review) | 0 | **0% passing** — entirely blocked between the confirmed defect and TC-012's unresolved human-review state |
| AC3 | TC-002, TC-012, TC-013, TC-014, TC-015 | 1 (TC-015, healed) | 3 (TC-002, TC-014 app bug; TC-012 human review) | 1 (TC-013) | 25% passing of executed |
| AC4 | TC-002, TC-014, TC-015, TC-016, TC-017, TC-018 | 2 (TC-015, TC-018, healed) | 3 (TC-002, TC-014, TC-016 app bug) | 1 (TC-017) | 40% passing of executed |
| AC5 | TC-008, 009, 010, 011, 013, 014, 017, 019, 021 | 3 (TC-009, 010, 011, healed) | 3 (TC-008, 014, 019 app bug) | 3 (TC-013, 017, 021) | 50% passing of executed |
| AC6 | TC-003, 004, 005, 006, 007, 009, 010, 011, 013 | 5 (TC-004, 005, 009, 010, 011, healed) | 3 (TC-003, 006, 007 app bug) | 1 (TC-013) | 62.5% passing of executed — the strongest AC |
| AC7 | TC-020, TC-021 | 1 (TC-020, healed) | 0 | 1 (TC-021, fixme) | 100% passing of what's executable |

Every AC has 100% *designed* coverage (all 7 ACs have at least one mapped test case), but *currently-passing* coverage is materially degraded on every AC except AC7, driven almost entirely by the single consolidated application defect behind SCRUM-11 plus TC-SCRUM-10-012's unresolved status. AC2 is the most severely impacted — zero currently-passing coverage.

## Bug Creator Agent

- Checked for an existing duplicate ticket under SCRUM-10 (`parent = SCRUM-10 AND labels = bug`) — none found prior to this run.
- Filed **SCRUM-11** as a `Subtask`, `parent = SCRUM-10`, labeled `bug` + `automation-detected`.
- Root cause: the Home page renders with inconsistent height/content between loads, breaking visual baselines across both full-page and per-region (header/product-section/footer) captures — violates AC1 and AC4 directly, and cascades into AC2/AC3/AC5/AC6 wherever those ACs depend on a stable baseline or comparison.
- Consolidated as **one** ticket covering all 9 affected test cases (single root cause), not 9 separate tickets.

## Application Bugs / Automation Bugs / Environment Issues

- **Application Bugs**: 1 confirmed, unresolved — **SCRUM-11** (home page render inconsistency), spanning 9/21 test cases (43%).
- **Automation Bugs**: 8 identified and already resolved via the Test Healer Agent (automation-noise/selector/timing-class fixes) — 0 currently outstanding.
- **Environment Issues**: 1 flagged and unresolved — a `monocart-reporter` (third-party) tooling limitation, a contributing factor (alongside a structural conflict with Playwright's own missing-baseline behavior) in why TC-SCRUM-10-012 could not be healed within the 2-attempt cap.

## Human Review Required

Yes, on two independent and unresolved items:

1. **TC-SCRUM-10-012** — the 2-attempt automated healing cap was exhausted without resolution. The failure stems from a structural conflict between Playwright's own missing-baseline auto-creation behavior and this test's original "guardrail" design, compounded by an unrelated `monocart-reporter` tooling limitation. This is explicitly **not** classified as an application defect, so no bug ticket was filed — it needs a human to either redesign the test's assertion strategy or accept/adjust the tool's native behavior as the intended outcome.
2. **SCRUM-11** — the confirmed application defect (home page render inconsistency) needs human triage: priority/severity assignment and a fix from the dev team. It remains open and unresolved as of this report, and it is the direct cause of 9/21 (43%) of all test failures in this story.

## Coverage Gaps

1. **AC2 has 0% currently-passing coverage.** All three mapped test cases (TC-001, TC-003, TC-012) are either failing due to SCRUM-11 or stuck in human review — the weakest AC in this story right now.
2. **3 test cases remain unautomated by design** (TC-013, TC-017, TC-021, `test.fixme()`), blocked on unresolved process/policy clarifications carried over from requirement analysis: dynamic-content masking policy (Clarification #5), exact-threshold calibration feasibility, and the suite-level report/isolation deliverable format (Clarifications #7/#8, partially). These are not defects, but they are real gaps against the original 21 designed scenarios.
3. **The `maxDiffPixelRatio: 0.02` threshold used throughout all 18 automated specs is an unconfirmed placeholder** (Clarification #1 was never resolved at the product level) — every AC4/AC5 pass/fail result is only as trustworthy as this placeholder until a real, signed-off value is provided.
4. **TC-SCRUM-10-012 (AC2/AC3 missing-baseline guardrail) is unresolved** — healing cap exhausted, requires human review, no bug ticket since it is not confirmed to be an application defect.
5. **Baseline governance and dynamic-content masking policy remain undefined** at the product/process level (Clarifications #3, #5) — unresolved since the analysis stage, still blocking TC-013 from being convertible to a real assertion.
6. **Residual traceability note (not a re-opened root-cause question):** the Test Generator Agent flagged that `HomePage.ts` region locators were authored without live-DOM verification. The Healer/Bug Creator have already root-caused the 9 application-bug failures specifically to a genuine home-page rendering inconsistency (not locator drift), so this is not being raised as a competing explanation — it is flagged only so a future review has the full context.

## Recommendations

1. **Prioritize SCRUM-11 triage and fix** — its single root cause (home page render inconsistency) accounts for 43% of all test failures in this story and fully blocks AC2 while partially degrading AC1, AC3, AC4, AC5, and AC6. This should be the top remediation item before SCRUM-10 can be considered functionally complete.
2. **Assign a human reviewer to TC-SCRUM-10-012** to resolve the structural conflict between Playwright's native missing-baseline behavior and the test's original guardrail design, and to separately assess the `monocart-reporter` limitation (work around it or report it upstream).
3. **Resolve the remaining open clarifications** before broadening automation further: the real visual-diff threshold value/unit (#1), baseline governance/approval process (#3), and dynamic-content masking policy (#5) — these directly block converting TC-013 and TC-017 into real assertions; TC-021 additionally needs the suite-report deliverable format (#7) confirmed.
4. **Re-run the full TC-SCRUM-10-001..021 suite once SCRUM-11 is fixed**, and re-establish baselines — the currently self-established baselines were captured against the buggy rendering and will need regeneration once the defect is resolved.
5. **Track SCRUM-11 alongside the still-open SCRUM-7 defect** (from SCRUM-1) on the same backlog-wide "confirmed application defects awaiting triage" list.

## Final QA Status

**REQUIRES HUMAN REVIEW**

Rationale:

- A confirmed, ticketed, **unresolved** application defect (SCRUM-11) accounts for 9/21 (43%) of all failures and fully blocks AC2 while partially degrading AC1, AC3, AC4, AC5, and AC6.
- TC-SCRUM-10-012 exhausted the 2-attempt automated healing cap and is explicitly classified REQUIRES_HUMAN_REVIEW by the Test Healer Agent — there is no further automated remediation path; a human must resolve the structural/tooling conflict directly.
- These are two independent, unresolved conditions, each individually requiring human intervention before this story can be considered closed.
- This is not a clean PASS or PASS WITH ISSUES: the outstanding failures are real, confirmed, and affect core acceptance criteria — not merely target-environment or tooling limitations that can be waved through.
- This is not a FAIL either: automation itself is functioning correctly (it is correctly detecting a genuine product defect rather than being broken), 8/21 (38%) tests are passing after legitimate healing, all 7 ACs have complete designed coverage, and there is a clear, specific, actionable path forward (one bug fix + one test investigation) rather than a wholesale breakdown of the QA process.
- Consistent with this pipeline's established precedent (SCRUM-6 and SCRUM-1's re-run), both of which used REQUIRES HUMAN REVIEW for confirmed-but-unfixed application defects that automation correctly caught.
