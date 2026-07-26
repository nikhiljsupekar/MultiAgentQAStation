import { Page, Locator } from '@playwright/test';

/**
 * Locators verified live against https://www.automationexercise.com/ — a
 * two-step signup flow: name+email on /login, then a full "Account
 * Information" form on /signup. This target has no password-confirmation
 * field, no Terms & Conditions checkbox, and no password-complexity
 * enforcement (all confirmed by live inspection, not assumed) — see
 * qa-artifacts/SCRUM-2/03-test-generation-summary.md for the full mismatch
 * writeup against SCRUM-2's acceptance criteria.
 */
export class SignupPage {
  readonly page: Page;

  // Step 1 — /login
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly signupButton: Locator;
  readonly errorMessage: Locator;

  // Step 2 — /signup (Account Information)
  readonly passwordInput: Locator;
  readonly genderMaleRadio: Locator;
  readonly daySelect: Locator;
  readonly monthSelect: Locator;
  readonly yearSelect: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly address1Input: Locator;
  readonly countrySelect: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileNumberInput: Locator;
  readonly createAccountButton: Locator;

  readonly accountCreatedHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    this.nameInput = page.locator('input[data-qa="signup-name"]');
    this.emailInput = page.locator('input[data-qa="signup-email"]');
    this.signupButton = page.locator('button[data-qa="signup-button"]');
    this.errorMessage = page.getByText('Email Address already exist!');

    this.passwordInput = page.locator('#password');
    this.genderMaleRadio = page.locator('#id_gender1');
    this.daySelect = page.locator('#days');
    this.monthSelect = page.locator('#months');
    this.yearSelect = page.locator('#years');
    this.firstNameInput = page.locator('#first_name');
    this.lastNameInput = page.locator('#last_name');
    this.address1Input = page.locator('#address1');
    this.countrySelect = page.locator('#country');
    this.stateInput = page.locator('#state');
    this.cityInput = page.locator('#city');
    this.zipcodeInput = page.locator('#zipcode');
    this.mobileNumberInput = page.locator('#mobile_number');
    this.createAccountButton = page.locator('button[data-qa="create-account"]');

    this.accountCreatedHeading = page.getByText('ACCOUNT CREATED!');
  }

  async goto() {
    await this.page.goto('https://www.automationexercise.com/login');
  }

  /** Step 1: submit name + email. Stays on /login with an error if email is already registered. */
  async startSignup(name: string, email: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.signupButton.click();
  }

  /** Step 2: fill the full Account Information form with valid placeholder data and submit. */
  async completeAccountInformation(password: string) {
    await this.passwordInput.fill(password);
    await this.genderMaleRadio.check();
    await this.daySelect.selectOption('10');
    await this.monthSelect.selectOption('5');
    await this.yearSelect.selectOption('1995');
    await this.firstNameInput.fill('QA');
    await this.lastNameInput.fill('Station');
    await this.address1Input.fill('123 Test St');
    await this.countrySelect.selectOption('United States');
    await this.stateInput.fill('CA');
    await this.cityInput.fill('Testville');
    await this.zipcodeInput.fill('90001');
    await this.mobileNumberInput.fill('5551234567');
    await this.createAccountButton.click();
  }
}
