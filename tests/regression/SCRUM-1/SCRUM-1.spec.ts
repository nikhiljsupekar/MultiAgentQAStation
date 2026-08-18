import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { AccountPage } from '../pages/AccountPage';
import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-1 - User Login
// Combined regression suite: TC-SCRUM-1-001 through TC-SCRUM-1-009
// (previously one spec file per test case, merged into a single file)

test.describe('SCRUM-1 - User Login', () => {
  // Acceptance Criteria: AC1
  test('TC-SCRUM-1-001 - Valid login reaches the authenticated state @regression', async ({ page }) => {
    const email = uniqueEmail('login-basic');
    const signup = new SignupPage(page);
    const account = new AccountPage(page);

    // Provision a fresh account first (this target has no fixed demo
    // credentials), then log out and log back in via the actual login form -
    // this exercises the login flow itself, not registration's auto-login.
    await signup.goto();
    await page.waitForTimeout(800);
    await signup.startSignup(signupTestData.validName, email);
    await page.waitForTimeout(800);
    await signup.completeAccountInformation(signupTestData.password);
    await page.locator('a[data-qa="continue-button"]').click();
    await page.waitForTimeout(800);
    await account.logout();
    await page.waitForTimeout(800);

    await account.goto();
    await page.waitForTimeout(800);
    await account.login(email, signupTestData.password);
    await page.waitForTimeout(800);

    await expect(account.loggedInAsLink).toBeVisible();
    await page.waitForTimeout(800);
  });

  // Acceptance Criteria: AC5 (masking portion)
  test('TC-SCRUM-1-002 - Password field masked by default @regression', async ({ page }) => {
    const account = new AccountPage(page);
    await account.goto();
    await page.waitForTimeout(800);

    await expect(account.passwordInput).toHaveAttribute('type', 'password');
    await page.waitForTimeout(800);
  });

  // Acceptance Criteria: AC5 (toggle portion)
  test.fixme(
    'TC-SCRUM-1-003 - Show/hide toggle reveals and re-masks password @regression',
    async () => {
      // Confirmed live: automationexercise.com's login form has no password
      // show/hide toggle at all - the same gap saucedemo.com had before this
      // story was retargeted. See qa-artifacts/SCRUM-1/02-test-cases.md.
    }
  );

  // Acceptance Criteria: AC2
  test('TC-SCRUM-1-004 - Login fails with error for incorrect password @regression', async ({ page }) => {
    const account = new AccountPage(page);
    await account.goto();
    await page.waitForTimeout(800);
    await account.login(signupTestData.alreadyRegisteredEmail, 'ThisIsDefinitelyWrong123!');
    await page.waitForTimeout(800);

    await expect(account.loginErrorMessage).toBeVisible();
    await expect(account.loggedInAsLink).not.toBeVisible();
    await page.waitForTimeout(800);
  });

  // Acceptance Criteria: AC3
  test('TC-SCRUM-1-005 - Login fails with error for unregistered email @regression', async ({ page }) => {
    const account = new AccountPage(page);
    await account.goto();
    await page.waitForTimeout(800);
    await account.login(uniqueEmail('never-registered'), 'AnyPassword123!');
    await page.waitForTimeout(800);

    // Confirmed live: identical error text to TC-SCRUM-1-004's wrong-password
    // case, not a distinct message - see qa-artifacts/SCRUM-1/02-test-cases.md.
    await expect(account.loginErrorMessage).toBeVisible();
    await expect(account.loggedInAsLink).not.toBeVisible();
    await page.waitForTimeout(800);
  });

  // Acceptance Criteria: Inferred (empty-field handling)
  test('TC-SCRUM-1-006 - Login blocked with empty email and/or password @regression', async ({ page }) => {
    const account = new AccountPage(page);

    await account.goto();
    await page.waitForTimeout(800);
    await account.loginButton.click();
    await page.waitForTimeout(800);
    await expect(account.loggedInAsLink).not.toBeVisible();

    await account.goto();
    await page.waitForTimeout(800);
    await account.emailInput.fill('test@test.com');
    await account.loginButton.click();
    await page.waitForTimeout(800);
    await expect(account.loggedInAsLink).not.toBeVisible();

    await account.goto();
    await page.waitForTimeout(800);
    await account.passwordInput.fill('SomePassword123!');
    await account.loginButton.click();
    await page.waitForTimeout(800);
    await expect(account.loggedInAsLink).not.toBeVisible();
  });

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

  // Acceptance Criteria: AC4
  test.skip(
    'TC-SCRUM-1-008 - Login succeeds after the 15-minute lockout period elapses @manual',
    async () => {
      // A real 15-minute wait is impractical to automate in CI. Moot on this
      // target regardless - there is no lockout mechanism to elapse from at
      // all (see TC-SCRUM-1-009). See qa-artifacts/SCRUM-1/02-test-cases.md.
    }
  );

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
});
