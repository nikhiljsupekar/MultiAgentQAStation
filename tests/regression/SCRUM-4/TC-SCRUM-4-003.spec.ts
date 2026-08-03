import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-4
// Acceptance Criteria: AC3

test('TC-SCRUM-4-003 - Adding the same product twice increments quantity, not a duplicate row @regression', async ({ page }) => {
  const cart = new CartPage(page);
  await cart.addProductWithQuantity(1, 1);
  await cart.addProductWithQuantity(1, 1);

  await cart.gotoCart();
  await expect(cart.cartRows).toHaveCount(1);
  await expect.poll(() => cart.quantityOnRow(0)).toBe('2');
});
