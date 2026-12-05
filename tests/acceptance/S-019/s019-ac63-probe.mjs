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

// The file of the frame that called the patched function (frame 0 is this file's wrapper).
function callerFile() {
  const st = String(new Error().stack).split('\n').slice(1).map((l) => (/\(?((?:file:\/\/)?\/[^():]+):(\d+):\d+\)?\s*$/.exec(l) || [])).filter((m) => m[1]);
  const mine = fileURLToPath(import.meta.url);
  for (const m of st) {
    const f = m[1].startsWith('file://') ? fileURLToPath(m[1]) : m[1];
    if (f === mine) continue;
    return { file: f, line: Number(m[2]) };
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
