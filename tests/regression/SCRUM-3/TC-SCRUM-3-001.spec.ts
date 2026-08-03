import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { AccountPage } from '../pages/AccountPage';
import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-3
// Acceptance Criteria: AC1 (name portion)

test('TC-SCRUM-3-001 - Authenticated user\'s name is shown after login @regression', async ({ page }) => {
  // automationexercise.com has no fixed demo account, so this test provisions
  // its own fresh account first, then verifies the resulting logged-in state.
  const signup = new SignupPage(page);
  const account = new AccountPage(page);

  await signup.goto();
  await signup.startSignup(signupTestData.validName, uniqueEmail('dashboard'));
  await signup.completeAccountInformation(signupTestData.password);
  await expect(signup.accountCreatedHeading).toBeVisible();

  await page.locator('a[data-qa="continue-button"]').click();

  await expect(account.loggedInAsLink).toBeVisible();
  await expect(account.loggedInAsLink).toContainText(signupTestData.validName);
});
