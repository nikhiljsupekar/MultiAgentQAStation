import { test } from '@playwright/test';

// Jira Story: SCRUM-2
// Acceptance Criteria: AC1 (email-delivery half)

test.skip(
  'TC-SCRUM-2-008 - Confirmation email is sent after successful registration @manual',
  async () => {
    // Not automated: this project has no mailbox-access or email-testing
    // tooling. Verify manually, or automate only if a disposable-inbox
    // service is added. See qa-artifacts/SCRUM-2/02-test-cases.md Coverage Gaps.
  }
);
