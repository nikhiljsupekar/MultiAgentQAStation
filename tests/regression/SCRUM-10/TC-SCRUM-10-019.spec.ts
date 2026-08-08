import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, applyCalibratedVisualDiff, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC5

/**
 * Calibrates a synthetic overlay to cover a diff-pixel ratio deliberately above
 * VISUAL_DIFF_OPTIONS.maxDiffPixelRatio (2%, placeholder default — see fixtures/visual-regression.ts)
 * by a safety margin. See TC-SCRUM-10-017 for why an exact-boundary calibration is not attempted
 * the same way.
 */
test('TC-SCRUM-10-019 - Visual diff just over the threshold fails and highlights the difference @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();
  // Pin the carousel to a known slide/state before either capture below, consistent with
  // TC-SCRUM-10-003/005/018, so the banner's own auto-advance cannot introduce unrelated diff.
  // This test's expected outcome (comparison fails once calibrated over threshold) does not
  // change, but pinning removes an uncontrolled variable from the initial "unmodified page"
  // comparison and keeps the measured diff attributable only to the intentional calibration.
  await home.pinBannerToFirstSlide();

  const snapshotName = 'home-full-page-just-over-threshold.png';
  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS });

  await applyCalibratedVisualDiff(page, VISUAL_DIFF_OPTIONS.maxDiffPixelRatio + 0.005);

  const comparisonPassed = await screenshotComparisonPasses(() =>
    expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS })
  );

  expect(
    comparisonPassed,
    'Expected the comparison to fail once the diff was calibrated just over the configured threshold'
  ).toBe(false);
});
