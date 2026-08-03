import { test } from '@playwright/test';

// Jira Story: SCRUM-4
// Acceptance Criteria: AC5

test.fixme(
  'TC-SCRUM-4-005 - Requesting more than available stock is capped with a validation error @regression',
  async () => {
    // No stock ceiling is exposed anywhere in this target's UI - the
    // quantity field has no visible max, so there is no known limit to test
    // the cap against. See qa-artifacts/SCRUM-4/02-test-cases.md.
  }
);
