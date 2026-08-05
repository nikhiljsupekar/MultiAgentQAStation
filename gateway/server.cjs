'use strict';
/**
 * API Gateway layer: a small local Express server fronting the Data &
 * Knowledge layer with auth, rate limiting, and request logging - the
 * pattern a real API Management/Kong layer would provide, scoped down to
 * what's honestly operable from a laptop with no hosting budget.
 *
 * IMPORTANT LIMITATION (stated here, not hidden): POST /webhook/trigger
 * authenticates and queues a request in trigger_requests - it does NOT
 * and CANNOT autonomously start a real pipeline run. Actually executing
 * the 8-agent pipeline still requires a Claude Code session to pick the
 * queued request up (see docs/architecture.md's own "How execution
 * actually gets started today" section - this gateway doesn't change
 * that boundary, it just gives it a real entry point instead of pretending
 * the boundary doesn't exist).
 */
const express = require('express');
const {
  openDb, getStories, getLatestCoveragePerStory, getOpenDefects,
  getAllDefects, getTestCasesForStory, getRunsForStory, getRecentDecisions,
  getSummaryStats, queueTriggerRequest,
} = require('../db/client.cjs');

const PORT = Number(process.env.GATEWAY_PORT) || 4400;
const API_KEY = process.env.GATEWAY_API_KEY || 'dev-only-local-key';

const app = express();
app.use(express.json());

// --- Request logging (Monitoring layer entry point) -----------------------
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(JSON.stringify({
      ts: new Date().toISOString(), method: req.method, path: req.path,
      status: res.statusCode, ms: Date.now() - start, ip: req.ip,
    }));
  });
  next();
});

// --- Rate limiting (in-memory, per-IP, gateway-level concern) -------------
const RATE_LIMIT = 60; // requests per window
const RATE_WINDOW_MS = 60_000;
const hits = new Map();
app.use((req, res, next) => {
  const now = Date.now();
  const bucket = hits.get(req.ip) || [];
  const recent = bucket.filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(req.ip, recent);
  if (recent.length > RATE_LIMIT) {
    return res.status(429).json({ error: 'rate_limited', retryAfterMs: RATE_WINDOW_MS });
  }
  next();
});

// --- Auth (all routes except /health) -------------------------------------
function requireApiKey(req, res, next) {
  const key = req.get('x-api-key');
  if (key !== API_KEY) return res.status(401).json({ error: 'unauthorized' });
  next();
}

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'qa-station-gateway' }));

app.use(requireApiKey);

// --- Read API (backed by the Data & Knowledge layer) ----------------------
app.get('/api/stats', (req, res) => {
  const db = openDb();
  const stats = getSummaryStats(db);
  db.close();
  res.json(stats);
});

app.get('/api/stories', (req, res) => {
  const db = openDb();
  const stories = getStories(db);
  const coverage = getLatestCoveragePerStory(db);
  db.close();
  const covByStory = Object.fromEntries(coverage.map((c) => [c.story_id, c]));
  res.json(stories.map((s) => ({ ...s, coverage: covByStory[s.story_id] || null })));
});

app.get('/api/stories/:storyId', (req, res) => {
  const db = openDb();
  const testCases = getTestCasesForStory(db, req.params.storyId);
  const runs = getRunsForStory(db, req.params.storyId);
  db.close();
  if (!testCases.length && !runs.length) return res.status(404).json({ error: 'not_found' });
  res.json({ storyId: req.params.storyId, testCases, runs });
});

app.get('/api/defects', (req, res) => {
  const db = openDb();
  const defects = req.query.all === '1' ? getAllDefects(db) : getOpenDefects(db);
  db.close();
  res.json(defects);
});

app.get('/api/decisions', (req, res) => {
  const db = openDb();
  const decisions = getRecentDecisions(db, Number(req.query.limit) || 50);
  db.close();
  res.json(decisions);
});

// --- Trigger endpoint (queues only - see file header) ----------------------
app.post('/webhook/trigger', (req, res) => {
  const { storyId, source } = req.body || {};
  if (!storyId || !/^SCRUM-\d+$/.test(storyId)) {
    return res.status(400).json({ error: 'invalid_story_id', expected: 'SCRUM-<number>' });
  }
  const db = openDb();
  const id = queueTriggerRequest(db, { storyId, source: source || 'webhook', payload: req.body });
  db.close();
  res.status(202).json({
    queued: true, requestId: id, storyId,
    note: 'Queued only - a Claude Code session must pick this up and run the pipeline; this gateway cannot start one autonomously today.',
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API Gateway listening on http://localhost:${PORT}`);
    console.log(`Auth: header 'x-api-key: <GATEWAY_API_KEY>' (default 'dev-only-local-key' if unset)`);
  });
}

module.exports = app;
