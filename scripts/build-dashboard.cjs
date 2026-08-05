'use strict';
/**
 * Presentation layer: generates docs/dashboard.html from the Data &
 * Knowledge layer (db/qastation.db). Static output, same pattern as
 * docs/test-plan.html - no live server to operate, matching the lesson
 * learned from the earlier (removed) live dashboard attempt.
 *
 * Chart built per the dataviz skill: status colors reserved for pass/
 * fail/skip (never categorical), 24px-capped bar thickness with 4px
 * rounded data-ends, 2px surface gaps between segments, legend + direct
 * labels + hover tooltips, table view underneath as the accessible
 * fallback. Colors are the skill's validated default light-mode tokens,
 * used unmodified against a matching light chart surface.
 */
const path = require('node:path');
const fs = require('node:fs');
const {
  openDb, getStories, getLatestCoveragePerStory, getOpenDefects,
  getAllDefects, getRecentDecisions, getSummaryStats,
} = require('../db/client.cjs');

const COLOR = {
  good: '#0ca30c',
  critical: '#d03b3b',
  muted: '#898781',
  warning: '#fab219',
  surface: '#fcfcfb',
  primaryInk: '#0b0b0b',
  secondaryInk: '#52514e',
  mutedInk: '#898781',
  gridline: '#e1e0d9',
  baseline: '#c3c2b7',
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function buildBarChart(coverage) {
  const rows = coverage.map((c) => ({
    story: c.story_id,
    pass: c.pass_count || 0,
    fail: c.fail_count || 0,
    skip: c.skip_count || 0,
    total: c.total_test_cases || 0,
  }));
  const maxTotal = Math.max(...rows.map((r) => r.total), 1);

  const labelW = 92;
  const chartW = 620;
  const barThick = 22; // <= 24px cap
  const bandH = 42;
  const gap = 2; // surface gap between segments
  const svgW = labelW + chartW + 70;
  const svgH = bandH * rows.length + 30;
  const scale = (chartW - 10) / maxTotal;

  let bars = '';
  let y = 20;
  for (const r of rows) {
    const segs = [
      { key: 'pass', val: r.pass, color: COLOR.good },
      { key: 'fail', val: r.fail, color: COLOR.critical },
      { key: 'skip', val: r.skip, color: COLOR.muted },
    ];
    let x = labelW;
    const barY = y + (bandH - barThick) / 2;

    bars += `<text x="${labelW - 12}" y="${y + bandH / 2 + 4}" text-anchor="end" font-size="13" font-weight="600" fill="${COLOR.primaryInk}">${esc(r.story)}</text>`;

    segs.forEach((s, i) => {
      if (s.val <= 0) return;
      const w = Math.max(s.val * scale - (i < segs.length - 1 ? gap : 0), 0);
      const isLast = i === segs.filter((z) => z.val > 0).length - 1;
      const rx = isLast ? 4 : 0;
      bars += `<g class="seg" data-story="${esc(r.story)}" data-label="${s.key}" data-value="${s.val}">
        <rect x="${x}" y="${barY}" width="${w}" height="${barThick}" rx="${rx}" fill="${s.color}"></rect>
      </g>`;
      // Direct label only if segment is wide enough to hold it comfortably.
      if (w > 22) {
        const textColor = s.key === 'skip' ? '#fff' : '#fff';
        bars += `<text x="${x + w / 2}" y="${barY + barThick / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${textColor}">${s.val}</text>`;
      }
      x += w + gap;
    });

    bars += `<text x="${labelW + chartW + 12}" y="${y + bandH / 2 + 4}" font-size="12" fill="${COLOR.secondaryInk}">${r.total} total</text>`;
    y += bandH;
  }

  // Gridline + axis (recessive, hairline).
  const axisY = 20 + rows.length * bandH;
  bars = `<line x1="${labelW}" y1="20" x2="${labelW}" y2="${axisY}" stroke="${COLOR.baseline}" stroke-width="1"></line>` + bars;

  return { svg: `<svg viewBox="0 0 ${svgW} ${svgH}" width="100%" style="max-width:${svgW}px" role="img" aria-label="Test execution by story">${bars}</svg>`, rows };
}

function main() {
  const db = openDb();
  const stories = getStories(db);
  const coverage = getLatestCoveragePerStory(db);
  const openDefects = getOpenDefects(db);
  const allDefects = getAllDefects(db);
  const decisions = getRecentDecisions(db, 12);
  const stats = getSummaryStats(db);
  db.close();

  const covByStory = Object.fromEntries(coverage.map((c) => [c.story_id, c]));
  const { svg: chartSvg } = buildBarChart(coverage);

  const storyRows = stories.map((s) => {
    const c = covByStory[s.story_id] || {};
    const statusBadge = (status) => {
      const cls = { 'Done': 'badge-done', 'In Review': 'badge-review', 'To Do': 'badge-todo' }[status] || 'badge-todo';
      return `<span class="badge ${cls}">${esc(status || '—')}</span>`;
    };
    return `<tr>
      <td><b>${esc(s.story_id)}</b></td>
      <td>${esc(s.title)}</td>
      <td>${statusBadge(s.jira_status)}</td>
      <td>${esc(c.final_qa_status || '—')}</td>
      <td>${c.total_test_cases || 0}</td>
      <td>${c.automated_test_cases || 0}</td>
      <td class="ink-good">${c.pass_count || 0}</td>
      <td class="ink-critical">${c.fail_count || 0}</td>
      <td class="ink-muted">${c.skip_count || 0}</td>
    </tr>`;
  }).join('\n');

  const defectCards = allDefects.map((d) => `
    <div class="defect-card ${d.duplicate_of ? 'is-dup' : ''}">
      <div class="defect-head">
        <span class="jira-key">${esc(d.jira_key)}</span>
        <span class="badge badge-${(d.severity || 'medium').toLowerCase()}">${esc(d.severity || 'Medium')}</span>
        ${d.duplicate_of ? '<span class="badge badge-todo">Re-confirmed, not duplicated</span>' : ''}
      </div>
      <p class="defect-summary">${esc(d.summary)}</p>
      <p class="defect-meta"><b>Story:</b> ${esc(d.story_id)} &nbsp;·&nbsp; <b>Test Case:</b> ${esc(d.test_case_id || '—')} &nbsp;·&nbsp; <b>Status:</b> ${esc(d.status || '—')}</p>
      <p class="defect-root"><b>Root cause:</b> ${esc(d.root_cause || '—')}</p>
    </div>`).join('\n');

  const decisionRows = decisions.map((dec) => `
    <tr>
      <td>${esc(dec.story_id)}</td>
      <td>${esc(dec.agent_name)}</td>
      <td>${esc(dec.decision_summary)}</td>
      <td>${dec.requires_human_review ? '<span class="badge badge-warning">⚠ Human review</span>' : '<span class="badge badge-done">✓ Autonomous</span>'}</td>
    </tr>`).join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Multi-Agent QA Station — Live Dashboard</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root{
    --navy:#0b1f4d; --blue:#123a8f; --ink:#1a2233; --sub:#54607a; --line:#dde3ee; --bg:#ffffff; --panel:#f6f8fc;
    --good:${COLOR.good}; --critical:${COLOR.critical}; --muted:${COLOR.muted}; --warning:${COLOR.warning};
  }
  *{box-sizing:border-box}
  body{margin:0; background:var(--bg); color:var(--ink); font:15px/1.6 -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
  .wrap{max-width:1000px; margin:0 auto; padding:0 28px 80px}
  header.cover{
    background:linear-gradient(120deg, var(--navy) 0%, var(--blue) 100%); color:#fff;
    padding:40px 28px; margin-bottom:32px;
  }
  header.cover .inner{max-width:1000px; margin:0 auto}
  header.cover .eyebrow{font-size:12.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; opacity:.9; margin:0 0 8px}
  header.cover h1{margin:0 0 8px; font-size:27px}
  header.cover .sub{margin:0; font-size:14px; opacity:.9}

  .stats{display:grid; grid-template-columns:repeat(5,1fr); gap:14px; margin:-38px 0 34px; position:relative; z-index:2}
  .stat{background:#fff; border:1px solid var(--line); border-radius:12px; padding:16px 18px; box-shadow:0 8px 24px rgba(11,31,77,.08)}
  .stat b{display:block; font-size:26px; font-weight:800; color:var(--navy)}
  .stat span{font-size:11.5px; color:var(--sub); font-weight:600; text-transform:uppercase; letter-spacing:.02em}

  section{margin-bottom:40px}
  h2{font-size:18px; margin:0 0 14px; padding-bottom:8px; border-bottom:2px solid var(--blue)}

  .chart-card{background:${COLOR.surface}; border:1px solid var(--line); border-radius:12px; padding:20px}
  .legend{display:flex; gap:18px; margin-bottom:14px; font-size:12.5px; color:var(--sub); font-weight:600}
  .legend span{display:inline-flex; align-items:center; gap:6px}
  .legend i{width:10px; height:10px; border-radius:3px; display:inline-block}
  .seg{cursor:pointer}
  #tooltip{
    position:fixed; display:none; background:#1a2233; color:#fff; font-size:12px; padding:6px 10px;
    border-radius:6px; pointer-events:none; z-index:50; white-space:nowrap;
  }

  table{width:100%; border-collapse:collapse; font-size:13px; margin-top:16px}
  th,td{text-align:left; padding:8px 10px; border-bottom:1px solid var(--line)}
  th{background:var(--panel); color:var(--sub); font-weight:600; font-size:11px; text-transform:uppercase; letter-spacing:.02em}
  .ink-good{color:var(--good); font-weight:700}
  .ink-critical{color:var(--critical); font-weight:700}
  .ink-muted{color:var(--muted); font-weight:600}

  .badge{display:inline-block; padding:2px 9px; border-radius:99px; font-size:11px; font-weight:700; white-space:nowrap}
  .badge-done{background:#e4f7ea; color:#186a3a}
  .badge-review{background:#fff6dd; color:#8a5a00}
  .badge-todo{background:#eef1f6; color:#48526b}
  .badge-warning{background:#fff3cf; color:#7a5200}
  .badge-medium{background:#fff6dd; color:#8a5a00}
  .badge-high{background:#fdeaea; color:#a3231f}

  .defect-card{border:1px solid var(--line); border-radius:12px; padding:16px 18px; margin-bottom:12px; background:#fff}
  .defect-card.is-dup{opacity:.7}
  .defect-head{display:flex; align-items:center; gap:8px; margin-bottom:8px}
  .jira-key{font-weight:800; color:var(--navy); font-size:13px}
  .defect-summary{margin:0 0 6px; font-weight:600}
  .defect-meta, .defect-root{margin:2px 0; font-size:12.5px; color:var(--sub)}

  footer{padding-top:18px; border-top:1px solid var(--line); color:var(--sub); font-size:12px; display:flex; justify-content:space-between}
</style>
</head>
<body>

<header class="cover">
  <div class="inner">
    <p class="eyebrow">Data &amp; Knowledge Layer · Presentation Layer</p>
    <h1>Multi-Agent QA Station — Live Dashboard</h1>
    <p class="sub">Generated from <code>db/qastation.db</code> · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC</p>
  </div>
</header>

<div class="wrap">
  <div class="stats">
    <div class="stat"><b>${stats.stories}</b><span>Jira Stories</span></div>
    <div class="stat"><b>${stats.testCases}</b><span>Test Cases</span></div>
    <div class="stat"><b>${stats.automated}</b><span>Automated</span></div>
    <div class="stat"><b>${stats.passRate != null ? stats.passRate + '%' : '—'}</b><span>Pass Rate</span></div>
    <div class="stat"><b>${openDefects.length}</b><span>Open Defects</span></div>
  </div>

  <section>
    <h2>Test Execution by Story</h2>
    <div class="chart-card">
      <div class="legend">
        <span><i style="background:${COLOR.good}"></i>Pass</span>
        <span><i style="background:${COLOR.critical}"></i>Fail</span>
        <span><i style="background:${COLOR.muted}"></i>Not automated (fixme / manual)</span>
      </div>
      ${chartSvg}
    </div>
    <table>
      <tr><th>Story</th><th>Title</th><th>Jira Status</th><th>Final QA Status</th><th>Test Cases</th><th>Automated</th><th>Pass</th><th>Fail</th><th>Skip</th></tr>
      ${storyRows}
    </table>
  </section>

  <section>
    <h2>Defects Found by the Pipeline</h2>
    ${defectCards || '<p>No defects on record.</p>'}
  </section>

  <section>
    <h2>Agent Decisions &amp; Governance Log</h2>
    <p style="color:var(--sub); font-size:13px; margin-top:-6px">Monitoring &amp; Governance layer — an auditable trace of what each agent decided, independent of the qa-artifacts narrative.</p>
    <table>
      <tr><th>Story</th><th>Agent</th><th>Decision</th><th>Outcome</th></tr>
      ${decisionRows}
    </table>
  </section>

  <footer>
    <span>Claude Code · Jira MCP · Playwright · SQLite (node:sqlite) · GitHub Actions</span>
    <span>github.com/nikhiljsupekar/MultiAgentQAStation</span>
  </footer>
</div>

<div id="tooltip"></div>
<script>
  var tooltip = document.getElementById('tooltip');
  document.querySelectorAll('.seg').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var story = el.getAttribute('data-story');
      var label = el.getAttribute('data-label');
      var value = el.getAttribute('data-value');
      tooltip.textContent = story + ' — ' + label + ': ' + value;
      tooltip.style.left = (e.clientX + 12) + 'px';
      tooltip.style.top = (e.clientY + 12) + 'px';
      tooltip.style.display = 'block';
    });
    el.addEventListener('mouseleave', function () { tooltip.style.display = 'none'; });
  });
</script>
</body>
</html>
`;

  const outPath = path.join(__dirname, '..', 'docs', 'dashboard.html');
  fs.writeFileSync(outPath, html);
  console.log('Dashboard written:', outPath);
}

main();
