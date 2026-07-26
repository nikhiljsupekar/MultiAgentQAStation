import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { signupTestData } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-2
// Acceptance Criteria: AC4

test('TC-SCRUM-2-005 - Invalid email format blocked @regression', async ({ page }) => {
  const signup = new SignupPage(page);
  await signup.goto();
  await signup.startSignup(signupTestData.validName, signupTestData.malformedEmail);

  // The email field is a native type="email" input - browser-level validation
  // blocks submission before it reaches the server, so the page never navigates.
  const isValid = await signup.emailInput.evaluate((el: HTMLInputElement) => el.checkValidity());
  expect(isValid).toBe(false);
  await expect(page).toHaveURL(/login/);
});
