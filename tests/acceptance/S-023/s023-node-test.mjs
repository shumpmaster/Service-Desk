// S-023's stand-in for `node:test` inside S-020's own test files (s023-hooks.mjs). Stdlib only. Not a test file.
// It passes every test through to Node's own `test`, except one that s023-supersede.mjs names by the line of its
// `test(` call (item 7, specs/S-023.md:83): that one is reported as skipped, with the S-023 file that supersedes
// it, and is not run.
import { test as real } from 'node:test';
import { fileURLToPath } from 'node:url';
import { supersededAt } from './s023-supersede.mjs';

const FROM = decodeURIComponent(new URL(import.meta.url).searchParams.get('from') || '');

function callLine() {
  const stack = String(new Error().stack).split('\n');
  for (const s of stack) {
    const m = /(file:\/\/[^\s)]+?):(\d+):\d+\)?\s*$/.exec(s.trim());
    if (!m) continue;
    let p;
    try { p = fileURLToPath(m[1]); } catch { continue; }
    if (p.endsWith(`/S-020/${FROM}`)) return Number(m[2]);
  }
  return null;
}

export function test(name, ...rest) {
  const line = callLine();
  const x = line === null ? null : supersededAt(FROM, line);
  if (!x) return real(name, ...rest);
  return real(name, { skip: `superseded by S-023: tests/acceptance/S-020/${FROM}:${line} is held by tests/acceptance/S-023/${x.by} (${x.spec})` }, () => {});
}
test.skip = real.skip;
test.todo = real.todo;
test.only = real.only;
export default test;
