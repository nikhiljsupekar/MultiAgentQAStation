# Requirement Analysis — SCRUM-1

_Produced by: Analysis Agent (`.claude/agents/analysis.md`)_
_Re-run: retargeted from saucedemo.com to automationexercise.com to unify the whole backlog on one target (SCRUM-2–6 already use it), per user request._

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

- A valid, pre-registered test account (email + password). Reused `test@test.com`, the same account already confirmed live-registered on automationexercise.com's shared public database (used in SCRUM-2's duplicate-email case), rather than provisioning a new one.
- Login page reachable in the test environment.

## Test Data Requirements

- Valid registered email + correct password (positive case) — `test@test.com` / the password used at its original registration is unknown, so the positive case instead self-registers a fresh account and logs in with it immediately, rather than assuming `test@test.com`'s password.
- Valid registered email + incorrect password (negative case) — `test@test.com` + a wrong password.
- An email address that is not registered (negative case).

## Risks

- **Target application, re-confirmed for this re-run:** demo.nopcommerce.com remains bot-blocked (HTTP 403, Cloudflare "Just a moment..." interstitial — the fourth independent confirmation across this backlog). Retargeted to **https://www.automationexercise.com/**, unifying this story onto the same target as SCRUM-2 through SCRUM-6, per user request.
- **Confirmed by live inspection: retargeting does not close SCRUM-1's coverage gaps — it carries them forward almost unchanged.** automationexercise.com's login behaves nearly identically to saucedemo.com's for this story's purposes:
  - AC2 vs. AC3: **identical** generic error text for both wrong-password and unregistered-email — `"Your email or password is incorrect!"` (same gap class as saucedemo.com, different wording).
  - AC4: **no lockout at all** after 5 consecutive failed attempts — confirmed live, same generic error every time. This is arguably a **regression** relative to saucedemo.com: that target at least had a permanently-locked demo account (`locked_out_user`) to serve as a partial proxy for lockout-adjacent behavior (TC-SCRUM-1-007); automationexercise.com has no such account at all.
  - AC5: password field is masked by default (`type="password"`, confirmed) — matches saucedemo.com — but **no show/hide toggle exists**, same gap as before.
  - AC1 is the only criterion with materially different (but still real, working) behavior: successful login lands on the home page with a "Logged in as `<name>`" header state, the same authenticated-identity pattern already used by SCRUM-3–6.
- Losing the `locked_out_user`-style proxy means TC-SCRUM-1-007's equivalent has no test case to carry forward on this target — flagged explicitly in test case design rather than silently dropped.

## Clarifications Required

- Given retargeting doesn't resolve AC2/AC3/AC4/AC5's gaps and slightly narrows what's testable (no lockout-adjacent proxy at all), confirm this trade — target consistency across the backlog — is still preferred over saucedemo.com's slightly richer (though still gapped) lockout-adjacent behavior. Proceeding on automationexercise.com per explicit user instruction.
- Same standing question carried from every other story on this target: is a purpose-built target (or small mock app) worth adopting to close these now-consistent, backlog-wide gaps for good?
