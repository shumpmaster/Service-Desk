// S-039 AC1, "What greys it": what the read of the branches, every five minutes, does bring that is new. A branch moved, in the
// very read that also shows main at a push the page has drawn; and main moved again, which that read is the first to
// find: that push greys the page once, from then until main is read or at the check of main, never twice and never not at all. A normal signal, S-027 AC1's times at GitHub. Check
// author, from specs/S-039.md (frozen 2026-12-27), added after the build's design review. On b5b1cedb the branch is green,
// and main found first is red: it greyed twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, normal, fresh, memo, moveBranch, until, settled, greys, sleep, SD, EV } from './s039-lib.mjs';

test('S-039 AC1: what the read of the branches finds after a push still greys the page', async (t) => {
  const w = await world(t); w.addBranch(SD, 'build/builder/s039-moves'); w.ready(); const s = await fresh(w); await s.go(EV('/pull request/717')); await s.rest(); await normal(w, s);
  await t.test('a branch other than main has moved: greyed once, and the grey goes', async () => {
    const errs = []; const one = memo(w, 'One push'); await s.run(20, 1, one); if (!(await until(s, (b) => !!b.told[one], 40000))) throw new Error('the setting: the page was never told of the push'); await sleep(1500); if (!(await settled(s, one, 20000))) throw new Error('the setting: the page never came to rest after the push');
    const b = await s.begin(); const tip = moveBranch(w, 'build/builder/s039-moves'); assert.equal(w.gh.p[SD].at, one, 'the setting: main moved too'); await s.run(20, 1, tip); await until(s, (x) => !!x.told[tip], 90000); await sleep(1500); await settled(s, tip, 20000); const r = await s.all();
    const c = r.calls.find((x) => x.knows.includes(tip)); if (!c || !c.branches || !c.knows.includes(one)) errs.push('the setting: the branch was not found by the read that first shows main at the push'); const g = greys(r, b.real); if (g.length !== 1) errs.push(`it greyed ${g.length} times for a moved branch`); if (g.some((x) => x.to === null)) errs.push('its grey never went'); assert.deepEqual(errs, []);
  });
  await t.test('main has moved again, and the read of the branches finds it first: greyed once for that push, until main is read, and then whole with the new step', async (u) => {
    const errs = []; const b = await s.begin(); let two = null; const free = w.gh.hold((e) => e.repo === SD && /refs\(/.test(e.body || '')); await s.run(20, 1, 'nothing is pushed yet'); for (const end = Date.now() + 90000; !free.seen() && Date.now() < end;) await sleep(15); assert.ok(free.seen(), 'the setting: the branches were not read again'); two = memo(w, 'Two pushes'); await s.hear(two); free();
    await until(s, (x) => !!x.told[two], 15000); await sleep(1500); await s.pace(20); await s.run(20, 1, 'nothing more'); const poll = (r) => r.calls.find((c) => c.kind === 'poll' && c.knows.includes(two)); for (const end = Date.now() + 30000; Date.now() < end && !poll(await s.all());) await sleep(100); await sleep(2500); await s.pace(1); await settled(s, two, 20000); const r = await s.all();
    const c = r.calls.find((x) => x.knows.includes(two)); const p = poll(r); if (!c || !c.branches || !p || p.back <= c.back) errs.push('the setting: the read of the branches was not the first to find main moved'); const g = greys(r, b.real); u.diagnostic(`found by the branches, then by the check of main ${p && c ? Math.round((p.t - c.t) / 1000) : '?'} s later; greyed ${g.length} times: ${g.map((x) => `${Math.round((x.fromT - c.t) / 1000)} s after it was asked, for ${x.to === null ? 'good' : `${Math.round(x.to - x.from)} ms`}`).join(', ')}`);
    if (g.length !== 1) errs.push(g.length ? `it greyed ${g.length} times for one push` : 'it never greyed for the push'); else if (p && g[0].to !== null && g[0].to <= p.back) errs.push('its one grey went before main was read'); if (g.some((x) => x.to === null)) errs.push('its grey never went'); if (!(await s.x((k) => [...document.querySelectorAll('[data-event]')].some((e) => e.dataset.event.includes(k)), two))) errs.push('the new step is not on the list'); assert.deepEqual(errs, []);
  });
  assert.deepEqual(s.ph.errors, []);
});
