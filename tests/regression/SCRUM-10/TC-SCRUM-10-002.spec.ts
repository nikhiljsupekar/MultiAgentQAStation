import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC1, AC3, AC4

test('TC-SCRUM-10-002 - Full-page comparison against an unchanged baseline passes within threshold @smoke @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  await expect(page).toHaveScreenshot('home-full-page.png', {
    fullPage: true,
    ...VISUAL_DIFF_OPTIONS,
  });
});
