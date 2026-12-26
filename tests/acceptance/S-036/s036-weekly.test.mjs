// S-036 AC8: the weekly comparison (S-027 AC9) holds the mends: its report names what the desk doesn't know. Check author,
// from the frozen spec, before any work exists. It runs the list's own maker with `--against`, as S-027's job test does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeSet, runMaker } from '../S-027/s027-set.mjs';
import { stopRecord } from '../S-027/s027-projects.mjs';
import { smallProject, commitTo, scratch, ML, OWNER } from './s036-repo.mjs';

test('AC8: the weekly comparison names, in its report, a session line, a state and a review form the desk doesn\'t know; on a set with none it names nothing', async () => {
  const say = async (r) => { const set = await makeSet(r, { at: '2026-12-20T17:42:00Z' }); const dir = fs.mkdtempSync(path.join(scratch(), 'against-')); for (const p of ['list', 'reads']) fs.writeFileSync(path.join(dir, `${set.version}-${set.commit}-${p}.json.gz`), set[p]); fs.writeFileSync(path.join(dir, 'p.json'), '[]'); fs.writeFileSync(path.join(dir, 's.json'), stopRecord()); return runMaker(['--project', `${OWNER}/${ML}`, '--clone', r.dir, '--commit', set.commit, '--pulls', path.join(dir, 'p.json'), '--stop', path.join(dir, 's.json'), '--now', '2026-12-20T19:00:00Z', '--run', '6', '--against', dir]); };
  const odd = { 'reviews/77/_new-form.md': 'Verdict: MAYBE\n\nReviewed: a sample\n', [`sessions/chief-of-staff/session_01${'ODD'.padEnd(22, 'x')}.jsonl`]: `${JSON.stringify({ event: 'paused', session: `session_01${'ODD'.padEnd(22, 'x')}`, time: '2026-12-19T10:00:00Z' })}\n`, 'specs/S-077.md': '# Spec S-077 — An odd one\n\nstatus: shelved   frozen_at:    workstream: P-001 (the sample)\n' };
  const plain = await say(smallProject(ML, {})); const r = smallProject(ML, {}); commitTo(r, odd, Date.parse('2026-12-19T10:00:00Z'), 'File three odd records'); const x = await say(r); const text = (o) => `${o.out || ''}${o.err || ''}`;
  assert.equal(plain.code, 0, text(plain)); assert.deepEqual([/_new-form\.md/, /ODDx/, /S-077/].filter((re) => !re.test(text(x))).map(String), [], `not named in: ${text(x).slice(0, 400)}`); for (const re of [/_new-form/, /ODDx/, /S-077/]) assert.ok(!re.test(text(plain)));
});
