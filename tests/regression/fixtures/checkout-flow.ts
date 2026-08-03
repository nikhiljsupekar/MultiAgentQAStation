import { Page } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { signupTestData, uniqueEmail } from './signup-test-data';

/**
 * Composite setup shared by every SCRUM-5 checkout test: register a fresh
 * account (this target has no fixed demo credentials), add a product to
 * the cart, and land on /checkout ready to place an order. Returns the
 * page objects so each test can proceed with its own payment assertions.
 */
export async function registerAndReachCheckout(
  page: Page,
  emailTag: string,
  productId = 1,
  quantity = 1
): Promise<{ cart: CartPage; checkout: CheckoutPage }> {
  const signup = new SignupPage(page);
  await signup.goto();
  await signup.startSignup(signupTestData.validName, uniqueEmail(emailTag));
  await signup.completeAccountInformation(signupTestData.password);
  await page.locator('a[data-qa="continue-button"]').click();

  const cart = new CartPage(page);
  await cart.addProductWithQuantity(productId, quantity);
  await cart.gotoCart();

  const checkout = new CheckoutPage(page);
  await checkout.proceedToCheckout();

  return { cart, checkout };
}
