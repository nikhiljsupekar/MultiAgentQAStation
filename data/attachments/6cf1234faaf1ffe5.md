# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-10/TC-SCRUM-10-004.spec.ts >> TC-SCRUM-10-004 - Header region comparison matches its baseline @regression @critical
- Location: tests/regression/SCRUM-10/TC-SCRUM-10-004.spec.ts:8:5

# Error details

```
Error: expect(locator).toHaveScreenshot(expected) failed

Locator: locator('#header')
Timeout: 5000ms
  Timeout 5000ms exceeded.

  Snapshot: header.png

Call log:
  - Expect "toHaveScreenshot(header.png)" with timeout 5000ms
    - generating new stable screenshot expectation
  - waiting for locator('#header')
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
  3  | import { VISUAL_DIFF_OPTIONS } from '../fixtures/visual-regression';
  4  | 
  5  | // Jira Story: SCRUM-10
  6  | // Acceptance Criteria: AC6
  7  | 
  8  | test('TC-SCRUM-10-004 - Header region comparison matches its baseline @regression @critical', async ({ page }) => {
  9  |   const home = new HomePage(page);
  10 |   await home.goto();
  11 |   await home.waitForStableState();
  12 | 
> 13 |   await expect(home.header).toHaveScreenshot('header.png', VISUAL_DIFF_OPTIONS);
     |                             ^ Error: expect(locator).toHaveScreenshot(expected) failed
  14 | });
  15 | 
```