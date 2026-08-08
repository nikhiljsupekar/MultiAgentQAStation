import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC5, AC6

/**
 * Same before/after-in-one-run pattern as TC-SCRUM-10-008, scoped to the product section region
 * only, simulating broken/missing product images. See TC-SCRUM-10-008 for the full rationale.
 */
test('TC-SCRUM-10-010 - Product-section diff exceeding threshold fails and highlights the change @regression @critical', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  const snapshotName = 'product-section-negative-check.png';
  await expect(home.productSection).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS);

  await page.addStyleTag({
    content: `
      .features_items .product-image-wrapper img { visibility: hidden !important; }
      .features_items .product-image-wrapper { background-color: #ff00ff !important; }
    `,
  });

  const comparisonPassed = await screenshotComparisonPasses(() =>
    expect(home.productSection).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS)
  );

  expect(
    comparisonPassed,
    'Expected the product-section comparison to fail once product images were broken'
  ).toBe(false);
});
