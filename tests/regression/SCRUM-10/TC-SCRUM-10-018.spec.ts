import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, applyCalibratedVisualDiff } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC4

/**
 * Calibrates a synthetic overlay to cover a diff-pixel ratio deliberately below
 * VISUAL_DIFF_OPTIONS.maxDiffPixelRatio (2%, placeholder default — see fixtures/visual-regression.ts)
 * by a safety margin that absorbs real screenshot capture's sub-pixel/antialiasing noise. See
 * TC-SCRUM-10-017 for why an exact-boundary calibration is not attempted the same way.
 */
test('TC-SCRUM-10-018 - Visual diff just under the threshold passes @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();
  // Pin the carousel to a known slide/state before either capture below, so the calibrated
  // overlay is the only intentional source of diff between the two screenshots — otherwise the
  // banner's own auto-advance would add uncontrolled diff on top of the calibration, consistent
  // with how TC-SCRUM-10-003/005 already pin before capturing.
  await home.pinBannerToFirstSlide();

  const snapshotName = 'home-full-page-just-under-threshold.png';
  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS });

  await applyCalibratedVisualDiff(page, VISUAL_DIFF_OPTIONS.maxDiffPixelRatio - 0.005);

  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS });
});
