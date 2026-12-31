// S-033 AC2, the size: the packed records are at most 60% of today's file for Service-Desk and at most 70% for the other
// two, made by the desk's own maker from the projects' real records. Check author, from specs/S-033.md (frozen
// 2026-12-24), before any work exists. It needs S018_CLONES, and a minute and a half.
// Changed as specs/S-038.md names it: Service-Desk's records are two files, new and old, counted together here; the other
// two projects', under 1.5 MB in all, stay one. Red before S-038's build because nothing is cut.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { make } from './s033d-make.mjs';
import { scratch, git, SD, ML, PO } from '../S-027/s027-projects.mjs';
import { makeGitHub } from '../S-027/s027-github.mjs';
import { ofMain, put, forMaker } from '../S-027/s027-pulls.mjs';

const clones = process.env.S018_CLONES;
// Each project's main as the clones have it, 22 December 2026: two days before the freeze.
const PINS = { [SD]: ['3b53cb35d6c64d4b09192277fcb0890e1208a8f4', 60], [ML]: ['ddd904b8d75671be4956e7d4974fa7d73f567a6a', 70], [PO]: ['c555d6f19179ff0b7151462656357b7fc160b5ee', 70] };
// Service-Desk's pull requests in the job's own form, as S-038/s038-real.test.mjs hands them over: given GitHub's open list alone, the maker cuts nothing.
const pullsAt = (name, dir, pin) => { for (const x of ['heads', 'remotes/origin']) git(dir, ['update-ref', `refs/${x}/main`, pin]); const gh = makeGitHub({ [name]: { name, dir, shas: [], head: pin } }, { now: Date.now }); put(gh, name, ofMain(dir)); return forMaker(gh, name, dir, pin); };
// The new records' two files, read from the maker's folder: s033d-make.mjs is from before there were any.
const withNew = (m) => { const get = (end) => { const n = m.files.find((x) => x.endsWith(end)); return n ? fs.readFileSync(path.join(m.dir, n)) : null; }; return { ...m, newGz: get('-new.json.gz'), newBr: get('-new.json.br') }; };
test('AC2: the packed records are at most 60% of today\'s file for Service-Desk, 70% for the other two', { concurrency: 3 }, async (t) => {
  assert.ok(clones, 'set S018_CLONES to the folder that holds the clones of the three projects: without them this goes unseen (README.md)');
  await Promise.all(Object.entries(PINS).map(([name, [pin, most]]) => t.test(name, async (u) => {
    const dir = path.join(fs.mkdtempSync(path.join(scratch(), 'sz-')), name); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', path.join(clones, name), dir]); git(dir, ['checkout', '-q', '--detach', pin]);
    const m = withNew(await make({ name, dir }, { commit: pin, pulls: name === SD ? pullsAt(name, dir, pin) : [] })); assert.equal(m.code, 0, m.said.slice(-600)); assert.ok(m.br, 'there is no packed file'); const cut = name === SD; assert.equal(!!m.newGz, cut, `its records are ${m.newGz ? '' : 'not '}cut in two`); assert.equal(!!m.newBr, cut, 'the new records packed'); const sum = (a, b) => a.length + (b ? b.length : 0); const br = sum(m.br, m.newBr); const gz = sum(m.gz, m.newGz); const share = (100 * br) / gz;
    u.diagnostic(`${name}: ${(gz / 1000).toFixed(0)} KB, packed ${(br / 1000).toFixed(0)}${cut ? ` (the new ones ${(m.newBr.length / 1000).toFixed(0)})` : ''}: ${share.toFixed(1)}%, in ${m.seconds.toFixed(0)} s, at level and window ${JSON.stringify(m.levels.at(-1))}`);
    assert.ok(share <= most, `${share.toFixed(1)}%, over ${most}`); assert.ok(zlib.brotliDecompressSync(m.br).equals(zlib.gunzipSync(m.gz)), 'not the text of the plain file'); if (cut) { assert.ok(zlib.brotliDecompressSync(m.newBr).equals(zlib.gunzipSync(m.newGz)), 'not the text of the plain new records'); assert.ok(m.newBr.length <= 1.5e6, `new records of ${m.newBr.length} bytes`); } assert.ok(m.seconds < 300, 'over 5 minutes');
  })));
});
