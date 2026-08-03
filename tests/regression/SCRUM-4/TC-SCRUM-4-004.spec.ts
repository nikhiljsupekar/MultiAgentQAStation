import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-4
// Acceptance Criteria: AC4

test('TC-SCRUM-4-004 - Cart persists across page navigation within the session @regression', async ({ page }) => {
  const cart = new CartPage(page);
  await cart.gotoProducts();
  await cart.addProductFromListing(0);
  await cart.cartModalContinueShoppingButton.click();

  await page.goto('https://www.automationexercise.com/');
  await cart.gotoProducts();

  await cart.gotoCart();
  await expect(cart.cartRows).toHaveCount(1);
});
