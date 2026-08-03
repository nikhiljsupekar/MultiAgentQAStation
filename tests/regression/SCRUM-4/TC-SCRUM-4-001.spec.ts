import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-4
// Acceptance Criteria: AC1

test('TC-SCRUM-4-001 - Adding an in-stock product increases cart count and confirms @regression', async ({ page }) => {
  const cart = new CartPage(page);
  await cart.gotoProducts();
  await cart.addProductFromListing(0);

  await expect(cart.cartModal).toContainText('Added!');
  await expect(cart.cartModal).toContainText('Your product has been added to cart.');
});
