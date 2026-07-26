# Test Generation Summary — SCRUM-2

_Produced by: Test Generator Agent (`.claude/agents/test-generator.md`)_
_Input: `02-test-cases.md`_

Jira Story ID: SCRUM-2

## Target Application

SCRUM-2's description points at `https://demo.nopcommerce.com/`, already confirmed unreachable by automated browsers during SCRUM-1 (Cloudflare bot-challenge). Per user decision, the target was switched to **https://www.automationexercise.com/** (a site purpose-built for QA automation practice).

Unlike SCRUM-1's target swap, this one surfaced *larger* gaps — confirmed live, not assumed:

| AC | What SCRUM-2 describes | What automationexercise.com actually does |
|---|---|---|
| AC1 (password policy) | Min 8 chars, 1 number, 1 special char required | **No enforcement at all** — a 1-character password with no digit/special char was accepted |
| AC3 | Registration fails if password confirmation doesn't match | **No confirmation field exists** on the account form |
| AC5 | Terms & Conditions checkbox gates Sign Up | **No T&C checkbox exists** — only "newsletter" and "special offers" opt-ins, neither of which gates submission |

What does hold up: AC2 (duplicate email — confirmed real, exact message `"Email Address already exist!"`, verified against the site's own pre-existing `test@test.com` account) and the core AC1 happy path (registration itself).

**This was surfaced to the user before generating code**, given the severity (7 of 11 designed test cases affected, not a minor gap), and confirmed twice — once when the mismatch was first found, and again after clarifying the real per-test-case impact was larger than the per-AC framing suggested. User chose to proceed and accept the gaps as documented findings.

**Recommendation:** raise this back on SCRUM-2 — either accept these as known target-application gaps, or provide a target that actually implements password confirmation, complexity rules, and a T&C gate.

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-2-001 |
| `@regression` | TC-SCRUM-2-001, 002, 003, 004, 005, 006, 007, 009, 010, 011 |
| Manual only (no tag) | TC-SCRUM-2-008 |

## Implementation Status

| Test Case ID | Status | Notes |
|---|---|---|
| TC-SCRUM-2-001 | Implemented | Real registration, asserts `ACCOUNT CREATED!` + `/account_created` URL |
| TC-SCRUM-2-002 | `test.fixme()` | No T&C checkbox exists on this target |
| TC-SCRUM-2-003 | Implemented | Real duplicate-email check against the site's own `test@test.com` |
| TC-SCRUM-2-004 | `test.fixme()` | No password-confirmation field exists |
| TC-SCRUM-2-005 | Implemented | Native `type="email"` HTML5 validation, verified via `checkValidity()` |
| TC-SCRUM-2-006 | `test.fixme()` | Same reason as TC-002 |
| TC-SCRUM-2-007 | Implemented (2 sub-cases) | Empty name / empty email, native `required` validation |
| TC-SCRUM-2-008 | `test.skip()` | Manual only — no mailbox tooling in this project |
| TC-SCRUM-2-009 | `test.fixme()` | No password policy exists to test a boundary against |
| TC-SCRUM-2-010 | `test.fixme()` | Same as above |
| TC-SCRUM-2-011 | `test.fixme()` | Would pass for the wrong reason (any password succeeds) — fabricated coverage, not asserted |

## Created / Modified Files

- `tests/generated/pages/SignupPage.ts` — new Page Object, locators verified live against automationexercise.com
- `tests/generated/fixtures/signup-test-data.ts` — test data, including the confirmed-live already-registered email
- `tests/generated/SCRUM-2/TC-SCRUM-2-001.spec.ts` through `TC-SCRUM-2-011.spec.ts`

## Jira / Test Case / Playwright Test Mapping

| Jira Story | Test Case ID | Playwright Test |
|---|---|---|
| SCRUM-2 | TC-SCRUM-2-001 | `TC-SCRUM-2-001.spec.ts` |
| SCRUM-2 | TC-SCRUM-2-002 | `TC-SCRUM-2-002.spec.ts` (fixme) |
| SCRUM-2 | TC-SCRUM-2-003 | `TC-SCRUM-2-003.spec.ts` |
| SCRUM-2 | TC-SCRUM-2-004 | `TC-SCRUM-2-004.spec.ts` (fixme) |
| SCRUM-2 | TC-SCRUM-2-005 | `TC-SCRUM-2-005.spec.ts` |
| SCRUM-2 | TC-SCRUM-2-006 | `TC-SCRUM-2-006.spec.ts` (fixme) |
| SCRUM-2 | TC-SCRUM-2-007 | `TC-SCRUM-2-007.spec.ts` (2 sub-tests) |
| SCRUM-2 | TC-SCRUM-2-008 | `TC-SCRUM-2-008.spec.ts` (skip, manual) |
| SCRUM-2 | TC-SCRUM-2-009 | `TC-SCRUM-2-009.spec.ts` (fixme) |
| SCRUM-2 | TC-SCRUM-2-010 | `TC-SCRUM-2-010.spec.ts` (fixme) |
| SCRUM-2 | TC-SCRUM-2-011 | `TC-SCRUM-2-011.spec.ts` (fixme) |
