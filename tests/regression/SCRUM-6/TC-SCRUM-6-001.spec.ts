import { test, expect } from '@playwright/test';
import { registerAndLogin } from '../fixtures/auth-flow';
import { AccountPage } from '../pages/AccountPage';

// Jira Story: SCRUM-6
// Acceptance Criteria: AC1

test('TC-SCRUM-6-001 - Logout ends the session and redirects to the login page @regression', async ({ page }) => {
  await registerAndLogin(page, 'logout-basic');
  const account = new AccountPage(page);
  await expect(account.loggedInAsLink).toBeVisible();

  await account.logout();

  await expect(page).toHaveURL(/\/login$/);
  await expect(account.loggedInAsLink).not.toBeVisible();
});
