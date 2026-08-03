# Test Case Design — SCRUM-6

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-6
Story Title: User can log out of their account

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-6-001 |
| `@regression` (executing) | TC-SCRUM-6-001, 002, 003, 004 |

Every designed test case executes for real on this target — the first story in the backlog with no `test.fixme()` cases at all.

## Test Cases

### TC-SCRUM-6-001 — Logout ends the session and redirects to the login page
- Acceptance Criterion: AC1
- Test Type: Positive
- Priority: High
- Preconditions: Authenticated user session.
- Test Data: A freshly registered account.
- Test Steps:
  1. Log in.
  2. Click "Logout".
- Expected Result: The user is redirected to `/login`, and the header no longer shows "Logged in as".
- Automation Candidate: Yes

### TC-SCRUM-6-002 — Back button after logout does not restore the authenticated header
- Acceptance Criterion: AC2
- Test Type: Negative / Edge
- Priority: High
- Preconditions: Authenticated session, then logged out.
- Test Data: Same account as TC-SCRUM-6-001.
- Test Steps:
  1. Log in (lands on the authenticated home page).
  2. Log out.
  3. Press the browser back button.
- Expected Result: The authenticated header ("Logged in as", logout link) is not shown on the page reached via back navigation.
- Automation Candidate: Yes

### TC-SCRUM-6-003 — Logout control is present on every authenticated page
- Acceptance Criterion: AC3
- Test Type: Positive
- Priority: Medium
- Preconditions: Authenticated session.
- Test Data: Same account, visiting multiple pages.
- Test Steps:
  1. Log in.
  2. Visit the home page, the products page, and the cart page in turn.
- Expected Result: The logout link is present in the header on all three pages, not just one.
- Automation Candidate: Yes

### TC-SCRUM-6-004 — Logging out clears the cart
- Acceptance Criterion: AC4
- Test Type: Positive
- Priority: Medium
- Preconditions: Authenticated session with an item already in the cart.
- Test Data: One product added to cart before logout.
- Test Steps:
  1. Log in, add a product to the cart.
  2. Log out.
  3. View the cart.
- Expected Result: The cart is empty — confirmed live that this target clears/hides the cart after logout rather than retaining it, resolving AC4's own built-in ambiguity.
- Automation Candidate: Yes

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — logout ends session, redirects to login | TC-SCRUM-6-001 |
| AC2 — back button doesn't restore authenticated state | TC-SCRUM-6-002 |
| AC3 — logout accessible from every authenticated page | TC-SCRUM-6-003 |
| AC4 — cart cleared on logout | TC-SCRUM-6-004 |

## Coverage Gaps

None — every acceptance criterion has a real, confirmed, automatable scenario on the current target. This is the first fully-covered story in the backlog.
