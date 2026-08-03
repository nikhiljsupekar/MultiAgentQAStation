import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-4
// Acceptance Criteria: AC3 (extended - distinct products)

test('TC-SCRUM-4-006 - Multiple distinct products each get their own line item @regression', async ({ page }) => {
  const cart = new CartPage(page);
  await cart.addProductWithQuantity(1, 1);
  await cart.addProductWithQuantity(2, 1);

  await cart.gotoCart();
  await expect(cart.cartRows).toHaveCount(2);

  const names = await page.locator('.cart_description h4').allInnerTexts();
  expect(new Set(names).size).toBe(2);

  const qtys = await page.locator('.cart_quantity button').allInnerTexts();
  expect(qtys).toEqual(['1', '1']);
});
