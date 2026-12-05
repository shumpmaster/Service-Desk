// S-019's stand-in for `node:test` inside S-018's standing test files (s019-hooks.mjs). Stdlib only. Not a test
// file. It passes every test through to Node's own `test`, except one that s019-supersede.mjs names by the line of
// its `test(` call: that one is reported as skipped, with the S-019 file that supersedes it or the spec that
// moved it, and is not run.
import { test as real } from 'node:test';
import { fileURLToPath } from 'node:url';
import { supersededAt } from './s019-supersede.mjs';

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
  if (!x) return real(name, ...rest);
  const why = x.moved
    ? `moved, not run for S-019: ${FROM}:${line} is the weekly count's own spec's (L-0073; ${x.spec})`
    : `superseded by S-019: ${FROM}:${line} is held by tests/acceptance/S-019/${x.by} (${x.spec})`;
  return real(name, { skip: why }, () => {});
}
test.skip = real.skip;
test.todo = real.todo;
test.only = real.only;
export default test;
