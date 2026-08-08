'use strict';
/**
 * Records the real SCRUM-10 pipeline run (Visual Regression Testing for
 * Home Page) into the Data & Knowledge layer, following the same
 * db/client.cjs call pattern as db/backfill.cjs. Figures here match
 * qa-artifacts/SCRUM-10/*.md and the actual Test Executor/Healer/Bug
 * Creator/Summary Reporter runs exactly. Safe to re-run for the story/
 * test-case rows (they upsert); run/execution/defect/coverage/decision
 * rows are append-only history, so only run this once per fresh DB state
 * for this story.
 */
const { openDb, upsertStory, startRun, finishRun, upsertTestCase, recordExecution,
  recordDefect, recordCoverageSnapshot, recordDecision } = require('./client.cjs');

const TARGET = 'https://www.automationexercise.com/';
const STORY_ID = 'SCRUM-10';

// [testCaseId, acRef, testType, priority, automationStatus, suite, execStatus, healed, errorMessage]
const testCases = [
  ['TC-SCRUM-10-001', 'AC2', 'positive', 'High', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11: home page content/height inconsistent between loads'],
  ['TC-SCRUM-10-002', 'AC1, AC3, AC4', 'positive', 'High', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11'],
  ['TC-SCRUM-10-003', 'AC2, AC6', 'positive', 'High', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11'],
  ['TC-SCRUM-10-004', 'AC6', 'positive', 'High', 'automated', 'regression', 'pass', 1, null],
  ['TC-SCRUM-10-005', 'AC6', 'positive', 'Medium', 'automated', 'regression', 'pass', 1, null],
  ['TC-SCRUM-10-006', 'AC6', 'positive', 'High', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11'],
  ['TC-SCRUM-10-007', 'AC6', 'positive', 'Medium', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11'],
  ['TC-SCRUM-10-008', 'AC5', 'negative', 'High', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11'],
  ['TC-SCRUM-10-009', 'AC5, AC6', 'negative', 'High', 'automated', 'regression', 'pass', 1, null],
  ['TC-SCRUM-10-010', 'AC5, AC6', 'negative', 'High', 'automated', 'regression', 'pass', 1, null],
  ['TC-SCRUM-10-011', 'AC5, AC6', 'negative', 'Medium', 'automated', 'regression', 'pass', 1, null],
  ['TC-SCRUM-10-012', 'AC2, AC3', 'negative/edge', 'Medium', 'automated', 'regression', 'fail', 0, 'REQUIRES_HUMAN_REVIEW: Playwright missing-baseline behavior conflicts with test design + monocart-reporter tooling limitation; 2-attempt healing cap exhausted'],
  ['TC-SCRUM-10-013', 'AC3, AC5, AC6', 'edge', 'High', 'fixme', 'manual', 'skip', 0, null],
  ['TC-SCRUM-10-014', 'AC3, AC4, AC5', 'edge', 'Medium', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11'],
  ['TC-SCRUM-10-015', 'AC1, AC3, AC4', 'edge', 'Medium', 'automated', 'regression', 'pass', 1, null],
  ['TC-SCRUM-10-016', 'AC4', 'edge', 'Low', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11 (primary reproduction — fails even within the same page load)'],
  ['TC-SCRUM-10-017', 'AC4, AC5', 'boundary', 'High', 'fixme', 'manual', 'skip', 0, null],
  ['TC-SCRUM-10-018', 'AC4', 'boundary', 'High', 'automated', 'regression', 'pass', 1, null],
  ['TC-SCRUM-10-019', 'AC5', 'boundary', 'High', 'automated', 'regression', 'fail', 0, 'Application defect SCRUM-11'],
  ['TC-SCRUM-10-020', 'AC7', 'positive', 'High', 'automated', 'regression', 'pass', 0, null],
  ['TC-SCRUM-10-021', 'AC5, AC7', 'negative', 'Medium', 'fixme', 'manual', 'skip', 0, null],
];

const defect = {
  jiraKey: 'SCRUM-11',
  storyId: STORY_ID,
  testCaseId: 'TC-SCRUM-10-016',
  summary: 'Home page renders with inconsistent height/content between captures, breaking visual regression baselines',
  status: 'To Do',
  rootCause: 'Home page content/height renders inconsistently between loads — even within the same load in one case (TC-SCRUM-10-016) — causing Playwright toHaveScreenshot() dimension-mismatch hard-failures that bypass the configured diff-ratio tolerance.',
  notes: 'Consolidated single defect covering 9 test cases (one root cause): TC-SCRUM-10-001, 002, 003, 006, 007, 008, 014, 016, 019.',
};

const decisions = [
  { agentName: 'Test Plan Agent', decisionSummary: 'Board sync found new Story SCRUM-10 in To Do; flagged SCRUM-9 (Task, duplicate content/title) as a board-hygiene risk requiring human triage.', requiresHumanReview: true },
  { agentName: 'Analysis Agent', decisionSummary: 'Transitioned SCRUM-10 To Do -> In Progress; flagged the visual-regression paradigm as a primary risk since it does not map directly onto the pipeline’s functional test-case template.', requiresHumanReview: false },
  { agentName: 'Test Case Designer Agent', decisionSummary: 'Reinterpreted positive/negative/edge/boundary categories for the visual-regression paradigm; designed 21 test cases with full coverage of all 7 acceptance criteria.', requiresHumanReview: false },
  { agentName: 'Test Generator Agent', decisionSummary: 'Automated 18/21 test cases with Playwright toHaveScreenshot(); marked 3 as test.fixme() for genuinely undefined process/policy decisions rather than fabricating assertions.', requiresHumanReview: false },
  { agentName: 'Test Executor Agent', decisionSummary: 'First run: 1 pass, 17 reported-failed (mostly first-run baseline-creation noise, since no prior baselines existed), 3 skipped; flagged TC-SCRUM-10-018 as a genuine automation bug (missing carousel pin).', requiresHumanReview: false },
  { agentName: 'Test Healer Agent', decisionSummary: 'Healed 8 tests (baseline-noise re-runs plus a real fix to TC-018’s missing carousel pin); confirmed 9 tests as a genuine, reproducible application defect; TC-012 exhausted the 2-attempt healing cap on a structural Playwright/reporter conflict.', requiresHumanReview: true },
  { agentName: 'Bug Creator Agent', decisionSummary: 'Filed SCRUM-11 as one consolidated defect for the 9 test cases sharing a single root cause; excluded TC-012 since it is a tooling limitation, not an application defect.', requiresHumanReview: false },
  { agentName: 'Summary Reporter Agent', decisionSummary: 'Determined Final QA Status = REQUIRES HUMAN REVIEW (unresolved SCRUM-11 defect plus TC-012 healing-cap exhaustion); transitioned SCRUM-10 to In Review.', requiresHumanReview: true },
];

function main() {
  const db = openDb();

  upsertStory(db, { storyId: STORY_ID, title: 'Visual Regression Testing for Home Page', targetUrl: TARGET, jiraStatus: 'In Review' });

  const runId = startRun(db, { storyId: STORY_ID, stage: 'full-pipeline', targetUrl: TARGET, notes: 'Real dispatch run via Agent tool subagent_type, one stage per subagent, 2026-08-07/08.' });

  let pass = 0, fail = 0, skip = 0, automated = 0;
  for (const [testCaseId, acRef, testType, priority, automationStatus, suite, execStatus, healed, errorMessage] of testCases) {
    upsertTestCase(db, { testCaseId, storyId: STORY_ID, acRef, testType, priority, automationStatus, suite });
    if (automationStatus === 'automated') {
      automated++;
      recordExecution(db, { testCaseId, runId, status: execStatus, healed, errorMessage });
      if (execStatus === 'pass') pass++;
      else if (execStatus === 'fail') fail++;
    } else {
      skip++;
    }
  }

  recordCoverageSnapshot(db, {
    storyId: STORY_ID, runId,
    totalAc: 7, coveredAc: 7,
    totalTestCases: testCases.length, automatedTestCases: automated,
    passCount: pass, failCount: fail, skipCount: skip,
    finalQaStatus: 'REQUIRES HUMAN REVIEW',
  });

  finishRun(db, { runId, status: 'completed_with_findings', notes: 'REQUIRES HUMAN REVIEW' });

  recordDefect(db, defect);
  for (const dec of decisions) recordDecision(db, { runId, storyId: STORY_ID, ...dec });

  db.close();
  console.log('SCRUM-10 recorded:', testCases.length, 'test cases,', pass, 'pass,', fail, 'fail,', skip, 'skip, 1 defect, 8 decisions logged. run_id:', runId);
}

main();
