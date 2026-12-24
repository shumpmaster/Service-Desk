// S-033's checks' one way in: S-027's world (sample projects, GitHub's stand-in, the real desk, a phone) with the line of
// s033d-line.mjs between the phone and the desk. Check author, from specs/S-033.md (frozen 2026-12-24). Not a test file.
import { DESK, LIFTED } from './s033d-env.mjs';
import { world, ofRepo, sleep, ML, P } from '../S-027/s027-world.mjs';
import { startLine } from './s033d-line.mjs';
import { change, lifted } from './s033d-standin.mjs';

export * from '../S-027/s027-world.mjs';
export const pageChange = LIFTED ? lifted : DESK ? change(DESK) : null;
// Times are the page's own seconds. Its clock runs SPEED times the wall's, so nobody waits 90 real ones.
export const SPEED = 6;
export async function slow(t, plan, o = {}) {
  const w = await world(t, { speed: SPEED, ...o }); w.line = await startLine(w.desk.url, { now: w.now, speed: w.speed, plan, change: pageChange }); t.after(() => w.line.close());
  w.set = await w.putSet(ML); w.device = await w.phone({ url: w.line.url, init: lockScript }); return w;
}
// The phone locked and opened again. S-027's own `hide` lets the page's timers run on and sends pagehide and pageshow
// besides; locking a phone may do neither. So this one says `visibilitychange` alone and, with `held`, keeps every timer
// of the page from running till it shows again: then the event comes first and the timers that fell due after it, in
// their order, so a desk that hears the event has its say before them.
function lockScript() {
  let hidden = false; let held = false; let due = []; const st = window.setTimeout; const ct = window.clearTimeout; const si = window.setInterval; const ci = window.clearInterval; const signal = AbortSignal.timeout;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  const turn = (id, f) => { if (!held) { f(); return; } if (!due.some((x) => x.id === id)) due.push({ id, f }); }; const drop = (id) => { due = due.filter((x) => x.id !== id); };
  window.setTimeout = (f, ms, ...a) => { const id = st(() => turn(id, () => f(...a)), ms); return id; }; window.setInterval = (f, ms, ...a) => { const id = si(() => turn(id, () => f(...a)), ms); return id; };
  window.clearTimeout = (id) => { drop(id); ct(id); }; window.clearInterval = (id) => { drop(id); ci(id); };
  if (signal) AbortSignal.timeout = (ms) => { const c = new AbortController(); window.setTimeout(() => c.abort(new DOMException('The operation timed out.', 'TimeoutError')), ms); return c.signal; };
  window.__s033dLock = (on, hold) => { hidden = on; if (on) held = hold; document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); if (!on) { held = false; while (due.length) due.shift().f(); } };
}
export const lock = (s, on, held = false) => s.page.evaluate(([a, b]) => window.__s033dLock(a, b), [on, held]);
export const LOCKS = { 'its timers held till it shows': true, 'its timers running on': false };
// Today's slow reading of a project, kept from ending until let go, so it is seen to start and can't win by speed.
export const holdReading = (w) => w.gh.hold(ofRepo(ML, /path=research/));
// Waits, on the page's clock, for what the line has seen.
export async function seen(w, what, f, s) { const end = w.now() + s * 1000; for (;;) { const x = f(); if (x) return x; if (w.now() > end) throw new Error(`waited ${s} s of the page's clock and never saw: ${what}\n    the line saw: ${tell(w)}`); await sleep(15); } }
const r1 = (ms) => Math.round(ms / 100) / 10;
export const tell = (w) => w.line.asks.filter((a) => a.project.endsWith(ML)).map((a) => `${a.part} asked at ${r1(a.at - w.line.asks[0].at)} s, ${a.pieces.length} pieces${a.pieces.length ? `, the last ${r1(a.pieces.at(-1) - a.at)} s after` : ''}, ${a.done !== null ? `whole after ${r1(a.done - a.at)} s` : a.cut ? `cut after ${r1(a.cut - a.at)} s` : a.ended !== null ? `given up by the page after ${r1(a.ended - a.at)} s` : 'still open'}`).join('; ') || 'nothing asked for';
export const secs = (a, b) => (b - a) / 1000;
// The two places that ask for the list (S-033 J2): the script that runs before the desk's code, when the address itself
// names the project, and the desk's code, when the project is opened from home.
export const WAYS = { 'as the page starts': (w) => w.device.open(P(ML)), 'by the desk\'s code, from home': async (w) => { const s = await w.device.open('#/t/'); await s.until('home', (o) => /Timeline/.test(o.text)); await s.wait(3000); await s.go(P(ML)); return s; } };
// The rest of a check's limits, in one place: 30 seconds, and what a busy machine may add on a clock 6 times the wall's.
export const LEAST = 28; export const MOST = 37;
