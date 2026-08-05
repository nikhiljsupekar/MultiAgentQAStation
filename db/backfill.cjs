'use strict';
/**
 * One-time backfill: populates the Data & Knowledge layer with the real
 * history already recorded in qa-artifacts/*.md and Jira (SCRUM-1..6,
 * SCRUM-7/8 defects). Figures here match those documents exactly - this
 * is a seed script reflecting known, already-published results, not a
 * markdown parser. Going forward, each pipeline stage should call
 * db/client.cjs directly instead of needing another backfill.
 *
 * Safe to re-run: story/test-case rows upsert; run/execution/defect/
 * coverage/decision rows are append-only history, so re-running this
 * script twice will duplicate those - only run once per fresh DB.
 */
const { openDb, upsertStory, startRun, finishRun, upsertTestCase, recordExecution,
  recordDefect, recordCoverageSnapshot, recordDecision } = require('./client.cjs');

const TARGET = 'https://www.automationexercise.com/';

const stories = [
  { storyId: 'SCRUM-1', title: 'User can log in with valid credentials', jiraStatus: 'In Review' },
  { storyId: 'SCRUM-2', title: 'New user can create an account', jiraStatus: 'In Review' },
  { storyId: 'SCRUM-3', title: 'User can view their personalized dashboard after login', jiraStatus: 'In Review' },
  { storyId: 'SCRUM-4', title: 'User can add a product to the cart', jiraStatus: 'Done' },
  { storyId: 'SCRUM-5', title: 'User can complete checkout with a valid payment method', jiraStatus: 'Done' },
  { storyId: 'SCRUM-6', title: 'User can log out of their account', jiraStatus: 'In Review' },
];

