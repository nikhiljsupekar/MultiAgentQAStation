import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testData } from '../fixtures/test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC4 (adapted)
//
// Note: saucedemo.com does not implement a dynamic "5 failed attempts locks
// for 15 minutes" policy. It ships a permanently-locked demo account
// (locked_out_user) instead. This test verifies the app blocks a known-locked
// account with correct credentials, which is the closest available proxy for
// AC4's intent - not a literal test of the threshold/duration described in
// the AC. See 03-test-generation-summary.md for the full mismatch note.

test('TC-SCRUM-1-007 - Login blocked for a locked-out account @regression', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(testData.lockedOutUsername, testData.validPassword);

  await expect(loginPage.errorMessage).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  await expect(page).not.toHaveURL(/inventory\.html/);
});
