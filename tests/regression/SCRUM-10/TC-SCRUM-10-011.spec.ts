import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC5, AC6

/**
 * Same before/after-in-one-run pattern as TC-SCRUM-10-008, scoped to the footer region only. See
 * that spec file for the full rationale.
 */
test('TC-SCRUM-10-011 - Footer diff exceeding threshold fails and highlights the change @regression', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  const snapshotName = 'footer-negative-check.png';
  await expect(home.footer).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS);

  await page.addStyleTag({
    content: `
      #footer, footer { background-color: #ff00ff !important; color: transparent !important; }
    `,
  });

  const comparisonPassed = await screenshotComparisonPasses(() =>
    expect(home.footer).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS)
  );

  expect(
    comparisonPassed,
    'Expected the footer comparison to fail once the synthetic footer change was applied'
  ).toBe(false);
});
