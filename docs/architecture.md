# Multi-Agent QA Station — Architecture

How a Jira story (project `SCRUM`) turns into executed Playwright tests and a QA report, via seven agent roles running in a fixed pipeline.

## Pipeline overview

```mermaid
flowchart TD
    JB["Jira Board (SCRUM)\nstory in To Do"] --> A["1. Analysis Agent"]
    A -->|"transitions story"| TIP(("Jira: In Progress"))
    A --> A2["01-requirement-analysis.md"]
    A2 --> B["2. Test-Case-Designer Agent"]
    B --> B2["02-test-cases.md\n(Test Case IDs + @smoke/@regression tags)"]
    B2 --> C["3. Test-Generator Agent"]
    C --> C2["tests/regression/&lt;STORY&gt;/*.spec.ts\n03-test-generation-summary.md"]
    C2 --> D["4. Test-Executor Agent"]
    D -->|"failures found"| E["5. Test-Healer Agent"]
    E -->|"fix + re-run (max 2 attempts)"| D
    D -->|"application bug found"| G["6. Bug Creator Agent"]
    E -->|"application bug found"| G
    G -->|"files Jira ticket\n(Subtask, parent = Story)"| JBUG(("Jira: Bug ticket"))
    D -->|"all resolved or retry cap hit"| F["7. Summary-Reporter Agent"]
    G --> F
    F --> F2["0X-qa-summary-final.md"]
    F -->|"PASS / PASS WITH ISSUES"| JBD(("Jira: Done"))
    F -->|"FAIL / REQUIRES HUMAN REVIEW"| JBR(("Jira: In Review"))
```

## Execution walkthrough (one story, e.g. SCRUM-1)

```mermaid
sequenceDiagram
    participant J as Jira Board (SCRUM)
    participant A as Analysis Agent
    participant D as Test-Case-Designer
    participant G as Test-Generator
    participant E as Test-Executor
    participant H as Test-Healer
    participant B as Bug-Creator
    participant S as Summary-Reporter

    J->>A: story in "To Do"
    A->>J: transition To Do -> In Progress
    A->>A: read description + acceptance criteria,<br/>extract requirements, risks, open questions
    A->>D: 01-requirement-analysis.md

    D->>D: map every AC to test cases<br/>(positive / negative / edge / boundary)
    D->>G: 02-test-cases.md (Test Case IDs, smoke/regression tags)

    G->>G: generate Playwright specs<br/>(shared Page Object + fixtures)
    G->>E: tests/regression/<STORY>/*.spec.ts

    E->>E: npx playwright test (smoke gates regression)
    alt any test fails
        E->>H: failed test + evidence (trace, screenshot)
        H->>H: diagnose root cause, fix the script
        H->>E: re-run healed test (max 2 attempts, then escalate)
    end
    alt failure classified as Application Bug
        E->>B: defect details + evidence
        H->>B: defect details + evidence (APPLICATION_BUG)
        B->>B: check for existing ticket under the story
        B->>J: create Bug ticket (Subtask, parent = Story)
        B->>S: bug ticket key(s)
    end
    E->>S: final execution results (pass/fail/skip per test)

    S->>S: compile coverage, healing summary, bug tickets, final status
    S->>J: transition to In Review (needs human) or Done (pass)
```

## How execution actually gets started today

Each of the eight stages (Test Plan plus the seven per-story agents) runs as an independent subagent, dispatched via the `Agent` tool with `subagent_type` set to that agent's `name:` field (e.g. `subagent_type: "Analysis Agent"`). An earlier version of this doc said dispatch wasn't supported in this environment and had one session read each `.claude/agents/*.md` file and act it out directly instead — that limitation no longer holds (confirmed working 2026-08-06), and the fallback is retired. See `.claude/skills/multi-agent-qa/SKILL.md` for the exact dispatch sequence and prompts.

Because each subagent starts with a clean context — no memory of the orchestrating session or of prior stages — the orchestrator passes the Jira Story ID and the relevant input file path explicitly in every dispatch prompt, and dispatches stages one at a time, in order, waiting for each stage's output file to exist before starting the next. The diagrams above describe the division of responsibility and handoffs; that design is now the literal execution model, not just an illustration of intent.

## Jira status as the pipeline's state machine

```mermaid
stateDiagram-v2
    [*] --> ToDo
    ToDo --> InProgress: Analysis Agent picks up the story
    InProgress --> InReview: Summary-Reporter, if FAIL / REQUIRES HUMAN REVIEW
    InProgress --> Done: Summary-Reporter, if PASS / PASS WITH ISSUES
    InReview --> [*]: human resolves and re-runs if needed
    Done --> [*]
```

`To Do` is the queue of unprocessed stories — the Analysis Agent never touches a story already `In Progress`, `In Review`, or `Done`.

## Agent responsibility map

| # | Agent | Definition | Reads | Writes |
|---|---|---|---|---|
| 1 | Analysis | `.claude/agents/analysis.md` | Jira story (via Jira MCP) | `qa-artifacts/<STORY>/01-requirement-analysis.md` |
| 2 | Test-Case-Designer | `.claude/agents/test-case-designer.md` | `01-requirement-analysis.md` | `qa-artifacts/<STORY>/02-test-cases.md` |
| 3 | Test-Generator | `.claude/agents/test-generator.md` | `02-test-cases.md` | `tests/regression/<STORY>/*.spec.ts`, `qa-artifacts/<STORY>/03-test-generation-summary.md` |
| 4 | Test-Executor | `.claude/agents/test-executor.md` | `tests/regression/<STORY>/*.spec.ts`, `tests/smoke/*.spec.ts` | Playwright reports (`reports/`), pass/fail results |
| 5 | Test-Healer | `.claude/agents/test-healer.md` | Failed tests + evidence from Test-Executor | Repaired spec files, healing notes |
| 6 | Bug-Creator | `.claude/agents/bugcreator.md` | Application-Bug-classified failures from Test-Executor/Test-Healer | Jira Bug ticket (issue type `Subtask`, `parent` = Story) via Jira MCP |
| 7 | Summary-Reporter | `.claude/agents/summary-reporter.md` | Results from all prior stages, incl. Bug-Creator ticket keys | `qa-artifacts/<STORY>/0X-qa-summary-final.md`, Jira status transition |

See [`qa-artifacts/SCRUM-1/`](../qa-artifacts/SCRUM-1/) for a real, completed example of every file this pipeline produces for one story.
