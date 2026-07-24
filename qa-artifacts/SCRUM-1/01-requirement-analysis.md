# Requirement Analysis — SCRUM-1

_Produced by: Analysis Agent (`.claude/agents/analysis.md`)_

Jira Story ID: SCRUM-1
Story Title: User can log in with valid credentials

## Business Requirement

Enable a registered user to log into https://demo.nopcommerce.com/ with a valid email/password so they can access their account.

## Functional Requirements

1. Authenticate a registered user given a valid email + password.
2. Redirect authenticated user to the dashboard on success.
3. Show an error message when the password is incorrect.
4. Show an error message when the email is not registered.
5. Lock the account for 15 minutes after 5 consecutive failed attempts.
6. Password field masked by default, with a show/hide toggle.

## Business Rules

- Lockout duration: 15 minutes after 5 consecutive failed attempts.
- Password masking is the default UI state; toggle reveals it.

## Acceptance Criteria (verbatim, unmodified)

- Given a registered user, when they enter a valid email and password and click "Login", then they are redirected to the dashboard.
- Login fails with an error message if the password is incorrect.
- Login fails with an error message if the email is not registered.
- After 5 failed attempts, the account is temporarily locked for 15 minutes.
- Password field must be masked by default with a show/hide toggle.

## Preconditions

- A registered user account already exists.
- User is on the login page of https://demo.nopcommerce.com/.
- Account is not already locked.

## Dependencies

- A valid, pre-registered test account (email + password) on the demo site.
- Login page reachable in the test environment.
- A way to verify the 15-minute lockout without blocking the test run.

## Test Data Requirements

- Valid registered email + correct password (positive case).
- Valid registered email + incorrect password (negative case).
- An email address that is not registered (negative case).
- A dedicated, disposable test account for the 5-failed-attempts lockout test (must not be a shared account — locking it out would break other tests).

## Risks

- The lockout test is slow to automate and risks leaving a shared account locked; needs its own disposable account.
- demo.nopcommerce.com is a public demo site — data/state may be reset or altered by other users, risking flaky results outside your control.
- "Redirected to the dashboard" has no concrete target (URL/element) defined.

## Clarifications Required

- Exact error message text for "incorrect password" vs. "email not registered" (needed for precise assertions).
- Does the lockout always clear after exactly 15 minutes regardless of further attempts, or does something else reset it?
- What specifically confirms "the dashboard" was reached — URL path, title, or a visible element?
- Any accessibility requirement (e.g. aria-label) for the show/hide toggle?
