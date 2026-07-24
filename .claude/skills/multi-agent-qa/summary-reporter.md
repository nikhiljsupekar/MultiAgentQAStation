# Summary Reporter Skill

## Purpose

Generate a complete QA summary from the results produced by all QA agents.

## Responsibilities

Collect:

* Jira Story details.
* Acceptance Criteria.
* Test Case Design.
* Automation results.
* Execution results.
* Healing results.
* Unresolved failures.

## Report

```text
QA AUTOMATION SUMMARY

Total Jira Stories:
Stories Processed:

Total Acceptance Criteria:

Total Test Cases:

Positive Test Cases:
Negative Test Cases:
Edge Test Cases:

Automated Tests:

Tests Executed:
Passed:
Failed:
Skipped:
Flaky:

Tests Healed:

Application Bugs:

Automation Bugs:

Human Review Required:

Acceptance Criteria Coverage:

Automation Coverage:

Overall Status:

Recommendations:
```

## Traceability

Maintain:

```text
Jira Story
    ↓
Acceptance Criteria
    ↓
Test Case
    ↓
Playwright Test
    ↓
Execution Result
    ↓
Healing Result
```

## Final Status

The final status should be one of:

```text
PASS
PASS WITH ISSUES
FAIL
REQUIRES HUMAN REVIEW
```
