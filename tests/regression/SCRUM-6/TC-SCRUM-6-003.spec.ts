import { test, expect } from '@playwright/test';
import { registerAndLogin } from '../fixtures/auth-flow';
import { AccountPage } from '../pages/AccountPage';

// Jira Story: SCRUM-6
// Acceptance Criteria: AC3

test('TC-SCRUM-6-003 - Logout control is present on every authenticated page @regression', async ({ page }) => {
  await registerAndLogin(page, 'logout-everywhere');
  const account = new AccountPage(page);

  await page.goto('https://www.automationexercise.com/');
  await expect(account.logoutLink).toBeVisible();

  await page.goto('https://www.automationexercise.com/products');
  await expect(account.logoutLink).toBeVisible();

  await page.goto('https://www.automationexercise.com/view_cart');
  await expect(account.logoutLink).toBeVisible();
});
