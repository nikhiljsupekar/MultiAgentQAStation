import { test, expect } from '@playwright/test';
import { registerAndReachCheckout } from '../fixtures/checkout-flow';

// Jira Story: SCRUM-5
// Acceptance Criteria: AC3 (total portion)

test('TC-SCRUM-5-004 - Cart total is correctly summed and displayed before payment @regression', async ({ page }) => {
  const { checkout } = await registerAndReachCheckout(page, 'pay-total', 1, 2);

  // Prices are formatted "Rs. 500" - the "Rs." abbreviation's own period
  // was previously surviving a [^\d.] strip and corrupting the parse
  // (e.g. "Rs. 500" -> ".500" -> 0.5). This catalog has no cents, so
  // stripping to digits-only is the correct, robust parse.
  const priceText = await page.locator('.cart_price p').first().innerText();
  const unitPrice = Number(priceText.replace(/\D/g, ''));
  const totalText = await checkout.totalAmountCells.first().innerText();
  const lineTotal = Number(totalText.replace(/\D/g, ''));

  expect(lineTotal).toBe(unitPrice * 2);
});
