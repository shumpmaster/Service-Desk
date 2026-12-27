// S-039 AC1, its measure: on one push after another, the page opened from a ready-made list greys, says and ends what the page
// without one does, and nothing of it moves. A normal signal, S-027 AC1's times at GitHub, both pages at the clock's own
// pace from the question that tells them of the push. Check author, from specs/S-039.md (frozen 2026-12-27), before any
// work exists. Red today: from a ready-made list the page never greys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, pair, memo, through, greys, against, still, lines, mid, secs, EV } from './s039-lib.mjs';

test('S-039 AC1: five pushes on a normal signal, beside the page without a ready-made list: greyed within half a second of it, the same words, once each, gone at most 1 second later at the middle of five; and nothing moves', async (t) => {
  const w = await world(t); const p = await pair(w, { hash: EV('/pull request/717') }); const errs = []; const times = [];
  for (const s of [p.a, p.b]) { const c = await s.ph.context.newCDPSession(s.page); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 170, downloadThroughput: 9e6 / 8, uploadThroughput: 9e6 / 8 }); }
  w.gh.slow = true;
  for (let i = 1; i <= 5; i += 1) {
    const where = `push ${i}`; const [a, b] = await p.both((s) => s.begin()); const from = { a, b }; const sha = memo(w, `Later memo ${i}`); await p.both((s) => s.run(20, 1, sha, true)); const ok = await through(p, sha, from);
    const [ra, rb] = await p.both((s) => s.all()); if (!ok.a) errs.push(`the setting, ${where}: the page without a ready-made list did not grey and end it`); times.push(...against(ra, rb, from, [sha], errs, where, { judge: false }));
    if (greys(rb, b.real).length) { const [la, lb] = [lines(ra, a.real), lines(rb, b.real)].map((l) => [...new Set(l)].join('", "')); if (la !== lb) errs.push(`${where}: greyed, it says "${lb}", the other page "${la}"`); if (!la) errs.push(`the setting, ${where}: greyed, the page without a ready-made list says nothing`); } still(rb, b.real, errs, where); for (const r of [ra, rb]) if (!r.echoes[sha] || r.echoes[sha].real - r.told[sha].real > 600) errs.push(`the setting, ${where}: no other project's check ended just after the page was told`);
    if (!greys(rb, b.real).length && i === 2) break; // it never greys: two pushes say so as well as five
  }
  if (times.length === 5) {
    const m = (f) => mid(times.map(f)); const s = [m((x) => x.start[0]), m((x) => x.start[1])]; const ends = times.filter((x) => x.end); const e = [mid(ends.map((x) => x.end[0])), mid(ends.map((x) => x.end[1]))];
    t.diagnostic(`from being told of the push, at the middle of five: greyed after ${secs(s[1])}, ${secs(s[0])} without a ready-made list; gone after ${secs(e[1])}, ${secs(e[0])} without`);
    if (s[1] - s[0] > 500) errs.push(`it greys ${secs(s[1] - s[0])} after the page without a ready-made list, not within 0.5 s`); if (e[1] - e[0] > 1000) errs.push(`its grey goes ${secs(e[1] - e[0])} after that page's, not within 1 s`);
  } else errs.push(`${times.length} pushes of five were timed on both pages`);
  assert.deepEqual([...new Set(errs)].slice(0, 14), []); assert.deepEqual([...p.a.ph.errors, ...p.b.ph.errors], []);
});
