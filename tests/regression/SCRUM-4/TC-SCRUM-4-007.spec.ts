import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-4
// Acceptance Criteria: AC1 (boundary - minimum quantity)

test('TC-SCRUM-4-007 - Adding a product with the minimum valid quantity (1) succeeds @regression', async ({ page }) => {
  const cart = new CartPage(page);
  await page.goto('https://www.automationexercise.com/product_details/1');
  await expect(page.locator('#quantity')).toHaveValue('1');
  await page.locator('button.cart').click();
  await cart.cartModal.waitFor({ state: 'visible' });

  await cart.gotoCart();
  await expect(cart.cartRows).toHaveCount(1);
  await expect.poll(() => cart.quantityOnRow(0)).toBe('1');
});
