import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { AccountPage } from '../../regression/pages/AccountPage';
import { SignupPage } from '../../regression/pages/SignupPage';
import { signupTestData, uniqueEmail } from '../../regression/fixtures/signup-test-data';

const { Given, When, Then } = createBdd();

let registeredEmail: string;

Given('I have a freshly registered account', async ({ page }) => {
  const signup = new SignupPage(page);
  registeredEmail = uniqueEmail('bdd-login');
  await signup.goto();
  await signup.startSignup(signupTestData.validName, registeredEmail);
  await signup.completeAccountInformation(signupTestData.password);
  await page.locator('a[data-qa="continue-button"]').click();

  const account = new AccountPage(page);
  await account.logout();
});

When('I log in with my registered credentials', async ({ page }) => {
  const account = new AccountPage(page);
  await account.goto();
  await account.login(registeredEmail, signupTestData.password);
});

When('I log in with an unregistered email and password {string}', async ({ page }, password: string) => {
  const account = new AccountPage(page);
  await account.goto();
  await account.login(uniqueEmail('bdd-never-registered'), password);
});

When('I log in with email {string} and password {string}', async ({ page }, email: string, password: string) => {
  const account = new AccountPage(page);
  await account.goto();
  await account.login(email, password);
});

Then('I should be logged in', async ({ page }) => {
  const account = new AccountPage(page);
  await expect(account.loggedInAsLink).toBeVisible();
});

Then('I should not be logged in', async ({ page }) => {
  const account = new AccountPage(page);
  await expect(account.loggedInAsLink).not.toBeVisible();
});

Then('I should see a login error', async ({ page }) => {
  const account = new AccountPage(page);
  await expect(account.loginErrorMessage).toBeVisible();
});
