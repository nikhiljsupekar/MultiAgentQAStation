# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-1/SCRUM-1.spec.ts >> SCRUM-1 - User Login >> TC-SCRUM-1-002 - Password field masked by default @regression
- Location: tests/regression/SCRUM-1/SCRUM-1.spec.ts:40:7

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('input[data-qa="login-password"]')
Expected: "password"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 5000ms
  - waiting for locator('input[data-qa="login-password"]')

```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { SignupPage } from '../pages/SignupPage';
  3   | import { AccountPage } from '../pages/AccountPage';
  4   | import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';
  5   | 
  6   | // Jira Story: SCRUM-1 - User Login
  7   | // Combined regression suite: TC-SCRUM-1-001 through TC-SCRUM-1-009
  8   | // (previously one spec file per test case, merged into a single file)
  9   | 
  10  | test.describe('SCRUM-1 - User Login', () => {
  11  |   // Acceptance Criteria: AC1
  12  |   test('TC-SCRUM-1-001 - Valid login reaches the authenticated state @regression', async ({ page }) => {
  13  |     const email = uniqueEmail('login-basic');
  14  |     const signup = new SignupPage(page);
  15  |     const account = new AccountPage(page);
  16  | 
  17  |     // Provision a fresh account first (this target has no fixed demo
  18  |     // credentials), then log out and log back in via the actual login form -
  19  |     // this exercises the login flow itself, not registration's auto-login.
  20  |     await signup.goto();
  21  |     await page.waitForTimeout(800);
  22  |     await signup.startSignup(signupTestData.validName, email);
  23  |     await page.waitForTimeout(800);
  24  |     await signup.completeAccountInformation(signupTestData.password);
  25  |     await page.locator('a[data-qa="continue-button"]').click();
  26  |     await page.waitForTimeout(800);
  27  |     await account.logout();
  28  |     await page.waitForTimeout(800);
  29  | 
  30  |     await account.goto();
  31  |     await page.waitForTimeout(800);
  32  |     await account.login(email, signupTestData.password);
  33  |     await page.waitForTimeout(800);
  34  | 
  35  |     await expect(account.loggedInAsLink).toBeVisible();
  36  |     await page.waitForTimeout(800);
  37  |   });
  38  | 
  39  |   // Acceptance Criteria: AC5 (masking portion)
  40  |   test('TC-SCRUM-1-002 - Password field masked by default @regression', async ({ page }) => {
  41  |     const account = new AccountPage(page);
  42  |     await account.goto();
  43  |     await page.waitForTimeout(800);
  44  | 
> 45  |     await expect(account.passwordInput).toHaveAttribute('type', 'password');
      |                                         ^ Error: expect(locator).toHaveAttribute(expected) failed
  46  |     await page.waitForTimeout(800);
  47  |   });
  48  | 
  49  |   // Acceptance Criteria: AC5 (toggle portion)
  50  |   test.fixme(
  51  |     'TC-SCRUM-1-003 - Show/hide toggle reveals and re-masks password @regression',
  52  |     async () => {
  53  |       // Confirmed live: automationexercise.com's login form has no password
  54  |       // show/hide toggle at all - the same gap saucedemo.com had before this
  55  |       // story was retargeted. See qa-artifacts/SCRUM-1/02-test-cases.md.
  56  |     }
  57  |   );
  58  | 
  59  |   // Acceptance Criteria: AC2
  60  |   test('TC-SCRUM-1-004 - Login fails with error for incorrect password @regression', async ({ page }) => {
  61  |     const account = new AccountPage(page);
  62  |     await account.goto();
  63  |     await page.waitForTimeout(800);
  64  |     await account.login(signupTestData.alreadyRegisteredEmail, 'ThisIsDefinitelyWrong123!');
  65  |     await page.waitForTimeout(800);
  66  | 
  67  |     await expect(account.loginErrorMessage).toBeVisible();
  68  |     await expect(account.loggedInAsLink).not.toBeVisible();
  69  |     await page.waitForTimeout(800);
  70  |   });
  71  | 
  72  |   // Acceptance Criteria: AC3
  73  |   test('TC-SCRUM-1-005 - Login fails with error for unregistered email @regression', async ({ page }) => {
  74  |     const account = new AccountPage(page);
  75  |     await account.goto();
  76  |     await page.waitForTimeout(800);
  77  |     await account.login(uniqueEmail('never-registered'), 'AnyPassword123!');
  78  |     await page.waitForTimeout(800);
  79  | 
  80  |     // Confirmed live: identical error text to TC-SCRUM-1-004's wrong-password
  81  |     // case, not a distinct message - see qa-artifacts/SCRUM-1/02-test-cases.md.
  82  |     await expect(account.loginErrorMessage).toBeVisible();
  83  |     await expect(account.loggedInAsLink).not.toBeVisible();
  84  |     await page.waitForTimeout(800);
  85  |   });
  86  | 
  87  |   // Acceptance Criteria: Inferred (empty-field handling)
  88  |   test('TC-SCRUM-1-006 - Login blocked with empty email and/or password @regression', async ({ page }) => {
  89  |     const account = new AccountPage(page);
  90  | 
  91  |     await account.goto();
  92  |     await page.waitForTimeout(800);
  93  |     await account.loginButton.click();
  94  |     await page.waitForTimeout(800);
  95  |     await expect(account.loggedInAsLink).not.toBeVisible();
  96  | 
  97  |     await account.goto();
  98  |     await page.waitForTimeout(800);
  99  |     await account.emailInput.fill('test@test.com');
  100 |     await account.loginButton.click();
  101 |     await page.waitForTimeout(800);
  102 |     await expect(account.loggedInAsLink).not.toBeVisible();
  103 | 
  104 |     await account.goto();
  105 |     await page.waitForTimeout(800);
  106 |     await account.passwordInput.fill('SomePassword123!');
  107 |     await account.loginButton.click();
  108 |     await page.waitForTimeout(800);
  109 |     await expect(account.loggedInAsLink).not.toBeVisible();
  110 |   });
  111 | 
  112 |   // Acceptance Criteria: AC4 (boundary)
  113 |   test('TC-SCRUM-1-007 - Account is not locked below the failure threshold @regression', async ({ page }) => {
  114 |     const account = new AccountPage(page);
  115 | 
  116 |     for (let i = 0; i < 4; i++) {
  117 |       await account.goto();
  118 |       await account.login(signupTestData.alreadyRegisteredEmail, `WrongAttempt${i}!`);
  119 |       await expect(account.loginErrorMessage).toBeVisible();
  120 |       // No lockout mechanism exists on this target at all - this loop confirms
  121 |       // there is no premature lockout, but also that there is nothing to lock.
  122 |       await expect(page.getByText(/locked/i)).not.toBeVisible();
  123 |     }
  124 |   });
  125 | 
  126 |   // Acceptance Criteria: AC4
  127 |   test.skip(
  128 |     'TC-SCRUM-1-008 - Login succeeds after the 15-minute lockout period elapses @manual',
  129 |     async () => {
  130 |       // A real 15-minute wait is impractical to automate in CI. Moot on this
  131 |       // target regardless - there is no lockout mechanism to elapse from at
  132 |       // all (see TC-SCRUM-1-009). See qa-artifacts/SCRUM-1/02-test-cases.md.
  133 |     }
  134 |   );
  135 | 
  136 |   // Acceptance Criteria: AC4 (boundary)
  137 |   test('TC-SCRUM-1-009 - Account locks exactly at the 5th consecutive failed attempt @regression', async ({ page }) => {
  138 |     // Re-enabled as a real, executing assertion (not test.fixme()) to
  139 |     // re-verify AC4's literal threshold on this target, specifically because
  140 |     // the story was just retargeted from saucedemo.com. Expected to fail -
  141 |     // see qa-artifacts/SCRUM-1/02-test-cases.md and SCRUM-7.
  142 |     const account = new AccountPage(page);
  143 | 
  144 |     for (let i = 0; i < 5; i++) {
  145 |       await account.goto();
```