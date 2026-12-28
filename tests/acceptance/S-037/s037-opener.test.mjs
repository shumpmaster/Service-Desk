// The lent opener does what its note says (s037-opener.mjs), however a packed file is handed over: the first 128 KB come
// piece by piece, the rest in one, each byte's text comes once and in order, and the start comes while the rest is still on its
// way. The tool's own page code runs here in Node, over a stand-in for S-033's opener; no browser. Check author. It holds
// the tool, not the desk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
const { lend, know, under } = await import(process.env.S037_OPENER || './s037-opener.mjs'); // another, for the proof alone

const KB = 1024; const PIECE = 8 * KB; const EARLY = 128 * KB; const LATE = 3 * PIECE;
globalThis.FileReader = class { readAsDataURL(b) { b.arrayBuffer().then((x) => { this.result = `data:;base64,${Buffer.from(x).toString('base64')}`; this.onload(); }); } };
const Channel = globalThis.BroadcastChannel; globalThis.BroadcastChannel = class { postMessage() {} close() {} };
// The page with the opener laid over it, as `lend` puts it there: its trips to Node, and the opener under it, which gives the text at the end.
async function page(o) {
  const scripts = []; const bound = {}; const trips = []; const asks = []; await lend({ on() {}, async newCDPSession() {}, async exposeBinding(n, f) { bound[n] = f; }, async addInitScript(f, a) { scripts.push([f, a]); } }, o);
  class Whole { constructor() { const all = []; const t = new TransformStream({ transform(c) { all.push(Buffer.from(c)); }, flush(k) { try { k.enqueue(new Uint8Array(zlib.brotliDecompressSync(Buffer.concat(all)))); } catch { throw new TypeError('The compressed data was not valid.'); } } }); this.readable = t.readable; this.writable = t.writable; } }
  globalThis.window = { __whole: Whole, DecompressionStream: Whole, Worker: class {}, __s037Push: async (id, b) => { trips.push(Buffer.from(b, 'base64').length); return bound.__s037Push(null, id, b); }, __s037Start: async (sha) => { asks.push(sha); await o?.slow; return bound.__s037Start(null, sha); } };
  for (const [f, a] of scripts.slice(1)) f(a); /* the first is S-033's own, which `Whole` stands for */ return { trips, asks, open: () => new globalThis.window.DecompressionStream('brotli') };
}
const cut = (b, n) => { const l = []; for (let i = 0; i < b.length; i += n) l.push(b.subarray(i, i + n)); return l; };
// The chunks handed over one by one; `seen`: how much text was out once each had gone in and the page was still.
async function run(chunks, o) {
  const p = await page(o); const d = p.open(); const w = d.writable.getWriter(); const r = d.readable.getReader(); const out = []; let n = 0; const all = (async () => { for (;;) { const { value, done } = await r.read(); if (done) return; out.push(Buffer.from(value)); n += value.length; } })(); all.catch(() => {}); const seen = [];
  for (const c of chunks) { await w.write(c); await new Promise((k) => { setTimeout(k, 2); }); seen.push(n); } await w.close(); await all; return { text: Buffer.concat(out), trips: p.trips, asks: p.asks, seen };
}
// The same in a worker: its own code, with a line between it and the page. `last`: the page's trips.
let last; async function worker(b, o) {
  const open = []; const none = globalThis.BroadcastChannel; const made = URL.createObjectURL; const files = []; globalThis.BroadcastChannel = class extends Channel { constructor(n) { super(n); open.push(this); } }; URL.createObjectURL = (f) => { files.push(f); return 'blob:x'; }; globalThis.document = { baseURI: 'http://desk/' };
  try {
    last = await page(o); new window.Worker('/w.js'); const self = { DecompressionStream: window.__whole, crypto, Date }; new Function('self', await files[0].text())(self); const d = new self.DecompressionStream('brotli'); const got = new Response(d.readable).arrayBuffer(); const w = d.writable.getWriter(); await w.write(b); await w.close(); const out = Buffer.from(await got);
    await new Promise((k) => { setTimeout(k, 100); }); return out; /* what is kept has come over the line */
  } finally { for (const c of open) c.close(); globalThis.BroadcastChannel = none; URL.createObjectURL = made; delete globalThis.document; }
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
  const p = await page(); const d = p.open(); const t0 = Date.now(); const got = new Response(d.readable).arrayBuffer(); const w = d.writable.getWriter(); await w.write(big); await w.close(); await got; const l = window.__s037Trips; assert.equal(l.length, p.trips.length + p.asks.length); assert.ok(l.length > 0 && l.every(([a, z], i) => a >= t0 && z >= a && z <= Date.now() && (!i || a >= l[i - 1][1])), JSON.stringify(l));
  assert.ok((await worker(big)).equals(text), 'the worker\'s text'); const n = window.__s037Trips.length; assert.ok(n > 10 && n === last.trips.length + last.asks.length && window.__s037Trips.every(([a, z]) => z >= a), `each of a worker's trips once: ${n}`);
  const s = [[5000, 6000], [1000, 2000], [1500, 3000], [1600, 1700]]; assert.deepEqual([under(s), under(s, 5500), under(s, 2500), under(s, 500), under([]), under(s, undefined)], [3, 2.5, 1.5, 0, 0, 3]);
});
test('bytes that are not Brotli, or a file cut short, fail as the real one fails: a TypeError', async () => {
  const bad = Buffer.from(big); bad.fill(0xff, 60 * KB, 61 * KB); for (const [how, b] of [['broken early', bad], ['cut short', big.subarray(0, 300 * KB)], ['no Brotli', Buffer.alloc(200 * KB, 0xff)]]) for (const chunks of [[b], cut(b, PIECE)]) await assert.rejects(run(chunks), TypeError, how);
});

