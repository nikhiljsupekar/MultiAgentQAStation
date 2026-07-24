import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testData } from '../fixtures/test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC1

test('TC-SCRUM-1-001 - Valid login redirects to dashboard @smoke @regression', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(testData.validUsername, testData.validPassword);

  await expect(page).toHaveURL(/inventory\.html/);
});
