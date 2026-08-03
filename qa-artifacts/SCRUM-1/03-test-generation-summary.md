# Test Generation Summary — SCRUM-1 (Re-run, retargeted)

_Produced by: Test Generator Agent (`.claude/agents/test-generator.md`)_
_Input: `02-test-cases.md`_
_Supersedes the saucedemo.com-targeted run — retargeted to automationexercise.com to unify the whole backlog on one target, per user request._

## Target Application

**https://www.automationexercise.com/** — same target as SCRUM-2 through SCRUM-6. `playwright.config.ts`'s default `baseURL` changed from `https://www.saucedemo.com` to `https://www.automationexercise.com`, since no story targets saucedemo.com any longer.

## Retired Files

- `tests/generated/pages/LoginPage.ts` — deleted (saucedemo-specific locators, no longer referenced).
- `tests/generated/fixtures/test-data.ts` — deleted (saucedemo's public practice credentials, no longer referenced).

## Reused Files (from SCRUM-3–6)

- `tests/generated/pages/AccountPage.ts` — login, "Logged in as" header state, logout, error message.
- `tests/generated/pages/SignupPage.ts` / `tests/generated/fixtures/signup-test-data.ts` — account provisioning; also reused `test@test.com`, the already-registered shared account used in SCRUM-2's duplicate-email case, for the negative login cases.

## Generated Files

- `tests/generated/SCRUM-1/TC-SCRUM-1-001.spec.ts` — executing (`@smoke @regression`)
- `tests/generated/SCRUM-1/TC-SCRUM-1-002.spec.ts` — executing (`@regression`)
- `tests/generated/SCRUM-1/TC-SCRUM-1-004.spec.ts` — executing (`@regression`)
- `tests/generated/SCRUM-1/TC-SCRUM-1-005.spec.ts` — executing (`@regression`)
- `tests/generated/SCRUM-1/TC-SCRUM-1-006.spec.ts` — executing (`@regression`)
- `tests/generated/SCRUM-1/TC-SCRUM-1-007.spec.ts` — executing (`@regression`)
- `tests/generated/SCRUM-1/TC-SCRUM-1-009.spec.ts` — executing (`@regression`), **expected to fail** — re-verifying AC4's literal threshold on the new target
- `tests/generated/SCRUM-1/TC-SCRUM-1-003.spec.ts` — `test.fixme()`, blocked (no toggle exists)
- `tests/generated/SCRUM-1/TC-SCRUM-1-008.spec.ts` — `test.skip()`, manual (impractical real-time wait, also moot — no lockout to elapse from)

## Target/AC Mismatches Confirmed by Live Inspection

- Retargeting does **not** resolve SCRUM-1's known gaps: AC2/AC3 still resolve to one identical generic error, `"Your email or password is incorrect!"` (confirmed live). AC4 still has no working lockout at all.
- **Net regression vs. saucedemo.com:** that target had a permanently-locked demo account (`locked_out_user`) usable as a partial proxy for lockout-adjacent testing. automationexercise.com has no equivalent account at all — there is nothing to substitute.
- Password masking (AC5) is real; the show/hide toggle is not, same as before.

## Automation Limitations

None beyond the AC3/AC4/AC5 target gaps already documented in `02-test-cases.md`.

## Jira Story to Test Case Mapping

SCRUM-1 → TC-SCRUM-1-001 through TC-SCRUM-1-009 (see `02-test-cases.md` Coverage Mapping).
