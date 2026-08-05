-- Multi-Agent QA Station — Data & Knowledge layer schema.
-- SQLite via Node's built-in node:sqlite. This is the system of record for
-- run history, test design, execution results, defects, and per-agent
-- decisions — replacing "re-read the markdown files every time" with a
-- queryable store the dashboard and gateway both read from.

CREATE TABLE IF NOT EXISTS stories (
  story_id     TEXT PRIMARY KEY,      -- e.g. 'SCRUM-1'
  title        TEXT NOT NULL,
  target_url   TEXT,                  -- application under test at last run
  jira_status  TEXT,                  -- To Do / In Progress / In Review / Done
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS runs (
  run_id       INTEGER PRIMARY KEY AUTOINCREMENT,
  story_id     TEXT NOT NULL REFERENCES stories(story_id),
  stage        TEXT NOT NULL,         -- analysis / test-design / generation / execution / healing / bug-filing / reporting
  status       TEXT NOT NULL DEFAULT 'in_progress',  -- in_progress / completed / failed
  target_url   TEXT,
  notes        TEXT,
  started_at   TEXT NOT NULL DEFAULT (datetime('now')),
  finished_at  TEXT
);

CREATE TABLE IF NOT EXISTS test_cases (
  test_case_id       TEXT PRIMARY KEY,   -- e.g. 'TC-SCRUM-1-001'
  story_id           TEXT NOT NULL REFERENCES stories(story_id),
  ac_ref             TEXT,               -- e.g. 'AC1' or 'AC4 (boundary)'
  test_type          TEXT,               -- positive / negative / edge / boundary
  priority           TEXT,               -- High / Medium / Low / Highest
  automation_status  TEXT,               -- automated / fixme / manual
  suite              TEXT,               -- smoke / regression / manual
  created_at         TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS executions (
  execution_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  test_case_id  TEXT NOT NULL REFERENCES test_cases(test_case_id),
  run_id        INTEGER REFERENCES runs(run_id),
  status        TEXT NOT NULL,        -- pass / fail / skip
  duration_ms   INTEGER,
  error_message TEXT,
  healed        INTEGER NOT NULL DEFAULT 0,  -- 0/1 - fixed by Test-Healer before this result
  executed_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS defects (
  jira_key       TEXT PRIMARY KEY,    -- e.g. 'SCRUM-7'
  story_id       TEXT NOT NULL REFERENCES stories(story_id),
  test_case_id   TEXT REFERENCES test_cases(test_case_id),
  summary        TEXT NOT NULL,
  status         TEXT,                -- Jira status at last sync
  severity       TEXT,
  root_cause     TEXT,
  filed_at       TEXT NOT NULL DEFAULT (datetime('now')),
  duplicate_of   TEXT,                -- set if this was a re-confirmation comment, not a new ticket
  notes          TEXT
);

CREATE TABLE IF NOT EXISTS coverage_snapshots (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  story_id               TEXT NOT NULL REFERENCES stories(story_id),
  run_id                 INTEGER REFERENCES runs(run_id),
  total_ac               INTEGER,
  covered_ac             INTEGER,
  total_test_cases       INTEGER,
  automated_test_cases   INTEGER,
  pass_count             INTEGER,
  fail_count             INTEGER,
  skip_count             INTEGER,
  final_qa_status        TEXT,        -- PASS / PASS WITH ISSUES / FAIL / REQUIRES HUMAN REVIEW
  snapshot_at            TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Monitoring & Governance layer: an auditable record of what each agent
-- decided, independent of the qa-artifacts markdown narrative. This is
-- what a real observability/governance layer would trace.
CREATE TABLE IF NOT EXISTS agent_decisions (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id                 INTEGER REFERENCES runs(run_id),
  story_id               TEXT NOT NULL REFERENCES stories(story_id),
  agent_name             TEXT NOT NULL,   -- 'Test Plan Agent', 'Analysis Agent', ...
  decision_summary       TEXT NOT NULL,
  requires_human_review  INTEGER NOT NULL DEFAULT 0,
  decided_at             TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Gateway layer: requests received by gateway/server.cjs, queued for a
-- human-driven Claude Code session to pick up (see gateway/README.md for
-- why this can't fully close the loop autonomously today).
CREATE TABLE IF NOT EXISTS trigger_requests (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  story_id     TEXT NOT NULL,
  source       TEXT,                 -- 'webhook' / 'manual' / etc.
  status       TEXT NOT NULL DEFAULT 'queued',  -- queued / picked_up / done
  received_at  TEXT NOT NULL DEFAULT (datetime('now')),
  payload_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_runs_story ON runs(story_id);
CREATE INDEX IF NOT EXISTS idx_executions_test_case ON executions(test_case_id);
CREATE INDEX IF NOT EXISTS idx_executions_run ON executions(run_id);
CREATE INDEX IF NOT EXISTS idx_defects_story ON defects(story_id);
CREATE INDEX IF NOT EXISTS idx_coverage_story ON coverage_snapshots(story_id);
CREATE INDEX IF NOT EXISTS idx_decisions_story ON agent_decisions(story_id);
