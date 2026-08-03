# QA Automation Summary — SCRUM-3 (Final)

_Produced by: Summary Reporter Agent (`.claude/agents/summary-reporter.md`)_

## Sprint / Story Progress

- Sprint Name: SCRUM Sprint 1
- Total Jira Stories: 7 (SCRUM-1 .. SCRUM-6, plus SCRUM-7 filed defect)
- Stories Processed: 3 (SCRUM-1, SCRUM-2, SCRUM-3)
- Stories Pending: 3 (SCRUM-4, SCRUM-5, SCRUM-6)

## Test Design Coverage

- Total Acceptance Criteria: 4
- Total Test Cases: 8
- Acceptance Criteria Coverage: 4/4 designed; only AC3 (load time) and AC4 (auth gate) are fully verifiable against the current target. AC1 is only partially verifiable (name, yes; orders/balance, no). AC2 is entirely unverifiable — see `03-test-generation-summary.md`.

## Test Healing

One real failure occurred and was healed on the first attempt (well within the 2-attempt cap):

- **TC-SCRUM-3-006** — the checkout-gate text `"Register / Login"` matched two elements on the page (a paragraph and a link), causing a strict-mode locator violation. This was an automation bug in the generated locator, not a product defect — the gate itself worked correctly on the first execution. Fixed by narrowing the locator to the full paragraph text and re-verified passing.

## Execution Results (`npx playwright test tests/generated/SCRUM-3 --grep @regression`, against https://www.automationexercise.com/)

- Total Tests Executed: 8
- Passed: 3 (after healing; 2 passed on first run, 1 failed then healed)
- Failed: 0 (after healing)
- Skipped (`fixme`, target/dependency gaps): 5 — TC-SCRUM-3-002, 003, 004, 007, 008
- Flaky: 0

`@smoke` run: TC-SCRUM-3-001 passes.

## Application Bugs / Automation Bugs / Environment Issues

- Application Bugs: none found
- Automation Bugs: 1 found and fixed (TC-SCRUM-3-006's locator — see Test Healing above)
- Environment Issues: none new — continues on the same automationexercise.com target already validated for SCRUM-2 (original target demo.nopcommerce.com remains bot-blocked)

## Human Review Required

Yes — this story has the largest coverage gap of the three processed so far:

1. **No account-dashboard feature exists on the current target at all.** Unlike SCRUM-1/SCRUM-2, where some acceptance criteria were partially met, SCRUM-3's core concept (order history, balance/points) has zero equivalent on automationexercise.com. 5 of 8 test cases are `test.fixme()` for this reason.
2. This reinforces the recommendation raised after SCRUM-1/SCRUM-2: as long as target substitution continues story-by-story on public demo sites, dashboard/order-related acceptance criteria will never get real automated coverage. A purpose-built target (or a small mock app) would resolve this permanently rather than story-by-story.
3. AC4's coverage is a proxy (checkout-gate prompt) rather than a direct dashboard-URL redirect test, since no such URL exists on this target — worth confirming this proxy is an acceptable substitute.

## Recommendations

- Get a decision on whether to keep accepting target-driven gaps story-by-story, or invest in a target that actually has an account dashboard (this would also unblock TC-SCRUM-3-002/003/008 retroactively).
- TC-SCRUM-3-002, 003, 004, 008 stay `test.fixme()` — 002 and 008 specifically need SCRUM-5's checkout automation to exist first (to generate real orders) even if a better target is found.
- TC-SCRUM-3-007 (session-expiry) needs the target's actual session-timeout window confirmed before it can be automated.

## Final QA Status

**REQUIRES HUMAN REVIEW** — every executable test passes (3/3, 0 failures after healing), but 5 of 8 test cases can't be resolved without either a target decision or SCRUM-5's checkout flow existing first.
