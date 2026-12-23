// join-test: S-027/J1
// join-test: S-027/J2
// join-test: S-027/J3
// Runs S-027's locked checks: `node --test tests/acceptance/S-027/`. Each *.test.mjs here is a part of its own, in a
// process of its own, S027_PARTS of them side by side (2 when not set). A part takes about a minute. S-025's runner
// (tests/acceptance/S-025/run.cjs) stands beside it, unchanged, and is still run for the timeline. Check author, from
// specs/S-027.md (frozen 2026-12-22). Stdlib only.
const { test, describe } = require('node:test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const files = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort();
describe('S-027', { concurrency: Math.max(1, Number(process.env.S027_PARTS) || 2) }, () => {
  for (const f of files) {
    test(f, async () => {
      const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
      const c = spawn(process.execPath, ['--test', '--test-reporter=spec', path.join(__dirname, f)], { env, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = ''; c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; });
      const code = await new Promise((k) => c.on('close', k));
      if (code !== 0) throw new Error(`${f} failed:\n${out}`);
    });
  }
});
