import { Page } from '@playwright/test';

/**
 * Shared visual-regression helpers for SCRUM-10 (Home page visual/screenshot testing).
 *
 * Tool selection: Playwright's built-in `expect(page).toHaveScreenshot()` /
 * `expect(locator).toHaveScreenshot()` — already part of this project's stack, no new
 * dependency. Playwright manages baseline images itself, stored alongside each spec file in a
 * `<spec-file-name>-snapshots/` folder created on first run.
 *
 * `maxDiffPixelRatio: 0.02` below is a PLACEHOLDER DEFAULT (2%), used because SCRUM-10's actual
 * threshold value/unit (Clarification #1 in qa-artifacts/SCRUM-10/01-requirement-analysis.md)
 * was never provided. It is a reasonable starting point, not a signed-off number — flagged again
 * in qa-artifacts/SCRUM-10/03-test-generation-summary.md. Once a real threshold is confirmed,
 * update it here in one place rather than per spec file.
 */
export const VISUAL_DIFF_OPTIONS = {
  maxDiffPixelRatio: 0.02,
  // Freezes CSS animations/transitions to their end state so a capture doesn't land mid-transition
  // — Playwright's own built-in mechanism for the "wait for a stable/settled state" requirement
  // (TC-SCRUM-10-005, TC-SCRUM-10-015), rather than an arbitrary fixed delay.
  animations: 'disabled' as const,
};

/**
 * Runs a Playwright screenshot assertion (page- or locator-scoped `toHaveScreenshot()`) and
 * returns whether it passed, without throwing or failing the enclosing test.
 *
 * Used by SCRUM-10's negative/edge/boundary visual regression tests (e.g.
 * TC-SCRUM-10-008/009/010/011/014/019), whose actual expected result — per the Test Case
 * Designer Agent's paradigm note — IS "the comparison correctly fails and produces a diff
 * artifact", not a passing screenshot match. Wrapping the inner assertion lets the OUTER test
 * assert on that failure-detection behavior itself, which is what AC5 requires, without hiding
 * or fabricating a false pass. A genuinely failed `toHaveScreenshot()` call still has Playwright
 * natively write actual/diff/expected images under `test-results/` — that satisfies "produces a
 * diff artifact" without any extra tooling.
 */
export async function screenshotComparisonPasses(assertion: () => Promise<void>): Promise<boolean> {
  try {
    await assertion();
    return true;
  } catch {
    return false;
  }
}

/**
 * Injects a solid-color, full-viewport-width overlay sized to cover approximately `ratio` of the
 * full page's pixel area, used to calibrate a synthetic visual change to a known target
 * diff-pixel-ratio for SCRUM-10's boundary test cases (TC-SCRUM-10-018/019).
 *
 * Deliberately NOT used for the exact-threshold case (TC-SCRUM-10-017) — real screenshot capture
 * has inherent sub-pixel/antialiasing noise at an injected overlay's edge, so this can reliably
 * land *just under* or *just over* a target ratio (when given a safety margin) but not *exactly
 * at* it. See TC-SCRUM-10-017.spec.ts for the full rationale.
 */
export async function applyCalibratedVisualDiff(page: Page, ratio: number): Promise<void> {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Viewport size is not available on this page.');
  }

  const fullPageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const totalPixels = viewport.width * fullPageHeight;
  const targetDiffPixels = Math.max(0, Math.round(totalPixels * ratio));
  const overlayHeight = Math.max(1, Math.round(targetDiffPixels / viewport.width));

  await page.evaluate(
    ({ width, height }) => {
      const overlay = document.createElement('div');
      overlay.id = 'scrum-10-calibrated-diff-overlay';
      overlay.style.position = 'absolute';
      overlay.style.top = '0';
      overlay.style.left = '0';
      overlay.style.width = `${width}px`;
      overlay.style.height = `${height}px`;
      overlay.style.background = '#39ff14';
      overlay.style.zIndex = '2147483647';
      overlay.style.pointerEvents = 'none';
      document.body.appendChild(overlay);
    },
    { width: viewport.width, height: overlayHeight }
  );
}
