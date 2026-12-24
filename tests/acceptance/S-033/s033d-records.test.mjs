// S-033 AC1 and J2, the records: the same rule for the second part, whose rows wait greyed for it. Check author, from
// specs/S-033.md (frozen 2026-12-24), before any work exists. Red today because a request ends 90 seconds after it was
// made, whatever has come or not (README.md).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { slow, seen, tell, secs, LOCKS, lock, LEAST, MOST, ML, P } from './s033d-world.mjs';

const recs = (w) => w.line.of('reads').filter((a) => a.project.endsWith(ML));
const inTime = (w, q, why) => assert.ok(q >= LEAST && q <= MOST, `the request ended ${q.toFixed(1)} s after ${why}, not 30: ${tell(w)}`);
const AT_ONCE = 6; // S-027 AC5: again at once, then every 15 seconds
const start = async (t, plan) => { const w = await slow(t, (a) => (a.part === 'reads' ? plan(a) : null)); const s = await w.device.open(P(ML)); const a = await seen(w, 'the records asked for', () => recs(w)[0], 60); await s.greyed(60000 / w.speed); return { w, s, a }; };
const again = async (w, a, s) => { const b = await seen(w, 'the records asked for again', () => recs(w)[1], 25); const gap = secs(a.ended ?? a.cut, b.at); assert.ok(gap <= AT_ONCE, `asked for again after ${gap.toFixed(1)} s, not at once`); await s.listed(60000 / w.speed); assert.equal(w.line.of('list').length, 1, 'the list was asked for again'); };

describe('S-033 AC1, the records', { concurrency: 3 }, () => {
  // join-test: S-033/J2
  test('J2: a trickle, one small piece every 25 seconds, keeps its request; the list stays greyed all the while, and the grey goes when they land', async (t) => {
    const { w, s, a } = await start(t, () => ({ at: [25, 50, 75, 100, 125, 150] })); await seen(w, 'the records whole, on the request they began with', () => a.done || a.ended, 170); assert.ok(a.done, `the records were thrown away while they were still arriving: ${tell(w)}`);
    await s.listed(60000 / w.speed); assert.equal(recs(w).length, 1, tell(w)); const f = (await s.frames()).filter((x) => x.project && x.ids.length); assert.ok(f.filter((x) => x.t + (w.now() - w.device.now()) < a.done - 1000).every((x) => x.grey), 'the grey went before the records were in'); assert.ok(!(await s.frames()).some((x) => x.reading), 'today\'s slow reading started though the list was there');
  });
  test('nothing at all arrives: the request ends 30 seconds after it was made and is made again at once', async (t) => {
    const { w, s, a } = await start(t, (x) => (x.n === 1 ? { at: [], end: 'quiet' } : null)); await seen(w, 'that request ended', () => a.ended, 60); inTime(w, secs(a.at, a.ended), 'it was made'); await again(w, a, s);
  });
  test('a stop half way: the request ends 30 seconds after the last piece and is made again at once', async (t) => {
    const { w, s, a } = await start(t, (x) => (x.n === 1 ? { at: [8, 16, 24, 32, 40], end: 'quiet' } : null)); await seen(w, 'that request ended', () => a.ended, 110); assert.equal(a.pieces.length, 5, tell(w)); inTime(w, secs(a.pieces.at(-1), a.ended), 'its last piece'); await again(w, a, s);
  });
  for (const [how, held] of Object.entries(LOCKS)) test(`the phone locked for a minute, 10 seconds after the last piece, ${how}, and opened again: the 30 seconds start afresh when the page shows`, async (t) => {
    const { w, s, a } = await start(t, (x) => (x.n === 1 ? { at: [5, 10], end: 'quiet' } : null)); await seen(w, 'the second piece', () => a.pieces[1], 30); await s.wait(10000); await lock(s, true, held); await s.wait(60000); assert.equal(a.ended, null, `ended while the page was hidden: ${tell(w)}`);
    const shown = w.now(); await lock(s, false); await seen(w, 'that request ended', () => a.ended, 60); inTime(w, secs(shown, a.ended), 'the page was shown again'); await again(w, a, s);
  });
  test('a guard: the connection lost half way ends the request then and there, and it is made again at once', async (t) => {
    const { w, s, a } = await start(t, (x) => (x.n === 1 ? { at: [5, 10], end: 'cut' } : null)); await seen(w, 'the connection lost', () => a.cut, 40); await again(w, a, s);
  });
});
