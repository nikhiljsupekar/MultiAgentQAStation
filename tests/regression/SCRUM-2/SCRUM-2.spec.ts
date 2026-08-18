import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-2 - User Registration
// Combined regression suite: TC-SCRUM-2-001 through TC-SCRUM-2-011
// (previously one spec file per test case, merged into a single file)

test.describe('SCRUM-2 - User Registration', () => {
  // Acceptance Criteria: AC1
  test('TC-SCRUM-2-001 - Valid registration succeeds @regression', async ({ page }) => {
    const signup = new SignupPage(page);
    await signup.goto();
    await signup.startSignup(signupTestData.validName, uniqueEmail('happy'));
    await signup.completeAccountInformation(signupTestData.password);

    await expect(signup.accountCreatedHeading).toBeVisible();
    await expect(page).toHaveURL(/account_created/);
  });

  // Acceptance Criteria: AC5
  test.fixme(
    'TC-SCRUM-2-002 - Terms & Conditions checked enables Sign Up @regression',
    async () => {
      // Confirmed live: automationexercise.com's account form has no Terms &
      // Conditions checkbox at all (only "newsletter" and "optin" opt-ins,
      // neither of which gates the Create Account button). This AC does not
      // correspond to any real feature on this target — raise back on
      // SCRUM-2 rather than un-skipping.
    }
  );

  // Acceptance Criteria: AC2
  test('TC-SCRUM-2-003 - Registration fails when email already in use @regression', async ({ page }) => {
    const signup = new SignupPage(page);
    await signup.goto();
    await signup.startSignup(signupTestData.validName, signupTestData.alreadyRegisteredEmail);

    await expect(signup.errorMessage).toBeVisible();
    // Confirmed live: the "already exists" response stays on /signup, not /login.
    await expect(page).toHaveURL(/signup/);
  });

  // Acceptance Criteria: AC3
  test.fixme(
    'TC-SCRUM-2-004 - Registration fails when password confirmation does not match @regression',
    async () => {
      // Confirmed live: automationexercise.com's account form has exactly one
      // password field, no confirmation field. This AC does not correspond to
      // any real feature on this target — raise back on SCRUM-2 rather than
      // un-skipping.
    }
  );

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

  // Acceptance Criteria: AC5
  test.fixme(
    'TC-SCRUM-2-006 - Sign Up disabled when T&C unchecked @regression',
    async () => {
      // Same reason as TC-SCRUM-2-002: no Terms & Conditions checkbox exists
      // on this target at all.
    }
  );

  // Acceptance Criteria: Inferred (not explicit in the AC - flagged in
  // qa-artifacts/SCRUM-2/01-requirement-analysis.md Clarifications Required)
  test.describe('TC-SCRUM-2-007 - Registration blocked with empty required fields @regression', () => {
    test('empty name', async ({ page }) => {
      const signup = new SignupPage(page);
      await signup.goto();
      await signup.startSignup('', uniqueEmail('emptyname'));

      const isValid = await signup.nameInput.evaluate((el: HTMLInputElement) => el.checkValidity());
      expect(isValid).toBe(false);
      await expect(page).toHaveURL(/login/);
    });

    test('empty email', async ({ page }) => {
      const signup = new SignupPage(page);
      await signup.goto();
      await signup.startSignup('QA Station Test', '');

      const isValid = await signup.emailInput.evaluate((el: HTMLInputElement) => el.checkValidity());
      expect(isValid).toBe(false);
      await expect(page).toHaveURL(/login/);
    });
  });

  // Acceptance Criteria: AC1 (email-delivery half)
  test.skip(
    'TC-SCRUM-2-008 - Confirmation email is sent after successful registration @manual',
    async () => {
      // Not automated: this project has no mailbox-access or email-testing
      // tooling. Verify manually, or automate only if a disposable-inbox
      // service is added. See qa-artifacts/SCRUM-2/02-test-cases.md Coverage Gaps.
    }
  );

  // Acceptance Criteria: AC1 (boundary)
  test.fixme(
    'TC-SCRUM-2-009 - Password below minimum length rejected @regression',
    async () => {
      // Confirmed live: a 1-character password with no digit or special
      // character was accepted ("ACCOUNT CREATED!") - this target enforces no
      // password-complexity policy at all, so there is no boundary to test.
    }
  );

  // Acceptance Criteria: AC1 (boundary)
  test.fixme(
    'TC-SCRUM-2-010 - Password missing required number or special character rejected @regression',
    async () => {
      // Same reason as TC-SCRUM-2-009 - no password-complexity policy exists
      // on this target to test against.
    }
  );

  // Acceptance Criteria: AC1 (boundary)
  test.fixme(
    'TC-SCRUM-2-011 - Password exactly at minimum valid composition accepted @regression',
    async () => {
      // Not a meaningful test on this target: since no password policy is
      // enforced at all, "registration succeeds with a minimally-compliant
      // password" would pass for reasons unrelated to the policy being
      // verified (any password succeeds). Asserting it anyway would fabricate
      // coverage for a boundary that does not exist here.
    }
  );
});
