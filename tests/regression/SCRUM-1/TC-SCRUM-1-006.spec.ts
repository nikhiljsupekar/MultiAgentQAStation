import { test, expect } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';

// Jira Story: SCRUM-1
// Acceptance Criteria: Inferred (empty-field handling)

test('TC-SCRUM-1-006 - Login blocked with empty email and/or password @regression', async ({ page }) => {
  const account = new AccountPage(page);

  await account.goto();
  await account.loginButton.click();
  await expect(account.loggedInAsLink).not.toBeVisible();

  await account.goto();
  await account.emailInput.fill('test@test.com');
  await account.loginButton.click();
  await expect(account.loggedInAsLink).not.toBeVisible();

  await account.goto();
  await account.passwordInput.fill('SomePassword123!');
  await account.loginButton.click();
  await expect(account.loggedInAsLink).not.toBeVisible();
});