// ---------- a file put on a release, so known ----------
const other = Buffer.from(words(2400 * KB).subarray(1100 * KB)); const mine = pack(other); know(mine); const ways = { 'in one': [mine], 'in chunks of 64 KB': cut(mine, 64 * KB), 'in chunks of 8 KB': cut(mine, PIECE), 'in odd chunks': cut(mine, 13331), 'a little, then the rest': [mine.subarray(0, 1000), mine.subarray(1000)], 'with an empty chunk': [mine.subarray(0, 0), mine.subarray(0, 40 * KB), mine.subarray(0, 0), mine.subarray(40 * KB)] };
test('a known file: one trip, its text once and in order, and none of it before its bytes and three pieces more are in', async () => {
  const errs = []; const upTo = (n) => { let l = -1; try { l = zlib.brotliDecompressSync(mine.subarray(0, n), { finishFlush: zlib.constants.BROTLI_OPERATION_FLUSH }).length; } catch { l = 0; } return l; };
  for (const [how, chunks] of Object.entries(ways)) {
    const { text: got, trips, asks, seen } = await run(chunks); if (!got.equals(other)) errs.push(`${how}: the text is not the file's (${got.length} of ${other.length})`); if (trips.length || asks.length !== 1) errs.push(`${how}: ${asks.length} and ${trips.length} trips`);
    let came = 0; chunks.forEach((c, i) => { came += c.length; const most = came - LATE < PIECE ? 0 : upTo(Math.min(EARLY, came - LATE)); if (seen[i] > most) errs.push(`${how}: ${seen[i]} out at ${came} bytes, where a phone gives ${most}`); });
  }
  assert.deepEqual(errs, []); const a = await run(cut(mine, PIECE)); const b = await run(cut(mine, PIECE), { pieces: true }); assert.ok(a.seen[4] > 0); assert.equal(b.asks.length, 0); assert.equal(b.trips.length, 16); assert.deepEqual(a.seen.slice(0, 25), b.seen.slice(0, 25), 'the text comes at other moments than piece by piece'); assert.ok((await run(cut(mine, PIECE), { whole: true })).seen.every((x) => x === 0));
});
test('Node\'s answer that comes late: the text waits for it, and is whole', async () => {
  const { text: got, seen } = await run([mine.subarray(0, 60 * KB), mine.subarray(60 * KB)], { slow: new Promise((k) => { setTimeout(k, 150); }) }); assert.ok(got.equals(other)); assert.ok(seen.length === 2);
});
test('a file that begins like a known one and goes on otherwise gives its own text; two known ones with one beginning are opened piece by piece', async () => {
  // Brotli's own blocks as they are: the same start, then other bytes in the third and fourth pieces
  const stored = (t) => zlib.brotliCompressSync(t, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 0 } }); const a = crypto.randomBytes(400 * KB); const b = Buffer.from(a); b.fill(7, 30 * KB, 31 * KB); crypto.randomFillSync(b, 30 * KB, KB); const [x, y] = [stored(a), stored(b)]; assert.ok(x.subarray(0, PIECE).equals(y.subarray(0, PIECE)) && !x.subarray(0, EARLY).equals(y.subarray(0, EARLY)), 'the setting');
  know(x); for (const chunks of [[y], cut(y, PIECE), cut(y, 5000)]) { const r = await run(chunks); assert.equal(r.asks.length, 1); assert.ok(r.text.equals(b)); } know(y); for (const [f, t] of [[x, a], [y, b]]) { const r = await run(cut(f, PIECE)); assert.ok(r.text.equals(t)); assert.equal(r.trips.length, 16); }
});
test('the phone\'s own unpacking: charged once for the whole file, as its bytes come in, and on record; none where none is asked for', async () => {
  const work = () => window.__s037Work.reduce((s, [a, z]) => s + z - a, 0); const l = []; for (let i = 0; i < 5; i += 1) { const t = performance.now(); zlib.brotliDecompressSync(mine); l.push(performance.now() - t); } const one = l.sort((x, y) => x - y)[2]; const slowed = Math.ceil(400 / one); // about 400 ms for the file, so that it is well seen
  await run(cut(mine, 64 * KB), { slowed }); const all = work(); assert.ok(all > 400 * 0.4 && all < 400 * 2.5, `${all} ms charged for about 400`); assert.ok(window.__s037Work.length >= mine.length / (64 * KB) - 2, `${window.__s037Work.length} times: not as the bytes came`);
  await run([mine], { slowed }); const again = work(); assert.ok(Math.abs(again - all) < all * 0.1 + 5, `in one chunk ${again} ms, in many ${all}`);
  assert.ok((await worker(mine, { slowed })).equals(other)); const there = work(); assert.ok(Math.abs(there - all) < all * 0.1 + 5, `in a worker ${there} ms, on the page ${all}`); assert.equal(window.__s037Trips.length, 1);
  // who wants the head alone stops before the end: what was charged till then is on record all the same
  const q = await page({ slowed }); const d = q.open(); const w = d.writable.getWriter(); const r = d.readable.getReader(); w.write(mine.subarray(0, 64 * KB)).catch(() => {}); await r.read(); r.cancel().catch(() => {}); const share = all * (64 * KB) / mine.length; assert.ok(Math.abs(work() - share) < share * 0.2 + 3, `${work()} ms on record at the head, for about ${share}`);
  await run([mine]); assert.equal(window.__s037Work.length, 0); await run([mine], { slowed, pieces: true }); assert.equal(window.__s037Work.length, 0);
});
