import { test } from '@playwright/test';

// Jira Story: SCRUM-5
// Acceptance Criteria: AC5

test.fixme(
  'TC-SCRUM-5-007 - Payment page times out after 10 minutes of inactivity @regression',
  async () => {
    // A real 10-minute wait is impractical in a normal CI run - the same
    // class of gap as SCRUM-1's 15-minute lockout wait (TC-SCRUM-1-008).
    // Recommend manual/scheduled verification. See qa-artifacts/SCRUM-5/02-test-cases.md.
  }
);
