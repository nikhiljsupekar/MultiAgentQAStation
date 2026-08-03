import { test } from '@playwright/test';

// Jira Story: SCRUM-1
// Acceptance Criteria: AC4

test.skip(
  'TC-SCRUM-1-008 - Login succeeds after the 15-minute lockout period elapses @manual',
  async () => {
    // A real 15-minute wait is impractical to automate in CI. Moot on this
    // target regardless - there is no lockout mechanism to elapse from at
    // all (see TC-SCRUM-1-009). See qa-artifacts/SCRUM-1/02-test-cases.md.
  }
);
