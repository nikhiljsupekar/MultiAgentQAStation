import { Page, Locator } from '@playwright/test';

/**
 * Locators verified live against https://www.automationexercise.com/ —
 * covers login and the logged-in/logged-out header state shared by
 * SCRUM-3 (dashboard/identity), SCRUM-4/5 (checkout-gated flows), and
 * SCRUM-6 (logout). automationexercise.com has no fixed demo credentials;
 * accounts must be self-registered via SignupPage first.
 */
export class AccountPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly loginErrorMessage: Locator;
  readonly loggedInAsLink: Locator;
  readonly logoutLink: Locator;
  readonly signupLoginNavLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('input[data-qa="login-email"]');
    this.passwordInput = page.locator('input[data-qa="login-password"]');
    this.loginButton = page.locator('button[data-qa="login-button"]');
    this.loginErrorMessage = page.getByText('Your email or password is incorrect!');
    this.loggedInAsLink = page.locator('a:has-text("Logged in as")');
    this.logoutLink = page.locator('a[href="/logout"]');
    this.signupLoginNavLink = page.locator('a:has-text("Signup / Login")');
  }

  async goto() {
    await this.page.goto('https://www.automationexercise.com/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async logout() {
    await this.logoutLink.click();
  }
}
