import { test, expect } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';
import { signupTestData } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC2

test('TC-SCRUM-1-004 - Login fails with error for incorrect password @regression', async ({ page }) => {
  const account = new AccountPage(page);
  await account.goto();
  await account.login(signupTestData.alreadyRegisteredEmail, 'ThisIsDefinitelyWrong123!');

  await expect(account.loginErrorMessage).toBeVisible();
  await expect(account.loggedInAsLink).not.toBeVisible();
});
