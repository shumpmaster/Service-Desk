// The event reader's own tests for its second round (the Reviewer's findings 1 to 6 and 11, the Design
// reviewer's finding 5): small records made here, not the locked cases. Each test names its spec line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { OWNER_LOGIN, isOwnerName, rosterRole, writtenBy } from '../../src/lib/eventbase.js';
import config from '../../src/lib/config.js';

const NR = 'not recorded';
const hex = (n) => n.toString(16).padStart(40, '0');
let seq = 0;
/** A commit as GitHub's REST API gives it (README:46: changed paths, no diff). */
function commit({ sha = hex(seq += 1), parent = null, name = 'orchestrator', email, date, message = 'Records', files = [] }) {
  const em = email || (name === OWNER_LOGIN ? 'redacted@invalid' : `${name}@agents.invalid`);
  return {
    sha, parents: parent ? [{ sha: parent }] : [],
    commit: { author: { name, email: em, date }, committer: { name, email: em, date }, message },
    files: files.map((f) => (typeof f === 'string' ? { filename: f, status: 'added' } : f)),
  };
}
/** A main line from commits given oldest first. */
function mainLine(specs) {
  const out = [];
  for (const s of specs) out.push(commit({ ...s, parent: out.length ? out[out.length - 1].sha : null }));
  return out;
}
const read = (project, now = '2026-12-02T00:00:00Z') => readTimeline({ now, projects: [project] }).events;

test('"Who decided" (b), specs/S-020.md:415: an older main-line commit touching the ledger and the version file is not the uptake', () => {
  const files = {
    'docs/LEDGER.md': '# Ledger\n\n## L-0062 — The desk takes model 3.9 (S-042)\ndate: 2026-12-01\ntype: adoption\n',
    'governance/OPERATING_MODEL_VERSION': '3.9.0\n',
    'decisions/P-005/stop-8.md': 'Decision: re-specify\nProxy: done at the owner\'s request\n',
  };
  const cs = mainLine([
    { date: '2026-11-14T00:00:00Z', message: 'Model 3.7.3 sync', files: [{ filename: 'docs/LEDGER.md', status: 'modified' }, { filename: 'governance/OPERATING_MODEL_VERSION', status: 'modified' }] },
    { name: 'chief-of-staff', date: '2026-11-20T00:00:00Z', message: 'Stop 8 answered\n\nAgent-Session: session_01A', files: ['decisions/P-005/stop-8.md'] },
    { name: OWNER_LOGIN, date: '2026-12-01T00:00:00Z', message: 'Takes 3.9', files: [{ filename: 'docs/LEDGER.md', status: 'modified' }, { filename: 'governance/OPERATING_MODEL_VERSION', status: 'modified' }] },
  ]);
  const ev = read({ project: 'o/Service-Desk', main: cs[2].sha, files, commits: cs });
  const stop8 = ev.find((e) => e.id.endsWith('decisions/P-005/stop-8.md'));
  assert.equal(stop8.who, 'owner', 'a Proxy: line committed before the uptake stays Yours');
  assert.equal(stop8.on_behalf_of, null);
  // A Proxy: record added after the real uptake shows By proxy.
  const later = commit({ parent: cs[2].sha, name: 'chief-of-staff', date: '2026-12-01T05:00:00Z', message: 'Stop 10\n\nAgent-Session: session_01B', files: ['decisions/P-005/stop-10.md'] });
  const ev2 = read({ project: 'o/Service-Desk', main: later.sha, files: { ...files, 'decisions/P-005/stop-10.md': 'Decision: drop\nProxy: done at the owner\'s request\n' }, commits: [...cs, later] });
  const stop10 = ev2.find((e) => e.id.endsWith('decisions/P-005/stop-10.md'));
  assert.equal(stop10.who, 'chief-of-staff');
  assert.equal(stop10.on_behalf_of, 'owner');
});

