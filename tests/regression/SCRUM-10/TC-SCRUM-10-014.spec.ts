import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC3, AC4, AC5

/**
 * The "correct" fixed viewport/browser/OS configuration to standardize real baselines on is still
 * open (Clarification #6) — this test does not attempt to resolve that. It only proves the
 * underlying risk the clarification is about: capturing under one configuration (Config A) and
 * comparing under a genuinely different one (Config B) produces a mismatch attributable to
 * environment drift, not a real regression. Any two sufficiently different configurations serve
 * this purpose equally well.
 */
test('TC-SCRUM-10-014 - Comparison run under a different viewport/browser/OS/font-rendering configuration than the baseline @regression', async ({ page }) => {
  const home = new HomePage(page);
  const snapshotName = 'home-full-page-config-a.png';

  // Config A: 1920x1080
  await page.setViewportSize({ width: 1920, height: 1080 });
  await home.goto();
  await home.waitForStableState();
  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS });

  // Config B: 1366x768 — same page, same baseline name, different rendering environment.
  await page.setViewportSize({ width: 1366, height: 768 });
  await home.waitForStableState();

  const comparisonPassed = await screenshotComparisonPasses(() =>
    expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS })
  );

  expect(
    comparisonPassed,
    'Expected the comparison to fail under a different viewport configuration than the one the baseline was captured under, confirming environment drift (not a real regression) as the cause'
  ).toBe(false);
});
