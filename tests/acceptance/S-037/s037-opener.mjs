// The opener lent to the test browser (S-037 AC6). It should cost the page what a phone's own opener costs, no more and no
// less. Chromium has none for Brotli (looked up in its version 158; S-033's opener asks it each time, and lends nothing
// once it has one). S-033's gives a packed file's text only once all of it is in. A list's head must come out while the
// rest is still arriving, so this one also gives the first 128 KB as the owner's iPhone does (L-0229): piece by piece, in
// pieces of 8 KB, three of them late. The rest it leaves to S-033's, which opens the whole file, however the page hands the
// bytes over: in many chunks, or a finished file in one.
//   No more: a phone makes no trips from the page to Node. A file put on a release is known, so its first 8 KB are asked
// after once, and Node says what text each piece gives. The page still gives a piece's text only once that piece and three
// more are in its hands, and only if they are the very bytes Node spoke of. A file that isn't known goes to Node piece by piece.
//   No less: a phone unpacks by itself, on the page's own thread, and Node does it for us. So the page is kept busy for as
// long, as the bytes come in, each chunk for its share of the file: `slowed` times what Node takes for that whole file, the
// median of five on the same machine. Nothing is taken off for the trips that are left, one here and S-033's at the end.
// The rule was written on 28 December 2026 before any time was taken with it.
//   `slowed`: 0, no work is charged (the page's tests, whose clocks are not the wall's). `pieces: true`: as it was before,
// a trip for each piece of the first 128 KB and no work charged, to set both side by side. `whole: true`: a phone that gives nothing before the
// end. Kept, and only kept, each as [from, to] on the clock, a worker's too: `window.__s037Trips`, what each trip took, and
// `window.__s037Work`, the unpacking charged. Both are in the times already. Check author, from specs/S-037.md (frozen
// 2026-12-26). Not a test file.
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { lend as whole33, know as know33 } from '../S-033/s033d-opener.mjs';

