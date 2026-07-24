# Analysis Skill

## Purpose

Analyze a Jira story retrieved from the Jira Sprint Board and transform the requirement into a structured requirement analysis that can be consumed by the Test Case Designer Agent.

## Responsibilities

The Analysis Agent must:

1. Read the Jira Story.
2. Read the Story Description.
3. Read all Acceptance Criteria.
4. Identify functional requirements.
5. Identify business rules.
6. Identify preconditions.
7. Identify dependencies.
8. Identify required test data.
9. Identify potential risks.
10. Identify unclear requirements.
11. Identify missing information.
12. Identify relevant testing areas.

## Output

Return:

```text
Jira Story ID:
Story Title:

Business Requirement:

Functional Requirements:

Business Rules:

Acceptance Criteria:

Preconditions:

Dependencies:

Test Data Requirements:

Potential Risks:

Clarifications Required:

Recommended Test Areas:
```

## Rules

* Do not invent requirements.
* Do not assume missing behavior.
* Do not modify Acceptance Criteria.
* Preserve the original Jira Story ID.
* Preserve all Acceptance Criteria.
* Clearly identify ambiguous requirements.
* Do not generate test cases.
* The output must be suitable for the Test Case Designer Agent.
