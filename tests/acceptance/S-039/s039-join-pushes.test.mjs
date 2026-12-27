// join-test: S-039/J1
// S-039 J1: pushes at awkward moments, on the page from a ready-made list beside the one without. Check author, from
// specs/S-039.md (frozen 2026-12-27), before any work exists. Red today: the page never greys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, pair, memo, until, through, greys, against, still, told, sleep, SD, REPO, EV } from './s039-lib.mjs';

test('S-039 AC1, J1: a push while the last is read, one just as the grey ends, one in shut folds, one while the desk is hidden', async (t) => {
  const w = await world(t); const p = await pair(w, { hash: EV('/pull request/717') }); const begin = async () => { const [a, b] = await p.both((s) => s.begin()); return { a, b }; }; const all = () => p.both((s) => s.all()); const n = (r, f) => greys(r, f.real).length;
  const last = (k) => Promise.all([p.a, p.b].map((s) => until(s, (b) => !!b.told[k] && !b.draws.at(-1).grey, 60000)));

  await t.test('a push whose steps all stand in a shut fold: greyed once, the fold still shut, and nothing on the screen moves', async () => {
    const errs = []; let from = await begin(); const one = memo(w, 'Launch memo one', 'M5'); await p.both((s) => s.run(20, 5, one)); await last(one); await sleep(1200);
    const row = `${REPO}/record/research/s039-launch-memo-one.md`; const shut = async (s) => { const k = await s.x((id) => { const e = window.__s039.el(id) || [...document.querySelectorAll('[data-event]')].find((x) => /s039-launch-memo-one/.test(x.dataset.event)); const d = e && e.closest('details'); if (!d) return null; if (d.open) d.querySelector('summary').click(); return d.dataset.row || d.dataset.k || d.className; }, row); if (!k) throw new Error('the setting: the first memo of the Launch stands in no fold'); await s.go(EV('/pull request/717')); await s.rest(); }; await p.both(shut);
    from = await begin(); const two = memo(w, 'Launch memo two', 'M5'); await p.both((s) => s.run(20, 3, two)); await through(p, two, from); const [ra, rb] = await all(); against(ra, rb, from, [two], errs, 'in a shut fold', { judge: false }); told(rb, [two], errs, 'in a shut fold'); still(rb, from.b.real, errs, 'in a shut fold');
    const seen = await p.b.x(() => [...document.querySelectorAll('[data-event]')].filter((e) => /s039-launch-memo-two/.test(e.dataset.event) && e.getClientRects().length > 0).length); if (seen) errs.push('the setting: the new step stands outside the shut fold'); assert.deepEqual(errs, []);
  });

  await t.test('a push while the last one is still being read: greyed when told of each, the grey never blinks between two readings of one push, and it goes', async () => {
    const errs = []; const from = await begin(); await p.both((s) => s.late(25000)); /* every answer about the push takes 25 of the page's seconds, under its limit of 30 */ const one = memo(w, 'Overtaken memo'); await p.both((s) => s.run(20, 5, one)); await Promise.all([p.a, p.b].map((s) => until(s, (b) => !!b.told[one], 40000)));
    const two = memo(w, 'Overtaking memo'); await p.both((s) => s.hear(two)); await p.both((s) => s.pace(5)); await Promise.all([p.a, p.b].map((s) => until(s, (b) => !!b.told[two], 40000))); await p.both((s) => s.late(0)); await last(two); await sleep(800); const [ra, rb] = await all();
    told(rb, [one, two], errs, 'one push after another'); const t2 = rb.told[two]; const g = greys(rb, from.b.real); if (t2 && g.length && !g.some((x) => x.from < t2.real && (x.to === null || x.to > t2.real))) errs.push('the setting: the first push was read before the page was told of the second'); if (n(rb, from.b) > 2) errs.push(`it greyed ${n(rb, from.b)} times for two pushes, the other page ${n(ra, from.a)}`); if (g.some((x) => x.to === null)) errs.push('its grey never went'); assert.deepEqual(errs, []);
  });

  await t.test('a push just as the grey ends: the page greys for it too, once', async () => {
    const errs = []; const from = await begin(); const one = memo(w, 'Memo before'); await p.both((s) => s.run(20, 4, one)); await until(p.b, (b) => !!b.told[one] && b.draws.some((d) => d.grey && d.real >= from.b.real) && !b.draws.at(-1).grey, 45000); const two = memo(w, 'Memo just after'); await until(p.a, (b) => !!b.told[one], 20000); await p.both((s) => s.run(20, 4, two)); await through(p, two, from, 2); const [ra, rb] = await all();
    against(ra, rb, from, [one, two], errs, 'as the grey ends', { judge: false }); told(rb, [one, two], errs, 'as the grey ends'); assert.deepEqual(errs, []);
  });

  await t.test('main moves while the desk is hidden: shown again, it greys once', async () => {
    const errs = []; const from = await begin(); await p.both((s) => s.hide(true)); await sleep(300); const sha = memo(w, 'Memo while hidden'); await p.both((s) => s.pace(20)); await sleep(4000); await p.both((s) => s.pace(3)); await p.both((s) => s.hide(false)); await p.both((s) => s.run(20, 3, sha)); await through(p, sha, from); const [ra, rb] = await all(); against(ra, rb, from, [sha], errs, 'shown again', { judge: false }); told(rb, [sha], errs, 'shown again'); assert.deepEqual(errs, []);
  });
  assert.deepEqual([...p.a.ph.errors, ...p.b.ph.errors], []);
});