const PIECE = 8192; const EARLY = 128 * 1024; const digest = (b) => crypto.createHash('sha256').update(b).digest('hex');
const mark = (h, b) => { for (let i = 0; i < b.length; i += 1) h = Math.imul(h ^ b[i], 16777619); return h; }; // the page has the same
// The packed files put on a release, by the fingerprint of their first 8 KB: [what the page is told] for each start.
const starts = new Map(); const seen = new Set();
export function know(b) {
  know33(b); const id = digest(b); if (seen.has(id) || b.length < PIECE) return; seen.add(id); let size; const took = [];
  try { for (let i = 0; i < 5; i += 1) { const t = performance.now(); size = zlib.brotliDecompressSync(b, { maxOutputLength: 1 << 30 }).length; took.push(performance.now() - t); } } catch { return; }
  const key = digest(b.subarray(0, PIECE)); starts.set(key, [...(starts.get(key) || []), { b, bytes: b.length, size, ms: took.sort((x, y) => x - y)[2] }]);
}
// What the first pieces give, one after the other: [the mark of the bytes so far, how much text they give], and that text.
async function told(f) {
  const z = opening(); const cuts = []; const out = []; let h = 0; let n = 0;
  for (let i = 0; i + PIECE <= Math.min(f.b.length, EARLY); i += PIECE) { const x = f.b.subarray(i, i + PIECE); const t = await z(x); if (!t) return null; h = mark(h, x); n += t.length; out.push(t); cuts.push([h, n]); }
  return { cuts, text: Buffer.concat(out).toString('base64'), bytes: f.bytes, ms: f.ms };
}
// A file opened piece by piece: each call gives the text its piece adds, or null once the bytes are not Brotli.
function opening() {
  const z = zlib.createBrotliDecompress(); let out = []; let bad = false; z.on('data', (d) => out.push(d)); z.on('error', () => { bad = true; });
  return async (b) => { if (bad) return null; await new Promise((k) => { z.once('error', k); z.write(b, () => { z.off('error', k); k(); }); }); await new Promise((k) => { setImmediate(k); }); if (bad) return null; const t = Buffer.concat(out); out = []; return t; };
}
const inPage = ({ late, slowed, pieces }) => {
  // `start`: asks Node after a file by its first piece; `push`: has it open one piece; `note`: keeps the work charged.
  const lend = (g, { start, push, note }, { late, slowed, pieces }) => {
    const PIECE = 8192; const EARLY = 128 * 1024; const Whole = g.DecompressionStream; if (g.__s033dNative) return; let ids = 0;
    const mark = (h, b) => { for (let i = 0; i < b.length; i += 1) h = Math.imul(h ^ b[i], 16777619); return h; };
    g.DecompressionStream = class DecompressionStream {
      constructor(form) {
        if (form !== 'brotli') return new Whole(form); const id = `${Date.now()}-${Math.random()}-${ids += 1}`; const all = new Whole('brotli'); const w = all.writable.getWriter(); w.closed.catch(() => {}); let given = 0; let over = false;
        const rest = (async () => { const r = all.readable.getReader(); const out = []; for (;;) { const { value, done } = await r.read(); if (done) return out; out.push(value); } })(); rest.catch(() => {});
        const first = new Uint8Array(EARLY); let came = 0; let asked = null; let file; // `file`: undefined, not yet needed; null, not known
        let h = 0; let marked = 0; const known = (k) => {
          const n = Math.min(file.cuts.length, Math.floor((came - late) / PIECE)); if (n < 1 || n * PIECE <= marked) return; h = mark(h, first.subarray(marked, n * PIECE)); marked = n * PIECE; const [is, to] = file.cuts[n - 1]; if (h !== is) { over = true; return; }
          if (to > given) { k.enqueue(file.text.slice(given, to)); given = to; } over = n === file.cuts.length;
        };
        const wait = []; let took = 0; const unknown = async (k) => {
          let n = wait.reduce((s, x) => s + x.length, 0); while (took < EARLY && wait.length && n - wait[0].length >= late) { const x = wait.shift(); n -= x.length; took += x.length; const out = await push(id, x); if (out === null) { over = true; return; } if (out.length) { given += out.length; k.enqueue(out); } } over = took >= EARLY;
        };
        // The phone's own unpacking: the thread is busy till the wall's clock says it is paid.
        let told = null; let paid = 0; const work = []; const pay = () => { if (!told || !slowed) return; const due = told.ms * slowed * Math.min(1, came / told.bytes) - paid; if (due < 1) return; const from = Date.now(); const t = performance.now(); let now = t; while (now - t < due) now = performance.now(); paid += now - t; work.push([from, Date.now()]); if (!over) note(work.splice(0)); /* at once: who wants the head alone stops before the end */ };
        const { readable, writable } = new TransformStream({
          async transform(c, k) {
            const b = ArrayBuffer.isView(c) ? new Uint8Array(c.buffer, c.byteOffset, c.byteLength).slice() : new Uint8Array(c).slice(); w.write(b).catch(() => {}); if (came < EARLY) first.set(b.subarray(0, EARLY - came), came); came += b.length;
            if (!asked && !pieces && came >= PIECE) { asked = start(first.slice(0, PIECE)); asked.then((x) => { told = x; }); }
            if (!over) {
              for (let i = 0; i < b.length; i += PIECE) wait.push(b.slice(i, i + PIECE)); if (file === undefined && wait.length && came - wait[0].length >= late) file = asked ? await asked : null;
              if (file) { wait.length = 0; pay(); known(k); return; } if (file === null) await unknown(k);
            } pay();
          },
          async flush(k) { let out; try { await w.close(); out = await rest; } catch { throw new TypeError('The compressed data was not valid.'); } pay(); if (work.length) note(work); let skip = given; for (const x of out) { if (skip >= x.length) { skip -= x.length; continue; } k.enqueue(skip ? x.subarray(skip) : x); skip = 0; } },
        });
        this.readable = readable; this.writable = writable;
      }
    };
  };
  const to64 = async (b) => (await new Promise((k) => { const r = new FileReader(); r.onload = () => k(r.result); r.readAsDataURL(new Blob([b])); })).split(',')[1] || ''; const from64 = (t) => (Uint8Array.fromBase64 && !pieces ? Uint8Array.fromBase64(t) : Uint8Array.from(atob(t), (c) => c.charCodeAt(0)));
  const trips = window.__s037Trips = []; const work = window.__s037Work = [];
  const go = {
    push: async (id, b) => { const x = await window.__s037Push(id, await to64(b)); return x === null ? null : from64(x); },
    start: async (b) => { const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join(''); const x = await window.__s037Start(sha); return x && { ...x, text: from64(x.text) }; },
  };
  const timed = (f) => async (...a) => { const from = Date.now(); const x = await f(...a); trips.push([from, Date.now()]); return x; };
  lend(window, { start: timed(go.start), push: timed(go.push), note: (l) => work.push(...l) }, { late, slowed, pieces });
  const line = new BroadcastChannel('__s037'); line.onmessage = async (e) => { const { trip, work: l, call, n, args } = e.data; if (trip) trips.push(trip); if (l) work.push(...l); if (call) line.postMessage({ to: n, out: await go[call](...args) }); };
  // a worker: S-033's opener goes in first, then this one
  const code = `{ const call = (call) => (...args) => new Promise((k) => { const c = new BroadcastChannel('__s037'); const n = Math.random(); const from = Date.now(); c.onmessage = (e) => { if (e.data.to === n) { c.postMessage({ trip: [from, Date.now()] }); c.close(); k(e.data.out); } }; c.postMessage({ n, call, args }); });
    (${lend})(self, { start: call('start'), push: call('push'), note: (work) => { const c = new BroadcastChannel('__s037'); c.postMessage({ work }); c.close(); } }, ${JSON.stringify({ late, slowed, pieces })}); }`;
  const W = window.Worker; const file = (t) => URL.createObjectURL(new Blob([t], { type: 'text/javascript' }));
  window.Worker = class extends W { constructor(u, o) { const at = JSON.stringify(new URL(u, document.baseURI).href); const ours = JSON.stringify(file(code)); super(file(o && o.type === 'module' ? `import ${ours};import ${at};` : `importScripts(${ours},${at});`), o); } };
};
// How long trips were under way, in seconds, up to a moment on the clock; two at the same time count once.
export function under(trips, until = Infinity) {
  let sum = 0; let end = -Infinity; for (const [a, z] of [...trips].sort((x, y) => x[0] - y[0])) { const from = Math.max(a, end); const to = Math.min(z, until); if (to > from) { sum += to - from; end = to; } } return sum / 1000;
}
export async function lend(context, { late = 3 * PIECE, whole = false, slowed = 0, pieces = false } = {}) {
  await whole33(context); if (whole) return; const open = new Map();
  await context.exposeBinding('__s037Start', async (_, sha) => { const l = starts.get(sha) || []; if (!l.length) return null; const same = (f) => f.b.subarray(0, EARLY).equals(l[0].b.subarray(0, EARLY)); return l.length === 1 || l.every((f) => same(f) && f.bytes === l[0].bytes) ? told(l[0]) : null; });
  await context.exposeBinding('__s037Push', async (_, id, b) => { if (!open.has(id)) open.set(id, opening()); const t = await open.get(id)(Buffer.from(b, 'base64')); return t && t.toString('base64'); });
  await context.addInitScript(inPage, { late, slowed, pieces });
}
