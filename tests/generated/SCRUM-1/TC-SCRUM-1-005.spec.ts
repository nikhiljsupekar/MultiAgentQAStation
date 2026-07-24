import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testData } from '../fixtures/test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC3
//
// Note: saucedemo.com shows the exact same generic error for "wrong
// password" and "unregistered username" - it does not distinguish them the
// way the Jira AC implies (AC2 vs AC3 read as if they show different
// messages). Flagged as a target-app mismatch in 03-test-generation-summary.md.

test('TC-SCRUM-1-005 - Login fails with unregistered username @regression', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(testData.unregisteredUsername, testData.wrongPassword);

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Username and password do not match any user in this service'
  );
  await expect(page).not.toHaveURL(/inventory\.html/);
});
