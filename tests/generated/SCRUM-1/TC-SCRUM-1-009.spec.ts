import { test } from '@playwright/test';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC4 (boundary)

test.fixme(
  'TC-SCRUM-1-009 - Account not locked below the failure threshold @regression',
  async () => {
    // saucedemo.com has no dynamic attempt-counting lockout - locked_out_user
    // is either permanently locked or it isn't. There is no "4 vs 5 attempts"
    // boundary to test on this target. Raise back on SCRUM-1.
  }
);
