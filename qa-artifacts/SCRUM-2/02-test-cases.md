# Test Case Design — SCRUM-2

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-2
Story Title: New user can create an account

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-2-001 |
| `@regression` | TC-SCRUM-2-001, 002, 003, 004, 005, 006, 007, 009, 010, 011 |
| Manual only (no tag) | TC-SCRUM-2-008 |

## Test Cases

### TC-SCRUM-2-001 — Valid registration succeeds
- Acceptance Criterion: AC1
- Test Type: Positive
- Priority: High
- Preconditions: Email used is not already registered.
- Test Data: Unique name, unique email, password meeting policy (8+ chars, 1 number, 1 special char), matching confirmation, T&C checked.
- Test Steps:
  1. Navigate to the registration page.
  2. Fill in name, email, password, and password confirmation.
  3. Check the Terms & Conditions checkbox.
  4. Click "Sign Up".
- Expected Result: Registration succeeds (account created / success indicator shown).
- Automation Candidate: Yes

### TC-SCRUM-2-002 — Terms & Conditions checked enables Sign Up
- Acceptance Criterion: AC5
- Test Type: Positive
- Priority: Medium
- Preconditions: Registration form loaded with valid data entered.
- Test Data: Valid name/email/password/confirmation.
- Test Steps:
  1. Fill in all required fields with valid data, leave T&C unchecked.
  2. Check the Terms & Conditions checkbox.
- Expected Result: "Sign Up" button becomes enabled.
- Automation Candidate: Yes

### TC-SCRUM-2-003 — Registration fails when email already in use
- Acceptance Criterion: AC2
- Test Type: Negative
- Priority: High
- Preconditions: A reserved test account with a known, already-registered email exists.
- Test Data: The reserved already-registered email + otherwise-valid data.
- Test Steps:
  1. Fill in the registration form using the already-registered email.
  2. Complete remaining fields validly, check T&C.
  3. Click "Sign Up".
- Expected Result: A clear error message is shown; no account is created.
- Automation Candidate: Yes

### TC-SCRUM-2-004 — Registration fails when password confirmation doesn't match
- Acceptance Criterion: AC3
- Test Type: Negative
- Priority: High
- Preconditions: None.
- Test Data: Valid password + a different string in the confirmation field.
- Test Steps:
  1. Fill in the registration form with a valid password.
  2. Enter a different value in the password-confirmation field.
  3. Check T&C, click "Sign Up".
- Expected Result: A clear error message is shown; no account is created.
- Automation Candidate: Yes

### TC-SCRUM-2-005 — Invalid email format blocked
- Acceptance Criterion: AC4
- Test Type: Negative
- Priority: Medium
- Preconditions: None.
- Test Data: A malformed email string (e.g. `not-an-email`).
- Test Steps:
  1. Enter a malformed email in the email field.
  2. Fill remaining fields validly.
  3. Attempt to submit.
- Expected Result: Submission is blocked with a validation message before reaching the server.
- Automation Candidate: Yes

### TC-SCRUM-2-006 — Sign Up disabled when T&C unchecked
- Acceptance Criterion: AC5
- Test Type: Negative
- Priority: Medium
- Preconditions: None.
- Test Data: Valid name/email/password/confirmation, T&C left unchecked.
- Test Steps:
  1. Fill in all fields with valid data.
  2. Leave the Terms & Conditions checkbox unchecked.
- Expected Result: "Sign Up" button remains disabled.
- Automation Candidate: Yes

### TC-SCRUM-2-007 — Registration blocked with empty required fields
- Acceptance Criterion: Inferred (not explicit in AC — flagged in `01-requirement-analysis.md` Clarifications Required)
- Test Type: Edge
- Priority: Medium
- Preconditions: None.
- Test Data: Each required field (name, email, password) left blank in turn.
- Test Steps:
  1. Leave one required field blank, fill the others validly.
  2. Attempt to submit.
- Expected Result: Submission is blocked with a validation message; no account is created.
- Automation Candidate: Yes

### TC-SCRUM-2-008 — Confirmation email is sent after successful registration
- Acceptance Criterion: AC1 (email-delivery half)
- Test Type: Positive
- Priority: Medium
- Preconditions: A successful registration (TC-SCRUM-2-001) has just completed.
- Test Data: Same account created in TC-SCRUM-2-001.
- Test Steps:
  1. Complete a successful registration.
  2. Check the mailbox associated with the registered email.
- Expected Result: A confirmation email has been received.
- Automation Candidate: No — this project has no mailbox-access or email-testing tooling. Verify manually, or automate only if an email-testing service (e.g. a disposable-inbox API) is added to the project.

### TC-SCRUM-2-009 — Password below minimum length rejected
- Acceptance Criterion: AC1 (boundary)
- Test Type: Boundary
- Priority: High
- Preconditions: None.
- Test Data: A 7-character password that otherwise meets composition rules (1 number, 1 special char).
- Test Steps:
  1. Enter a 7-character password meeting all other composition rules.
  2. Attempt to submit.
- Expected Result: Registration is rejected as not meeting the password policy.
- Automation Candidate: Yes

### TC-SCRUM-2-010 — Password missing required number or special character rejected
- Acceptance Criterion: AC1 (boundary)
- Test Type: Boundary
- Priority: High
- Preconditions: None.
- Test Data: An 8+ character password missing a digit; a separate case missing a special character.
- Test Steps:
  1. Enter a password of sufficient length but missing a digit.
  2. Attempt to submit; expect rejection.
  3. Repeat with a password missing a special character.
- Expected Result: Both variants are rejected as not meeting the password policy.
- Automation Candidate: Yes

### TC-SCRUM-2-011 — Password exactly at minimum valid composition accepted
- Acceptance Criterion: AC1 (boundary)
- Test Type: Boundary
- Priority: Medium
- Preconditions: None.
- Test Data: Exactly 8 characters, containing exactly 1 number and 1 special character.
- Test Steps:
  1. Enter a password exactly meeting the minimum policy (8 chars, 1 number, 1 special char).
  2. Complete the rest of the form validly and submit.
- Expected Result: Registration succeeds.
- Automation Candidate: Yes

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — valid registration + confirmation email | TC-SCRUM-2-001, TC-SCRUM-2-008, TC-SCRUM-2-009, TC-SCRUM-2-010, TC-SCRUM-2-011 |
| AC2 — email already in use | TC-SCRUM-2-003 |
| AC3 — password confirmation mismatch | TC-SCRUM-2-004 |
| AC4 — email format validation | TC-SCRUM-2-005 |
| AC5 — Terms & Conditions gate | TC-SCRUM-2-002, TC-SCRUM-2-006 |
| Inferred — empty field handling | TC-SCRUM-2-007 |

## Coverage Gaps

- TC-SCRUM-2-008 (confirmation email delivery) cannot be automated with this project's current tooling — no mailbox/email-testing access exists. Carried forward as manual, same treatment as TC-SCRUM-1-008.
- Exact error message copy for AC2/AC3/AC4 is unconfirmed (see `01-requirement-analysis.md` Clarifications Required) — assertions will use generic "error is visible" checks until real copy is available.
- **Target application risk carried over from analysis**: this story's target, demo.nopcommerce.com, is known to be unreachable by automated browsers (confirmed during SCRUM-1). This must be resolved before Test-Generator proceeds — see Section 03 of `03-test-generation-summary.md` once produced.
