// join-test: S-039/J1
// S-039 AC1 and J1: a pull request or a branch moves and main stands still: the page greys for it, as the page without a
// ready-made list does. Check author, from specs/S-039.md (frozen 2026-12-27), before any work exists. Red today.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, pair, through, against, told, still, SD, EV } from './s039-lib.mjs';

test('S-039 AC1, J1: main still, a pull request moved, then a branch', async (t) => {
  const w = await world(t); const p = await pair(w, { hash: EV('/pull request/717') }); const head = w.gh.p[SD].at;
  const one = async (what, move) => { const errs = []; const [a, b] = await p.both((s) => s.begin()); const from = { a, b }; const needle = move(); assert.equal(w.gh.p[SD].at, head, 'the setting: main moved'); await p.both((s) => s.run(20, 4, needle)); await through(p, needle, from, 1, { ms: 80000, more: 25000 }); const [ra, rb] = await p.both((s) => s.all()); against(ra, rb, from, [needle], errs, what, { judge: false }); told(rb, [needle], errs, what); still(rb, b.real, errs, what); assert.deepEqual(errs, []); };
  await t.test('a pull request given another title', () => one('a pull request moved', () => { const x = w.gh.p[SD].pulls.find((q) => q.number === 733); assert.ok(x, 'the setting: no open pull request 733'); x.title = 'Pi sample branch renamed'; x.updated_at = new Date(w.now()).toISOString().replace(/\.\d+Z/, 'Z'); return x.title; }));
  await t.test('a new branch with a commit, found at the round of branches, every five minutes', () => one('a branch moved', () => w.addBranch(SD, 'build/builder/s039-later')));
  assert.deepEqual([...p.a.ph.errors, ...p.b.ph.errors], []);
});
