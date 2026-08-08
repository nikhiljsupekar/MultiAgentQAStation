import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC6

test('TC-SCRUM-10-005 - Banner region comparison matches its baseline @regression', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();
  // Pin the carousel to a known slide/state before capturing, so this comparison isn't
  // incidentally flaky due to banner rotation (that specific false-positive risk is what
  // TC-SCRUM-10-013 targets directly).
  await home.pinBannerToFirstSlide();

  await expect(home.banner).toHaveScreenshot('banner.png', VISUAL_DIFF_OPTIONS);
});
