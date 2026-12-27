// S-035 AC1: a project's ready-made list is the same, byte for byte, and its version stays 1. The desk's own maker makes it
// here and the maker before the build makes it beside, from one project, with what AC6 renames on the page in it: a review
// with no title, `**` in titles. No browser. Check author, from specs/S-035.md, before any work exists. Green today and
// after: it is here to go red if AC6's names or the cards get into the list. Once S-036's new version is in (its checks
// come with it), the list changes on purpose and this passes over it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, SD, OWNER, before } from './s035-lib.mjs';
import { world as world30, pullsFor } from '../S-030/s030-lib.mjs';
import { review } from '../S-030/s030-samples.mjs';
import { scratch, head } from '../S-027/s027-projects.mjs';

const later = fs.existsSync(path.join(ROOT, 'tests/acceptance/S-036/run.cjs'));
test('S-035 AC1: the ready-made list is the one made before the build, byte for byte, at version 1', { skip: later && 'S-036\'s new version changes the list on purpose' }, async (t) => {
  const w = await world30(t, { quiet: true }); const sd = w.sd;
  await w.commit(SD, { ...review(710, 'design-reviewer'), 'research/s035-stars-memo.md': '# A **sample** memo\n\nIt edits tests/acceptance/** and **no more**.\n' }, 'Add a **sample** memo and a review');
  const dir = fs.mkdtempSync(path.join(scratch(), 's035-b-')); fs.writeFileSync(path.join(dir, 'pulls.json'), JSON.stringify(pullsFor(w.gh, SD))); fs.writeFileSync(path.join(dir, 'stop.json'), '{"stopped":[],"withdrawn":[]}');
  const make = (root, name) => { const out = path.join(dir, name); fs.mkdirSync(out); const r = spawnSync(process.execPath, [path.join(root, 'src/tools/ready-list.mjs'), '--project', `${OWNER}/${SD}`, '--clone', sd.dir, '--commit', head(sd), '--pulls', path.join(dir, 'pulls.json'), '--stop', path.join(dir, 'stop.json'), '--now', '2026-12-20T17:42:00Z', '--run', '900001', '--out', out], { cwd: root, encoding: 'utf8', env: { ...process.env, HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9' } }); assert.equal(r.status, 0, `${name}: ${r.stderr.slice(-600)}`); return Object.fromEntries(fs.readdirSync(out).sort().map((f) => [f, fs.readFileSync(path.join(out, f))])); };
  const was = make(before(), 'before'); const now = make(ROOT, 'now'); assert.ok(Object.keys(was).length >= 2, 'the setting: no set was made'); assert.deepEqual(Object.keys(now), Object.keys(was), 'the files\' names, which begin with the version'); assert.ok(Object.keys(now).every((f) => /^1-/.test(f)), 'the version is not 1'); for (const f of Object.keys(was)) assert.ok(now[f].equals(was[f]), `${f} differs`);
});
