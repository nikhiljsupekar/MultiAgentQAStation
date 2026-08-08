import { test } from '@playwright/test';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC4, AC5

test.fixme(
  'TC-SCRUM-10-017 - Visual diff exactly at the configured threshold has a deterministic pass/fail outcome @regression @critical',
  async () => {
    // Not automated: hitting an EXACT diff-pixel-ratio (precisely equal to the configured
    // maxDiffPixelRatio, not just approximately at it) is not reliably achievable through a
    // CSS/DOM synthetic fixture on the live site — real screenshot capture has inherent
    // sub-pixel/antialiasing noise at an injected overlay's edge, which is the same
    // margin-of-error problem the test case design itself flags ("once... a fixture can be
    // reliably calibrated to a precise diff amount"). TC-SCRUM-10-018/019 (just-under /
    // just-over) are automated using applyCalibratedVisualDiff() with a deliberate safety margin
    // that absorbs this noise; this exact-boundary case cannot use that same margin by
    // definition. Playwright's own toHaveScreenshot semantics (pass when diff ratio <=
    // maxDiffPixelRatio, i.e. inclusive) do resolve the inclusive/exclusive question via tool
    // selection — so if a sufficiently precise calibration method becomes available (e.g. a
    // purpose-built fixture page with pixel-exact canvas control, rather than DOM/CSS injection
    // on the live site), this can be un-skipped without further clarification needed.
    // See qa-artifacts/SCRUM-10/02-test-cases.md (Coverage Gaps #1).
  }
);
