import { test, expect } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';
import { signupTestData } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC4 (boundary)

test('TC-SCRUM-1-009 - Account locks exactly at the 5th consecutive failed attempt @regression', async ({ page }) => {
  // Re-enabled as a real, executing assertion (not test.fixme()) to
  // re-verify AC4's literal threshold on this target, specifically because
  // the story was just retargeted from saucedemo.com. Expected to fail -
  // see qa-artifacts/SCRUM-1/02-test-cases.md and SCRUM-7.
  const account = new AccountPage(page);

  for (let i = 0; i < 5; i++) {
    await account.goto();
    await account.login(signupTestData.alreadyRegisteredEmail, `WrongAttempt${i}!`);
  }

  await expect(page.getByText(/locked/i)).toBeVisible();
});
