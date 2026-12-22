// S-019 locked checks, AC63 (specs/S-019.md:455): loaded after S-018's d3-trap.mjs with `node --import`, before
// the adapter, by s019-ac63-shared-code.test.mjs. Stdlib only. Not a test file.
// It records, one JSON line each to the file named by S019_AC63_LOG, every read of an environment variable, every
// file read and every call of the global `fetch` whose immediate caller is one of the files named in
// S019_AC63_CLOSURE (a JSON list of absolute paths: every src/lib/ file src/notify/** imports, directly or not).
// A read made by the adapter, by Node itself or by a function the code was handed is its caller's, not the code's.
// Sockets are refused and logged by d3-trap.mjs, whoever opens them.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { syncBuiltinESMExports } from 'node:module';

const LOG = process.env.S019_AC63_LOG;
const CLOSURE = new Set(JSON.parse(process.env.S019_AC63_CLOSURE || '[]'));
const real = { appendFileSync: fs.appendFileSync };
const write = (o) => { try { if (LOG) real.appendFileSync.call(fs, LOG, JSON.stringify(o) + '\n'); } catch { /* best effort */ } };

// Whose read it is, from the stack (round 1's K2-H): with no limit on its frames, so a read made through Node's
// internal frames keeps the frame of the file that made it. Walking out from the patched call (frame 0 is this
// file's wrapper), Node's own frames (`node:…`) are passed over and the first file frame is the caller. A read whose
// stack passes through Node's module loader (`node:internal/modules/`) before that frame is the loader's (a
// `require()` or `import` of a file, which Node itself reads), not the code's, and is not counted.
Error.stackTraceLimit = Infinity;
function frameOf(l) {
  const m = /\((.*)\)\s*$/.exec(l) || /^\s*at\s+(.*?)\s*$/.exec(l);
  if (!m) return null;
  const loc = m[1].replace(/:\d+:\d+$/, '').replace(/:\d+$/, '');
  const line = Number((/:(\d+):\d+$/.exec(m[1]) || [])[1]);
  if (loc.startsWith('node:')) return { node: loc };
  if (loc.startsWith('file://')) return { file: fileURLToPath(loc), line };
  if (loc.startsWith('/')) return { file: loc, line };
  return null;
}
function callerFile() {
  const mine = fileURLToPath(import.meta.url);
  const frames = String(new Error().stack).split('\n').slice(1).map(frameOf).filter(Boolean);
  let loader = false;
  for (const f of frames) {
    if (f.node) { if (f.node.startsWith('node:internal/modules/')) loader = true; continue; }
    if (f.file === mine) continue;
    return loader ? null : f;
  }
  return null;
}
function note(what, detail) {
  const c = callerFile();
  if (c && CLOSURE.has(c.file)) write({ what, detail: String(detail).slice(0, 200), file: c.file, line: c.line });
}

const env = process.env;
process.env = new Proxy(env, {
  get(t, k) { if (typeof k === 'string') note('environment variable read', k); return Reflect.get(t, k); },
  has(t, k) { if (typeof k === 'string') note('environment variable read', k); return Reflect.has(t, k); },
  ownKeys(t) { note('environment variables listed', '*'); return Reflect.ownKeys(t); },
});

for (const name of ['readFileSync', 'readFile', 'openSync', 'open', 'readdirSync', 'readdir', 'existsSync', 'statSync', 'stat', 'lstatSync', 'createReadStream', 'accessSync', 'access', 'readlinkSync', 'opendirSync']) {
  const f = fs[name];
  if (typeof f !== 'function') continue;
  fs[name] = function (...a) { note(`fs.${name}`, a[0]); return f.apply(this, a); };
}
for (const name of ['readFile', 'open', 'readdir', 'stat', 'lstat', 'access', 'opendir']) {
  const f = fsp[name];
  if (typeof f !== 'function') continue;
  fsp[name] = function (...a) { note(`fs.promises.${name}`, a[0]); return f.apply(this, a); };
}
syncBuiltinESMExports();

const trapped = globalThis.fetch;
globalThis.fetch = function (...a) { note('global fetch', a[0] && (a[0].url || a[0])); return trapped.apply(this, a); };
