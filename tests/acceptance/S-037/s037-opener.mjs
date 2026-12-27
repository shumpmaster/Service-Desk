// The opener lent to the test browser (S-037 AC6): S-033's gives a packed file's text only once all of it is in. A list's
// head must come out while the rest is still arriving, so this one also opens the first 128 KB piece by piece, in Node,
// and hands each piece's text over as the owner's iPhone does (L-0229): in pieces of 8 KB, three of them late. The rest
// it leaves to S-033's, which opens the whole file, however the page hands the bytes over: in many chunks, or a finished
// file in one. Each piece is a trip from the page to Node and back, which no phone makes, so there are no more than those.
// What each trip took is kept in `window.__s037Trips`, [from, to] on the clock, a worker's too, and only kept: it is in the
// times already. `whole: true`: a phone that gives nothing before the end. Check author, from specs/S-037.md (frozen 2026-12-26). Not a
// test file.
import zlib from 'node:zlib';
import { lend as whole33, know } from '../S-033/s033d-opener.mjs';

export { know };
const inPage = ({ late }) => {
  const lend = (g, push, late) => {
    const EARLY = 128 * 1024; const Whole = g.DecompressionStream; if (g.__s033dNative) return; let ids = 0;
    g.DecompressionStream = class DecompressionStream {
      constructor(form) {
        if (form !== 'brotli') return new Whole(form); const id = `${Date.now()}-${Math.random()}-${ids += 1}`; const all = new Whole('brotli'); const w = all.writable.getWriter(); w.closed.catch(() => {}); let took = 0; let given = 0; const wait = []; let bad = false;
        const rest = (async () => { const r = all.readable.getReader(); const out = []; for (;;) { const { value, done } = await r.read(); if (done) return out; out.push(value); } })(); rest.catch(() => {});
        const { readable, writable } = new TransformStream({
          async transform(c, k) {
            const b = ArrayBuffer.isView(c) ? new Uint8Array(c.buffer, c.byteOffset, c.byteLength).slice() : new Uint8Array(c).slice(); w.write(b).catch(() => {}); if (took >= EARLY || bad) return; for (let i = 0; i < b.length; i += 8192) wait.push(b.slice(i, i + 8192)); let n = wait.reduce((s, x) => s + x.length, 0);
            while (took < EARLY && wait.length && n - wait[0].length >= late) { const x = wait.shift(); n -= x.length; took += x.length; const out = await push(id, x); if (out === null) { bad = true; return; } if (out.length) { given += out.length; k.enqueue(out); } }
          },
          async flush(k) { let out; try { await w.close(); out = await rest; } catch { throw new TypeError('The compressed data was not valid.'); } let skip = given; for (const x of out) { if (skip >= x.length) { skip -= x.length; continue; } k.enqueue(skip ? x.subarray(skip) : x); skip = 0; } },
        });
        this.readable = readable; this.writable = writable;
      }
    };
  };
  const to64 = async (b) => (await new Promise((k) => { const r = new FileReader(); r.onload = () => k(r.result); r.readAsDataURL(new Blob([b])); })).split(',')[1] || ''; const from64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const trips = window.__s037Trips = []; const go = async (id, b) => { const x = await window.__s037Push(id, await to64(b)); return x === null ? null : from64(x); };
  const push = async (id, b) => { const from = Date.now(); const x = await go(id, b); trips.push([from, Date.now()]); return x; };
  lend(window, push, late); const line = new BroadcastChannel('__s037'); line.onmessage = async (e) => { if (e.data.trip) trips.push(e.data.trip); if (e.data.b) line.postMessage({ to: e.data.n, out: await go(e.data.id, e.data.b) }); };
  // a worker: S-033's opener goes in first, then this one
  const code = `(${lend})(self, (id, b) => new Promise((k) => { const c = new BroadcastChannel('__s037'); const n = Math.random(); const from = Date.now(); c.onmessage = (e) => { if (e.data.to === n) { c.postMessage({ trip: [from, Date.now()] }); c.close(); k(e.data.out); } }; c.postMessage({ n, id, b }); }), ${late});`;
  const W = window.Worker; const file = (t) => URL.createObjectURL(new Blob([t], { type: 'text/javascript' }));
  window.Worker = class extends W { constructor(u, o) { const at = JSON.stringify(new URL(u, document.baseURI).href); const ours = JSON.stringify(file(code)); super(file(o && o.type === 'module' ? `import ${ours};import ${at};` : `importScripts(${ours},${at});`), o); } };
};
// How long trips were under way, in seconds, up to a moment on the clock; two at the same time count once.
export function under(trips, until = Infinity) {
  let sum = 0; let end = -Infinity; for (const [a, z] of [...trips].sort((x, y) => x[0] - y[0])) { const from = Math.max(a, end); const to = Math.min(z, until); if (to > from) { sum += to - from; end = to; } } return sum / 1000;
}
export async function lend(context, { late = 3 * 8192, whole = false } = {}) {
  await whole33(context); if (whole) return; const open = new Map();
  await context.exposeBinding('__s037Push', async (_, id, b) => {
    if (!open.has(id)) { const z = zlib.createBrotliDecompress(); const s = { z, out: [], bad: false }; z.on('data', (d) => s.out.push(d)); z.on('error', () => { s.bad = true; }); open.set(id, s); } const s = open.get(id); if (s.bad) return null;
    await new Promise((k) => { s.z.once('error', k); s.z.write(Buffer.from(b, 'base64'), () => { s.z.off('error', k); k(); }); }); await new Promise((k) => { setImmediate(k); }); if (s.bad) return null; const out = Buffer.concat(s.out); s.out = []; return out.toString('base64');
  });
  await context.addInitScript(inPage, { late });
}
