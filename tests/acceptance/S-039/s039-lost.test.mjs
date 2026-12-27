// S-039 AC1 and J1: a slow or failing connection while the page reads a push, from a ready-made list, beside the page
// without one. Seconds are the page's own, whose clock runs at 3 to 5 times the wall's here; its limits and its words follow
// that clock. Check author, from specs/S-039.md (frozen 2026-12-27), before any work exists. Red today: it never greys.
// join-test: S-039/J1
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, pair, memo, until, greys, lines, secs, sleep, HELD, EV } from './s039-lib.mjs';

const SLOW = /slow/i; const CANT = /Can't read since/i;
const first = (r, from, re) => r.pics.find((x) => x.real >= from && re.test(x.line || ''));
// Until the card's words match on both pages, or `ms` of the wall's time are up; the second page is given `more` ms beyond the first.
async function says(p, re, from, ms, more) {
  const on = async (s, f, n) => { for (const end = Date.now() + n; ;) { const r = await s.all(); if (first(r, f.real, re)) return true; if (Date.now() > end) return false; await sleep(150); } };
  const a = await on(p.a, from.a, ms); return [a, await on(p.b, from.b, more)];
}
async function back(p, errs, where) { await p.both((s) => s.pace(10)); for (const [s, n] of [[p.a, 'the page without a ready-made list'], [p.b, 'the page']]) { let l = ''; const end = Date.now() + 40000; for (;;) { const o = (await s.brief()).draws.at(-1); l = ((await s.line()) || {}).t || ''; if (!o.grey && !/Checking|slow|Can't read/i.test(l)) break; if (Date.now() > end) { errs.push(`${where}, the connection back: ${n} still says "${l}"`); break; } await sleep(100); } } await sleep(1000); await p.both((s) => s.pace(1)); }

test('S-039 AC1, J1: GitHub slow, and failing', async (t) => {
  const w = await world(t); const p = await pair(w, { hash: EV('/pull request/717') });
  const began = async (words, echo = false) => { const [a, b] = await p.both((s) => s.begin()); const sha = memo(w, words); await p.both((s) => s.run(20, 3, sha, echo)); for (const s of [p.a, p.b]) if (!(await until(s, (x) => !!x.told[sha], 40000))) throw new Error('the setting: a page was never told of the push'); return { from: { a, b }, sha }; };
  const greyedFrom = (r, f, to) => { const g = greys(r, f.real)[0]; return g ? (g.to !== null && g.to < to ? 'went' : 'stood') : 'never'; };

  await t.test('no answer: greyed, "slow" after 15 seconds, "Can\'t read since" at most 35 seconds after the other page, and greyed till then; let go, both are whole again', async () => {
    const errs = []; const free = w.gh.hold(HELD); const { from, sha } = await began('Held memo', true); await says(p, CANT, from, 30000, 13500); const [ra, rb] = await p.both((s) => s.all()); free();
    const [sa, sb] = [first(ra, from.a.real, SLOW), first(rb, from.b.real, SLOW)]; const [ca, cb] = [first(ra, from.a.real, CANT), first(rb, from.b.real, CANT)]; const [ta, tb] = [ra.told[sha].t, rb.told[sha].t];
    t.diagnostic(`from being told: slow after ${sb ? secs(sb.t - tb) : 'never'} (${sa ? secs(sa.t - ta) : 'never'} without a ready-made list), can't read after ${cb ? secs(cb.t - tb) : 'never'} (${ca ? secs(ca.t - ta) : 'never'})`);
    const [ga, gb] = [greys(ra, from.a.real)[0], greys(rb, from.b.real)[0]]; t.diagnostic(`held: greyed after ${gb ? secs(gb.fromT - tb) : 'never'} (${ga ? secs(ga.fromT - ta) : 'never'})`); for (const r of [ra, rb]) if (!r.echoes[sha] || r.echoes[sha].t - r.told[sha].t > 1500) errs.push('the setting: no other project\'s check ended just after the page was told'); if (ga && gb && (gb.fromT - tb) - (ga.fromT - ta) > 500) errs.push(`held, it greyed ${secs((gb.fromT - tb) - (ga.fromT - ta))} after the other page`);
    if (!sa || !ca) errs.push('the setting: the page without a ready-made list did not say both that it is slow and that it can\'t read');
    if (!sb) errs.push('it never said that the connection is slow'); else if (sb.t - tb < 14000 || sb.t - tb > 19000) errs.push(`it said the connection is slow after ${secs(sb.t - tb)}, not 15`); if (sb && sa && sb.line !== sa.line) errs.push(`slow, it says "${sb.line}", the other page "${sa.line}"`);
    if (!cb) errs.push(`"Can't read since" had not come ${secs(rb.pics.at(-1) ? (await p.b.clockNow()).t - tb : 0)} after it was told`); else if (ca && (cb.t - tb) - (ca.t - ta) > 35000) errs.push(`"Can't read since" came ${secs((cb.t - tb) - (ca.t - ta))} after the other page's`);
    const g = greyedFrom(rb, from.b, cb ? cb.real - 200 : Infinity); if (g !== 'stood') errs.push(`held, its grey ${g === 'never' ? 'never came' : 'went before it could be read'}`);
    await back(p, errs, 'let go'); assert.deepEqual(errs, []);
  });

  await t.test('GitHub failing: the page greys and says what the other page says, no later than 35 seconds after it; mended, both are whole again', async () => {
    const errs = []; const stop = w.gh.fail(HELD, { left: 1e9, status: 502 }); const { from, sha } = await began('Failing memo'); await p.both((s) => s.pace(5)); await says(p, CANT, from, 30000, 8500); const [ra, rb] = await p.both((s) => s.all()); stop();
    const [ca, cb] = [first(ra, from.a.real, CANT), first(rb, from.b.real, CANT)]; if (greyedFrom(rb, from.b, 0) === 'never') errs.push('it never greyed'); if (!ca) errs.push('the setting: the page without a ready-made list never said that it can\'t read'); if (ca && !cb) errs.push('"Can\'t read since" never came'); if (ca && cb && (cb.t - rb.told[sha].t) - (ca.t - ra.told[sha].t) > 35000) errs.push(`"Can't read since" came ${secs((cb.t - rb.told[sha].t) - (ca.t - ra.told[sha].t))} after the other page's`);
    const [la, lb] = [lines(ra, from.a.real), lines(rb, from.b.real)]; const odd = lb.filter((x) => !la.includes(x) && !SLOW.test(x)); if (odd.length) errs.push(`it says "${odd.join('", "')}"; the other page says "${la.join('", "')}"`); await back(p, errs, 'mended'); assert.deepEqual(errs, []);
  });
  assert.deepEqual([...p.a.ph.errors, ...p.b.ph.errors], []);
});
