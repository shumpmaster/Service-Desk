// Loaded into the maker's process before it (NODE_OPTIONS --import), to put a fault in the packing it can't be asked for
// (S-037 AC5): S-033's, but only in the text that holds S037_ZLIB_ONLY, so
// that one file of a set can differ alone. It writes down each packing's level and window. Check author. Stdlib only. Not a test file.
//   S037_ZLIB=differs   level by level, the packed file opens to another text than it was given
//   S037_ZLIB=broken    it won't open
//   S037_ZLIB=slow      level 10 and 11 take 5 seconds, on a clock 40 times the wall's: over 2 minutes
import { createRequire, registerHooks, syncBuiltinESMExports } from 'node:module';
import fs from 'node:fs';

const require = createRequire(import.meta.url); const zlib = { ...require('node:zlib') }; const how = process.env.S037_ZLIB; const C = zlib.constants; const real = zlib.brotliCompressSync; const RATE = 40;
const st = globalThis.setTimeout;
const spoilt = (x) => { const y = Buffer.from(x); y.fill(0, x.length >> 1); return y; }; // of the same length, so that no sum of sizes changes
const pack = (b, o = {}) => {
  const p = (o && o.params) || {}; const q = p[C.BROTLI_PARAM_QUALITY] ?? 11; b = typeof b === 'string' ? Buffer.from(b) : Buffer.from(b.buffer || b, b.byteOffset || 0, b.byteLength); const mine = b.includes(process.env.S037_ZLIB_ONLY || ''); fs.appendFileSync(process.env.S037_ZLIB_LOG, `${q} ${p[C.BROTLI_PARAM_LGWIN] ?? 22}\n`);
  if (how === 'differs' && mine) { b = Buffer.from(b); b[b.length >> 1] = b[b.length >> 1] === 0x61 ? 0x62 : 0x61; } const x = real(b, o); return how === 'broken' && mine ? spoilt(x) : x;
};
const heavy = (o) => how === 'slow' && ((((o || {}).params || {})[C.BROTLI_PARAM_QUALITY] ?? 11) >= 10); const nap = () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
zlib.brotliCompressSync = (b, o) => { if (heavy(o)) nap(); return pack(b, o); };
zlib.brotliCompress = (b, o, k) => { if (typeof o === 'function') { k = o; o = {}; } st(() => { let x; try { x = pack(b, o); } catch (e) { k(e); return; } k(null, x); }, heavy(o) ? 5000 : 0); };
zlib.brotliCompress[Symbol.for('nodejs.util.promisify.custom')] = (b, o) => new Promise((y, n) => { zlib.brotliCompress(b, o || {}, (e, x) => (e ? n(e) : y(x))); });
// A stream, as the list needs one: its packer ends a block right after the head, so `flush` must work.
const realStream = require('node:zlib').createBrotliCompress; zlib.createBrotliCompress = (o) => {
  const p = (o && o.params) || {}; fs.appendFileSync(process.env.S037_ZLIB_LOG, `${p[C.BROTLI_PARAM_QUALITY] ?? 11} ${p[C.BROTLI_PARAM_LGWIN] ?? 22}\n`); const z = realStream(o); const t = z._transform.bind(z); const push = z.push.bind(z); let mine = false; let done = false; let out = 0; let slept = false;
  z._transform = (c, e, k) => { let b = Buffer.from(c, typeof c === 'string' ? e : undefined); const as = b; /* a flush is a chunk Node marks: it must go on as it is */ if (heavy(o) && !slept) { slept = true; nap(); } mine ||= b.includes(process.env.S037_ZLIB_ONLY || ''); if (how === 'differs' && mine && !done && b.length > 40) { done = true; b = Buffer.from(b); b[b.length >> 1] = b[b.length >> 1] === 0x61 ? 0x62 : 0x61; } return t(b === as ? c : b, e, k); };
  z.push = (c, e) => { if (how === 'broken' && mine && c !== null && c.length) { out += c.length; if (out > 1500) c = Buffer.alloc(c.length); } return push(c, e); }; return z;
};
// Whoever asks for node:zlib gets this one: some of the real one's names can't be replaced in it.
globalThis.__s037Zlib = zlib; const URL_ = 's037:zlib'; const names = Object.keys(zlib).filter((n) => n !== 'default');
registerHooks({ resolve: (x, c, next) => (/^(node:)?zlib$/.test(x) ? { url: URL_, format: 'module', shortCircuit: true } : next(x, c)), load: (u, c, next) => (u === URL_ ? { format: 'module', shortCircuit: true, source: `const z = globalThis.__s037Zlib; export default z; export const { ${names.join(', ')} } = z;` } : next(u, c)) });
if (how === 'slow') { // the process's clock and timers, and the time it gives a process of its own
  const d0 = Date.now(); const D = Date.now.bind(Date); Date.now = () => d0 + (D() - d0) * RATE; const pn = performance.now.bind(performance); performance.now = () => pn() * RATE; const h = process.hrtime; const b0 = h.bigint(); const big = () => b0 + (h.bigint() - b0) * BigInt(RATE);
  process.hrtime = Object.assign((a) => { const t = big(); const x = [Number(t / 1000000000n), Number(t % 1000000000n)]; if (!a) return x; let s = x[0] - a[0]; let n = x[1] - a[1]; if (n < 0) { s -= 1; n += 1e9; } return [s, n]; }, { bigint: big });
  globalThis.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / RATE, ...a); const timers = require('node:timers'); timers.setTimeout = globalThis.setTimeout; const tp = require('node:timers/promises'); const tps = tp.setTimeout; tp.setTimeout = (ms, ...a) => tps(ms / RATE, ...a); const as = AbortSignal.timeout.bind(AbortSignal); AbortSignal.timeout = (ms) => as(Math.ceil(ms / RATE));
  const cp = require('node:child_process'); for (const k of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync', 'fork']) { const f = cp[k]; cp[k] = (...a) => f(...a.map((x) => (x && typeof x === 'object' && !Array.isArray(x) && x.timeout ? { ...x, timeout: Math.ceil(x.timeout / RATE) } : x))); }
}
syncBuiltinESMExports();