test('The record writer, specs/S-020.md:409: an owner-committed verdict file is `not recorded`, never the Orchestrator', () => {
  const cs = mainLine([{ name: OWNER_LOGIN, date: '2026-11-01T10:00:00Z', message: 'Create reviewer.md', files: ['reviews/63/reviewer.md'] }]);
  const ev = read({ project: 'o/Service-Desk', main: cs[0].sha, files: { 'reviews/63/reviewer.md': 'Verdict: PASS\n' }, commits: cs });
  const e = ev.find((x) => x.id.endsWith('reviews/63/reviewer.md'));
  assert.equal(e.writer, NR);
  assert.equal(e.title, NR, 'no heading: the title is not recorded, never "Review of pull request #63" (AC1)');
  // An agent id's commit with no trailer is that agent's record.
  assert.equal(writtenBy(commit({ name: 'orchestrator', date: '2026-11-01T00:00:00Z' })).writer, 'the Orchestrator');
  assert.equal(writtenBy(commit({ name: 'builder', date: '2026-11-01T00:00:00Z' })).writer, NR, 'another agent id with no trailer, off its build branch, is not recorded (round 3)');
  assert.equal(writtenBy(commit({ name: 'builder', date: '2026-11-01T00:00:00Z', message: 'Work\n\nAgent-Session: session_01Z' })).writer, 'agent builder');
  assert.equal(writtenBy(commit({ name: 'someone', email: 'someone@example.com', date: '2026-11-01T00:00:00Z' })).writer, NR);
});

test('J1 (xx)(f), specs/S-020.md:579, and (d) :419: a ledger ruling\'s writer and time are its adding commit\'s; delegate:orchestrator is the Orchestrator', () => {
  const ledger = [
    '# Ledger', '',
    '## L-0001 — Founded', 'date: 2026-09-24', 'type: ruling', 'decided_by: owner', '',
    '## L-0004 — Tools', 'date: 2026-10-02', 'type: ruling', 'decided_by: delegate:orchestrator (S-003)', '',
    '## L-0005 — Unnamed', 'date: 2026-10-05', 'type: ruling', 'decided_by: owner', '',
  ].join('\n');
  const cs = mainLine([
    { name: 'orchestrator', date: '2026-09-24T14:59:13Z', message: 'Found the repository', files: ['docs/LEDGER.md'] },
    { name: 'orchestrator', date: '2026-10-02T09:00:00Z', message: 'L-0004: the tools', files: [{ filename: 'docs/LEDGER.md', status: 'modified' }] },
    { name: 'orchestrator', date: '2026-12-01T00:24:04Z', message: 'L-0004 corrected', files: [{ filename: 'docs/LEDGER.md', status: 'modified' }] },
  ]);
  const ev = read({ project: 'o/Personal-Org-Operating-Model', main: cs[2].sha, files: { 'docs/LEDGER.md': ledger }, commits: cs });
  const by = (id) => ev.find((e) => e.id.endsWith(`#${id}`));
  assert.equal(by('L-0001').recorded_at, '2026-09-24T14:59:13Z');
  assert.ok(by('L-0001').source.endsWith(`@${cs[0].sha}`));
  assert.equal(by('L-0004').recorded_at, '2026-10-02T09:00:00Z', 'the commit naming it on its date, not the latest ledger change');
  assert.equal(by('L-0004').who, 'the Orchestrator');
  assert.equal(by('L-0004').on_behalf_of, 'owner');
  assert.equal(by('L-0005').recorded_at, NR, 'no held commit is known to have added it');
  assert.equal(by('L-0005').writer, NR);
});

