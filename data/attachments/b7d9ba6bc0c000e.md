# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-6/TC-SCRUM-6-002.spec.ts >> TC-SCRUM-6-002 - Back button after logout does not restore the authenticated header @regression
- Location: tests/regression/SCRUM-6/TC-SCRUM-6-002.spec.ts:8:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('input[data-qa="signup-name"]')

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
  4  |  * Locators verified live against https://www.automationexercise.com/ — a
  5  |  * two-step signup flow: name+email on /login, then a full "Account
  6  |  * Information" form on /signup. This target has no password-confirmation
  7  |  * field, no Terms & Conditions checkbox, and no password-complexity
  8  |  * enforcement (all confirmed by live inspection, not assumed) — see
  9  |  * qa-artifacts/SCRUM-2/03-test-generation-summary.md for the full mismatch
  10 |  * writeup against SCRUM-2's acceptance criteria.
  11 |  */
  12 | export class SignupPage {
  13 |   readonly page: Page;
  14 | 
  15 |   // Step 1 — /login
  16 |   readonly nameInput: Locator;
  17 |   readonly emailInput: Locator;
  18 |   readonly signupButton: Locator;
  19 |   readonly errorMessage: Locator;
  20 | 
  21 |   // Step 2 — /signup (Account Information)
  22 |   readonly passwordInput: Locator;
  23 |   readonly genderMaleRadio: Locator;
  24 |   readonly daySelect: Locator;
  25 |   readonly monthSelect: Locator;
  26 |   readonly yearSelect: Locator;
  27 |   readonly firstNameInput: Locator;
  28 |   readonly lastNameInput: Locator;
  29 |   readonly address1Input: Locator;
  30 |   readonly countrySelect: Locator;
  31 |   readonly stateInput: Locator;
  32 |   readonly cityInput: Locator;
  33 |   readonly zipcodeInput: Locator;
  34 |   readonly mobileNumberInput: Locator;
  35 |   readonly createAccountButton: Locator;
  36 | 
  37 |   readonly accountCreatedHeading: Locator;
  38 | 
  39 |   constructor(page: Page) {
  40 |     this.page = page;
  41 | 
  42 |     this.nameInput = page.locator('input[data-qa="signup-name"]');
  43 |     this.emailInput = page.locator('input[data-qa="signup-email"]');
  44 |     this.signupButton = page.locator('button[data-qa="signup-button"]');
  45 |     this.errorMessage = page.getByText('Email Address already exist!');
  46 | 
  47 |     this.passwordInput = page.locator('#password');
  48 |     this.genderMaleRadio = page.locator('#id_gender1');
  49 |     this.daySelect = page.locator('#days');
  50 |     this.monthSelect = page.locator('#months');
  51 |     this.yearSelect = page.locator('#years');
  52 |     this.firstNameInput = page.locator('#first_name');
  53 |     this.lastNameInput = page.locator('#last_name');
  54 |     this.address1Input = page.locator('#address1');
  55 |     this.countrySelect = page.locator('#country');
  56 |     this.stateInput = page.locator('#state');
  57 |     this.cityInput = page.locator('#city');
  58 |     this.zipcodeInput = page.locator('#zipcode');
  59 |     this.mobileNumberInput = page.locator('#mobile_number');
  60 |     this.createAccountButton = page.locator('button[data-qa="create-account"]');
  61 | 
  62 |     this.accountCreatedHeading = page.getByText('ACCOUNT CREATED!');
  63 |   }
  64 | 
  65 |   async goto() {
  66 |     await this.page.goto('https://www.automationexercise.com/login');
  67 |   }
  68 | 
  69 |   /** Step 1: submit name + email. Stays on /login with an error if email is already registered. */
  70 |   async startSignup(name: string, email: string) {
> 71 |     await this.nameInput.fill(name);
     |                          ^ Error: locator.fill: Test timeout of 30000ms exceeded.
  72 |     await this.emailInput.fill(email);
  73 |     await this.signupButton.click();
  74 |   }
  75 | 
  76 |   /** Step 2: fill the full Account Information form with valid placeholder data and submit. */
  77 |   async completeAccountInformation(password: string) {
  78 |     await this.passwordInput.fill(password);
  79 |     await this.genderMaleRadio.check();
  80 |     await this.daySelect.selectOption('10');
  81 |     await this.monthSelect.selectOption('5');
  82 |     await this.yearSelect.selectOption('1995');
  83 |     await this.firstNameInput.fill('QA');
  84 |     await this.lastNameInput.fill('Station');
  85 |     await this.address1Input.fill('123 Test St');
  86 |     await this.countrySelect.selectOption('United States');
  87 |     await this.stateInput.fill('CA');
  88 |     await this.cityInput.fill('Testville');
  89 |     await this.zipcodeInput.fill('90001');
  90 |     await this.mobileNumberInput.fill('5551234567');
  91 |     await this.createAccountButton.click();
  92 |   }
  93 | }
  94 | 
```