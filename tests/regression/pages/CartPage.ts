import { Page, Locator } from '@playwright/test';

/**
 * Locators verified live against https://www.automationexercise.com/ —
 * shared by SCRUM-3 (checkout-gate proxy for the auth redirect), SCRUM-4
 * (add-to-cart behavior), and SCRUM-5 (checkout entry point).
 *
 * Confirmed by live inspection: every listed product is always "In Stock"
 * (no out-of-stock catalog item exists on this target), and the cart's
 * quantity control is a read-only <button>, not an editable input — the
 * only way to set quantity is the #quantity field on the product detail
 * page *before* adding to cart.
 */
export class CartPage {
  readonly page: Page;
  readonly cartModal: Locator;
  readonly cartModalViewCartLink: Locator;
  readonly cartModalContinueShoppingButton: Locator;
  readonly cartRows: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly checkoutLoginPrompt: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartModal = page.locator('#cartModal');
    this.cartModalViewCartLink = this.cartModal.locator('a:has-text("View Cart")');
    this.cartModalContinueShoppingButton = this.cartModal.locator('button:has-text("Continue Shopping")');
    this.cartRows = page.locator('#cart_info_table tbody tr');
    this.proceedToCheckoutButton = page.locator('.check_out a, a:has-text("Proceed To Checkout")');
    this.checkoutLoginPrompt = page.getByText('Register / Login account to proceed on checkout.');
  }

  async gotoProducts() {
    await this.page.goto('https://www.automationexercise.com/products');
  }

  async gotoCart() {
    await this.page.goto('https://www.automationexercise.com/view_cart');
  }

  /** Add the Nth product (0-indexed) from the /products listing via its overlay "Add to cart" link. */
  async addProductFromListing(index: number) {
    const card = this.page.locator('.product-image-wrapper').nth(index);
    await card.hover();
    await card.locator('a.add-to-cart').first().click({ force: true });
    await this.cartModal.waitFor({ state: 'visible' });
  }

  /** Add a specific product by ID from its detail page, with an explicit quantity. */
  async addProductWithQuantity(productId: number, quantity: number) {
    await this.page.goto(`https://www.automationexercise.com/product_details/${productId}`);
    await this.page.locator('#quantity').fill(String(quantity));
    await this.page.locator('button.cart').click();
    await this.page.waitForTimeout(400);
  }

  async quantityOnRow(rowIndex: number): Promise<string> {
    return this.cartRows.nth(rowIndex).locator('.cart_quantity button').innerText();
  }
}
