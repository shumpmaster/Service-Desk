// The event reader's own tests (spec S-020, J1, J16, AC8, AC47): small records made here, not the
// locked cases. Each test names the rule it holds the reader to.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { rounds, latestRound, verdictLine, headingVerdict, criticCheckKind, checkTitle } from '../../src/lib/reviewrounds.js';
import { handoverWriter, handoverItem } from '../../src/lib/sessionevents.js';
import { STALL_MS } from '../../src/lib/recordevents.js';

const SHA = 'a'.repeat(40);
const commit = (sha, files, date, name = 'builder', parents = []) => ({
  sha, parents, author: { name, email: `${name}@agents.invalid`, date }, committer: { name, email: `${name}@agents.invalid`, date },
  message: `Records\n\nAgent-Session: session_01X\n`, files: files.map((f) => ({ filename: f, status: 'added' })),
});
const project = (files, extra = {}) => ({
  project: 'owner/Service-Desk', main: SHA, files,
  commits: [commit(SHA, Object.keys(files), '2026-11-01T10:00:00Z')], ...extra,
});

test('J1 (xi): verdict lines in the census spellings, never the template line or a mid-line quotation', () => {
  assert.equal(verdictLine('Verdict: PASS'), 'PASS');
  assert.equal(verdictLine('​Verdict: FAIL'), 'FAIL');
  assert.equal(verdictLine('**Verdict:** FAIL'), 'FAIL');
  assert.equal(verdictLine('ROUND 2 VERDICT: FAIL (two findings)'), 'FAIL');
  assert.equal(verdictLine("The round's verdict was PASS."), 'PASS');
  assert.equal(verdictLine('Verdict: PASS | FAIL'), null);
  assert.equal(verdictLine('The file says Verdict: PASS here'), null);
  assert.equal(headingVerdict('## Round 3 (PASS)'), 'PASS');
  assert.equal(headingVerdict('## Round 2: FAIL'), 'FAIL');
});

test('J1 (xi): rounds by their headings, the latest round of a file listed newest first, a recorder\'s copy above', () => {
  const t = ['Verdict: PASS', '', '# Check', '', '## Round 1', 'Verdict: FAIL', '', '## Round 2', 'Verdict: PASS'].join('\n');
  const rs = rounds(t);
  assert.deepEqual(rs.map((r) => [r.k, r.verdict, r.line]), [[1, 'FAIL', 5], [2, 'PASS', 8]]);
  assert.equal(latestRound(rs).k, 2);
  const nf = rounds(['# Checks', '## Round 2', 'Verdict: PASS', '## Round 1', 'Verdict: FAIL'].join('\n'));
  assert.equal(latestRound(nf).verdict, 'PASS');
  const one = rounds('# A check\nVerdict: FAIL\n');
  assert.equal(one.length, 1);
  assert.equal(one[0].whole, true);
  const copy = rounds(['Verdict: PASS', '# Check', '## Round 1', 'Verdict: FAIL', '## Round 2', 'no verdict here'].join('\n'));
  assert.equal(latestRound(copy).verdict, 'PASS');
});

test('J1 (xiii): a Critic\'s check told by its title, in the six tests\' order', () => {
  assert.equal(criticCheckKind('The Critic on queue/P-001-stop.md'), 'cold');
  assert.equal(criticCheckKind('A cold read of the gate card'), 'cold');
  assert.equal(criticCheckKind('Neutral-phrasing check of research questions'), null);
  assert.equal(criticCheckKind('Definition-of-ready check of the brief'), 'readiness');
  assert.equal(criticCheckKind('Check of the brief docs/PROJECT.md'), 'readiness');
  assert.equal(criticCheckKind('Check of the problem (docs/PROJECT.md) and the pre-mortem (brief'), 'premortem');
  assert.equal(criticCheckKind('Check of the milestone lines'), null);
  assert.equal(criticCheckKind('The stop-6 notes, read cold by the Critic'), 'cold');
  assert.equal(criticCheckKind('Something else'), null);
  assert.equal(checkTitle('Verdict: PASS\n\n**The Critic on the card: more'), 'The Critic on the card');
});

