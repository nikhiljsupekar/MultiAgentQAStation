import { test, expect } from '@playwright/test';
import { registerAndReachCheckout } from '../fixtures/checkout-flow';

// Jira Story: SCRUM-5
// Acceptance Criteria: AC4

test('TC-SCRUM-5-006 - Double-clicking Pay does not create two orders @regression', async ({ page }) => {
  const { checkout } = await registerAndReachCheckout(page, 'pay-dup');
  await checkout.placeOrder();
  await checkout.fillValidCard();

  await Promise.all([checkout.pay(), checkout.pay()]);
  await expect(checkout.orderPlacedHeading).toBeVisible();

  const url = page.url();
  const orderIdMatch = url.match(/payment_done\/(\d+)/);
  expect(orderIdMatch).not.toBeNull();

  // A second rapid click on an already-submitted form must not land on a
  // second, different order id - confirm the URL is stable after the
  // double-click resolves rather than continuing to change.
  await page.waitForTimeout(500);
  expect(page.url()).toBe(url);
});
