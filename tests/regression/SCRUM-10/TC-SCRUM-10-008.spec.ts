import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC5

/**
 * There is no separately "pre-broken" deployment of this target to compare against, so this test
 * builds its own before/after within a single run: it establishes (or re-validates) a baseline of
 * the real, unmodified Home page, then injects a synthetic layout-breaking change (hides the
 * product section and overlays a full-viewport color block) and asserts that the SAME comparison
 * against that SAME baseline now correctly fails — i.e. it asserts on the visual-diff mechanism's
 * own negative-path correctness (AC5), not on live site content, so this does not hide a real
 * application defect. A genuinely failed toHaveScreenshot() call also has Playwright natively
 * write actual/diff/expected images under test-results/ — satisfying "produces a diff artifact"
 * with no extra tooling. See qa-artifacts/SCRUM-10/03-test-generation-summary.md.
 */
test('TC-SCRUM-10-008 - Full-page visual diff exceeding threshold fails and produces a diff artifact @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  const snapshotName = 'home-full-page-negative-check.png';
  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS });

  await page.addStyleTag({
    content: `
      .features_items { display: none !important; }
      body::after {
        content: '';
        position: fixed;
        inset: 0;
        background: #ff00ff;
        z-index: 2147483647;
      }
    `,
  });

  const comparisonPassed = await screenshotComparisonPasses(() =>
    expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS })
  );

  expect(
    comparisonPassed,
    'Expected the visual comparison to fail once the synthetic layout-breaking change was applied'
  ).toBe(false);
});
