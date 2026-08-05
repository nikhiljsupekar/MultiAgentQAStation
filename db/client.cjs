'use strict';
/**
 * Data-access layer for the Data & Knowledge layer (SQLite via Node's
 * built-in node:sqlite - no native-compile dependency). Used three ways:
 *   1. required as a module by db/backfill.cjs, docs dashboard generator,
 *      and gateway/server.cjs
 *   2. invoked directly as a CLI during a live pipeline run
 *      (node db/client.cjs run:start SCRUM-3 analysis)
 *   3. read-only queries power the gateway's /api/* endpoints
 */
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const DB_PATH = path.join(__dirname, 'qastation.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

function openDb() {
  const db = new DatabaseSync(DB_PATH);
  db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  return db;
}

function upsertStory(db, { storyId, title, targetUrl, jiraStatus }) {
  db.prepare(
    `INSERT INTO stories (story_id, title, target_url, jira_status)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(story_id) DO UPDATE SET
       title = excluded.title,
       target_url = excluded.target_url,
       jira_status = excluded.jira_status,
       updated_at = datetime('now')`
  ).run(storyId, title, targetUrl || null, jiraStatus || null);
}

function startRun(db, { storyId, stage, targetUrl, notes }) {
  const info = db.prepare(
    `INSERT INTO runs (story_id, stage, target_url, notes) VALUES (?, ?, ?, ?)`
  ).run(storyId, stage, targetUrl || null, notes || null);
  return Number(info.lastInsertRowid);
}

function finishRun(db, { runId, status, notes }) {
  db.prepare(
    `UPDATE runs SET status = ?, notes = COALESCE(?, notes), finished_at = datetime('now') WHERE run_id = ?`
  ).run(status, notes || null, runId);
}

function upsertTestCase(db, { testCaseId, storyId, acRef, testType, priority, automationStatus, suite }) {
  db.prepare(
    `INSERT INTO test_cases (test_case_id, story_id, ac_ref, test_type, priority, automation_status, suite)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(test_case_id) DO UPDATE SET
       ac_ref = excluded.ac_ref, test_type = excluded.test_type, priority = excluded.priority,
       automation_status = excluded.automation_status, suite = excluded.suite`
  ).run(testCaseId, storyId, acRef || null, testType || null, priority || null, automationStatus || null, suite || null);
}

function recordExecution(db, { testCaseId, runId, status, durationMs, errorMessage, healed }) {
  db.prepare(
    `INSERT INTO executions (test_case_id, run_id, status, duration_ms, error_message, healed)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(testCaseId, runId || null, status, durationMs || null, errorMessage || null, healed ? 1 : 0);
}

function recordDefect(db, { jiraKey, storyId, testCaseId, summary, status, severity, rootCause, duplicateOf, notes }) {
  db.prepare(
    `INSERT INTO defects (jira_key, story_id, test_case_id, summary, status, severity, root_cause, duplicate_of, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(jira_key) DO UPDATE SET
       status = excluded.status, notes = excluded.notes`
  ).run(jiraKey, storyId, testCaseId || null, summary, status || null, severity || null, rootCause || null, duplicateOf || null, notes || null);
}

function recordCoverageSnapshot(db, s) {
  db.prepare(
    `INSERT INTO coverage_snapshots
       (story_id, run_id, total_ac, covered_ac, total_test_cases, automated_test_cases, pass_count, fail_count, skip_count, final_qa_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    s.storyId, s.runId || null, s.totalAc || 0, s.coveredAc || 0, s.totalTestCases || 0,
    s.automatedTestCases || 0, s.passCount || 0, s.failCount || 0, s.skipCount || 0, s.finalQaStatus || null
  );
}

function recordDecision(db, { runId, storyId, agentName, decisionSummary, requiresHumanReview }) {
  db.prepare(
    `INSERT INTO agent_decisions (run_id, story_id, agent_name, decision_summary, requires_human_review)
     VALUES (?, ?, ?, ?, ?)`
  ).run(runId || null, storyId, agentName, decisionSummary, requiresHumanReview ? 1 : 0);
}

function queueTriggerRequest(db, { storyId, source, payload }) {
  const info = db.prepare(
    `INSERT INTO trigger_requests (story_id, source, payload_json) VALUES (?, ?, ?)`
  ).run(storyId, source || 'webhook', payload ? JSON.stringify(payload) : null);
  return Number(info.lastInsertRowid);
}

// --- Queries -----------------------------------------------------------

function getStories(db) {
  return db.prepare(`SELECT * FROM stories ORDER BY story_id`).all();
}

function getLatestCoveragePerStory(db) {
  return db.prepare(`
    SELECT c.* FROM coverage_snapshots c
    INNER JOIN (
      SELECT story_id, MAX(id) AS max_id FROM coverage_snapshots GROUP BY story_id
    ) latest ON c.story_id = latest.story_id AND c.id = latest.max_id
    ORDER BY c.story_id
  `).all();
}

function getOpenDefects(db) {
  return db.prepare(`SELECT * FROM defects WHERE duplicate_of IS NULL ORDER BY filed_at DESC`).all();
}

function getAllDefects(db) {
  return db.prepare(`SELECT * FROM defects ORDER BY filed_at DESC`).all();
}

function getTestCasesForStory(db, storyId) {
  return db.prepare(`SELECT * FROM test_cases WHERE story_id = ? ORDER BY test_case_id`).all(storyId);
}

function getRunsForStory(db, storyId) {
  return db.prepare(`SELECT * FROM runs WHERE story_id = ? ORDER BY started_at DESC`).all(storyId);
}

function getRecentDecisions(db, limit) {
  return db.prepare(`SELECT * FROM agent_decisions ORDER BY decided_at DESC LIMIT ?`).all(limit || 50);
}

function getSummaryStats(db) {
  const stories = db.prepare(`SELECT COUNT(*) AS n FROM stories`).get().n;
  const testCases = db.prepare(`SELECT COUNT(*) AS n FROM test_cases`).get().n;
  const automated = db.prepare(`SELECT COUNT(*) AS n FROM test_cases WHERE automation_status = 'automated'`).get().n;
  const defects = db.prepare(`SELECT COUNT(*) AS n FROM defects WHERE duplicate_of IS NULL`).get().n;
  const executions = db.prepare(`SELECT COUNT(*) AS n FROM executions`).get().n;
  const passRate = db.prepare(`
    SELECT
      SUM(CASE WHEN status = 'pass' THEN 1 ELSE 0 END) AS passed,
      COUNT(*) AS total
    FROM executions WHERE status IN ('pass','fail')
  `).get();
  return {
    stories, testCases, automated, defects, executions,
    passRate: passRate.total ? Math.round((passRate.passed / passRate.total) * 1000) / 10 : null,
  };
}

module.exports = {
  DB_PATH, openDb,
  upsertStory, startRun, finishRun, upsertTestCase, recordExecution,
  recordDefect, recordCoverageSnapshot, recordDecision, queueTriggerRequest,
  getStories, getLatestCoveragePerStory, getOpenDefects, getAllDefects,
  getTestCasesForStory, getRunsForStory, getRecentDecisions, getSummaryStats,
};

// --- CLI -----------------------------------------------------------------
// node db/client.cjs run:start SCRUM-3 analysis
// node db/client.cjs decision:log SCRUM-3 "Analysis Agent" "Confirmed target reachable" 0
if (require.main === module) {
  const [cmd, ...args] = process.argv.slice(2);
  const db = openDb();
  switch (cmd) {
    case 'run:start': {
      const [storyId, stage, targetUrl] = args;
      const id = startRun(db, { storyId, stage, targetUrl });
      console.log('run_id:', id);
      break;
    }
    case 'run:finish': {
      const [runId, status, notes] = args;
      finishRun(db, { runId: Number(runId), status, notes });
      console.log('run finished:', runId, status);
      break;
    }
    case 'decision:log': {
      const [storyId, agentName, decisionSummary, requiresHumanReview] = args;
      recordDecision(db, { storyId, agentName, decisionSummary, requiresHumanReview: requiresHumanReview === '1' });
      console.log('decision logged');
      break;
    }
    case 'stats': {
      console.log(getSummaryStats(db));
      break;
    }
    default:
      console.log('Usage: node db/client.cjs <run:start|run:finish|decision:log|stats> ...');
  }
  db.close();
}
