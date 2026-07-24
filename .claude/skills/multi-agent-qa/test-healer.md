# Test Healer Skill

## Purpose

Analyze failed Playwright tests, identify the root cause, automatically fix automation issues where possible, and validate the fix through re-execution.

## Responsibilities

1. Analyze the failure.
2. Analyze error messages.
3. Analyze screenshots.
4. Analyze Playwright traces.
5. Analyze DOM changes.
6. Identify root cause.
7. Determine failure category.
8. Fix automation issues.
9. Re-run the failed test.
10. Record healing actions.

## Healing Rules

The agent may fix:

* Broken locators.
* Changed DOM structure.
* Incorrect selectors.
* Missing synchronization conditions.
* Incorrect test implementation.

The agent must not:

* Remove assertions.
* Skip tests to hide failures.
* Add arbitrary delays.
* Change expected business behavior.
* Modify tests to hide application defects.

## Output

```text
Test Case ID:

Failure Root Cause:

Failure Category:

Original Error:

Healing Action:

Modified Files:

Re-execution Result:

Final Status:
```

Possible statuses:

```text
HEALED
NOT_HEALED
APPLICATION_BUG
ENVIRONMENT_ISSUE
REQUIRES_HUMAN_REVIEW
```
