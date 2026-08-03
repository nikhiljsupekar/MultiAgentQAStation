import { test, expect } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';
import { uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC3

test('TC-SCRUM-1-005 - Login fails with error for unregistered email @regression', async ({ page }) => {
  const account = new AccountPage(page);
  await account.goto();
  await account.login(uniqueEmail('never-registered'), 'AnyPassword123!');

  // Confirmed live: identical error text to TC-SCRUM-1-004's wrong-password
  // case, not a distinct message - see qa-artifacts/SCRUM-1/02-test-cases.md.
  await expect(account.loginErrorMessage).toBeVisible();
  await expect(account.loggedInAsLink).not.toBeVisible();
});
