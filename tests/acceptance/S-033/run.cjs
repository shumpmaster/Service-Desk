// Runs S-033's locked checks (the desk's timeline, P-005): `node --test tests/acceptance/S-033/`. Each *.test.mjs is a
// part of its own, in a process of its own, one after the other (S033D_PARTS for more side by side), so there is one
// browser at a time. Check author, from specs/S-033.md (frozen 2026-12-24). Stdlib only.
const { test, describe } = require('node:test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const files = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort();
describe('S-033', { concurrency: Math.max(1, Number(process.env.S033D_PARTS) || 1) }, () => {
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
