// join-test: S-039/J1
// S-039 J1: pushes at awkward moments, on the page from a ready-made list beside the one without. Check author, from
// specs/S-039.md (frozen 2026-12-27), before any work exists. Red today: the page never greys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, pair, memo, until, settled, through, greys, against, still, told, sleep, EV } from './s039-lib.mjs';

test('S-039 AC1, J1: a push while the last is read, one just as the grey ends, one in shut folds, one while the desk is hidden', async (t) => {
  const w = await world(t); const p = await pair(w, { hash: EV('/pull request/717') }); const begin = async () => { const [a, b] = await p.both((s) => s.begin()); return { a, b }; }; const all = () => p.both((s) => s.all());

  await t.test('a push whose steps all stand in a shut fold: greyed once, the fold still shut, and nothing on the screen moves', async () => {
    // The owner shuts the milestone being worked on; the push's step names it, so it stands in that fold.
    const errs = []; const fold = () => p.b.x(() => { const d = document.querySelector('[data-k="tl-list"] details[data-row="3.2"]'); return d && { open: d.open, n: Number((d.querySelector('summary').textContent.match(/M2(\d+) events/) || [])[1]) }; }); await p.both((s) => s.x(() => { const d = document.querySelector('[data-k="tl-list"] details[data-row="3.2"]'); if (d && d.open) d.querySelector('summary').click(); })); await sleep(500); await p.both((s) => s.rest()); const was = await fold(); if (!was || was.open || !was.n) throw new Error(`the setting: the second milestone's fold is not shut: ${JSON.stringify(was)}`);
    const from = await begin(); const sha = memo(w, 'Memo in a shut fold', 'M2', true); await p.both((s) => s.run(20, 3, sha)); await through(p, sha, from); await settled(p.b, sha, 20000); const [ra, rb] = await all(); const now = await fold(); if (!now || now.n !== was.n + 1) errs.push(`the setting: the push did not land in the fold: ${JSON.stringify([was, now])}`); else if (now.open) errs.push('the fold came open');
    against(ra, rb, from, [sha], errs, 'in a shut fold', { judge: false }); told(rb, [sha], errs, 'in a shut fold'); still(rb, from.b.real, errs, 'in a shut fold'); assert.deepEqual(errs, []);
    await p.both(async (s) => { await s.go(EV('/pull request/717')); await s.rest(); });
  });

  await t.test('a push while the last one is still being read: greyed for the first, greyed for the second, and the grey goes', async () => {
    const errs = []; const from = await begin(); await p.both((s) => s.late(25000)); /* every answer about the push takes 25 of the page's seconds, under its limit of 30 */ const one = memo(w, 'Overtaken memo'); await p.both((s) => s.run(20, 5, one)); await Promise.all([p.a, p.b].map((s) => until(s, (b) => !!b.told[one], 40000)));
    if (!(await p.b.brief()).out) errs.push('the setting: the first push was read before the second came'); const two = memo(w, 'Overtaking memo'); await p.both((s) => s.hear(two)); await p.both((s) => s.pace(5)); await Promise.all([p.a, p.b].map((s) => until(s, (b) => !!b.told[two], 40000))); await p.both((s) => s.late(0)); await Promise.all([p.a, p.b].map((s) => settled(s, two, 30000))); const [, rb] = await all();
    const g = greys(rb, from.b.real); const [t1, t2] = [rb.told[one], rb.told[two]]; if (!t1 || !t2) errs.push('the setting: the page was never told of both'); else { if (!g.some((x) => x.from < t2.real)) errs.push('it did not grey for the first push'); if (!g.some((x) => x.to === null || x.to > t2.real)) errs.push('it did not grey for the second push'); } if (g.some((x) => x.to === null)) errs.push('its grey never went'); assert.deepEqual(errs, []);
  });

  await t.test('a push just as the grey ends: the page greys for it too, once', async () => {
    const errs = []; const from = await begin(); const one = memo(w, 'Memo before'); await p.both((s) => s.run(20, 4, one)); await until(p.b, (b) => !!b.told[one] && b.draws.some((d) => d.grey && d.real >= from.b.real) && !b.draws.at(-1).grey, 15000); const two = memo(w, 'Memo just after'); await settled(p.a, one, 20000); await p.both((s) => s.run(20, 4, two)); await through(p, two, from, 2); const [ra, rb] = await all();
    against(ra, rb, from, [one, two], errs, 'as the grey ends', { judge: false }); told(rb, [one, two], errs, 'as the grey ends'); assert.deepEqual(errs, []);
  });

  await t.test('main moves while the desk is hidden: shown again, it greys once', async () => {
    const errs = []; const from = await begin(); await p.both((s) => s.hide(true)); await sleep(300); const sha = memo(w, 'Memo while hidden'); await p.both((s) => s.pace(20)); await sleep(4000); await p.both((s) => s.pace(3)); await p.both((s) => s.hide(false)); await p.both((s) => s.run(20, 3, sha)); await through(p, sha, from); const [ra, rb] = await all(); against(ra, rb, from, [sha], errs, 'shown again', { judge: false }); told(rb, [sha], errs, 'shown again'); assert.deepEqual(errs, []);
  });
  assert.deepEqual([...p.a.ph.errors, ...p.b.ph.errors], []);
});
