// Loaded into the maker's process, and into each it starts, before it (NODE_OPTIONS --import): a slow machine, and a record of every packing at
// whatever level and by whichever way, with when it began and ended. The clock runs 40 times the wall's, as in S-037/s037-zlib.mjs, whose
// way this is; there each packing at 10 or 11 takes 200 s more, here as long as is asked. Check author. Not a test file.
//   S038_PACK_LOG   the record, a line of JSON each: { at, begin | start | end | gone | exit, by, q, in }, `at` in seconds of the maker's clock
//   S038_PACK_NAP   how many of those seconds a packing at level 10 or 11 takes beside its own work
//   S038_PACK_PLANT right: what the maker packs in its own process, to measure, is packed at 9 at most (a maker that keeps the time);
//                   own<n>: the same, but for a measuring at 11 of n seconds as the job begins, which the maker doesn't count;
//                   late<n>: a packing at 11 of n seconds as the job ends, when the time is long over
import { createRequire, registerHooks, syncBuiltinESMExports } from 'node:module';
import fs from 'node:fs';
import { threadId } from 'node:worker_threads';

const RATE = 40; const require = createRequire(import.meta.url); const wall = Date.now.bind(Date); const st = globalThis.setTimeout; const zlib = { ...require('node:zlib') }; const C = zlib.constants; const LOG = process.env.S038_PACK_LOG; const NAP = (Number(process.env.S038_PACK_NAP) * 1000) / RATE; const by = `${process.pid}-${threadId}`;
const say = (o) => fs.appendFileSync(LOG, `${JSON.stringify({ at: (wall() * RATE) / 1000, by, ...o })}\n`); let n = 0; const level = (o) => ((o || {}).params || {})[C.BROTLI_PARAM_QUALITY] ?? 11; const main = !fs.statSync(LOG).size; say({ begin: true });
const PLANT = process.env.S038_PACK_PLANT || ''; const planted = Number(PLANT.match(/^(?:own|late)(\d+)$/)?.[1] || 0); // the maker's own process alone, the first to write
const nap = (o) => { if (level(o) >= 10) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, NAP); }; const begun = (o, size) => { const id = `${by}-${n += 1}`; say({ start: id, q: level(o), in: size }); return () => say({ end: id }); };
const false11 = () => { const over = begun({}, null); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, (planted * 1000) / RATE); over(); }; if (main && PLANT.startsWith('own')) false11(); process.on('exit', () => { if (main && PLANT.startsWith('late')) false11(); say({ exit: true }); });
const sync = zlib.brotliCompressSync; zlib.brotliCompressSync = (b, o) => { if (/^(right|own|late)/.test(PLANT) && level(o) > 9) o = { ...o, params: { ...o.params, [C.BROTLI_PARAM_QUALITY]: 9 } }; const end = begun(o, b.length); try { nap(o); return sync(b, o); } finally { end(); } };
const slow = zlib.brotliCompress; zlib.brotliCompress = (b, o, k) => { if (typeof o === 'function') { k = o; o = {}; } const end = begun(o, b.length); st(() => slow(b, o, (e, x) => { end(); k(e, x); }), level(o) >= 10 ? NAP : 0); }; zlib.brotliCompress[Symbol.for('nodejs.util.promisify.custom')] = (b, o) => new Promise((y, no) => { zlib.brotliCompress(b, o || {}, (e, x) => (e ? no(e) : y(x))); });
const stream = zlib.createBrotliCompress; zlib.createBrotliCompress = (o) => { const z = stream(o); const t = z._transform.bind(z); const push = z.push.bind(z); let end = null; z._transform = (c, e, k) => { if (!end) { end = begun(o, null); nap(o); } return t(c, e, k); }; z.push = (c, e) => { if (c === null && end) { end(); end = () => {}; } return push(c, e); }; return z; };
globalThis.__s038Zlib = zlib; const URL_ = 's038:zlib'; const names = Object.keys(zlib).filter((x) => x !== 'default');
registerHooks({ resolve: (x, c, next) => (/^(node:)?zlib$/.test(x) ? { url: URL_, format: 'module', shortCircuit: true } : next(x, c)), load: (u, c, next) => (u === URL_ ? { format: 'module', shortCircuit: true, source: `const z = globalThis.__s038Zlib; export default z; export const { ${names.join(', ')} } = z;` } : next(u, c)) });
// The clock and the timers, and the time the maker gives a process of its own.
const d0 = wall(); Date.now = () => d0 + (wall() - d0) * RATE; const pn = performance.now.bind(performance); performance.now = () => pn() * RATE; const h = process.hrtime; const b0 = h.bigint(); const big = () => b0 + (h.bigint() - b0) * BigInt(RATE);
process.hrtime = Object.assign((a) => { const t = big() - (a ? BigInt(a[0]) * 1000000000n + BigInt(a[1]) : 0n); return [Number(t / 1000000000n), Number(t % 1000000000n)]; }, { bigint: big });
globalThis.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / RATE, ...a); const timers = require('node:timers'); timers.setTimeout = globalThis.setTimeout; const tp = require('node:timers/promises'); const tps = tp.setTimeout; tp.setTimeout = (ms, ...a) => tps(ms / RATE, ...a); const as = AbortSignal.timeout.bind(AbortSignal); AbortSignal.timeout = (ms) => as(Math.ceil(ms / RATE));
const cp = require('node:child_process'); for (const k of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync', 'fork']) { const f = cp[k]; cp[k] = (...a) => f(...a.map((x) => (x && typeof x === 'object' && !Array.isArray(x) && x.timeout ? { ...x, timeout: Math.ceil(x.timeout / RATE) } : x))); }
// When a process or a thread that packs is over, stopped or not: one that is stopped can't write that itself.
for (const k of ['spawn', 'execFile', 'exec', 'fork']) { const f = cp[k]; cp[k] = (...a) => { const c = f(...a); const { pid } = c; c.once('exit', () => say({ gone: `${pid}-0` })); return c; }; } { const f = cp.spawnSync; cp.spawnSync = (...a) => { const r = f(...a); say({ gone: `${r.pid}-0` }); return r; }; }
const wt = require('node:worker_threads'); const W = wt.Worker; wt.Worker = class extends W { constructor(...a) { super(...a); const id = this.threadId; this.once('exit', () => say({ gone: `${process.pid}-${id}` })); } };
syncBuiltinESMExports();
