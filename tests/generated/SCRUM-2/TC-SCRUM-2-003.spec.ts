import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { signupTestData } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-2
// Acceptance Criteria: AC2

test('TC-SCRUM-2-003 - Registration fails when email already in use @regression', async ({ page }) => {
  const signup = new SignupPage(page);
  await signup.goto();
  await signup.startSignup(signupTestData.validName, signupTestData.alreadyRegisteredEmail);

  await expect(signup.errorMessage).toBeVisible();
  // Confirmed live: the "already exists" response stays on /signup, not /login.
  await expect(page).toHaveURL(/signup/);
});
