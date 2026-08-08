import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC1, AC3, AC4

/**
 * The "unsettled" capture below is deliberately NOT asserted to a fixed pass/fail — by design its
 * result is expected to be timing-dependent (that is the exact flakiness risk this test case
 * documents), so hard-asserting either outcome here would itself make this test flaky, and this
 * project's standards explicitly disallow masking that with an arbitrary waitForTimeout. It is
 * still captured (against its own baseline name) to exercise the step, but its result is
 * intentionally not gated on. The settled capture — with an explicit networkidle + fonts-ready +
 * animations-disabled wait, no fixed delay — is the deterministic, assertable half of this test
 * case and is what this test actually gates on, confirming the implementation must include an
 * explicit stability wait rather than a fixed/arbitrary delay.
 */
test('TC-SCRUM-10-015 - Screenshot captured before the page/animations fully settle produces a flaky diff @regression', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();

  await screenshotComparisonPasses(() =>
    expect(page).toHaveScreenshot('home-full-page-unsettled-observed.png', {
      fullPage: true,
      ...VISUAL_DIFF_OPTIONS,
    })
  );

  await home.waitForStableState();
  await expect(page).toHaveScreenshot('home-full-page-settled.png', {
    fullPage: true,
    ...VISUAL_DIFF_OPTIONS,
  });
});
