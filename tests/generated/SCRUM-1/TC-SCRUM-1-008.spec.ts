import { test } from '@playwright/test';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC4

test.skip(
  'TC-SCRUM-1-008 - Login succeeds after the 15-minute lockout period elapses @manual',
  async () => {
    // Not testable on the current target at all: saucedemo.com's
    // locked_out_user is a permanently-locked demo account with no
    // time-based unlock. This AC (temporary 15-minute lockout) does not
    // correspond to any real behavior on this target. Raise back on SCRUM-1
    // rather than attempting to automate.
  }
);
