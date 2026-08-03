import { test } from '@playwright/test';

// Jira Story: SCRUM-3
// Acceptance Criteria: AC1 (boundary on "last 5")

test.fixme(
  'TC-SCRUM-3-008 - Exactly 5 most-recent orders shown, older orders excluded @regression',
  async () => {
    // Same blockers as TC-SCRUM-3-002: no order-history UI on this target,
    // and no checkout flow yet to generate 6 real orders to test the
    // boundary against. See qa-artifacts/SCRUM-3/02-test-cases.md.
  }
);
