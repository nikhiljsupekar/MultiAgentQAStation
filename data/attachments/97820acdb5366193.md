# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: generated/SCRUM-1/TC-SCRUM-1-010.spec.ts >> TC-SCRUM-1-010 - Account locks exactly at the 5th consecutive failed attempt @regression
- Location: tests/generated/SCRUM-1/TC-SCRUM-1-010.spec.ts:15:5

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('[data-test="error"]')
Expected pattern: /locked/i
Received string:  "Epic sadface: Username and password do not match any user in this service"
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('[data-test="error"]')
    14 × locator resolved to <h3 data-test="error">…</h3>
       - unexpected value "Epic sadface: Username and password do not match any user in this service"

```

```yaml
- 'heading "Epic sadface: Username and password do not match any user in this service" [level=3]':
  - button
  - text: "Epic sadface: Username and password do not match any user in this service"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { LoginPage } from '../pages/LoginPage';
  3  | import { testData } from '../fixtures/test-data';
  4  | 
  5  | // Jira Story: SCRUM-1
  6  | // Acceptance Criteria: AC4 (boundary)
  7  | //
  8  | // Re-enabled (was test.fixme()) to verify the literal AC4 boundary: after 5
  9  | // consecutive failed attempts, the account should become locked with a
  10 | // lockout message. testData.validUsername ("standard_user") is not
  11 | // locked-out to begin with, so this exercises the real dynamic-lockout
  12 | // behavior described in the story, not the pre-locked demo account used by
  13 | // TC-SCRUM-1-007.
  14 | 
  15 | test('TC-SCRUM-1-010 - Account locks exactly at the 5th consecutive failed attempt @regression', async ({ page }) => {
  16 |   const loginPage = new LoginPage(page);
  17 | 
  18 |   for (let attempt = 1; attempt <= 5; attempt++) {
  19 |     await loginPage.goto();
  20 |     await loginPage.login(testData.validUsername, testData.wrongPassword);
  21 |     await expect(loginPage.errorMessage).toBeVisible();
  22 |   }
  23 | 
  24 |   // AC4: "After 5 failed attempts, the account is temporarily locked for 15 minutes."
> 25 |   await expect(loginPage.errorMessage).toContainText(/locked/i);
     |                                        ^ Error: expect(locator).toContainText(expected) failed
  26 | });
  27 | 
```