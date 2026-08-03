import { test, expect } from '@playwright/test';
import { registerAndReachCheckout } from '../fixtures/checkout-flow';

// Jira Story: SCRUM-5
// Acceptance Criteria: AC1

test('TC-SCRUM-5-001 - Valid card completes payment and shows confirmation @regression', async ({ page }) => {
  const { checkout } = await registerAndReachCheckout(page, 'pay-ok');
  await checkout.placeOrder();
  await checkout.fillValidCard();
  await checkout.pay();

  await expect(checkout.orderPlacedHeading).toBeVisible();
  await expect(page).toHaveURL(/payment_done/);
});
