import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC5, AC6

/**
 * Same before/after-in-one-run pattern as TC-SCRUM-10-008, scoped to the header region only. See
 * that spec file for the full rationale on why this is not hiding a real application defect.
 */
test('TC-SCRUM-10-009 - Header-region diff exceeding threshold fails and highlights the change @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  const snapshotName = 'header-negative-check.png';
  await expect(home.header).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS);

  await page.addStyleTag({
    content: `
      #header, header { background-color: #ff00ff !important; }
      #header a, header a { visibility: hidden !important; }
    `,
  });

  const comparisonPassed = await screenshotComparisonPasses(() =>
    expect(home.header).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS)
  );

  expect(
    comparisonPassed,
    'Expected the header comparison to fail once the synthetic header change was applied'
  ).toBe(false);
});
