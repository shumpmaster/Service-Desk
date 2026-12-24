// Spec S-033 AC1: a ready-made file still arriving is not thrown away. Its request ends only once 30 seconds have passed
// with nothing arriving, the page's hidden time left out, whichever of the two asks: early.js, before the desk's code has
// loaded, or readyset.js. Each case runs on both. The locked checks (tests/acceptance/S-033/) see it on the real page.
// join-test: S-033/J2
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { QUIET_MS, createReadyReader } from '../../src/lib/readyset.js';
import { SD, SRC, fakeClock } from './helpers.mjs';

const EARLY = readFileSync(join(SRC, 'public/early.js'), 'utf8');
const S = 1000;

/** A page that can be hidden, or locked with its timers standing still, over a clock; a fetch whose pieces the test hands over. */
function world() {
  const clock = fakeClock(0);
  const heard = new Set();
  const page = { hidden: false, addEventListener: (t, f) => { if (t === 'visibilitychange') heard.add(f); }, removeEventListener: (t, f) => heard.delete(f) };
  const held = new Map(); // timers that came due while the phone was locked: they run once it is opened, after the event
  let locked = false;
  const w = { clock, page, heard, asks: [],
    setTimeout: (f, ms) => { const id = clock.setTimeout(() => { if (locked) held.set(id, f); else f(); }, ms); return id; },
    clearTimeout: (id) => { held.delete(id); clock.clearTimeout(id); },
    hide(on) { page.hidden = on; for (const f of [...heard]) f(); },
    /** `told`: whether the page heard that it was hidden before its timers stopped. */
    lock(told) { if (told) w.hide(true); else page.hidden = true; locked = true; },
    unlock() { locked = false; w.hide(false); for (const [id, f] of [...held]) if (held.delete(id)) f(); } };
  w.fetch = (url, { signal }) => {
    const a = { url, ended: null };
    w.asks.push(a);
    return new Promise((ok, no) => {
      let give = null;
      a.piece = (bytes) => {
        if (give) { give.enqueue(bytes); return; }
        ok(new Response(new ReadableStream({ start(c) { give = c; c.enqueue(bytes); } }), { status: 200 }));
      };
      a.done = () => give.close();
      signal.addEventListener('abort', () => { a.ended = clock.now(); if (give) give.error(signal.reason); no(signal.reason); });
    });
  };
  return w;
}
const reader = (w, early = null) => createReadyReader({ fetch: w.fetch, early, page: w.page, now: w.clock.now, setTimeout: w.setTimeout, clearTimeout: w.clearTimeout });
/** The two that ask: each gives the promise of what came, { status, bytes } or null. */
const WHO = {
  'early.js': (w) => {
    const window = { addEventListener() {} };
    vm.runInNewContext(EARLY, { window, document: Object.assign(w.page, { baseURI: 'https://desk.example/' }), location: { hash: `#/t/p/${SD.repo.split('/')[1]}` }, fetch: w.fetch, AbortController,
      setTimeout: w.setTimeout, clearTimeout: w.clearTimeout, Uint8Array, Date: { now: w.clock.now }, Promise, Object, URL });
    return { early: window.deskEarly, got: window.deskEarly.done };
  },
  'readyset.js': (w) => ({ got: reader(w)({ repo: SD.repo, part: 'reads', commit: 'c'.repeat(40) }).then((r) => (r.lost ? null : r)) }),
};
const begin = async (who) => { const w = world(); const r = WHO[who](w); await w.clock.flush(); assert.equal(w.asks.length, 1); return { w, a: w.asks[0], ...r }; };
/** The clock run to `s` seconds, a piece handed over then where one is given. */
const at = async (w, s, piece = null) => { await w.clock.runUntil(s * S); if (piece !== null) { piece(); await w.clock.flush(); } };

for (const who of Object.keys(WHO)) {
  test(`S-033 AC1: a piece every 25 seconds keeps the request, for as long as it lasts (${who})`, async () => {
    const { w, a, got } = await begin(who);
    assert.equal(w.heard.size, 1);
    for (let i = 1; i <= 20; i++) await at(w, i * 25, () => a.piece(Uint8Array.of(i)));
    await at(w, 510, () => a.done());
    assert.deepEqual([...(await got).bytes], Array.from({ length: 20 }, (_, i) => i + 1));
    await at(w, 900);
    assert.deepEqual([a.ended, w.heard.size], [null, 0]);
  });

  test(`S-033 AC1: nothing arriving ends it 30 seconds after it was made, or after the newest piece (${who})`, async () => {
    assert.equal(QUIET_MS, 30 * S);
    const none = await begin(who);
    await at(none.w, 29.9);
    assert.equal(none.a.ended, null);
    await at(none.w, 60);
    assert.deepEqual([none.a.ended, await none.got, none.w.heard.size], [30 * S, null, 0]);
    const half = await begin(who);
    for (const s of [8, 37, 41]) await at(half.w, s, () => half.a.piece(Uint8Array.of(1)));
    await at(half.w, 200);
    assert.deepEqual([half.a.ended, await half.got], [71 * S, null]);
  });

  test(`S-033 AC1: hidden, nothing is counted; shown again, the 30 seconds start afresh (${who})`, async () => {
    const { w, a, got } = await begin(who);
    await at(w, 5, () => a.piece(Uint8Array.of(1)));
    await at(w, 25);
    w.hide(true);
    await at(w, 600);
    assert.equal(a.ended, null);
    w.hide(false);
    await at(w, 629.9);
    assert.equal(a.ended, null);
    await at(w, 700);
    assert.deepEqual([a.ended, await got], [630 * S, null]);
    // a page hidden from the start asks, and is counted only once it is shown
    const b = world();
    b.page.hidden = true;
    WHO[who](b);
    await at(b, 100);
    b.hide(false);
    await at(b, 200);
    assert.equal(b.asks[0].ended, 130 * S);
  });

  test(`S-033 AC1: a locked phone, its timers held and run only after the page is shown: the 30 seconds start afresh (${who})`, async () => {
    for (const told of [true, false]) {
      const { w, a } = await begin(who);
      await at(w, 5, () => a.piece(Uint8Array.of(1)));
      await at(w, 25);
      w.lock(told);
      await at(w, 600);
      w.unlock();
      await w.clock.flush();
      assert.equal(a.ended, null, 'a timer from before the lock ended it');
      await at(w, 629.9);
      assert.equal(a.ended, null);
      await at(w, 700);
      assert.equal(a.ended, 630 * S);
    }
  });
}

test('S-033 AC1: the desk takes the early request over half way: its 30 seconds run on, and are not begun again', async () => {
  const { w, a, early } = await begin('early.js');
  await at(w, 10, () => a.piece(Uint8Array.of(1)));
  await at(w, 30);
  let came = 0;
  const r = reader(w, early)({ repo: SD.repo, part: 'list', onBytes: () => { came += 1; } });
  await at(w, 35, () => a.piece(Uint8Array.of(2)));
  assert.equal(came, 1);
  await at(w, 100);
  assert.deepEqual([a.ended, w.asks.length, await r], [65 * S, 1, { failed: true, lost: true }]);
});
