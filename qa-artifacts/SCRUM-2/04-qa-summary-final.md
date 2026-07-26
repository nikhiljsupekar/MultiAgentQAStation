# QA Automation Summary — SCRUM-2 (Final)

_Produced by: Summary Reporter Agent (`.claude/agents/summary-reporter.md`)_

## Sprint / Story Progress

- Sprint Name: SCRUM Sprint 1
- Total Jira Stories: 6 (SCRUM-1 .. SCRUM-6)
- Stories Processed: 2 (SCRUM-1, SCRUM-2)
- Stories Pending: 4 (SCRUM-3 .. SCRUM-6)

## Test Design Coverage

- Total Acceptance Criteria: 5
- Total Test Cases: 11 (12 including TC-SCRUM-2-007's 2 sub-cases)
- Acceptance Criteria Coverage: 5/5 designed; only 2/5 (AC2, and the happy-path half of AC1) are verifiable against the current target without gaps — AC3, AC5, and AC1's password-policy half have no corresponding feature on this target (see mismatch table in `03-test-generation-summary.md`)

## Test Healing

One real failure occurred and was healed on the first attempt (well within the 2-attempt cap):

- **TC-SCRUM-2-003** — asserted the duplicate-email response URL matched `/login`; the real (already live-verified) behavior keeps the user on `/signup`. This was an automation bug in the generated assertion, not a product defect. Fixed and re-verified passing.

## Execution Results (`npx playwright test tests/generated/SCRUM-2 --grep @regression`, against https://www.automationexercise.com/)

- Total Tests Executed: 11 (5 test instances ran for real, counting TC-007's 2 sub-cases)
- Passed: 5
- Failed: 0 (after healing; 1 failed before healing)
- Skipped (`fixme`, target/AC mismatch): 6 — TC-SCRUM-2-002, 004, 006, 009, 010, 011
- Flaky: 0
- Not run at all (manual-only, `@manual`): TC-SCRUM-2-008

`@smoke` run: TC-SCRUM-2-001 passes.

## Application Bugs / Automation Bugs / Environment Issues

- Application Bugs: none found
- Automation Bugs: 1 found and fixed (TC-SCRUM-2-003's URL assertion — see Test Healing above)
- Environment Issues: 1 resolved — original target (demo.nopcommerce.com) was bot-blocked, same as SCRUM-1; switched to automationexercise.com per user decision

## Human Review Required

Yes — this story has a larger gap than SCRUM-1 did. Not because anything failed, but because more than half the designed test cases (6 of 11) hit missing functionality on the target:

1. **AC3** (password confirmation match) — no confirmation field exists on the target's registration form at all.
2. **AC5** (Terms & Conditions gate) — no T&C checkbox exists; only unrelated newsletter/offers opt-ins.
3. **AC1's password-complexity policy** (8+ chars, 1 number, 1 special char) — confirmed live: not enforced. A 1-character password with no digit or special character was accepted.

This was surfaced to the user twice before generation (once when first found, once with the corrected per-test-case severity) and confirmed both times — the user chose to proceed and accept these as documented gaps rather than delay for a better-matched target.

## Recommendations

- Get a decision on the 3 mismatches above — same as SCRUM-1's recommendation, but with a larger fraction of the suite affected this time. Worth considering whether a purpose-built target with real password-confirmation and T&C enforcement (rather than a general-purpose e-commerce practice site) would better serve SCRUM-2 through SCRUM-6 collectively, since more stories in this backlog are likely to hit similar registration/account-management gaps.
- TC-SCRUM-2-002, 004, 006, 009, 010, 011 stay as `test.fixme()` until that decision is made.
- TC-SCRUM-2-008 stays manual-only regardless — no target discussed so far includes mailbox-testing tooling.

## Final QA Status

**REQUIRES HUMAN REVIEW** — every automatable test passes (5/5, 0 failures after healing), but 6 of 11 test cases can't be resolved without a decision on the AC/target mismatches above.