test('AC8, specs/S-020.md:432, as S-022 AC4 and AC5 change it: the clock restarts at each later record; the checks stall like any step', () => {
  const log = [
    { action: 'dispatch', role: 'critic', item: 'P-007', route: 'plan-review', time: '2026-11-15T10:00:00Z' },
    { action: 'dispatch', role: 'builder', item: 'P-008', route: 'build', time: '2026-11-15T10:00:00Z' },
    { action: 'dispatch', role: 'checks', item: 'P-009', route: 'checks', time: '2026-11-15T10:00:00Z' },
    { action: 'dispatch', role: 'reviewer', item: 'P-010', route: 'review', time: '2026-11-15T10:00:00Z' },
  ].map((o) => JSON.stringify(o)).join('\n');
  const files = { 'dispatch-log/2026-11.jsonl': log, 'reviews/P-008/notes.md': 'notes\n', 'reviews/P-010/notes.md': 'notes\n' };
  const cs = mainLine([
    { date: '2026-11-15T10:00:01Z', files: ['dispatch-log/2026-11.jsonl'] },
    { name: 'builder', date: '2026-11-15T11:00:00Z', message: 'Notes\n\nAgent-Session: session_01C', files: ['reviews/P-008/notes.md'] },
    { name: 'reviewer', date: '2026-11-15T15:00:00Z', message: 'Notes\n\nAgent-Session: session_01D', files: ['reviews/P-010/notes.md'] },
  ]);
  const ev = read({ project: 'o/Service-Desk', main: cs[2].sha, files, commits: cs }, '2026-11-15T18:00:00Z');
  const step = (item) => ev.filter((e) => e.source.startsWith('dispatch-log/') && e.piece === item);
  assert.equal(step('P-007')[0].state, 'stalled');
  assert.equal(step('P-008')[0].state, 'stalled', 'S-022 AC4: its clock restarted at the 11:00 record, and 7 hours passed since');
  assert.equal(step('P-009')[0].state, 'stalled', 'S-022 AC5: a step of the checks shows running, then stalled, as an agent\'s step does');
  assert.equal(read({ project: 'o/Service-Desk', main: cs[2].sha, files, commits: cs }, '2026-11-15T12:30:00Z').find((e) => e.source.startsWith('dispatch-log/') && e.piece === 'P-008').state, 'running', 'S-022 AC4: 1 h 30 min after the later record');
  assert.equal(step('P-010')[0].state, 'stalled', 'its only later record came after the 2 hours');
  const early = read({ project: 'o/Service-Desk', main: cs[2].sha, files, commits: cs }, '2026-11-15T11:30:00Z');
  const p7 = early.find((e) => e.source.startsWith('dispatch-log/') && e.piece === 'P-007');
  assert.equal(p7.state, 'running');
  assert.equal(p7.title, NR, 'no "<role> at work" title: the log names none');
});

test('The owner\'s login is the configuration\'s (src/lib/config.js), not a constant', () => {
  assert.equal(OWNER_LOGIN, config.ownerLogin);
  assert.ok(isOwnerName(config.ownerLogin.toUpperCase()));
  assert.ok(!isOwnerName('orchestrator'));
});

test('J1 (xviii), specs/S-020.md:563: a project whose roster the spec does not name gives `not recorded`, never another project\'s role', () => {
  assert.equal(rosterRole('o/Service-Desk', 'plan'), 'critic');
  assert.equal(rosterRole('o/Personal-Org-Operating-Model', 'plan'), 'reviewer');
  assert.equal(rosterRole('o/portfolio', 'reviewer'), NR);
  assert.equal(rosterRole('o/New-Project', 'plan'), NR);
  const files = {
    'reviews/S-009/_plan-rounds-1-2.md': '# R\n## Round 1\nVerdict: FAIL\n## Round 2\nVerdict: PASS\n',
    'reviews/S-009/_reviewer-build.md': '# Build review\nVerdict: PASS\n',
  };
  const cs = mainLine([{ date: '2026-11-01T00:00:00Z', files: Object.keys(files) }]);
  const ev = read({ project: 'o/New-Project', main: cs[0].sha, files, commits: cs }).filter((e) => e.kind === 'review');
  assert.equal(ev.length, 3);
  assert.ok(ev.every((e) => e.who === NR));
});

test('J1 (xx)(f), specs/S-020.md:579: the owner\'s words in a review folder are decision events, Yours; a byte-identical copy is one record', () => {
  const words = '# S-035: the owner\'s answer to Q-026, verbatim (2026-11-10, in the session)\n\nGo with A.\n';
  const files = {
    'reviews/S-035/_owner-answer-q026.md': words,
    'reviews/S-036/_owner-answer-q026.md': words,
    'reviews/L-0164/_owner-instruction-2026-11-30.md': 'Keep it.\n',
    'questions/Q-026-scope.md': '# Q-026\n',
  };
  const cs = mainLine([{ date: '2026-11-10T00:00:00Z', files: Object.keys(files) }]);
  const ev = read({ project: 'o/Personal-Org-Operating-Model', main: cs[0].sha, files, commits: cs }).filter((e) => e.kind === 'decision');
  assert.equal(ev.length, 2);
  assert.ok(ev.every((e) => e.who === 'owner' && e.on_behalf_of === null));
  assert.ok(ev.find((e) => e.id.includes('q026')).links.some((l) => l.startsWith('questions/Q-026-scope.md@')));
  const sd = read({ project: 'o/Service-Desk', main: cs[0].sha, files: { ...files, 'decisions/README.md': 'x\n' }, commits: cs }).filter((e) => e.kind === 'decision');
  assert.equal(sd.length, 0, 'a project with answer records: the owner\'s words kept elsewhere make no event');
});

