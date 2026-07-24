import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testData } from '../fixtures/test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC2

test('TC-SCRUM-1-004 - Login fails with incorrect password @regression', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(testData.validUsername, testData.wrongPassword);

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Username and password do not match any user in this service'
  );
  await expect(page).not.toHaveURL(/inventory\.html/);
});
