// The lent opener does what its note says (s037-opener.mjs), however a packed file is handed over: the first 128 KB go piece
// by piece, the rest in one, each byte's text comes once and in order, and the start comes while the rest is still on its
// way. The tool's own page code runs here in Node, over a stand-in for S-033's opener; no browser. Check author. It holds
// the tool, not the desk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
const { lend, under } = await import(process.env.S037_OPENER || './s037-opener.mjs'); // another, for the proof alone

const KB = 1024; const PIECE = 8 * KB; const EARLY = 128 * KB; const LATE = 3 * PIECE;
globalThis.FileReader = class { readAsDataURL(b) { b.arrayBuffer().then((x) => { this.result = `data:;base64,${Buffer.from(x).toString('base64')}`; this.onload(); }); } };
const Channel = globalThis.BroadcastChannel; globalThis.BroadcastChannel = class { postMessage() {} close() {} };
// The page with the opener laid over it, as `lend` puts it there: its trips to Node, and the opener under it, which gives the text at the end.
async function page(o) {
  const scripts = []; const bound = {}; const trips = []; await lend({ on() {}, async newCDPSession() {}, async exposeBinding(n, f) { bound[n] = f; }, async addInitScript(f, a) { scripts.push([f, a]); } }, o);
  class Whole { constructor() { const all = []; const t = new TransformStream({ transform(c) { all.push(Buffer.from(c)); }, flush(k) { try { k.enqueue(new Uint8Array(zlib.brotliDecompressSync(Buffer.concat(all)))); } catch { throw new TypeError('The compressed data was not valid.'); } } }); this.readable = t.readable; this.writable = t.writable; } }
  globalThis.window = { __whole: Whole, DecompressionStream: Whole, Worker: class {}, __s037Push: async (id, b) => { trips.push(Buffer.from(b, 'base64').length); return bound.__s037Push(null, id, b); } };
  for (const [f, a] of scripts.slice(1)) f(a); /* the first is S-033's own, which `Whole` stands for */ return { trips, open: () => new globalThis.window.DecompressionStream('brotli') };
}
const cut = (b, n) => { const l = []; for (let i = 0; i < b.length; i += n) l.push(b.subarray(i, i + n)); return l; };
// The chunks handed over one by one; `seen`: how much text was out once each had gone in and the page was still.
async function run(chunks, o) {
  const p = await page(o); const d = p.open(); const w = d.writable.getWriter(); const r = d.readable.getReader(); const out = []; let n = 0; const all = (async () => { for (;;) { const { value, done } = await r.read(); if (done) return; out.push(Buffer.from(value)); n += value.length; } })(); all.catch(() => {}); const seen = [];
  for (const c of chunks) { await w.write(c); await new Promise((k) => { setTimeout(k, 2); }); seen.push(n); } await w.close(); await all; return { text: Buffer.concat(out), trips: p.trips, seen };
}
const words = (n) => { let s = ''; for (let i = 0; s.length < n; i += 1) s += `${crypto.createHash('sha256').update(String(i)).digest('hex')} step ${i}\n`; return Buffer.from(s.slice(0, n)); }; const pack = (t) => zlib.brotliCompressSync(t, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
const text = words(1200 * KB); const big = pack(text); const sum = (l) => l.reduce((a, b) => a + b, 0);

test('a long file: the first 128 KB make the trips, whichever way it is handed over; its text comes once and in order', async () => {
  assert.ok(big.length > 4 * EARLY, `the setting: ${big.length} bytes packed`); const errs = [];
  for (const [how, chunks] of Object.entries({ 'in one': [big], 'in chunks of 64 KB': cut(big, 64 * KB), 'in chunks of 8 KB': cut(big, PIECE), '128 KB ending inside a chunk': cut(big, 50 * KB), 'a little, then the rest': [big.subarray(0, 1000), big.subarray(1000)], 'just under 128 KB, then the rest': [big.subarray(0, EARLY - 1), big.subarray(EARLY - 1)], 'in odd chunks': cut(big, 13331) })) {
    const { text: got, trips } = await run(chunks); if (!got.equals(text)) errs.push(`${how}: the text is not the file's (${got.length} of ${text.length})`); const n = sum(trips); if (n < EARLY || n >= EARLY + PIECE) errs.push(`${how}: ${n} bytes went piece by piece, in ${trips.length} trips`); if (trips.some((x) => x > PIECE)) errs.push(`${how}: a piece of ${Math.max(...trips)} bytes`);
  }
  assert.deepEqual(errs, []);
});
test('a small file, whole or in chunks: its text comes once, and nothing of its last three pieces makes a trip', async () => {
  const errs = []; for (const size of [0, 1, 900, 9 * KB, 30 * KB, 60 * KB, 230 * KB]) { const t = words(size); const b = pack(t); for (const [how, chunks] of [['in one', [b]], ['in chunks of 5,000', cut(b, 5000)]]) { const { text: got, trips } = await run(chunks); if (!got.equals(t)) errs.push(`${b.length} bytes ${how}: ${got.length} of ${t.length} came`); if (sum(trips) > Math.max(0, b.length - LATE)) errs.push(`${b.length} bytes ${how}: ${sum(trips)} made the trip`); } } assert.deepEqual(errs, []);
});
test('the start comes while the rest is on its way, three pieces late; a phone that hands it over whole gives nothing before the end', async () => {
  const chunks = cut(big, PIECE); const { seen } = await run(chunks); assert.deepEqual(seen.slice(0, 3), [0, 0, 0], 'text came before the phone would give it'); assert.ok(seen[4] > 0, `no text after five pieces: ${seen.slice(0, 8)}`); assert.ok(seen[18] > 0.9 * text.length * (EARLY / big.length), `only ${seen[18]} once the first 128 KB and three pieces were in`);
  const whole = await run(chunks, { whole: true }).catch((e) => e); assert.ok(whole.seen.every((x) => x === 0), 'whole: text came early'); assert.ok(whole.text.equals(text)); assert.equal(whole.trips.length, 0);
});
test('what each trip took is kept, on the page and from a worker, and is in seconds what was under way', async () => {
  const p = await page(); const d = p.open(); const t0 = Date.now(); const got = new Response(d.readable).arrayBuffer(); const w = d.writable.getWriter(); await w.write(big); await w.close(); await got; const l = window.__s037Trips; assert.equal(l.length, p.trips.length); assert.ok(l.length > 0 && l.every(([a, z], i) => a >= t0 && z >= a && z <= Date.now() && (!i || a >= l[i - 1][1])), JSON.stringify(l));
  // a worker's: its own code, with a line between it and the page
  const open = []; const none = globalThis.BroadcastChannel; const made = URL.createObjectURL; const files = []; globalThis.BroadcastChannel = class extends Channel { constructor(n) { super(n); open.push(this); } }; URL.createObjectURL = (b) => { files.push(b); return 'blob:x'; }; globalThis.document = { baseURI: 'http://desk/' };
  try {
    const q = await page(); new window.Worker('/w.js'); const self = { DecompressionStream: window.__whole }; new Function('self', await files[0].text())(self); const x = new self.DecompressionStream('brotli'); const text2 = new Response(x.readable).arrayBuffer(); const v = x.writable.getWriter(); await v.write(big); await v.close(); assert.ok(Buffer.from(await text2).equals(text), 'the worker\'s text');
    for (let i = 0; i < 200 && window.__s037Trips.length < q.trips.length; i += 1) await new Promise((k) => { setTimeout(k, 5); }); assert.equal(window.__s037Trips.length, q.trips.length, 'each of a worker\'s trips once'); assert.ok(q.trips.length > 10 && window.__s037Trips.every(([a, z]) => z >= a));
  } finally { for (const c of open) c.close(); globalThis.BroadcastChannel = none; URL.createObjectURL = made; delete globalThis.document; }
  const s = [[5000, 6000], [1000, 2000], [1500, 3000], [1600, 1700]]; assert.deepEqual([under(s), under(s, 5500), under(s, 2500), under(s, 500), under([]), under(s, undefined)], [3, 2.5, 1.5, 0, 0, 3]);
});
test('bytes that are not Brotli, or a file cut short, fail as the real one fails: a TypeError', async () => {
  const bad = Buffer.from(big); bad.fill(0xff, 60 * KB, 61 * KB); for (const [how, b] of [['broken early', bad], ['cut short', big.subarray(0, 300 * KB)], ['no Brotli', Buffer.alloc(200 * KB, 0xff)]]) for (const chunks of [[b], cut(b, PIECE)]) await assert.rejects(run(chunks), TypeError, how);
});
