// join-test: S-028/J1
// join-test: S-028/J2
// Runs S-028's locked checks: `node --test tests/acceptance/S-028/`. Each *.test.mjs here is a part of its own, in a
// process of its own: the one that times the panel first, alone, then the rest, S028_PARTS side by side (one at a
// time when not set), the longest first. Check author, from specs/S-028.md (frozen 2026-12-23). Stdlib only.
const { test, describe } = require('node:test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ALONE = /timing/; const LONG = ['rows', 'glass', 'panel', 'bar', 'count', 'home', 'cards'];
const files = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort((a, b) => { const k = (f) => LONG.findIndex((n) => f.includes(n)); return k(a) - k(b); });
const run = async (f) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const c = spawn(process.execPath, ['--test', '--test-reporter=spec', path.join(__dirname, f)], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; });
  const code = await new Promise((k) => c.on('close', k));
  if (code !== 0) throw new Error(`${f} failed:\n${out}`);
};
describe('S-028', () => {
  for (const f of files.filter((x) => ALONE.test(x))) test(f, () => run(f));
  describe('side by side', { concurrency: Math.max(1, Number(process.env.S028_PARTS) || 1) }, () => {
    for (const f of files.filter((x) => !ALONE.test(x))) test(f, () => run(f));
  });
});
