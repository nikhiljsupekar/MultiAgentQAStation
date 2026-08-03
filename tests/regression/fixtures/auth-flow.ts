import { Page } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';
import { signupTestData, uniqueEmail } from './signup-test-data';

/** Register a fresh account and leave the page authenticated on the home page. */
export async function registerAndLogin(page: Page, emailTag: string): Promise<void> {
  const signup = new SignupPage(page);
  await signup.goto();
  await signup.startSignup(signupTestData.validName, uniqueEmail(emailTag));
  await signup.completeAccountInformation(signupTestData.password);
  await page.locator('a[data-qa="continue-button"]').click();
}
