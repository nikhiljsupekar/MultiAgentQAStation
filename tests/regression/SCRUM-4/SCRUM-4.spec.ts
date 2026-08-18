import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

// Jira Story: SCRUM-4 - Add to Cart
// Combined regression suite: TC-SCRUM-4-001 through TC-SCRUM-4-007
// (previously one spec file per test case, merged into a single file)

test.describe('SCRUM-4 - Add to Cart', () => {
  // Acceptance Criteria: AC1
  test('TC-SCRUM-4-001 - Adding an in-stock product increases cart count and confirms @regression', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.gotoProducts();
    await cart.addProductFromListing(0);

    await expect(cart.cartModal).toContainText('Added!');
    await expect(cart.cartModal).toContainText('Your product has been added to cart.');
  });

  // Acceptance Criteria: AC2
  test.fixme(
    'TC-SCRUM-4-002 - Attempting to add an out-of-stock product is blocked @regression',
    async () => {
      // Confirmed live: every product in automationexercise.com's catalog is
      // always "In Stock" - there is no out-of-stock product to exercise this
      // case against. See qa-artifacts/SCRUM-4/02-test-cases.md.
    }
  );

  // Acceptance Criteria: AC3
  test('TC-SCRUM-4-003 - Adding the same product twice increments quantity, not a duplicate row @regression', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.addProductWithQuantity(1, 1);
    await cart.addProductWithQuantity(1, 1);

    await cart.gotoCart();
    await expect(cart.cartRows).toHaveCount(1);
    await expect.poll(() => cart.quantityOnRow(0)).toBe('2');
  });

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

  // Acceptance Criteria: AC5
  test.fixme(
    'TC-SCRUM-4-005 - Requesting more than available stock is capped with a validation error @regression',
    async () => {
      // No stock ceiling is exposed anywhere in this target's UI - the
      // quantity field has no visible max, so there is no known limit to test
      // the cap against. See qa-artifacts/SCRUM-4/02-test-cases.md.
    }
  );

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
});
