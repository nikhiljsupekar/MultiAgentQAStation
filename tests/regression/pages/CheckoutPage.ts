import { Page, Locator } from '@playwright/test';

/**
 * Locators verified live against https://www.automationexercise.com/ —
 * covers /checkout (order review + "Place Order") and /payment (fake
 * gateway - confirmed no real card-network validation beyond HTML5
 * required-field checks). Confirmed live: paying lands on
 * /payment_done/<order-id> with an "ORDER PLACED!" confirmation.
 */
export class CheckoutPage {
  readonly page: Page;
  readonly placeOrderLink: Locator;
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payButton: Locator;
  readonly orderPlacedHeading: Locator;
  readonly totalAmountCells: Locator;

  constructor(page: Page) {
    this.page = page;
    this.placeOrderLink = page.locator('a:has-text("Place Order")');
    this.nameOnCardInput = page.locator('input[data-qa="name-on-card"]');
    this.cardNumberInput = page.locator('input[data-qa="card-number"]');
    this.cvcInput = page.locator('input[data-qa="cvc"]');
    this.expiryMonthInput = page.locator('input[data-qa="expiry-month"]');
    this.expiryYearInput = page.locator('input[data-qa="expiry-year"]');
    this.payButton = page.locator('button[data-qa="pay-button"]');
    this.orderPlacedHeading = page.getByText('ORDER PLACED!');
    this.totalAmountCells = page.locator('.cart_total_price');
  }

  async proceedToCheckout() {
    await this.page.locator('a:has-text("Proceed To Checkout")').click();
  }

  async placeOrder() {
    await this.placeOrderLink.click();
  }

  async fillValidCard() {
    await this.nameOnCardInput.fill('QA Station');
    await this.cardNumberInput.fill('4111111111111111');
    await this.cvcInput.fill('123');
    await this.expiryMonthInput.fill('12');
    await this.expiryYearInput.fill('2030');
  }

  async pay() {
    await this.payButton.click();
  }
}
