# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-4/TC-SCRUM-4-004.spec.ts >> TC-SCRUM-4-004 - Cart persists across page navigation within the session @regression
- Location: tests/regression/SCRUM-4/TC-SCRUM-4-004.spec.ts:7:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.hover: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.product-image-wrapper').first()

```

# Page snapshot

```yaml
- generic [ref=e4]: Please wait while your request is being verified...
```

# Test source

```ts
  1  | import { Page, Locator } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * Locators verified live against https://www.automationexercise.com/ —
  5  |  * shared by SCRUM-3 (checkout-gate proxy for the auth redirect), SCRUM-4
  6  |  * (add-to-cart behavior), and SCRUM-5 (checkout entry point).
  7  |  *
  8  |  * Confirmed by live inspection: every listed product is always "In Stock"
  9  |  * (no out-of-stock catalog item exists on this target), and the cart's
  10 |  * quantity control is a read-only <button>, not an editable input — the
  11 |  * only way to set quantity is the #quantity field on the product detail
  12 |  * page *before* adding to cart.
  13 |  */
  14 | export class CartPage {
  15 |   readonly page: Page;
  16 |   readonly cartModal: Locator;
  17 |   readonly cartModalViewCartLink: Locator;
  18 |   readonly cartModalContinueShoppingButton: Locator;
  19 |   readonly cartRows: Locator;
  20 |   readonly proceedToCheckoutButton: Locator;
  21 |   readonly checkoutLoginPrompt: Locator;
  22 | 
  23 |   constructor(page: Page) {
  24 |     this.page = page;
  25 |     this.cartModal = page.locator('#cartModal');
  26 |     this.cartModalViewCartLink = this.cartModal.locator('a:has-text("View Cart")');
  27 |     this.cartModalContinueShoppingButton = this.cartModal.locator('button:has-text("Continue Shopping")');
  28 |     this.cartRows = page.locator('#cart_info_table tbody tr');
  29 |     this.proceedToCheckoutButton = page.locator('.check_out a, a:has-text("Proceed To Checkout")');
  30 |     this.checkoutLoginPrompt = page.getByText('Register / Login account to proceed on checkout.');
  31 |   }
  32 | 
  33 |   async gotoProducts() {
  34 |     await this.page.goto('https://www.automationexercise.com/products');
  35 |   }
  36 | 
  37 |   async gotoCart() {
  38 |     await this.page.goto('https://www.automationexercise.com/view_cart');
  39 |   }
  40 | 
  41 |   /** Add the Nth product (0-indexed) from the /products listing via its overlay "Add to cart" link. */
  42 |   async addProductFromListing(index: number) {
  43 |     const card = this.page.locator('.product-image-wrapper').nth(index);
> 44 |     await card.hover();
     |                ^ Error: locator.hover: Test timeout of 30000ms exceeded.
  45 |     await card.locator('a.add-to-cart').first().click({ force: true });
  46 |     await this.cartModal.waitFor({ state: 'visible' });
  47 |   }
  48 | 
  49 |   /** Add a specific product by ID from its detail page, with an explicit quantity. */
  50 |   async addProductWithQuantity(productId: number, quantity: number) {
  51 |     await this.page.goto(`https://www.automationexercise.com/product_details/${productId}`);
  52 |     await this.page.locator('#quantity').fill(String(quantity));
  53 |     await this.page.locator('button.cart').click();
  54 |     await this.page.waitForTimeout(400);
  55 |   }
  56 | 
  57 |   async quantityOnRow(rowIndex: number): Promise<string> {
  58 |     return this.cartRows.nth(rowIndex).locator('.cart_quantity button').innerText();
  59 |   }
  60 | }
  61 | 
```