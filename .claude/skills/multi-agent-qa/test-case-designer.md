# Test Case Designer Skill

## Purpose

Convert the structured requirement analysis into comprehensive test cases.

## Responsibilities

Create test cases covering:

### Positive Scenarios

Validate valid inputs and expected business workflows.

### Negative Scenarios

Validate invalid inputs, incorrect workflows, validation errors, and unauthorized actions.

### Edge Scenarios

Validate unusual but realistic conditions.

### Boundary Scenarios

Validate minimum and maximum supported values where applicable.

## Every Test Case Must Contain

```text
Test Case ID:
Jira Story ID:
Acceptance Criterion:
Test Scenario:
Test Type:
Priority:
Preconditions:
Test Data:
Test Steps:
Expected Result:
Automation Candidate:
```

## Traceability

Every Acceptance Criterion must map to one or more test cases.

Use:

```text
Jira Story
    ↓
Acceptance Criterion
    ↓
Test Case ID
```

## Rules

* Do not create duplicate test cases.
* Do not create irrelevant test cases.
* Do not skip Acceptance Criteria.
* Include Positive, Negative, and Edge scenarios.
* Identify automation candidates.
* Prioritize high-risk scenarios.
* Do not write Playwright code.
