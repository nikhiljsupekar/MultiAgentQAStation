# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-10/TC-SCRUM-10-011.spec.ts >> TC-SCRUM-10-011 - Footer diff exceeding threshold fails and highlights the change @regression
- Location: tests/regression/SCRUM-10/TC-SCRUM-10-011.spec.ts:12:5

# Error details

```
Error: expect(locator).toHaveScreenshot(expected) failed

Locator: locator('#footer')
Timeout: 5000ms
  Timeout 5000ms exceeded.

  Snapshot: footer-negative-check.png

Call log:
  - Expect "toHaveScreenshot(footer-negative-check.png)" with timeout 5000ms
    - generating new stable screenshot expectation
  - waiting for locator('#footer')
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
  9  |  * Same before/after-in-one-run pattern as TC-SCRUM-10-008, scoped to the footer region only. See
  10 |  * that spec file for the full rationale.
  11 |  */
  12 | test('TC-SCRUM-10-011 - Footer diff exceeding threshold fails and highlights the change @regression', async ({ page }) => {
  13 |   const home = new HomePage(page);
  14 |   await home.goto();
  15 |   await home.waitForStableState();
  16 | 
  17 |   const snapshotName = 'footer-negative-check.png';
> 18 |   await expect(home.footer).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS);
     |                             ^ Error: expect(locator).toHaveScreenshot(expected) failed
  19 | 
  20 |   await page.addStyleTag({
  21 |     content: `
  22 |       #footer, footer { background-color: #ff00ff !important; color: transparent !important; }
  23 |     `,
  24 |   });
  25 | 
  26 |   const comparisonPassed = await screenshotComparisonPasses(() =>
  27 |     expect(home.footer).toHaveScreenshot(snapshotName, VISUAL_DIFF_OPTIONS)
  28 |   );
  29 | 
  30 |   expect(
  31 |     comparisonPassed,
  32 |     'Expected the footer comparison to fail once the synthetic footer change was applied'
  33 |   ).toBe(false);
  34 | });
  35 | 
```