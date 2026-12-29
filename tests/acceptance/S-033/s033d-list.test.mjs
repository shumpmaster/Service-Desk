// S-033 AC1 and J2, the list: a download is dropped only after 30 seconds with nothing of it arriving, hidden time left
// out, by both places that ask for it: the script that runs before the desk's code, and that code. Check author, from
// specs/S-033.md (frozen 2026-12-24), before any work exists. Red today because a request ends 90 seconds after it was
// made, whatever has come or not (README.md).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { slow, holdReading, seen, tell, secs, WAYS, LOCKS, lock, LEAST, MOST, ML, P } from './s033d-world.mjs';

const TRICKLE = [25, 50, 75, 100, 125, 150]; // one small piece every 25 seconds (J2)
const lists = (w) => w.line.of('list').filter((a) => a.project.endsWith(ML));
const quietFor = (a) => secs(a.pieces.length ? a.pieces.at(-1) : a.at, a.ended);
const inTime = (w, q, why) => assert.ok(q >= LEAST && q <= MOST, `the request ended ${q.toFixed(1)} s after ${why}, not 30: ${tell(w)}`);

describe('S-033 AC1, the list', { concurrency: 3 }, () => {
  // join-test: S-033/J2
  for (const [way, open] of Object.entries(WAYS)) {
    test(`J2: a trickle, one small piece every 25 seconds, keeps its request; today's slow reading still starts at 30 seconds, and the file still wins when it lands (asked for ${way})`, async (t) => {
      const w = await slow(t, (a) => (a.part === 'list' ? { at: TRICKLE } : null)); const free = holdReading(w); const s = await open(w);
      const a = await seen(w, 'the list asked for', () => lists(w)[0], 60); const o = await s.until('today\'s reading', (x) => x.reading, 60000 / w.speed); assert.equal(o.ids.length, 0);
      let f = null; await s.until('today\'s reading, painted', async () => { f = (await s.frames()).find((x) => x.reading); return f; }, 5000); const began = secs(a.at, f.t) + (w.now() - w.device.now()) / 1000; assert.ok(began >= 26 && began <= 42, `today's reading began ${began.toFixed(1)} s after the list was asked for, not 30`);
      await seen(w, 'the list whole, on the request it began with', () => a.done || a.ended, 170); assert.ok(a.done, `the list was thrown away while it was still arriving: ${tell(w)}`);
      const g = await s.greyed(60000 / w.speed); assert.ok(!g.reading, 'today\'s reading still shows'); assert.equal(lists(w).length, 1, `asked for again while it was arriving: ${tell(w)}`); free(); await s.listed(60000 / w.speed);
    });
    test(`nothing at all arrives: the request ends 30 seconds after it was made, and is made again (asked for ${way})`, async (t) => {
      const w = await slow(t, (a) => (a.part === 'list' && a.n === 1 ? { at: [], end: 'quiet' } : null)); const free = holdReading(w); const s = await open(w);
      const a = await seen(w, 'the list asked for', () => lists(w)[0], 60); await seen(w, 'that request ended', () => a.ended, 60); inTime(w, quietFor(a), 'it was made');
      // At once, or a minute later: today's reading starts in the same second, and once it has, S-027 AC5 asks once a minute.
      await seen(w, 'the list asked for again', () => lists(w)[1], 75); await s.greyed(60000 / w.speed); free(); await s.listed(60000 / w.speed);
    });
    test(`a stop half way: the request ends 30 seconds after the last piece, not after it was made (asked for ${way})`, async (t) => {
      const w = await slow(t, (a) => (a.part === 'list' && a.n === 1 ? { at: [8, 16, 24, 32, 40], end: 'quiet' } : null)); const free = holdReading(w); const s = await open(w);
      const a = await seen(w, 'the list asked for', () => lists(w)[0], 60); await seen(w, 'that request ended', () => a.ended, 110); assert.equal(a.pieces.length, 5, tell(w)); inTime(w, quietFor(a), 'its last piece');
      await seen(w, 'the list asked for again', () => lists(w)[1], 75); await s.greyed(60000 / w.speed); free();
    });
    for (const [how, held] of Object.entries(LOCKS)) test(`the phone locked for a minute, 10 seconds after the last piece, ${how}, and opened again: the 30 seconds start afresh when the page shows (asked for ${way})`, async (t) => {
      const w = await slow(t, (a) => (a.part === 'list' && a.n === 1 ? { at: [5, 10], end: 'quiet' } : null)); holdReading(w); const s = await open(w); const a = await seen(w, 'the list\'s second piece', () => lists(w)[0] && lists(w)[0].pieces[1] && lists(w)[0], 60);
      await s.wait(10000); await lock(s, true, held); await s.wait(60000); assert.equal(a.ended, null, `ended while the page was hidden: ${tell(w)}`); const shown = w.now(); await lock(s, false); await seen(w, 'that request ended', () => a.ended, 60); inTime(w, secs(shown, a.ended), 'the page was shown again');
    });
  }
  // The early request, taken over half way by the desk's code, which is held back here.
  const late = () => { let open; const gate = new Promise((k) => { open = k; }); return { open, onFile: (f) => (/(app|timeline)\.js$/.test(f.path) ? gate : null) }; };
  test('J2: the desk\'s code comes after 45 seconds, over a trickle: it takes the early request over, and the list lands on it', async (t) => {
    const c = late(); const w = await slow(t, (a) => (a.part === 'list' ? { at: [20, 40, 60, 80, 100, 120] } : null), { onFile: c.onFile }); holdReading(w); const s = await w.device.open(P(ML));
    const a = await seen(w, 'the early request', () => lists(w)[0], 30); await s.wait(45000 - (w.now() - a.at)); assert.equal(a.ended, null, `ended before the code came: ${tell(w)}`); c.open(); await seen(w, 'the list whole', () => a.done || a.ended, 100); assert.ok(a.done, `thrown away: ${tell(w)}`); await s.greyed(60000 / w.speed); assert.equal(lists(w).length, 1, `asked for twice: ${tell(w)}`);
  });
  test('J2: the desk\'s code comes 20 seconds after the last piece: the 30 seconds run on from that piece, and are not begun again', async (t) => {
    const c = late(); const w = await slow(t, (a) => (a.part === 'list' && a.n === 1 ? { at: [5, 10], end: 'quiet' } : null), { onFile: c.onFile }); holdReading(w); const s = await w.device.open(P(ML));
    const a = await seen(w, 'the second piece', () => lists(w)[0] && lists(w)[0].pieces[1] && lists(w)[0], 40); await s.wait(20000); c.open(); await seen(w, 'that request ended', () => a.ended, 60); inTime(w, quietFor(a), 'its last piece'); await seen(w, 'the list asked for again', () => lists(w)[1], 75); await s.greyed(60000 / w.speed);
  });
});
