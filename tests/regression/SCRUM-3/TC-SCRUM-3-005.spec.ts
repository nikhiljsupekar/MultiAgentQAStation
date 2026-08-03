import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { AccountPage } from '../pages/AccountPage';
import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-3
// Acceptance Criteria: AC3

test('TC-SCRUM-3-005 - Post-login page loads within 3 seconds @regression', async ({ page }) => {
  const signup = new SignupPage(page);
  const account = new AccountPage(page);

  await signup.goto();
  await signup.startSignup(signupTestData.validName, uniqueEmail('perf'));
  await signup.completeAccountInformation(signupTestData.password);
  await page.locator('a[data-qa="continue-button"]').click();
  await expect(account.loggedInAsLink).toBeVisible();

  // Approximated with Navigation Timing, not a dedicated performance tool -
  // an indicative check on a fresh navigation to the post-login home page,
  // not a certified performance benchmark. See qa-artifacts/SCRUM-3/02-test-cases.md.
  await page.goto('https://www.automationexercise.com/');
  const timing = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    return nav.loadEventEnd - nav.startTime;
  });

  expect(timing).toBeLessThan(3000);
});
