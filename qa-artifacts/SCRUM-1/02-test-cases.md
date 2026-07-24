# Test Case Design — SCRUM-1

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-1
Story Title: User can log in with valid credentials

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-1-001 |
| `@regression` | TC-SCRUM-1-001, 002, 003, 004, 005, 006, 007, 009, 010 |
| Manual only (no tag — not automated) | TC-SCRUM-1-008 |

The smoke suite is deliberately just the one core happy-path case (successful login) — enough to gate a build quickly. Everything else runs on the regression pass. See `03-test-generation-summary.md` for which of these are fully implemented vs. pending verification.

## Test Cases

### TC-SCRUM-1-001 — Valid login redirects to dashboard
- Acceptance Criterion: AC1
- Test Type: Positive
- Priority: High
- Preconditions: A registered user account exists and is not locked.
- Test Data: Valid registered email + correct password.
- Test Steps:
  1. Navigate to https://demo.nopcommerce.com/login
  2. Enter the valid registered email.
  3. Enter the correct password.
  4. Click "Login".
- Expected Result: User is redirected to the account dashboard.
- Automation Candidate: Yes

### TC-SCRUM-1-002 — Password field masked by default
- Acceptance Criterion: AC5
- Test Type: Positive
- Priority: Medium
- Preconditions: User is on the login page.
- Test Data: None required.
- Test Steps:
  1. Navigate to https://demo.nopcommerce.com/login
  2. Inspect the password input field's rendered type.
- Expected Result: Password field renders as masked (`type="password"`) by default.
- Automation Candidate: Yes

### TC-SCRUM-1-003 — Show/hide toggle reveals and re-masks password
- Acceptance Criterion: AC5
- Test Type: Positive
- Priority: Medium
- Preconditions: User is on the login page.
- Test Data: Any string typed into the password field.
- Test Steps:
  1. Navigate to https://demo.nopcommerce.com/login
  2. Type a password into the password field.
  3. Click the show/hide toggle.
  4. Click the toggle again.
- Expected Result: Password becomes visible as plain text after step 3, and re-masked after step 4.
- Automation Candidate: Yes

### TC-SCRUM-1-004 — Login fails with incorrect password
- Acceptance Criterion: AC2
- Test Type: Negative
- Priority: High
- Preconditions: A registered user account exists and is not locked.
- Test Data: Valid registered email + incorrect password.
- Test Steps:
  1. Navigate to https://demo.nopcommerce.com/login
  2. Enter the valid registered email.
  3. Enter an incorrect password.
  4. Click "Login".
- Expected Result: An error message is displayed; user is not redirected to the dashboard.
- Automation Candidate: Yes

### TC-SCRUM-1-005 — Login fails with unregistered email
- Acceptance Criterion: AC3
- Test Type: Negative
- Priority: High
- Preconditions: The email used is not associated with any account.
- Test Data: An email address not registered in the system + any password.
- Test Steps:
  1. Navigate to https://demo.nopcommerce.com/login
  2. Enter an unregistered email.
  3. Enter any password.
  4. Click "Login".
- Expected Result: An error message is displayed; user is not redirected to the dashboard.
- Automation Candidate: Yes

### TC-SCRUM-1-006 — Login blocked with empty email and/or password
- Acceptance Criterion: Inferred (not explicit in AC — flagged in analysis as a clarification)
- Test Type: Edge
- Priority: Medium
- Preconditions: User is on the login page.
- Test Data: Empty email field, empty password field, and both empty.
- Test Steps:
  1. Navigate to https://demo.nopcommerce.com/login
  2. Leave email and/or password blank in each of the three combinations.
  3. Click "Login" for each combination.
- Expected Result: Login is blocked with a validation message; no redirect occurs.
- Automation Candidate: Yes

### TC-SCRUM-1-007 — Login blocked while account is within the 15-minute lockout window
- Acceptance Criterion: AC4 (extended)
- Test Type: Edge
- Priority: High
- Preconditions: Account has just been locked (5 consecutive failed attempts completed).
- Test Data: Dedicated disposable test account; its own correct credentials.
- Test Steps:
  1. Trigger lockout on the dedicated test account (see TC-SCRUM-1-011).
  2. Immediately attempt login with the correct credentials for that account.
- Expected Result: Login is still blocked with a lockout message, even though credentials are correct.
- Automation Candidate: Yes

### TC-SCRUM-1-008 — Login succeeds after the 15-minute lockout period elapses
- Acceptance Criterion: AC4
- Test Type: Edge
- Priority: Medium
- Preconditions: Account was locked and the full 15-minute window has passed.
- Test Data: Dedicated disposable test account; its own correct credentials.
- Test Steps:
  1. Trigger lockout on the dedicated test account.
  2. Wait until the 15-minute lockout period has elapsed.
  3. Attempt login with correct credentials.
- Expected Result: Login succeeds and user reaches the dashboard.
- Automation Candidate: No — a real-time 15-minute wait is impractical to automate in a normal CI run. Recommend manual/scheduled verification, or automating only if the environment exposes a way to configure/reset the lockout duration.

### TC-SCRUM-1-009 — Account not locked below the failure threshold
- Acceptance Criterion: AC4 (boundary)
- Test Type: Boundary
- Priority: High
- Preconditions: Dedicated disposable test account, currently unlocked.
- Test Data: Dedicated disposable test account + incorrect password.
- Test Steps:
  1. Attempt login with an incorrect password 4 consecutive times.
  2. Attempt login with the correct password on the 5th try.
- Expected Result: Account is not locked after 4 failed attempts; the 5th attempt (correct credentials) succeeds.
- Automation Candidate: Yes

### TC-SCRUM-1-010 — Account locks exactly at the 5th consecutive failed attempt
- Acceptance Criterion: AC4 (boundary)
- Test Type: Boundary
- Priority: High
- Preconditions: Dedicated disposable test account, currently unlocked.
- Test Data: Dedicated disposable test account + incorrect password.
- Test Steps:
  1. Attempt login with an incorrect password 5 consecutive times.
- Expected Result: On the 5th failed attempt, the account becomes locked and a lockout message is shown.
- Automation Candidate: Yes

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — valid login redirects to dashboard | TC-SCRUM-1-001 |
| AC2 — incorrect password error | TC-SCRUM-1-004 |
| AC3 — unregistered email error | TC-SCRUM-1-005 |
| AC4 — 5 failed attempts locks for 15 min | TC-SCRUM-1-007, TC-SCRUM-1-008, TC-SCRUM-1-009, TC-SCRUM-1-010 |
| AC5 — password masked with show/hide toggle | TC-SCRUM-1-002, TC-SCRUM-1-003 |
| Inferred — empty field handling | TC-SCRUM-1-006 |

## Coverage Gaps

- TC-SCRUM-1-008 (post-lockout success) cannot be reliably automated in a standard CI run due to the real 15-minute wait — carried forward as a manual/scheduled test rather than part of the automated suite, per the Test Generator Agent's automation-candidate flag.
- Exact error message copy is still unconfirmed (see analysis's Clarifications Required) — assertions in TC-SCRUM-1-004/005/006/007 will need the real message text once available; using a generic "error is visible" assertion until then.
