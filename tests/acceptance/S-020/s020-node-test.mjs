// S-020's stand-in for `node:test` inside S-018's standing test files (s020-hooks.mjs). Stdlib only. Not a test
// file. It passes every test through to Node's own `test`, except one that s020-supersede.mjs names by the line of
// its `test(` call: that one is reported as skipped, with the S-020 file that supersedes it or the spec that
// moved it, and is not run. A test s020-supersede.mjs lists in NEEDS_COPIES runs unchanged, after a check that the
// three repository copies are there, which fails it if any is missing (specs/S-020.md:794). A test it lists in
// KNOWN_RED (AC61's census, :27) runs unchanged too, and a failure of it that is AC61's one expected finding
// (specs/S-020.md:795-798) is reported as TODO ("known red: …"), not as a failure; any other failure stays one.
import { test as real } from 'node:test';
import { fileURLToPath } from 'node:url';
import { supersededAt, knownRedAt, tolerated, needsCopiesAt, requireCopies } from './s020-supersede.mjs';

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
    const fn = rest.find((a) => typeof a === 'function');
    const opts = rest.find((a) => a && typeof a === 'object') || {};
    // A standing test that reads the three repository copies runs only once all three are there; a missing copy
    // fails it, naming each one (specs/S-020.md:794; s020-supersede.mjs NEEDS_COPIES). Never TODO, skip or pass.
    if (line !== null && needsCopiesAt(FROM, line, String(name))) {
      return real(name, opts, async (t) => { requireCopies(); await fn(t); });
    }
    const k = line === null ? null : knownRedAt(FROM, line, String(name));
    if (!k) return real(name, ...rest);
    return real(name, opts, async (t) => {
      try { await fn(t); } catch (e) {
        const msg = String((e && e.message) || e);
        if (!tolerated(k, msg)) throw e;
        t.diagnostic(`AC61's expected finding (specs/S-020.md:795-798):\n${msg}`);
        t.todo(`known red, not the build's: ${FROM}:${line} ${k.why} (README.md, "Which tests may be red"): ${msg.split('\n').slice(1).join(' | ').slice(0, 400)}`);
      }
    });
  }
  const why = x.moved
    ? `moved, not run for S-020: ${FROM}:${line} is the weekly count's own spec's (L-0073; ${x.spec})`
    : `superseded by S-020: ${FROM}:${line} is held by tests/acceptance/S-020/${x.by} (${x.spec})`;
  return real(name, { skip: why }, () => {});
}
test.skip = real.skip;
test.todo = real.todo;
test.only = real.only;
export default test;
