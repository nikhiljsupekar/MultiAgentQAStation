import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-3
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
