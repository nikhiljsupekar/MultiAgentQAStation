import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC5

test('TC-SCRUM-1-002 - Password field is masked by default @regression', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();

  await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
});
