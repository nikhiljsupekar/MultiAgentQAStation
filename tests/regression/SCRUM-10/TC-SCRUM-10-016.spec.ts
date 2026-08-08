import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC4

test('TC-SCRUM-10-016 - Repeated comparison runs with no intentional changes yield consistent results @regression', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  const snapshotName = 'home-full-page-repeatability.png';
  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS });
  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS });
});
