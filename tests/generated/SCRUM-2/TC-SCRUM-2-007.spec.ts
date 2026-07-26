import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-2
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
