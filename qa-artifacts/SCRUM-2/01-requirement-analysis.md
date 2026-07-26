# Requirement Analysis — SCRUM-2

_Produced by: Analysis Agent (`.claude/agents/analysis.md`)_

Jira Story ID: SCRUM-2
Story Title: New user can create an account

## Business Requirement

Enable a new visitor to register an account on https://demo.nopcommerce.com/ so they can shop and track orders.

## Functional Requirements

1. Accept name, email, and password (min 8 chars, 1 number, 1 special char) and create a new account on valid submission.
2. Send a confirmation email upon successful registration.
3. Reject registration if the email is already registered, with a clear error message.
4. Reject registration if password and password-confirmation don't match.
5. Validate email format before allowing submission.
6. Require the Terms & Conditions checkbox to be checked before enabling "Sign Up".

## Business Rules

- Password policy: minimum 8 characters, at least 1 number, at least 1 special character.
- Terms & Conditions acceptance is mandatory and gates the Sign Up button's enabled state.

## Acceptance Criteria (verbatim, unmodified)

- Given valid name, email, and password (min 8 chars, 1 number, 1 special char), registration succeeds and a confirmation email is sent.
- Registration fails if the email is already in use, with a clear error message.
- Registration fails if password confirmation doesn't match.
- Email field must be validated for proper format before submission.
- Terms & Conditions checkbox must be checked before "Sign Up" is enabled.

## Preconditions

- User is on the registration/sign-up page of the target application.
- No account already exists with the email being registered (positive case).
- An account already exists with a given email (negative "already in use" case).

## Dependencies

- Ability to verify a confirmation email was sent (mailbox access or an email-testing service) — not currently part of this project's tooling.
- A way to guarantee "email already in use" test data (a pre-existing registered account) without polluting shared state across test runs.

## Test Data Requirements

- A unique, never-before-used email (successful registration).
- A password meeting the policy (8+ chars, 1 number, 1 special char) plus a matching confirmation.
- An email known to already be registered (duplicate-email negative case).
- A mismatched password/confirmation pair.
- An intentionally malformed email (format-validation case).

## Risks

- **Known, not hypothetical**: this story's target, demo.nopcommerce.com, was already confirmed unreachable by automated browsers during SCRUM-1 (Cloudflare bot-challenge, HTTP 403) — from this sandbox and from the user's local machine alike. This will block Test-Generator/Test-Executor exactly as it did for SCRUM-1, unless resolved first.
- "Confirmation email is sent" (AC1, second half) cannot be verified via browser UI automation alone — this project has no mailbox-access or email-testing tooling.
- The duplicate-email negative test needs a reserved, pre-existing test account that won't collide with other test runs or get reset by the target site.

## Clarifications Required

- Exact password policy boundaries: is exactly 8 characters sufficient? Is there a maximum length?
- Exact error message text for "email already in use" vs. "passwords don't match" vs. invalid email format — needed for precise assertions.
- Is email-confirmation delivery in scope for automated verification at all, or should it be explicitly out of scope / manual, given no mailbox automation exists in this project?
