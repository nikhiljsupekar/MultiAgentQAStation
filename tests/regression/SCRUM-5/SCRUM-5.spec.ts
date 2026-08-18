import { test, expect } from '@playwright/test';
import { registerAndReachCheckout } from '../fixtures/checkout-flow';

// Jira Story: SCRUM-5 - Checkout & Payment
// Combined regression suite: TC-SCRUM-5-001 through TC-SCRUM-5-007
// (previously one spec file per test case, merged into a single file)

test.describe('SCRUM-5 - Checkout & Payment', () => {
  // Acceptance Criteria: AC1
  test('TC-SCRUM-5-001 - Valid card completes payment and shows confirmation @regression', async ({ page }) => {
    const { checkout } = await registerAndReachCheckout(page, 'pay-ok');
    await checkout.placeOrder();
    await checkout.fillValidCard();
    await checkout.pay();

    await expect(checkout.orderPlacedHeading).toBeVisible();
    await expect(page).toHaveURL(/payment_done/);
  });

  // Acceptance Criteria: AC2 (required-field validation)
  test('TC-SCRUM-5-002 - Empty required payment fields are blocked @regression', async ({ page }) => {
    const { checkout } = await registerAndReachCheckout(page, 'pay-empty');
    await checkout.placeOrder();

    await checkout.pay();

    await expect(checkout.orderPlacedHeading).not.toBeVisible();
    await expect(page).toHaveURL(/\/payment$/);
  });

  // Acceptance Criteria: AC2 (decline-logic portion)
  test.fixme(
    'TC-SCRUM-5-003 - Declined/invalid card (wrong CVV format, expired date) fails gracefully @regression',
    async () => {
      // Confirmed live: this is a fake payment gateway with no real
      // card-network validation behind it - a syntactically well-formed but
      // fake card always succeeds. There is no real decline path to test.
      // See qa-artifacts/SCRUM-5/02-test-cases.md.
    }
  );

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

  // Acceptance Criteria: AC3 (tax/shipping portion)
  test.fixme(
    'TC-SCRUM-5-005 - Cart total\'s tax and shipping breakdown is displayed @regression',
    async () => {
      // Confirmed live: this target shows only a single "Total Amount" per
      // line item with no separate tax or shipping breakdown anywhere in the
      // checkout flow. See qa-artifacts/SCRUM-5/02-test-cases.md.
    }
  );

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

  // Acceptance Criteria: AC5
  test.fixme(
    'TC-SCRUM-5-007 - Payment page times out after 10 minutes of inactivity @regression',
    async () => {
      // A real 10-minute wait is impractical in a normal CI run - the same
      // class of gap as SCRUM-1's 15-minute lockout wait (TC-SCRUM-1-008).
      // Recommend manual/scheduled verification. See qa-artifacts/SCRUM-5/02-test-cases.md.
    }
  );
});
