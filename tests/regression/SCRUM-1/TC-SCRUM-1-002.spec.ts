import { test, expect } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC5 (masking portion)

test('TC-SCRUM-1-002 - Password field masked by default @regression', async ({ page }) => {
  const account = new AccountPage(page);
  await account.goto();

  await expect(account.passwordInput).toHaveAttribute('type', 'password');
});
