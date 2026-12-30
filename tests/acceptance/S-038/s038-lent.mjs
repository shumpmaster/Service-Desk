// A background worker for the page without a browser (S-036's stand-in has none, so there the page builds by itself). The
// page's own worker file runs in a thread of its own, by the page's clock. Lost as a browser loses one: its thread ends, what it
// knew is gone, and the page gets an "error" event (`silent`: not even that). What the page then starts is a new thread.
// Check author, written blind to the build. Not a test file.
import { Worker as Thread } from 'node:worker_threads';
import { open, whole, close, pullsOf, NOW } from './s038-desk.mjs';
import { make } from './s038-set.mjs';

const RUN = `const { parentPort, workerData } = require('node:worker_threads'); const Real = Date; let off = 0; const now = () => Real.now() + off;
globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
const on = []; globalThis.self = globalThis; globalThis.onmessage = null; globalThis.addEventListener = (t, f) => { if (t === 'message') on.push(f); }; globalThis.removeEventListener = () => {}; globalThis.postMessage = (m, t) => { const l = Array.isArray(t) ? t : (t && t.transfer) || []; parentPort.postMessage({ m }, l); }; globalThis.close = () => process.exit(0);
const box = []; const give = ({ at, m }) => { off = at - Real.now(); const e = { data: m, type: 'message' }; for (const f of on) f(e); if (globalThis.onmessage) globalThis.onmessage(e); }; let ready = false; parentPort.on('message', (x) => { if (ready) { give(x); parentPort.postMessage({ took: true }); } else box.push(x); });
import(workerData).then(() => { ready = true; for (const x of box.splice(0)) { give(x); parentPort.postMessage({ took: true }); } });`;
const wait = globalThis.setTimeout;
const w = { all: [], out: 0, last: 0, trap: null, sprung: 0, ask: null, fails: false, still: null, watch: () => {} };
// From now on the process has a worker to lend. `ask(url)`: told of each one the page starts; `fails`: its file never comes;
// `still()`: gives a promise while what the worker says is to be held back, in its order; `watch(what)`: told of each "start", "told",
// "took" and "heard", before the page is.
export function lend({ ask = null, fails = false, still = null, watch = () => {} } = {}) { Object.assign(w, { ask, fails, still, watch }); Object.defineProperty(globalThis, 'Worker', { value: Lent, configurable: true, writable: true }); return w; }
class Lent {
  constructor(url) {
    this.on = { message: [], error: [] }; this.url = String(url); this.told = 0; this.heard = 0; this.gone = false; this.owed = 0; w.all.push(this); w.watch('start'); if (w.ask) w.ask(this.url); if (w.fails) { this.gone = true; setImmediate(() => this.fire('error', { message: 'the worker\'s file did not come' })); return; } this.t = new Thread(RUN, { eval: true, workerData: this.url });
    const hear = (x) => { if (this.gone) return; w.last = performance.now(); if (x.took) { w.out -= 1; this.owed -= 1; w.watch('took'); return; } this.heard += 1; w.watch('heard'); this.fire('message', { data: x.m }); }; let line = Promise.resolve(); this.t.on('message', (x) => { const until = w.still && w.still(this); if (until) { line = line.then(() => until).then(() => hear(x)); } else line = line.then(() => hear(x)); }); this.t.on('error', (e) => { this.fell = String(e); if (!this.gone) this.lose({}); }); this.t.unref();
  }
  fire(k, e) { const ev = { type: k, target: this, preventDefault() {}, ...e }; for (const f of this.on[k] || []) (f.handleEvent || f).call(f.handleEvent ? f : this, ev); if (typeof this[`on${k}`] === 'function') this[`on${k}`](ev); }
  addEventListener(k, f) { (this.on[k] ||= []).push(f); } removeEventListener(k, f) { this.on[k] = (this.on[k] || []).filter((x) => x !== f); }
  postMessage(m, t) { const over = Array.isArray(t) ? t : (t && t.transfer) || []; if (this.gone) return; if (w.trap) { const how = w.trap; w.trap = null; w.sprung += 1; globalThis.queueMicrotask(() => this.lose(how)); return; } this.told += 1; this.owed += 1; w.out += 1; w.last = performance.now(); this.t.postMessage({ at: Date.now(), m: structuredClone(m, { transfer: over }) }); w.watch('told'); }
  terminate() { if (this.gone || !this.t) return; this.gone = true; w.out -= this.owed; this.owed = 0; this.t.terminate(); }
  lose({ silent = false }) { this.terminate(); if (!silent) this.fire('error', { message: 'the worker is gone' }); }
}
// openWorked(s, set, o): the desk as s038-desk.mjs opens it, with a worker. From the first call on the process has one to lend.
// d.workers: { all, lose({ silent }), trap({ silent }), sprung() }: `lose` gives how many were lost; `trap` lets the next work given to a
// worker be its last, unanswered. The page is still once no worker has work and none has
// spoken for a moment.
export async function openWorked(s, set, o = {}) {
  if (!globalThis.Worker || globalThis.Worker !== Lent) lend(); const from = w.all.length;
  const d = await open(s, set, o); const { pass, settle } = d; const rest = async () => { for (;;) { await settle(); if (!w.out && performance.now() - w.last > 30) return; await new Promise((k) => wait(k, 8)); } }; await rest();
  return Object.assign(d, { pass: async (ms) => { for (let left = ms; left > 0; left -= 5000) { await pass(Math.min(left, 5000)); await rest(); } }, settle: rest, workers: { all: w.all, from, trap: (how) => { w.trap = how; w.sprung = 0; }, sprung: () => w.sprung, lose: async (how = {}) => { const l = w.all.filter((x) => !x.gone); for (const x of l) x.lose(how); await rest(); return l.length; } } });
}
export const stop = () => { for (const x of w.all) x.terminate(); };
// The full reading, as s038-desk.mjs takes it (`truth`), with a worker.
export async function truthWorked(s, set, { at = NOW } = {}) { const all = await make(s.r, { pulls: pullsOf(s), at: new Date(at - 30000).toISOString() }); const d = await openWorked(s, all, { at }); try { return await whole(d); } finally { close(); } }
