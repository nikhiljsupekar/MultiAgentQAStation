import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC2, AC6

test('TC-SCRUM-10-003 - Per-region baseline screenshots are created and persisted (header, banner, product section, footer) @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();
  await home.pinBannerToFirstSlide();

  // Four independent region captures — each creates/persists its own baseline file addressable
  // separately from the full-page baseline and from each other, per AC6.
  await expect(home.header).toHaveScreenshot('header.png', VISUAL_DIFF_OPTIONS);
  await expect(home.banner).toHaveScreenshot('banner.png', VISUAL_DIFF_OPTIONS);
  await expect(home.productSection).toHaveScreenshot('product-section.png', VISUAL_DIFF_OPTIONS);
  await expect(home.footer).toHaveScreenshot('footer.png', VISUAL_DIFF_OPTIONS);
});
