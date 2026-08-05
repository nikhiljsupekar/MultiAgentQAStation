# AI Governance Policy — Multi-Agent QA Station

**Policy ID:** GOV-QASTATION-01
**Version:** 1.0
**Effective:** 2026-08-05
**Owner:** Nikhil Supekar (Reporter/Approver on the Jira `SCRUM` project)
**Scope:** All eight agents defined in `.claude/agents/*.md`, orchestrated by `.claude/skills/multi-agent-qa/SKILL.md`.

This document is the Monitoring & Governance layer's policy artifact. Every rule below already exists *behaviorally* — enforced by instructions inside the individual agent files — before this document was written. This policy's job is to state those rules in one place, explicitly, auditable, and versioned, rather than leaving them scattered and implicit. Where this document and an agent `.md` file ever disagree, the agent file is the actual enforced behavior; file an issue to reconcile them.

## 1. Autonomy boundaries — what agents may do without a human

| Action | Autonomous? | Enforced by |
|---|---|---|
| Fetch/read a Jira story, analyze requirements | ✅ Yes | Analysis Agent |
| Design test cases from an analysis | ✅ Yes | Test-Case-Designer Agent |
| Generate/modify Playwright automation code | ✅ Yes | Test-Generator Agent, Test-Healer Agent |
| Execute tests against the target application | ✅ Yes | Test-Executor Agent |
| Transition a Jira story `To Do → In Progress` | ✅ Yes | Analysis Agent only |
| Transition a Jira story to `Done` / `In Review` | ✅ Yes | Summary-Reporter Agent only, gated on Final QA Status (§3) |
| File a new Jira bug ticket for a confirmed application defect | ✅ Yes | Bug-Creator Agent, gated on defect confirmation (§2) |
| Comment on an existing Jira ticket (dedup case) | ✅ Yes | Bug-Creator Agent |
| **Transition, resolve, or close *any* Jira issue other than the two cases above** | ❌ **Never** | Explicit rule in `bugcreator.md`: "Never transition, resolve, close, or delete any Jira issue, including the ticket you just created or the parent Story." |
| Switch the target application under test | ❌ **No — requires human confirmation** | `SKILL.md` cross-cutting rule: "stop and ask before picking a substitute target; don't silently swap it" |
| Mark a described behavior as passing without live verification | ❌ **Never** | `SKILL.md`: "if a described behavior can't be verified against the real target, mark that test case `test.fixme()` with a reason, not a fake passing assertion" |
| Retry a healing fix beyond 2 attempts | ❌ **Capped** | `SKILL.md` + `test-healer.md`: 2-attempt cap, then mandatory escalation to `REQUIRES_HUMAN_REVIEW` |

## 2. Defect-filing guardrails (Bug-Creator Agent)

1. Only failures classified `Application Bug` / `APPLICATION_BUG` by the Executor or Healer may be filed — never automation bugs, locator issues, timing issues, or environment issues.
2. A duplicate check (`searchJiraIssuesUsingJql`, `parent = <STORY> AND labels = bug`) is mandatory before every filing. A genuine duplicate gets a comment, never a second ticket — proven in practice when SCRUM-1 was retargeted and TC-SCRUM-1-009's re-failure was correctly attributed to the existing SCRUM-7, not filed again.
3. Every ticket must carry full reproduction evidence (steps, expected vs. actual, error text, screenshot/trace reference) traced back to its originating Story and Test Case ID — no invented or embellished repro steps.
4. Bug tickets are always filed as `Subtask`, parented to the originating Story — never standalone/unlinked.

## 3. Human-in-the-loop escalation triggers

The Summary-Reporter Agent assigns exactly one of four Final QA Statuses per story, each with a defined routing:

| Final QA Status | Jira transition | Meaning |
|---|---|---|
| `PASS` | → Done | Everything designed was executed and passed. |
| `PASS WITH ISSUES` | → Done | Everything *executable* passed; some test cases are blocked by target/data gaps, not failures (SCRUM-4, SCRUM-5). |
| `FAIL` | → In Review | Unresolved failures remain after the retry cap. |
| `REQUIRES HUMAN REVIEW` | → In Review | A confirmed defect was filed, and/or a large coverage gap needs a human decision on target strategy (SCRUM-1, 2, 3, 6). |

A story is never left ambiguous between these four states, and the routing is mechanical, not judgment-based — the same Final QA Status always produces the same Jira transition.

## 4. Data handling & test hygiene

- Test accounts are self-provisioned and disposable per run (`tests/regression/fixtures/signup-test-data.ts`'s `uniqueEmail()`), never a shared/reused credential that could lock out other work — the one exception (`test@test.com`, reused deliberately for the duplicate-email negative case) is documented as such in code comments, not accidental.
- No production or real customer data is used anywhere; every target is a public demo application.
- No secrets are hardcoded — Jira/email credentials are GitHub Actions secrets, never committed.

## 5. Observability

- Every pipeline run is recorded in the Data & Knowledge layer (`db/qastation.db`): per-story coverage snapshots, per-test-case executions, defects, and a decision log (`agent_decisions` table) capturing which agent made which call and whether it required human review — queryable independent of the qa-artifacts markdown narrative.
- CI (`qa-pipeline.yml`) uploads the Playwright, Monocart, and Allure reports as artifacts on every run, plus trend history on GitHub Pages, so a run's outcome is never only inferable from a pass/fail badge.

## 6. What this policy does *not* yet cover (open gaps, stated plainly)

- **No RBAC.** There is currently one human approver. A multi-person team would need role separation (who can approve a target switch vs. who can accept a `REQUIRES_HUMAN_REVIEW` gap) — not implemented.
- **No cost/token governance.** Runs are not currently budgeted or rate-limited against LLM spend.
- **No formal model/prompt versioning or eval harness.** The agent `.md` files are the prompts; they are git-versioned, but not evaluated against a golden test set before a change ships.

Stating these gaps here — rather than only in conversation — is itself part of the governance discipline: a policy that omits its own blind spots isn't one you can trust.