// [testCaseId, acRef, testType, priority, automationStatus, suite, execStatus, healed]
const testCases = {
  'SCRUM-1': [
    ['TC-SCRUM-1-001', 'AC1', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-1-002', 'AC5', 'positive', 'Medium', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-1-003', 'AC5', 'positive', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-1-004', 'AC2', 'negative', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-1-005', 'AC3', 'negative', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-1-006', 'Inferred', 'edge', 'Medium', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-1-007', 'AC4 (boundary)', 'boundary', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-1-008', 'AC4', 'edge', 'Medium', 'manual', 'manual', 'skip', 0],
    ['TC-SCRUM-1-009', 'AC4 (boundary)', 'boundary', 'High', 'automated', 'regression', 'fail', 0],
  ],
  'SCRUM-2': [
    ['TC-SCRUM-2-001', 'AC1', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-2-002', 'AC5', 'positive', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-2-003', 'AC2', 'negative', 'Medium', 'automated', 'regression', 'pass', 1],
    ['TC-SCRUM-2-004', 'AC3', 'negative', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-2-005', 'AC1', 'positive', 'Medium', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-2-006', 'AC5', 'negative', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-2-007', 'Inferred', 'edge', 'Medium', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-2-008', 'AC1', 'positive', 'Low', 'manual', 'manual', 'skip', 0],
    ['TC-SCRUM-2-009', 'AC1', 'boundary', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-2-010', 'AC1', 'negative', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-2-011', 'AC1', 'boundary', 'Low', 'fixme', 'regression', 'skip', 0],
  ],
  'SCRUM-3': [
    ['TC-SCRUM-3-001', 'AC1 (name)', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-3-002', 'AC1 (orders)', 'positive', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-3-003', 'AC2', 'negative', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-3-004', 'AC1 (balance)', 'positive', 'Low', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-3-005', 'AC3', 'positive', 'Medium', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-3-006', 'AC4', 'negative', 'High', 'automated', 'regression', 'pass', 1],
    ['TC-SCRUM-3-007', 'AC4 (ext)', 'edge', 'Low', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-3-008', 'AC1 (boundary)', 'boundary', 'Low', 'fixme', 'regression', 'skip', 0],
  ],
  'SCRUM-4': [
    ['TC-SCRUM-4-001', 'AC1', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-4-002', 'AC2', 'negative', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-4-003', 'AC3', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-4-004', 'AC4', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-4-005', 'AC5', 'negative', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-4-006', 'AC3 (ext)', 'edge', 'Medium', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-4-007', 'AC1 (boundary)', 'boundary', 'Low', 'automated', 'regression', 'pass', 0],
  ],
  'SCRUM-5': [
    ['TC-SCRUM-5-001', 'AC1', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-5-002', 'AC2', 'negative', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-5-003', 'AC2 (decline)', 'negative', 'Medium', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-5-004', 'AC3', 'positive', 'Medium', 'automated', 'regression', 'pass', 1],
    ['TC-SCRUM-5-005', 'AC3 (tax)', 'positive', 'Low', 'fixme', 'regression', 'skip', 0],
    ['TC-SCRUM-5-006', 'AC4', 'edge', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-5-007', 'AC5', 'edge', 'Low', 'fixme', 'regression', 'skip', 0],
  ],
  'SCRUM-6': [
    ['TC-SCRUM-6-001', 'AC1', 'positive', 'High', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-6-002', 'AC2', 'negative', 'High', 'automated', 'regression', 'fail', 0],
    ['TC-SCRUM-6-003', 'AC3', 'positive', 'Medium', 'automated', 'regression', 'pass', 0],
    ['TC-SCRUM-6-004', 'AC4', 'positive', 'Medium', 'automated', 'regression', 'pass', 0],
  ],
};

const finalStatus = {
  'SCRUM-1': 'REQUIRES HUMAN REVIEW',
  'SCRUM-2': 'REQUIRES HUMAN REVIEW',
  'SCRUM-3': 'REQUIRES HUMAN REVIEW',
  'SCRUM-4': 'PASS WITH ISSUES',
  'SCRUM-5': 'PASS WITH ISSUES',
  'SCRUM-6': 'REQUIRES HUMAN REVIEW',
};

const totalAc = { 'SCRUM-1': 5, 'SCRUM-2': 5, 'SCRUM-3': 4, 'SCRUM-4': 5, 'SCRUM-5': 5, 'SCRUM-6': 4 };

const defects = [
  {
    jiraKey: 'SCRUM-7', storyId: 'SCRUM-1', testCaseId: 'TC-SCRUM-1-009',
    summary: 'Account is never locked after 5 consecutive failed login attempts (AC4)',
    status: 'To Do', severity: 'Medium',
    rootCause: 'No dynamic attempt-counting/lockout mechanism on the target application',
    notes: 'Originally filed against saucedemo.com; re-confirmed on automationexercise.com after SCRUM-1 was retargeted, via a comment (dedup rule), not a duplicate ticket.',
  },
  {
    jiraKey: 'SCRUM-8', storyId: 'SCRUM-6', testCaseId: 'TC-SCRUM-6-002',
    summary: 'No Cache-Control header on authenticated pages — back button after logout shows stale "Logged in as" UI (AC2)',
    status: 'To Do', severity: 'Medium',
    rootCause: 'Missing Cache-Control header lets the browser bfcache restore stale authenticated UI after logout; underlying session is correctly terminated server-side.',
    notes: 'Confirmed via raw HTTP response header check, not assumed.',
  },
];

const decisions = [
  { storyId: 'SCRUM-1', agentName: 'Analysis Agent', decisionSummary: 'demo.nopcommerce.com confirmed bot-blocked (HTTP 403); switched to saucedemo.com per user decision.', requiresHumanReview: 1 },
  { storyId: 'SCRUM-2', agentName: 'Analysis Agent', decisionSummary: 'demo.nopcommerce.com confirmed bot-blocked again; switched to automationexercise.com per user decision.', requiresHumanReview: 1 },
  { storyId: 'SCRUM-1', agentName: 'Analysis Agent', decisionSummary: 'Retargeted from saucedemo.com to automationexercise.com to unify the backlog on one target, per explicit user request.', requiresHumanReview: 0 },
  { storyId: 'SCRUM-1', agentName: 'Bug Creator Agent', decisionSummary: 'TC-SCRUM-1-009 re-failure recognized as the same defect as SCRUM-7 (dedup check on parent+label); added a comment instead of filing a duplicate ticket.', requiresHumanReview: 0 },
  { storyId: 'SCRUM-3', agentName: 'Test Case Designer Agent', decisionSummary: 'No dashboard/order-history feature exists on target; 5 of 8 test cases marked test.fixme() rather than fabricating coverage.', requiresHumanReview: 1 },
  { storyId: 'SCRUM-6', agentName: 'Test Healer Agent', decisionSummary: 'TC-SCRUM-6-002 failure root-caused to missing Cache-Control header - a genuine application defect, not an automation bug; no healing attempted, escalated to Bug Creator.', requiresHumanReview: 1 },
];

function main() {
  const db = openDb();

  for (const s of stories) {
    upsertStory(db, { storyId: s.storyId, title: s.title, targetUrl: TARGET, jiraStatus: s.jiraStatus });

    const runId = startRun(db, { storyId: s.storyId, stage: 'full-pipeline', targetUrl: TARGET, notes: 'Backfilled from qa-artifacts/' });

    const cases = testCases[s.storyId];
    let pass = 0, fail = 0, skip = 0, automated = 0;
    for (const [testCaseId, acRef, testType, priority, automationStatus, suite, execStatus, healed] of cases) {
      upsertTestCase(db, { testCaseId, storyId: s.storyId, acRef, testType, priority, automationStatus, suite });
      if (automationStatus === 'automated') {
        automated++;
        recordExecution(db, { testCaseId, runId, status: execStatus, healed });
        if (execStatus === 'pass') pass++;
        else if (execStatus === 'fail') fail++;
      } else {
        skip++;
      }
    }

    recordCoverageSnapshot(db, {
      storyId: s.storyId, runId,
      totalAc: totalAc[s.storyId], coveredAc: totalAc[s.storyId],
      totalTestCases: cases.length, automatedTestCases: automated,
      passCount: pass, failCount: fail, skipCount: skip,
      finalQaStatus: finalStatus[s.storyId],
    });

    finishRun(db, { runId, status: fail > 0 || skip > 0 ? 'completed_with_findings' : 'completed', notes: finalStatus[s.storyId] });
  }

  for (const d of defects) recordDefect(db, d);
  for (const dec of decisions) recordDecision(db, dec);

  db.close();
  console.log('Backfill complete:', stories.length, 'stories,', defects.length, 'defects,', decisions.length, 'decisions logged.');
}

main();
