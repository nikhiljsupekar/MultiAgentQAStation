import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC2

/**
 * "Baseline creation mode" is not a separate mode in Playwright — toHaveScreenshot() both
 * creates the baseline file on its first run (default updateSnapshots: 'missing' behavior) and
 * compares against it on every subsequent run. This test exercises exactly that: it captures the
 * full-page screenshot and asserts a baseline image file now exists in the configured storage
 * location (this spec's own `<spec-file-name>-snapshots/` folder, Playwright's baseline storage
 * mechanism), associated with this page/test identifier.
 */
test('TC-SCRUM-10-001 - Full-page baseline screenshot is created and persisted for the Home page @regression @critical', async ({ page }, testInfo) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  const snapshotName = 'home-full-page-baseline.png';
  await expect(page).toHaveScreenshot(snapshotName, {
    fullPage: true,
    ...VISUAL_DIFF_OPTIONS,
  });

  const snapshotPath = testInfo.snapshotPath(snapshotName);
  expect(fs.existsSync(snapshotPath), 'Expected a persisted baseline image file at the configured snapshot path').toBe(true);
});
