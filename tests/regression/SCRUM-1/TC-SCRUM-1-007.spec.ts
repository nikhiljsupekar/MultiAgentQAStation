import { test, expect } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';
import { signupTestData } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC4 (boundary)

test('TC-SCRUM-1-007 - Account is not locked below the failure threshold @regression', async ({ page }) => {
  const account = new AccountPage(page);

  for (let i = 0; i < 4; i++) {
    await account.goto();
    await account.login(signupTestData.alreadyRegisteredEmail, `WrongAttempt${i}!`);
    await expect(account.loginErrorMessage).toBeVisible();
    // No lockout mechanism exists on this target at all - this loop confirms
    // there is no premature lockout, but also that there is nothing to lock.
    await expect(page.getByText(/locked/i)).not.toBeVisible();
  }
});
