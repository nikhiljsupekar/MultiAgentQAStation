# Test Executor Skill

## Purpose

Execute Playwright tests and collect complete execution evidence.

## Responsibilities

1. Identify tests to execute.
2. Execute the required test suite.
3. Support tag-based execution.
4. Capture pass/fail results.
5. Capture screenshots for failures.
6. Capture Playwright traces.
7. Capture videos when enabled.
8. Capture execution logs.
9. Classify failures.

## Failure Categories

```text
Application Bug
Automation Bug
Locator Issue
Timing Issue
Test Data Issue
Environment Issue
Network Issue
Authentication Issue
Configuration Issue
Unknown
```

## Output

```text
Total Tests:
Passed:
Failed:
Skipped:
Flaky:

Failed Tests:

Test Case ID:
Jira Story:
Error:
Failure Classification:
Screenshot:
Trace:
```

## Rules

* Never hide failures.
* Preserve failure evidence.
* Clearly classify failures.
* Send failed tests to the Test Healer Agent.
* Send successful execution results to the Summary Reporter Agent.