test('J1 (ix)(a): a set-aside plan round per round with a fixed verdict, a heading naming two specs no event', () => {
  const files = {
    'reviews/S-009/_plan-rounds-1-3.md': ['# Plan rounds', '## Round 1 — S-009', 'Verdict: FAIL', '## Round 2 — S-009 and S-010', 'Verdict: FAIL', '## Round 3 — S-009', 'Verdict: PASS'].join('\n'),
  };
  const { events } = readTimeline({ now: '2026-11-02T00:00:00Z', projects: [project(files)] });
  const rv = events.filter((e) => e.kind === 'review');
  assert.deepEqual(rv.map((e) => [e.state, e.who]), [['failed', 'critic'], ['passed', 'critic']]);
  assert.ok(rv.every((e) => e.project === 'owner/Service-Desk' && /^reviews\/S-009\/_plan-rounds-1-3\.md:\d+@/.test(e.source)));
});

test('J1 (ix)(c), (d): a build review and its join-up review are two events, `who` the Reviewer', () => {
  const files = { 'reviews/S-012/_reviewer-build.md': '# Build review of S-012\nVerdict: PASS\n\n# Join-up review — S-012\nAll fits.\n' };
  const { events } = readTimeline({ now: '2026-11-02T00:00:00Z', projects: [project(files)] });
  const rv = events.filter((e) => e.kind === 'review');
  assert.equal(rv.length, 2);
  assert.deepEqual(rv.map((e) => e.title), ['The build passes independent review', 'The pieces fit together']);
  assert.ok(rv.every((e) => e.who === 'reviewer' && e.state === 'passed'));
});

test('J1 (ix)(h): a two-part file is two events, by each part\'s heading; excluded words make none', () => {
  const files = {
    'reviews/M9/_stage-review.md': ['# M9 (S-001): the Reviewer\'s rounds', '## D. Stage 4, round 2: build', 'Verdict: PASS', '## E. Stage 6a confirmation: build', 'Verdict: FAIL'].join('\n'),
    'reviews/M9/_security.md': ['# The Reviewer\'s security check of the build', 'Verdict: PASS', '## Again', 'Verdict: PASS'].join('\n'),
  };
  const { events } = readTimeline({ now: '2026-11-02T00:00:00Z', projects: [project(files)] });
  const rv = events.filter((e) => e.kind === 'review');
  assert.deepEqual(rv.map((e) => [e.title, e.who]), [['The build passes independent review', 'not recorded'], ['The build fails independent review', 'not recorded']]);
});

test('J16: a handover names its writer on line 3, and its path its item', () => {
  assert.equal(handoverWriter('# Handover\n\nWritten by the Chief of Staff (session_01ABC) on 1 Nov.'), 'session_01ABC');
  assert.equal(handoverWriter('# Handover\n'), null);
  assert.equal(handoverItem('docs/handoff/2026-11-01-p002-27.md'), 'P-002');
  assert.equal(handoverItem('docs/handoff/notes.md'), null);
});

test('AC8: a step is stalled after two hours', () => {
  assert.equal(STALL_MS, 2 * 60 * 60 * 1000);
});

test('AC47: every event but a session start and a handover has a number, and the same records give the same numbers', () => {
  const files = { 'reviews/S-009/_plan-rounds-1-2.md': '# R\n## Round 1\nVerdict: FAIL\n## Round 2\nVerdict: PASS\n' };
  const input = { now: '2026-11-02T00:00:00Z', projects: [project(files)] };
  const a = readTimeline(input).events;
  const b = readTimeline(input).events;
  assert.ok(a.filter((e) => !['session start', 'handover'].includes(e.kind)).every((e) => typeof e.number === 'string' && e.number));
  assert.deepEqual(a.map((e) => e.number), b.map((e) => e.number));
});
