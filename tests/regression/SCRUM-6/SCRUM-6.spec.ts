import { test, expect } from '@playwright/test';
import { registerAndLogin } from '../fixtures/auth-flow';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-6 - Logout
// Combined regression suite: TC-SCRUM-6-001 through TC-SCRUM-6-004
// (previously one spec file per test case, merged into a single file)

test.describe('SCRUM-6 - Logout', () => {
  // Acceptance Criteria: AC1
  test('TC-SCRUM-6-001 - Logout ends the session and redirects to the login page @regression', async ({ page }) => {
    await registerAndLogin(page, 'logout-basic');
    const account = new AccountPage(page);
    await expect(account.loggedInAsLink).toBeVisible();

    await account.logout();

    await expect(page).toHaveURL(/\/login$/);
    await expect(account.loggedInAsLink).not.toBeVisible();
  });

  // Acceptance Criteria: AC2
  test('TC-SCRUM-6-002 - Back button after logout does not restore the authenticated header @regression', async ({ page }) => {
    await registerAndLogin(page, 'logout-back');
    const account = new AccountPage(page);
    await expect(account.loggedInAsLink).toBeVisible();

    await account.logout();
    await expect(page).toHaveURL(/\/login$/);

    await page.goBack();
    await page.waitForTimeout(300);

    await expect(account.loggedInAsLink).not.toBeVisible();
    await expect(account.logoutLink).not.toBeVisible();
  });

  // Acceptance Criteria: AC3
  test('TC-SCRUM-6-003 - Logout control is present on every authenticated page @regression', async ({ page }) => {
    await registerAndLogin(page, 'logout-everywhere');
    const account = new AccountPage(page);

    await page.goto('https://www.automationexercise.com/');
    await expect(account.logoutLink).toBeVisible();

    await page.goto('https://www.automationexercise.com/products');
    await expect(account.logoutLink).toBeVisible();

    await page.goto('https://www.automationexercise.com/view_cart');
    await expect(account.logoutLink).toBeVisible();
  });

  // Acceptance Criteria: AC4
  test('TC-SCRUM-6-004 - Logging out clears the cart @regression', async ({ page }) => {
    await registerAndLogin(page, 'logout-cart');
    const cart = new CartPage(page);
    const account = new AccountPage(page);

    await cart.addProductWithQuantity(1, 1);
    await cart.gotoCart();
    await expect(cart.cartRows).toHaveCount(1);

    await account.logout();
    await expect(page).toHaveURL(/\/login$/);

    await cart.gotoCart();
    await expect(cart.cartRows).toHaveCount(0);
  });
});
