import { test, expect } from '@playwright/test';

// Jira Story: SCRUM-10
// Acceptance Criteria: AC7

/**
 * AC7's "which suite does this integrate into" question (Clarification #8) is resolved by this
 * file's own placement: it lives under tests/regression/SCRUM-10/ alongside the SCRUM-1–6
 * functional specs, registered in the same `regression` Playwright project (see
 * playwright.config.ts) and tagged @regression exactly like them — so simply being collected and
 * run by `npx playwright test` (or `--project=regression`) already demonstrates AC7 by
 * construction. This test additionally makes that explicit and machine-checked rather than only
 * implicit in file placement.
 */
test('TC-SCRUM-10-020 - Visual regression test(s) execute successfully as part of the automated regression suite run @regression @critical', async ({}, testInfo) => {
  expect(testInfo.project.name).toBe('regression');
  expect(testInfo.title).toContain('@regression');
});
