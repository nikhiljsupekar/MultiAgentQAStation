import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';
import { signupTestData, uniqueEmail } from '../fixtures/signup-test-data';

// Jira Story: SCRUM-3 - Post-Login Dashboard
// Combined regression suite: TC-SCRUM-3-001 through TC-SCRUM-3-008
// (previously one spec file per test case, merged into a single file)

test.describe('SCRUM-3 - Post-Login Dashboard', () => {
  // Acceptance Criteria: AC1 (name portion)
  test('TC-SCRUM-3-001 - Authenticated user\'s name is shown after login @regression', async ({ page }) => {
    // automationexercise.com has no fixed demo account, so this test provisions
    // its own fresh account first, then verifies the resulting logged-in state.
    const signup = new SignupPage(page);
    const account = new AccountPage(page);

    await signup.goto();
    await signup.startSignup(signupTestData.validName, uniqueEmail('dashboard'));
    await signup.completeAccountInformation(signupTestData.password);
    await expect(signup.accountCreatedHeading).toBeVisible();

    await page.locator('a[data-qa="continue-button"]').click();

    await expect(account.loggedInAsLink).toBeVisible();
    await expect(account.loggedInAsLink).toContainText(signupTestData.validName);
  });

  // Acceptance Criteria: AC1 (orders portion)
  test.fixme(
    'TC-SCRUM-3-002 - Recent orders (last 5) are displayed when order history exists @regression',
    async () => {
      // automationexercise.com has no dedicated order-history/dashboard page,
      // and no order can exist yet without a working checkout flow (SCRUM-5,
      // not yet automated at the time this was written). Revisit once SCRUM-5
      // exists and a real account-dashboard target is confirmed.
    }
  );

  // Acceptance Criteria: AC2
  test.fixme(
    'TC-SCRUM-3-003 - Empty-state message shown when the user has no orders @regression',
    async () => {
      // No order-history UI exists on the current target at all, so there is
      // nothing to assert an empty-state against. See qa-artifacts/SCRUM-3/02-test-cases.md.
    }
  );

  // Acceptance Criteria: AC1 (balance/points portion)
  test.fixme(
    'TC-SCRUM-3-004 - Account balance/points displayed if applicable @regression',
    async () => {
      // Confirmed live: automationexercise.com has no balance/points/loyalty
      // concept at all. AC1's "if applicable" condition does not hold on this
      // target - not an application defect, just a feature that doesn't exist here.
    }
  );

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

  // Acceptance Criteria: AC4
  test('TC-SCRUM-3-006 - Unauthenticated checkout attempt is gated behind login @regression', async ({ page }) => {
    // No dedicated /dashboard URL exists on this target to hit directly, so
    // this uses the closest verifiable equivalent: an unauthenticated user
    // is blocked from checkout and prompted to register/log in first. See
    // qa-artifacts/SCRUM-3/02-test-cases.md for the full reasoning.
    const cart = new CartPage(page);
    await cart.gotoProducts();
    await cart.addProductFromListing(0);
    await cart.cartModalViewCartLink.click();

    await cart.proceedToCheckoutButton.click();

    await expect(cart.checkoutLoginPrompt).toBeVisible();
    await expect(page).not.toHaveURL(/\/checkout/);
  });

  // Acceptance Criteria: AC4 (extended)
  test.fixme(
    'TC-SCRUM-3-007 - Mid-session expiry still enforces the authentication gate @regression',
    async () => {
      // The current target's session-expiry/timeout window is undocumented -
      // needs confirmation before automating a specific wait/invalidation
      // window. See qa-artifacts/SCRUM-3/02-test-cases.md.
    }
  );

  // Acceptance Criteria: AC1 (boundary on "last 5")
  test.fixme(
    'TC-SCRUM-3-008 - Exactly 5 most-recent orders shown, older orders excluded @regression',
    async () => {
      // Same blockers as TC-SCRUM-3-002: no order-history UI on this target,
      // and no checkout flow yet to generate 6 real orders to test the
      // boundary against. See qa-artifacts/SCRUM-3/02-test-cases.md.
    }
  );
});
