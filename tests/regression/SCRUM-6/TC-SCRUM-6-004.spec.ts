import { test, expect } from '@playwright/test';
import { registerAndLogin } from '../fixtures/auth-flow';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-6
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
