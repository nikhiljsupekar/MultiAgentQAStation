import { test, expect } from '@playwright/test';
import { SignupPage } from '../regression/pages/SignupPage';
import { AccountPage } from '../regression/pages/AccountPage';
import { CartPage } from '../regression/pages/CartPage';
import { CheckoutPage } from '../regression/pages/CheckoutPage';
import { signupTestData, uniqueEmail } from '../regression/fixtures/signup-test-data';

/**
 * The smoke suite: one chained, end-to-end run through the real user
 * journey against https://www.automationexercise.com/ - registration,
 * login, cart, checkout/payment, and logout. Reuses the same page objects
 * as the regression suite (single source of truth), but exercises them as
 * one continuous flow instead of isolated per-AC assertions.
 *
 * Intentionally excludes the account-dashboard story (SCRUM-3): confirmed
 * live that no dashboard/order-history feature exists on this target, so
 * there is nothing real to smoke-test there. A smoke test proves the
 * golden path works, not features that don't exist.
 *
 * Meant to run first, fast, and gate the full regression suite - see
 * playwright.config.ts's project dependency and the CI workflow.
 */
test('E2E user journey: register -> login -> cart -> checkout -> logout @smoke', async ({ page }) => {
  const email = uniqueEmail('smoke-e2e');
  const signup = new SignupPage(page);
  const account = new AccountPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);

  await test.step('Register a new account', async () => {
    await signup.goto();
    await signup.startSignup(signupTestData.validName, email);
    await signup.completeAccountInformation(signupTestData.password);
    await expect(signup.accountCreatedHeading).toBeVisible();
    await page.locator('a[data-qa="continue-button"]').click();
    await expect(account.loggedInAsLink).toBeVisible();
  });

  await test.step('Log out, then log back in via the real login form', async () => {
    await account.logout();
    await account.goto();
    await account.login(email, signupTestData.password);
    await expect(account.loggedInAsLink).toBeVisible();
  });

  await test.step('Add a product to the cart', async () => {
    await cart.gotoProducts();
    await cart.addProductFromListing(0);
    await cart.cartModalViewCartLink.click();
    await expect(cart.cartRows).toHaveCount(1);
  });

  await test.step('Check out and pay with a valid card', async () => {
    await checkout.proceedToCheckout();
    await checkout.placeOrder();
    await checkout.fillValidCard();
    await checkout.pay();
    await expect(checkout.orderPlacedHeading).toBeVisible();
  });

  await test.step('Log out and confirm the session is ended', async () => {
    await account.logout();
    await expect(page).toHaveURL(/\/login$/);
    await expect(account.loggedInAsLink).not.toBeVisible();
  });
});
