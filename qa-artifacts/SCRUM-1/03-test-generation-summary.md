# Test Generation Summary — SCRUM-1

_Produced by: Test Generator Agent (`.claude/agents/test-generator.md`)_
_Input: `02-test-cases.md`_

Jira Story ID: SCRUM-1

## Target Application Change

SCRUM-1's description points at `https://demo.nopcommerce.com/`, but that site returned a Cloudflare bot-challenge (HTTP 403, "Just a moment...") to every automated browser session — this sandbox's and the user's local machine's alike. It is not automatable from any environment. Per user decision, the target was switched to **https://www.saucedemo.com/** (Swag Labs), a site purpose-built for QA automation practice with no bot protection.

Switching targets surfaced real mismatches between SCRUM-1's acceptance criteria and the new target's actual behavior (verified live, not assumed):

| AC | What SCRUM-1 describes | What saucedemo.com actually does |
|---|---|---|
| AC2 vs AC3 | Distinct error messages for "wrong password" vs "email not registered" | **Identical** generic error for both: `"Epic sadface: Username and password do not match any user in this service"` |
| AC4 | Dynamic lockout after 5 failed attempts, clears after 15 minutes | A **permanently locked** demo account (`locked_out_user`) — no attempt-counting, no time-based unlock |
| AC5 | Password field masked with a show/hide toggle | Field is masked (native `type="password"`), but **no toggle exists** |

**Recommendation:** raise this back on SCRUM-1 — either accept these as known gaps against this target, or provide a different target application that actually implements the described behavior.

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-1-001 |
| `@regression` | TC-SCRUM-1-001, 002, 003, 004, 005, 006, 007, 009, 010 |
| Manual only (no tag) | TC-SCRUM-1-008 |

Run with:
```bash
npx playwright test --grep @smoke        # quick build gate
npx playwright test --grep @regression   # full pass
```

## Implementation Status (updated after target switch)

| Test Case ID | Status | Notes |
|---|---|---|
| TC-SCRUM-1-001 | Implemented, **passing** | Asserts real redirect to `/inventory.html` |
| TC-SCRUM-1-002 | Implemented, **passing** | Native `type="password"` check |
| TC-SCRUM-1-003 | `test.fixme()` | Confirmed live: no toggle exists on this target |
| TC-SCRUM-1-004 | Implemented, **passing** | Exact error text confirmed live |
| TC-SCRUM-1-005 | Implemented, **passing** | Same error text as TC-004 (see mismatch table above) |
| TC-SCRUM-1-006 | Implemented, **passing** (3 sub-cases) | 2 of 3 exact-text asserted from live verification, 1 substring-only |
| TC-SCRUM-1-007 | Implemented, **passing** | Adapted to test `locked_out_user`, not the literal 5-attempt policy |
| TC-SCRUM-1-008 | `test.skip()` | Not testable on this target at all — no time-based unlock exists |
| TC-SCRUM-1-009 | `test.fixme()` | No dynamic threshold exists on this target |
| TC-SCRUM-1-010 | Implemented, **failing (confirmed application defect, [SCRUM-7](https://nikhiljsupekar.atlassian.net/browse/SCRUM-7))** | Re-enabled from `test.fixme()` on 2026-07-30 to verify the literal AC4 threshold with `standard_user`; the app never locks the account after 5 failed attempts. Filed by the Bug Creator Agent. |

## Created / Modified Files

- `tests/generated/pages/LoginPage.ts` — rewritten with locators verified live against saucedemo.com
- `tests/generated/fixtures/test-data.ts` — rewritten with saucedemo's public practice credentials
- `playwright.config.ts` — `baseURL` changed to `https://www.saucedemo.com`
- `tests/generated/SCRUM-1/TC-SCRUM-1-001.spec.ts` through `TC-SCRUM-1-010.spec.ts` — rewritten

## Jira / Test Case / Playwright Test Mapping

| Jira Story | Test Case ID | Playwright Test |
|---|---|---|
| SCRUM-1 | TC-SCRUM-1-001 | `TC-SCRUM-1-001.spec.ts` |
| SCRUM-1 | TC-SCRUM-1-002 | `TC-SCRUM-1-002.spec.ts` |
| SCRUM-1 | TC-SCRUM-1-003 | `TC-SCRUM-1-003.spec.ts` (fixme) |
| SCRUM-1 | TC-SCRUM-1-004 | `TC-SCRUM-1-004.spec.ts` |
| SCRUM-1 | TC-SCRUM-1-005 | `TC-SCRUM-1-005.spec.ts` |
| SCRUM-1 | TC-SCRUM-1-006 | `TC-SCRUM-1-006.spec.ts` (3 sub-tests) |
| SCRUM-1 | TC-SCRUM-1-007 | `TC-SCRUM-1-007.spec.ts` |
| SCRUM-1 | TC-SCRUM-1-008 | `TC-SCRUM-1-008.spec.ts` (skip, manual) |
| SCRUM-1 | TC-SCRUM-1-009 | `TC-SCRUM-1-009.spec.ts` (fixme) |
| SCRUM-1 | TC-SCRUM-1-010 | `TC-SCRUM-1-010.spec.ts` (fixme) |
