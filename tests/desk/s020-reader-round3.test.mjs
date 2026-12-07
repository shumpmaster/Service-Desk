// The event reader's own tests for its third round: the uptake of the recorded mark on a longer main line
// (specs/S-020.md:415; tests/acceptance/S-018/README.md:144), and a session start with no `doing`.
// The first test reads a locked case's records (tests/acceptance/S-018/cases/j1/S018-J1-who-decided-b-after.json)
// and adds commits the way the round 2 Reviewer's probe did; the locked file is only read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readTimeline } from '../../src/lib/eventreader.js';

const NR = 'not recorded';
const CASE = new URL('../acceptance/S-018/cases/j1/S018-J1-who-decided-b-after.json', import.meta.url);
const load = () => JSON.parse(readFileSync(CASE, 'utf8'));
const copyingJob = (c) => readTimeline(c).events.find((e) => e.id.endsWith('questions/P-005-copying-job.md') && e.kind === 'decision');

/** Adds one main-line commit after main, changing `paths`, and sets the version file to `version`. */
function sync(c, sha, date, paths, version) {
  const p = c.projects[0];
  p.commits.push({
    sha, parents: [{ sha: p.main }],
    commit: { author: { name: 'orchestrator', email: 'orchestrator@agents.invalid', date }, committer: { name: 'orchestrator', email: 'orchestrator@agents.invalid', date }, message: `Model ${version} sync` },
    files: paths.map((f) => ({ filename: f, status: 'modified' })),
  });
  p.main = sha;
  p.files['governance/OPERATING_MODEL_VERSION'] = `${version}\n`;
  if (paths.includes('docs/LEDGER.md')) p.files['docs/LEDGER.md'] += '\n## L-0077 — Model 3.10 taken up\ndate: 2026-12-05\ntype: adoption\n';
  return c;
}

test('"Who decided" (b): the uptake is d4b8f1bd, the both-files commit on the date of the entry naming S-042 (README:144); a Proxy: record after it is By proxy', () => {
  const c = load();
  assert.equal(copyingJob(c).who, 'chief-of-staff');
  assert.equal(copyingJob(c).on_behalf_of, 'owner');
});

test('"Who decided" (b): a later model sync changing both files (as 9c50e328, 3.10.0) does not move the uptake', () => {
  const c = sync(load(), '9c50e328'.padEnd(40, '0'), '2026-12-05T12:00:00Z', ['docs/LEDGER.md', 'governance/OPERATING_MODEL_VERSION'], '3.10.0');
  const e = copyingJob(c);
  assert.equal(e.who, 'chief-of-staff');
  assert.equal(e.on_behalf_of, 'owner');
});

test('"Who decided" (b): a later sync changing only the version file does not switch (b) off', () => {
  const c = sync(load(), 'abcdef01'.padEnd(40, '0'), '2026-12-06T12:00:00Z', ['governance/OPERATING_MODEL_VERSION'], '3.10.1');
  const e = copyingJob(c);
  assert.equal(e.who, 'chief-of-staff');
  assert.equal(e.on_behalf_of, 'owner');
});

test('J16, AC1: a session start with no `doing` line is titled `not recorded`, never an empty string', () => {
  const sid = 'session_01QBwNODOING';
  const sha = '1'.repeat(40);
  const ev = readTimeline({ now: '2026-12-02T00:00:00Z', projects: [{
    project: 'o/Service-Desk', main: sha,
    files: { [`sessions/chief-of-staff/${sid}.jsonl`]: `${JSON.stringify({ event: 'start', session: sid, time: '2026-12-01T10:00:00Z' })}\n` },
    commits: [{ sha, parents: [], commit: { author: { name: 'chief-of-staff', email: 'chief-of-staff@agents.invalid', date: '2026-12-01T10:01:00Z' }, committer: { name: 'chief-of-staff', email: 'chief-of-staff@agents.invalid', date: '2026-12-01T10:01:00Z' }, message: `Lines\n\nAgent-Session: ${sid}` }, files: [{ filename: `sessions/chief-of-staff/${sid}.jsonl`, status: 'added' }] }],
  }] }).events;
  assert.equal(ev.find((e) => e.kind === 'session start').title, NR);
});
