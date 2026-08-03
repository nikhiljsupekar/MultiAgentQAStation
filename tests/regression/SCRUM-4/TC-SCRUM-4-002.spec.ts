import { test } from '@playwright/test';

// Jira Story: SCRUM-4
// Acceptance Criteria: AC2

test.fixme(
  'TC-SCRUM-4-002 - Attempting to add an out-of-stock product is blocked @regression',
  async () => {
    // Confirmed live: every product in automationexercise.com's catalog is
    // always "In Stock" - there is no out-of-stock product to exercise this
    // case against. See qa-artifacts/SCRUM-4/02-test-cases.md.
  }
);
