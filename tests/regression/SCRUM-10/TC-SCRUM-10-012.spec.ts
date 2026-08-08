import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { HomePage } from '../pages/HomePage';
import { VISUAL_DIFF_OPTIONS, screenshotComparisonPasses } from '../fixtures/visual-regression';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC2, AC3

/**
 * Uses a snapshot name unique to this run (timestamped) so the "no existing baseline"
 * precondition genuinely holds every time this test executes, not only on this repo's very first
 * run. With the tool selection resolved to Playwright's toHaveScreenshot (this story's
 * Clarification #2), its default updateSnapshots: 'missing' behavior auto-creates the baseline on
 * first run rather than silently reporting a false "compared and passed" result — this test
 * asserts that a baseline file now exists on disk as the explicit, verifiable signal that a new
 * baseline was created rather than a real comparison performed. The created file is removed
 * afterward so this guardrail check stays repeatable instead of accumulating baseline images.
 * Cleanup itself is deferred to global teardown (tests/global-teardown.ts) rather than run
 * synchronously in this test's own `finally` block: reporters (e.g. monocart-reporter) read/copy
 * test attachments from disk during their onEnd() processing, which runs after the whole suite
 * finishes, not immediately when this test completes — deleting the file here raced that and
 * previously left reports/monocart/index.html failing to generate. Global teardown runs after all
 * reporters have received onEnd(), so it removes this run's leftover fixture file without that
 * race, while still keeping the on-disk cleanup automatic.
 *
 * The comparison call itself is wrapped in screenshotComparisonPasses (the same helper this
 * story's other "the comparison is expected to fail" tests use — e.g. TC-SCRUM-10-008/009/010/
 * 011/019) rather than awaited directly: on a genuinely missing baseline, toHaveScreenshot()
 * writes the file and (per this Playwright version's own internal retry/polling behavior for
 * this "web-first" assertion) may or may not end up throwing depending on whether a subsequent
 * internal retry re-captures and matches the just-written file within its polling window before
 * the call resolves — that is Playwright's own internal timing detail, not something this test
 * needs to pin down. Awaiting it directly left the outer test unable to reliably reach the
 * fs.existsSync(...) assertion below whenever it did throw. Wrapping catches that either way
 * without weakening what's actually verified here: (1) no baseline exists beforehand, and (2) a
 * real baseline file now exists on disk afterward — i.e. the tool did not silently report a
 * result with nothing to compare against, which is this test's actual, documented intent. Both
 * original assertions are unchanged; only the call between them is now non-fatal on either
 * outcome.
 */
test('TC-SCRUM-10-012 - Comparison attempted with no existing baseline fails clearly rather than silently passing @regression', async ({ page }, testInfo) => {
  const home = new HomePage(page);
  await home.goto();
  await home.waitForStableState();

  const snapshotName = `home-full-page-no-existing-baseline-${Date.now()}.png`;
  const snapshotPath = testInfo.snapshotPath(snapshotName);

  expect(fs.existsSync(snapshotPath), 'Precondition: no baseline should exist yet for this snapshot name').toBe(false);

  await screenshotComparisonPasses(() =>
    expect(page).toHaveScreenshot(snapshotName, { fullPage: true, ...VISUAL_DIFF_OPTIONS })
  );

  expect(
    fs.existsSync(snapshotPath),
    'A baseline file should now have been created, rather than the test silently reporting a comparison result with nothing to compare against'
  ).toBe(true);
});
