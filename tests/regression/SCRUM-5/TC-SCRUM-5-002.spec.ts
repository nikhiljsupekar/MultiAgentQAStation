import { test, expect } from '@playwright/test';
import { registerAndReachCheckout } from '../fixtures/checkout-flow';

// Jira Story: SCRUM-5
// Acceptance Criteria: AC2 (required-field validation)

test('TC-SCRUM-5-002 - Empty required payment fields are blocked @regression', async ({ page }) => {
  const { checkout } = await registerAndReachCheckout(page, 'pay-empty');
  await checkout.placeOrder();

  await checkout.pay();

  await expect(checkout.orderPlacedHeading).not.toBeVisible();
  await expect(page).toHaveURL(/\/payment$/);
});