test('AC51, AC2, specs/S-020.md:448: a session start its own commits place is reconstructed, those commits its support', () => {
  const sid = 'session_01QBwTEST';
  const files = { [`sessions/chief-of-staff/${sid}.jsonl`]: JSON.stringify({ event: 'start', session: sid, time: '2026-11-01T10:00:00Z', doing: 'Plan' }) + '\n', 'questions/P-002-plan-place.md': '# Q\n' };
  const cs = mainLine([
    { name: 'chief-of-staff', date: '2026-11-01T10:05:00Z', message: `Lines\n\nAgent-Session: ${sid}`, files: [`sessions/chief-of-staff/${sid}.jsonl`, 'questions/P-002-plan-place.md'] },
  ]);
  const e = read({ project: 'o/Service-Desk', main: cs[0].sha, files, commits: cs }).find((x) => x.kind === 'session start');
  assert.equal(e.reconstructed, true);
  assert.deepEqual(e.supported_by, [`https://github.com/o/Service-Desk/commit/${cs[0].sha}`]);
  assert.equal(e.piece, 'P-002');
  const alone = mainLine([{ name: 'chief-of-staff', date: '2026-11-01T10:05:00Z', message: `Lines\n\nAgent-Session: ${sid}`, files: [`sessions/chief-of-staff/${sid}.jsonl`] }]);
  const e2 = read({ project: 'o/Service-Desk', main: alone[0].sha, files, commits: alone }).find((x) => x.kind === 'session start');
  assert.equal(e2.reconstructed, false);
  assert.deepEqual(e2.supported_by, []);
});

test('AC47, specs/S-020.md:444: a sprint a plan names (` · sprints: PR #n`) is its own level inside its milestone', () => {
  const plan = ['# P-003', '## 3. The plan', '- The fix (M4) · done when it works · phase: Build · sprints: PR #465 · why: x', '## 4. Next'].join('\n');
  const cs = mainLine([
    { name: 'builder', date: '2026-11-20T10:00:00Z', message: 'Builds the fix\n\nAgent-Session: session_01E\nSpec: S-014', files: ['src/a.js'] },
  ]);
  const pull = { number: 465, title: 'The fix', state: 'closed', merged_at: null, created_at: '2026-11-20T09:00:00Z', user: { login: OWNER_LOGIN },
    head: { ref: 'build/builder/fix', sha: cs[0].sha }, base: { ref: 'main' }, html_url: 'https://github.com/o/Service-Desk/pull/465', body: '' };
  const ev = read({ project: 'o/Service-Desk', main: cs[0].sha, files: { 'docs/projects/P-003.md': plan }, commits: cs, pulls: [pull], pull_commits: { 465: [cs[0]] } });
  const pr = ev.find((e) => e.kind === 'pull request');
  assert.ok(pr, 'the pull request is read');
  assert.match(pr.number, /^\d+\.\d+\.\d+\.\d+$/, `the pull request is numbered inside its sprint: ${pr.number}`);
  const c = ev.find((e) => e.kind === 'commit');
  if (c) assert.equal(c.number.split('.').slice(0, 3).join('.'), pr.number.split('.').slice(0, 3).join('.'));
});

test('J1 (xv), specs/S-020.md:560, as S-022 AC6 clarifies it: a source check is titled by its first `# ` line; with none, not recorded, never its verdict', () => {
  const files = { 'research/Q-030-source-check.md': '# Source check of Q-030\n\nVerdict: FAIL\n\nfindings\n', 'research/Q-031-source-check.md': 'Verdict: FAIL\nnotes, no heading\n' };
  const cs = mainLine([{ name: 'source-checker', date: '2026-11-01T00:00:00Z', message: 'Check\n\nAgent-Session: session_01F', files: Object.keys(files) }]);
  const ev = read({ project: 'o/Service-Desk', main: cs[0].sha, files, commits: cs });
  assert.equal(ev.find((e) => e.id.includes('Q-030')).title, 'Source check of Q-030');
  assert.equal(ev.find((e) => e.id.includes('Q-031')).title, NR);
});
