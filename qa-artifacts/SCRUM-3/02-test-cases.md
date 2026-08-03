# Test Case Design — SCRUM-3

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-3
Story Title: User can view their personalized dashboard after login

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-3-001 |
| `@regression` (executing) | TC-SCRUM-3-001, 005, 006 |
| `@regression` (`test.fixme()` — blocked by target gap, not permanent) | TC-SCRUM-3-002, 003, 004, 007, 008 |

Only 3 of 8 designed cases execute against the current target — see Coverage Gaps below. The other 5 are `test.fixme()`, not `test.skip(@manual)`: unlike SCRUM-1's literal 15-minute wait or SCRUM-2's email delivery, these are blocked by a *target/dependency* gap (no order-history feature yet, no checkout flow yet) that could resolve — once it does, they belong in the regression suite, not permanently manual. This is a larger gap than SCRUM-1/SCRUM-2 because the substitute target has no order-history or balance concept at all, not just a partial mismatch.

## Test Cases

### TC-SCRUM-3-001 — Authenticated user's name is shown after login
- Acceptance Criterion: AC1 (name portion only)
- Test Type: Positive
- Priority: High
- Preconditions: A registered account exists and credentials are valid.
- Test Data: Registered email + correct password.
- Test Steps:
  1. Log in with valid credentials.
  2. Inspect the post-login page header/nav.
- Expected Result: The header shows "Logged in as <name>" (or equivalent), confirming the authenticated identity is surfaced immediately after login.
- Automation Candidate: Yes

### TC-SCRUM-3-002 — Recent orders (last 5) are displayed when order history exists
- Acceptance Criterion: AC1 (orders portion)
- Test Type: Positive
- Priority: Medium
- Preconditions: Account has at least one completed order.
- Test Data: An account with prior order history.
- Test Steps:
  1. Log in with an account that has completed at least one order.
  2. Navigate to the account/order-history area.
- Expected Result: The 5 most recent orders are listed, most-recent-first.
- Automation Candidate: No — the target has no dedicated order-history/dashboard page, and no order can exist yet without a working checkout flow (SCRUM-5, not yet automated at time of writing). Revisit once SCRUM-5 exists and a real account-dashboard target is confirmed.

### TC-SCRUM-3-003 — Empty-state message shown when the user has no orders
- Acceptance Criterion: AC2
- Test Type: Negative / Edge
- Priority: Medium
- Preconditions: A freshly registered account with zero orders.
- Test Data: New account, no purchases made.
- Test Steps:
  1. Log in with a brand-new account that has never placed an order.
  2. Navigate to the account/order-history area.
- Expected Result: An explicit empty-state message is shown, not a blank list.
- Automation Candidate: No — no such order-history UI exists on the current target to assert against.

### TC-SCRUM-3-004 — Account balance/points displayed if applicable
- Acceptance Criterion: AC1 (balance/points portion)
- Test Type: Positive
- Priority: Low
- Preconditions: Logged-in user.
- Test Data: None beyond valid login.
- Test Steps:
  1. Log in.
  2. Inspect the account area for a balance/points figure.
- Expected Result: A balance/points figure is shown if the application supports loyalty points/store credit.
- Automation Candidate: No — the current target has no balance/points concept at all; this AC is conditional ("if applicable") and the condition doesn't hold here.

### TC-SCRUM-3-005 — Post-login page loads within 3 seconds
- Acceptance Criterion: AC3
- Test Type: Positive / Performance-adjacent
- Priority: Medium
- Preconditions: Normal network conditions (no artificial throttling).
- Test Data: Valid login credentials.
- Test Steps:
  1. Log in.
  2. Measure navigation timing from login submission to the post-login page's `load` event.
- Expected Result: Elapsed time is under 3000ms.
- Automation Candidate: Yes — approximated via Playwright navigation timing (`page.evaluate` against the Navigation Timing API), not a dedicated performance-testing tool. Treat as an indicative check, not a certified performance benchmark.

### TC-SCRUM-3-006 — Unauthenticated access to an account-gated action redirects to login
- Acceptance Criterion: AC4
- Test Type: Negative
- Priority: High
- Preconditions: No active session (logged out / fresh browser context).
- Test Data: None (no credentials used).
- Test Steps:
  1. Without logging in, add an item to the cart and attempt "Proceed To Checkout".
  2. Observe the resulting page/prompt.
- Expected Result: The user is blocked from checkout and is directed to register/log in before proceeding — the closest verifiable equivalent of "redirected to login" this target exposes, since there is no separate `/dashboard` URL to hit directly.
- Automation Candidate: Yes

### TC-SCRUM-3-007 — Mid-session expiry still enforces the authentication gate
- Acceptance Criterion: AC4 (extended)
- Test Type: Edge
- Priority: Low
- Preconditions: A previously authenticated session that has since expired/been invalidated.
- Test Data: Expired/invalidated session cookie.
- Test Steps:
  1. Log in, then clear/invalidate the session cookie.
  2. Attempt to reach an account-gated action.
- Expected Result: The user is treated as unauthenticated and gated the same as TC-SCRUM-3-006.
- Automation Candidate: No — the current target's session-expiry behavior/timeout window is undocumented; would need confirmation before automating a specific wait/expiry window.

### TC-SCRUM-3-008 — Exactly 5 most-recent orders shown, older orders excluded
- Acceptance Criterion: AC1 (boundary on "last 5")
- Test Type: Boundary
- Priority: Low
- Preconditions: Account with 6+ completed orders.
- Test Data: An account with at least 6 orders.
- Test Steps:
  1. Log in with an account that has 6+ orders.
  2. Inspect the order-history list.
- Expected Result: Exactly 5 orders are shown (the most recent), the 6th-oldest is not present.
- Automation Candidate: No — same reasons as TC-SCRUM-3-002 (no order-history UI, no checkout flow yet to generate 6 real orders).

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — name, recent orders, balance/points | TC-SCRUM-3-001 (name, automated); TC-SCRUM-3-002, 004, 008 (orders/balance, blocked) |
| AC2 — empty-state message | TC-SCRUM-3-003 (blocked) |
| AC3 — loads within 3 seconds | TC-SCRUM-3-005 |
| AC4 — unauthenticated redirect | TC-SCRUM-3-006, TC-SCRUM-3-007 (edge, blocked) |

## Coverage Gaps

- **5 of 8 test cases are blocked**, not because of application defects, but because the substitute target (automationexercise.com) has no order-history or account-balance feature at all — a bigger structural mismatch than SCRUM-1/SCRUM-2 had. This is the clearest case yet for the "purpose-built target" recommendation raised after SCRUM-1/SCRUM-2: as long as target substitution continues story-by-story, dashboard/order-related acceptance criteria will never get real coverage.
- TC-SCRUM-3-002/003/004/008 remain `test.fixme()` pending either a target with a real account dashboard, or an explicit decision to permanently descope order/balance verification from this pipeline.
- AC4's coverage is a proxy (checkout-gate) rather than a direct dashboard-URL redirect test, since no such URL exists on this target.
