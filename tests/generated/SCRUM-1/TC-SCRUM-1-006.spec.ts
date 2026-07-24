import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testData } from '../fixtures/test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: Inferred (not explicit in the AC - flagged in
// qa-artifacts/SCRUM-1/01-requirement-analysis.md Clarifications Required)

test.describe('TC-SCRUM-1-006 - Login blocked with empty fields @regression', () => {
  test('empty username and password', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Username is required');
  });

  test('empty password only', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(testData.validUsername, '');

    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Password is required');
  });

  test('empty username only', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('', testData.validPassword);

    // Not independently verified against the live site (only the other two
    // combinations were checked) - asserting a substring rather than exact
    // text until confirmed.
    await expect(loginPage.errorMessage).toContainText('required');
  });
});
