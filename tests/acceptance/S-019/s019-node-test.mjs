// S-019's stand-in for `node:test` inside S-018's standing test files (s019-hooks.mjs). Stdlib only. Not a test
// file. It passes every test through to Node's own `test`, except one that s019-supersede.mjs names by the line of
// its `test(` call: that one is reported as skipped, with the S-019 file that supersedes it or the spec that
// moved it, and is not run. A test s019-supersede.mjs lists in KNOWN_RED runs unchanged too, but a failure of it
// that its entry allows is reported as TODO ("known red: …"), not as a failure; any other failure of it stays one.
import { test as real } from 'node:test';
import { fileURLToPath } from 'node:url';
import { supersededAt, knownRedAt, tolerated } from './s019-supersede.mjs';

const FROM = decodeURIComponent(new URL(import.meta.url).searchParams.get('from') || '');

function callLine() {
  const stack = String(new Error().stack).split('\n');
  for (const s of stack) {
    const m = /(file:\/\/[^\s)]+?):(\d+):\d+\)?\s*$/.exec(s.trim());
    if (!m) continue;
    let p;
    try { p = fileURLToPath(m[1]); } catch { continue; }
    if (p.endsWith(`/S-018/${FROM}`)) return Number(m[2]);
  }
  return null;
}

export function test(name, ...rest) {
  const line = callLine();
  const x = line === null ? null : supersededAt(FROM, line, String(name));
  if (!x) {
    const k = line === null ? null : knownRedAt(FROM, line, String(name));
    if (!k) return real(name, ...rest);
    const fn = rest.find((a) => typeof a === 'function');
    const opts = rest.find((a) => a && typeof a === 'object') || {};
    return real(name, opts, async (t) => {
      try { await fn(t); } catch (e) {
        const msg = String((e && e.message) || e);
        if (!tolerated(k, msg)) throw e;
        t.todo(`known red, not the build's: ${FROM}:${line} ${k.why} (README.md, "Which tests may be red"): ${msg.split('\n')[0].slice(0, 200)}`);
      }
    });
  }
  const why = x.moved
    ? `moved, not run for S-019: ${FROM}:${line} is the weekly count's own spec's (L-0073; ${x.spec})`
    : `superseded by S-019: ${FROM}:${line} is held by tests/acceptance/S-019/${x.by} (${x.spec})`;
  return real(name, { skip: why }, () => {});
}
test.skip = real.skip;
test.todo = real.todo;
test.only = real.only;
export default test;
