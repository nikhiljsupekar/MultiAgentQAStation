# Test Case Design — SCRUM-1

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_
_Re-run: retargeted from saucedemo.com to automationexercise.com._

Jira Story ID: SCRUM-1
Story Title: User can log in with valid credentials

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-1-001 |
| `@regression` (executing) | TC-SCRUM-1-001, 002, 004, 005, 006, 007, 009 |
| `@regression` (`test.fixme()` — blocked by target gap) | TC-SCRUM-1-003 |
| Manual only (`test.skip`, `@manual`) | TC-SCRUM-1-008 |

## Test Cases

### TC-SCRUM-1-001 — Valid login reaches the authenticated state
- Acceptance Criterion: AC1
- Test Type: Positive
- Priority: High
- Preconditions: A registered account exists (self-provisioned, since this target has no fixed demo credentials).
- Test Data: Freshly registered email + password.
- Test Steps:
  1. Register a fresh account, then log out.
  2. Log back in via the login form with the same email/password.
- Expected Result: The "Logged in as `<name>`" header state is shown — the same authenticated-identity pattern confirmed real for SCRUM-3–6.
- Automation Candidate: Yes

### TC-SCRUM-1-002 — Password field masked by default
- Acceptance Criterion: AC5 (masking portion)
- Test Type: Positive
- Priority: Medium
- Preconditions: User is on the login page.
- Test Data: None required.
- Test Steps:
  1. Navigate to the login page.
  2. Inspect the password input field's rendered type.
- Expected Result: Password field renders as masked (`type="password"`) by default.
- Automation Candidate: Yes

### TC-SCRUM-1-003 — Show/hide toggle reveals and re-masks password
- Acceptance Criterion: AC5 (toggle portion)
- Test Type: Positive
- Priority: Medium
- Automation Candidate: No — confirmed live: automationexercise.com's login form has no password show/hide toggle at all, the same gap saucedemo.com had.

### TC-SCRUM-1-004 — Login fails with error for incorrect password
- Acceptance Criterion: AC2
- Test Type: Negative
- Priority: High
- Preconditions: `test@test.com` (confirmed live-registered) exists.
- Test Data: `test@test.com` + a deliberately wrong password.
- Test Steps:
  1. Enter `test@test.com` and an incorrect password.
  2. Click "Login".
- Expected Result: `"Your email or password is incorrect!"` is shown; user is not authenticated.
- Automation Candidate: Yes

### TC-SCRUM-1-005 — Login fails with error for unregistered email
- Acceptance Criterion: AC3
- Test Type: Negative
- Priority: High
- Preconditions: The email used is not associated with any account.
- Test Data: A freshly generated, never-registered email + any password.
- Test Steps:
  1. Enter an unregistered email and any password.
  2. Click "Login".
- Expected Result: The same `"Your email or password is incorrect!"` message is shown — confirmed live to be identical to TC-004's text, not a distinct message (see Coverage Gaps).
- Automation Candidate: Yes

### TC-SCRUM-1-006 — Login blocked with empty email and/or password
- Acceptance Criterion: Inferred (not explicit in AC — carried forward from the original analysis)
- Test Type: Edge
- Priority: Medium
- Preconditions: User is on the login page.
- Test Data: Empty email, empty password, and both empty.
- Test Steps:
  1. Leave email and/or password blank in each of the three combinations.
  2. Click "Login" for each.
- Expected Result: Client-side `required` validation blocks submission; no authentication occurs.
- Automation Candidate: Yes

### TC-SCRUM-1-007 — Account is not locked below the failure threshold
- Acceptance Criterion: AC4 (boundary)
- Test Type: Boundary
- Priority: High
- Preconditions: `test@test.com` exists.
- Test Data: `test@test.com` + incorrect password.
- Test Steps:
  1. Attempt login with an incorrect password 4 consecutive times.
  2. Attempt login with the correct password on a subsequent try.
- Expected Result: No lockout message appears at any point (there is no lockout mechanism to trigger prematurely) — this case documents the absence of any lockout system as much as it confirms "not locked below threshold."
- Automation Candidate: Yes

### TC-SCRUM-1-008 — Login succeeds after the 15-minute lockout period elapses
- Acceptance Criterion: AC4
- Test Type: Edge
- Priority: Medium
- Automation Candidate: No — a real-time 15-minute wait is impractical to automate in CI, the same class of gap as before. Moot on this target regardless, since no lockout exists to elapse from at all (see TC-SCRUM-1-009).

### TC-SCRUM-1-009 — Account locks exactly at the 5th consecutive failed attempt
- Acceptance Criterion: AC4 (boundary)
- Test Type: Boundary
- Priority: High
- Preconditions: `test@test.com` exists.
- Test Data: `test@test.com` + incorrect password.
- Test Steps:
  1. Attempt login with an incorrect password 5 consecutive times.
- Expected Result: On the 5th failed attempt, the account becomes locked and a lockout message is shown (per AC4).
- Automation Candidate: Yes — implemented as a real, executing assertion (not `test.fixme()`), specifically to re-verify AC4's literal threshold on the new target. Confirmed live during analysis that no lockout occurs; this test is expected to fail, documenting the defect rather than avoiding it.

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — valid login reaches authenticated state | TC-SCRUM-1-001 |
| AC2 — incorrect password error | TC-SCRUM-1-004 |
| AC3 — unregistered email error | TC-SCRUM-1-005 |
| AC4 — 5 failed attempts locks for 15 min | TC-SCRUM-1-007, TC-SCRUM-1-008 (blocked), TC-SCRUM-1-009 |
| AC5 — password masked with show/hide toggle | TC-SCRUM-1-002, TC-SCRUM-1-003 (blocked) |
| Inferred — empty field handling | TC-SCRUM-1-006 |

## Coverage Gaps

- **Retargeting to automationexercise.com does not close SCRUM-1's gaps — it carries them forward, and removes one partial mitigation.** AC2/AC3 still resolve to one identical generic error message (different wording than saucedemo.com, same underlying gap). AC4 still has no working lockout — and unlike saucedemo.com's `locked_out_user`, this target has no lockout-adjacent proxy account at all, so there is nothing to substitute for TC-SCRUM-1-007's old saucedemo-specific version.
- TC-SCRUM-1-009 is expected to fail on execution, same as the original saucedemo.com run — this re-confirms the same class of defect already filed as **SCRUM-7**, on a different target. Per the Bug Creator Agent's duplicate-check rule, this should be a **comment on the existing SCRUM-7 ticket**, not a new ticket, since it's the same underlying gap (no dynamic lockout) re-observed after a target change.
- TC-SCRUM-1-003 stays `test.fixme()`; TC-SCRUM-1-008 stays manual-only — unchanged disposition from the original run.
