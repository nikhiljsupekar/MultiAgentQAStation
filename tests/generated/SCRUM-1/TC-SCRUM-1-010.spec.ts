import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testData } from '../fixtures/test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC4 (boundary)
//
// Re-enabled (was test.fixme()) to verify the literal AC4 boundary: after 5
// consecutive failed attempts, the account should become locked with a
// lockout message. testData.validUsername ("standard_user") is not
// locked-out to begin with, so this exercises the real dynamic-lockout
// behavior described in the story, not the pre-locked demo account used by
// TC-SCRUM-1-007.

test('TC-SCRUM-1-010 - Account locks exactly at the 5th consecutive failed attempt @regression', async ({ page }) => {
  const loginPage = new LoginPage(page);

  for (let attempt = 1; attempt <= 5; attempt++) {
    await loginPage.goto();
    await loginPage.login(testData.validUsername, testData.wrongPassword);
    await expect(loginPage.errorMessage).toBeVisible();
  }

  // AC4: "After 5 failed attempts, the account is temporarily locked for 15 minutes."
  await expect(loginPage.errorMessage).toContainText(/locked/i);
});
