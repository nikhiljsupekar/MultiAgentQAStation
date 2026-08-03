import { test, expect } from '@playwright/test';
import { registerAndLogin } from '../fixtures/auth-flow';
import { AccountPage } from '../pages/AccountPage';

// Jira Story: SCRUM-6
// Acceptance Criteria: AC2

test('TC-SCRUM-6-002 - Back button after logout does not restore the authenticated header @regression', async ({ page }) => {
  await registerAndLogin(page, 'logout-back');
  const account = new AccountPage(page);
  await expect(account.loggedInAsLink).toBeVisible();

  await account.logout();
  await expect(page).toHaveURL(/\/login$/);

  await page.goBack();
  await page.waitForTimeout(300);

  await expect(account.loggedInAsLink).not.toBeVisible();
  await expect(account.logoutLink).not.toBeVisible();
});
