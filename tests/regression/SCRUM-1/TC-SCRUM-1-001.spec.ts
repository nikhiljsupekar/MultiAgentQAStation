import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { AccountPage } from '../pages/AccountPage';
import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC1

test('TC-SCRUM-1-001 - Valid login reaches the authenticated state @regression', async ({ page }) => {
  const email = uniqueEmail('login-basic');
  const signup = new SignupPage(page);
  const account = new AccountPage(page);

  // Provision a fresh account first (this target has no fixed demo
  // credentials), then log out and log back in via the actual login form -
  // this exercises the login flow itself, not registration's auto-login.
  await signup.goto();
  await signup.startSignup(signupTestData.validName, email);
  await signup.completeAccountInformation(signupTestData.password);
  await page.locator('a[data-qa="continue-button"]').click();
  await account.logout();

  await account.goto();
  await account.login(email, signupTestData.password);

  await expect(account.loggedInAsLink).toBeVisible();
});
