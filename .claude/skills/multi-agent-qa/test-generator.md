# Test generator skill

## Purpose

Convert approved test case designs into maintainable Playwright TypeScript automation.

## Responsibilities

1. Read the Test Case Design.
2. Identify Automation Candidates.
3. Create Playwright tests.
4. Follow the existing project architecture.
5. Use Page Object Model where applicable.
6. Use stable Playwright locators.
7. Use appropriate Playwright assertions.
8. Avoid hardcoded waits.
9. Reuse fixtures.
10. Reuse authentication state where applicable.
11. Add appropriate test tags.
12. Maintain Jira Story traceability.
13. Maintain Test Case ID traceability.

## Example

```typescript
test('TC-001 - Valid Login @smoke', async ({ loginPage }) => {
  // Jira Story: JIRA-101
  // Acceptance Criteria: AC-1

  await loginPage.login(
    process.env.USERNAME!,
    process.env.PASSWORD!
  );

  await expect(loginPage.dashboard).toBeVisible();
});
```

## Rules

* Do not modify business requirements.
* Do not remove assertions.
* Do not use arbitrary `waitForTimeout`.
* Do not modify unrelated files.
* Prefer stable locators.
* Follow existing project coding standards.
