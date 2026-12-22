// S-018's adapter frame (tests/desk/S-018/adapter.mjs): the contract's entry point, run as the locked checks run it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
function run(caseData) {
  const dir = mkdtempSync(join(tmpdir(), 's018-adapter-'));
  writeFileSync(join(dir, 'case.json'), JSON.stringify(caseData));
  const p = spawnSync(process.execPath, ['tests/desk/S-018/adapter.mjs', join(dir, 'case.json'), join(dir, 'out.json')], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
  return JSON.parse(readFileSync(join(dir, 'out.json'), 'utf8'));
}

test('read: writes { case, result: { events, sessions } } and exits 0', () => {
  const out = run({ case: 'c1', kind: 'read', now: '2026-12-04T00:00:00Z', projects: [] });
  assert.deepEqual(out, { case: 'c1', result: { events: [], sessions: [] } });
});

test('colours: the library token each state is drawn in', () => {
  const out = run({ case: 'c2', kind: 'colours', states: ['passed', 'waiting on you', 'failed', 'stalled'] });
  assert.deepEqual(out.result.colours, { passed: 'status-ok', 'waiting on you': 'status-wait', failed: 'status-bad', stalled: 'text-2' });
});

test('every other kind of the contract answers a clear "not built" result, and exits 0', () => {
  // decoded-card is built since M7's piece 12 (S-020 AC57): tests/desk/s020-sheets.test.mjs
  // waiting-list is built since M7's piece D (J4 as home needs it); what of it is not yet built it names in `not_built`
  // action-page is built for the buttons the timeline draws (tests/desk/s020-actions.test.mjs); any other is not built
  const w = run({ case: 'k-waiting-list', kind: 'waiting-list', now: '2026-12-04T00:00:00Z', projects: [] }).result;
  assert.deepEqual(w.waiting, []);
  assert.ok(Array.isArray(w.not_built) && w.not_built.length > 0);
  for (const kind of ['widget-list', 'alert-run', 'action-page', 'notice-open', 'action-lanes',
    'wait-count', 'unseen-count', 'device-log', 'device-log-link', 'value-targets', 'hand-check']) {
    const { result } = run({ case: `k-${kind}`, kind });
    assert.equal(result.not_built, true, kind);
    assert.match(result.reason, /^not built:/);
  }
  assert.match(run({ case: 'zz', kind: 'nonsense' }).result.reason, /^not built:/);
});
