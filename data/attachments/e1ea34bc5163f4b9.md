# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-6/TC-SCRUM-6-002.spec.ts >> TC-SCRUM-6-002 - Back button after logout does not restore the authenticated header @regression
- Location: tests/regression/SCRUM-6/TC-SCRUM-6-002.spec.ts:8:5

# Error details

```
Error: expect(locator).not.toBeVisible() failed

Locator:  locator('a:has-text("Logged in as")')
Expected: not visible
Received: visible
Timeout:  5000ms

Call log:
  - Expect "not toBeVisible" with timeout 5000ms
  - waiting for locator('a:has-text("Logged in as")')
    14 × locator resolved to <a>…</a>
       - unexpected value "visible"

```

```yaml
- text:  Logged in as QA Station Test
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { registerAndLogin } from '../fixtures/auth-flow';
  3  | import { AccountPage } from '../pages/AccountPage';
  4  | 
  5  | // Jira Story: SCRUM-6
  6  | // Acceptance Criteria: AC2
  7  | 
  8  | test('TC-SCRUM-6-002 - Back button after logout does not restore the authenticated header @regression', async ({ page }) => {
  9  |   await registerAndLogin(page, 'logout-back');
  10 |   const account = new AccountPage(page);
  11 |   await expect(account.loggedInAsLink).toBeVisible();
  12 | 
  13 |   await account.logout();
  14 |   await expect(page).toHaveURL(/\/login$/);
  15 | 
  16 |   await page.goBack();
  17 |   await page.waitForTimeout(300);
  18 | 
> 19 |   await expect(account.loggedInAsLink).not.toBeVisible();
     |                                            ^ Error: expect(locator).not.toBeVisible() failed
  20 |   await expect(account.logoutLink).not.toBeVisible();
  21 | });
  22 | 
```