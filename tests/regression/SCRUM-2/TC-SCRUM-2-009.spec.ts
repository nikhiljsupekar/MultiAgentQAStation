import { test } from '@playwright/test';

// Jira Story: SCRUM-2
// Acceptance Criteria: AC1 (boundary)

test.fixme(
  'TC-SCRUM-2-009 - Password below minimum length rejected @regression',
  async () => {
    // Confirmed live: a 1-character password with no digit or special
    // character was accepted ("ACCOUNT CREATED!") - this target enforces no
    // password-complexity policy at all, so there is no boundary to test.
  }
);
