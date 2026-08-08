import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC6

test('TC-SCRUM-10-006 - Product section region comparison matches its baseline @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  await expect(home.productSection).toHaveScreenshot('product-section.png', VISUAL_DIFF_OPTIONS);
});
