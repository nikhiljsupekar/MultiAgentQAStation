# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-10/TC-SCRUM-10-010.spec.ts >> TC-SCRUM-10-010 - Product-section diff exceeding threshold fails and highlights the change @regression @critical
- Location: tests/regression/SCRUM-10/TC-SCRUM-10-010.spec.ts:12:5

# Error details

```
Error: expect(locator).toHaveScreenshot(expected) failed

Locator: locator('.features_items')
Timeout: 5000ms
  Timeout 5000ms exceeded.

  Snapshot: product-section-negative-check.png

Call log:
  - Expect "toHaveScreenshot(product-section-negative-check.png)" with timeout 5000ms
    - generating new stable screenshot expectation
  - waiting for locator('.features_items')
  - Timeout 5000ms exceeded.

```

# Page snapshot

```yaml
- generic [ref=e4]: Please wait while your request is being verified...
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { HomePage } from '../pages/HomePage';
  3  | import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';
  4  | 
  5  | // Jira Story: SCRUM-10
  6  | // Acceptance Criteria: AC5, AC6
  7  | 
  8  | /**
  9  |  * Same before/after-in-one-run pattern as TC-SCRUM-10-008, scoped to the product section region
  10 |  * only, simulating broken/missing product images. See TC-SCRUM-10-008 for the full rationale.
  11 |  */
  12 | test('TC-SCRUM-10-010 - Product-section diff exceeding threshold fails and highlights the change @regression @critical', async ({ page }) => {
  13 |   const home = new HomePage(page);
  14 |   await home.goto();
  15 |   await home.waitForStableState();
  16 | 
  17 |   const snapshotName = 'product-section-negative-check.png';
> 18 |   await expect(home.productSection).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS);
     |                                     ^ Error: expect(locator).toHaveScreenshot(expected) failed
  19 | 
  20 |   await page.addStyleTag({
  21 |     content: `
  22 |       .features_items .product-image-wrapper img { visibility: hidden !important; }
  23 |       .features_items .product-image-wrapper { background-color: #ff00ff !important; }
  24 |     `,
  25 |   });
  26 | 
  27 |   const comparisonPassed = await screenshotComparisonPasses(() =>
  28 |     expect(home.productSection).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS)
  29 |   );
  30 | 
  31 |   expect(
  32 |     comparisonPassed,
  33 |     'Expected the product-section comparison to fail once product images were broken'
  34 |   ).toBe(false);
  35 | });
  36 | 
```