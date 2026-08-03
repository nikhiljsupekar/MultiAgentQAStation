# QA Automation Summary — SCRUM-1 (Re-run, retargeted to automationexercise.com)

_Produced by: Summary Reporter Agent (`.claude/agents/summary-reporter.md`)_
_Supersedes: `06-qa-summary-final.md` (saucedemo.com run). Story was retargeted to automationexercise.com to unify the whole backlog on one target — SCRUM-2–6 already used it — per explicit user request, and re-run through the full pipeline._

## Sprint / Story Progress

- Sprint Name: SCRUM Sprint 1
- Total Jira Stories: 9 (SCRUM-1 .. SCRUM-6, plus SCRUM-7 and SCRUM-8 filed defects)
- Stories Processed: 6 of 6 (entire original backlog) — this re-run does not add a new story, it retargets an already-processed one.
- Stories Pending: 0

## What Changed in This Re-Run

- Target switched from `https://www.saucedemo.com` to `https://www.automationexercise.com`. `playwright.config.ts`'s default `baseURL` updated accordingly, since no story targets saucedemo.com any longer.
- Requirement analysis, test case design, and all 9 test specs rewritten against the new target. `LoginPage.ts` and `fixtures/test-data.ts` (saucedemo-specific) retired; tests now reuse `AccountPage.ts` and `SignupPage.ts` already built for SCRUM-3–6.
- **Retargeting did not close SCRUM-1's coverage gaps — confirmed live, not assumed.** AC2/AC3 still share one identical generic error message. AC4 still has no working lockout. This is flagged prominently rather than glossed over.

## Test Design Coverage

- Total Acceptance Criteria: 5
- Total Test Cases: 9 (reduced from 10 — the original TC-SCRUM-1-009 boundary case and the new AC4 threshold case were consolidated, since automationexercise.com has no lockout-adjacent proxy account to give them distinct meaning)
- Acceptance Criteria Coverage: 5/5 designed; 3/5 (AC1, AC2, AC3) fully verifiable and passing on the new target; AC4 and AC5 remain the same class of gap as before, just re-confirmed on different wording/mechanics.

## Test Healing

None required. The one failure (TC-SCRUM-1-009) was root-caused to the same known, already-filed application defect — not an automation issue — so no healing was attempted, consistent with the Healer's rules.

## Execution Results (`npx playwright test tests/generated/SCRUM-1 --grep @regression`, against https://www.automationexercise.com/)

- Total Tests Executed: 8
- Passed: 6
- **Failed: 1 — TC-SCRUM-1-009** (expected; re-confirms the known AC4 gap)
- Skipped (`fixme`): 1 — TC-SCRUM-1-003
- Not run (manual-only, `@manual`): TC-SCRUM-1-008
- Flaky: 0

`@smoke` run: TC-SCRUM-1-001 passes.

## Bug Creator Agent

- Checked for an existing duplicate ticket under SCRUM-1 (`parent = SCRUM-1 AND labels = bug`) — found **SCRUM-7**, already covering this exact defect class (no dynamic lockout, AC4).
- Added a comment to **[SCRUM-7](https://nikhiljsupekar.atlassian.net/browse/SCRUM-7)** documenting the re-confirmation on the new target, updated reproduction steps, and the notable regression (loss of the `locked_out_user`-style proxy account). No duplicate ticket filed.

## Application Bugs / Automation Bugs / Environment Issues

- Application Bugs: 1, already tracked — **SCRUM-7** (re-confirmed on automationexercise.com via comment, not a new ticket)
- Automation Bugs: none
- Environment Issues: none new — this re-run is itself the resolution of the "SCRUM-1 alone on a different target" inconsistency flagged in v2.0 of the master test plan

## Human Review Required

Yes, and the finding is more important than a routine re-confirmation:

1. **Retargeting for consistency did not improve coverage, and slightly narrowed it.** Both AC2/AC3 (indistinct errors) and AC4 (no lockout) remain unresolved on the new target, and the `locked_out_user`-style proxy that partially covered AC4-adjacent behavior on saucedemo.com has no equivalent on automationexercise.com.
2. The backlog-wide standing recommendation (a purpose-built target, or small mock app, to close these now-consistent gaps for good) applies more strongly than ever — every story in the backlog now shares the same target and the same class of gaps.

## Recommendations

- TC-SCRUM-1-003 stays `test.fixme()`; TC-SCRUM-1-008 stays manual-only — unchanged disposition.
- Treat SCRUM-7 as the backlog's standing tracker for "no dynamic lockout," now confirmed across two independent targets.
- Revisit the purpose-built-target conversation — it would resolve this same gap-class across SCRUM-1, SCRUM-3, SCRUM-4, and SCRUM-5 simultaneously, not just SCRUM-1.

## Final QA Status

**REQUIRES HUMAN REVIEW** — 6/7 executable tests pass; 1 confirmed application defect (re-confirmed via comment on SCRUM-7, not a new ticket). Consistent with the story's status before this re-run.
