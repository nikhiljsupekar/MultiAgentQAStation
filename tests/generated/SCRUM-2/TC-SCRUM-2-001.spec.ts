import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-2
// Acceptance Criteria: AC1

test('TC-SCRUM-2-001 - Valid registration succeeds @smoke @regression', async ({ page }) => {
  const signup = new SignupPage(page);
  await signup.goto();
  await signup.startSignup(signupTestData.validName, uniqueEmail('happy'));
  await signup.completeAccountInformation(signupTestData.password);

  await expect(signup.accountCreatedHeading).toBeVisible();
  await expect(page).toHaveURL(/account_created/);
});
