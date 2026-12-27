// join-test: S-040/J1
// Runs S-040's locked checks: `node --test tests/acceptance/S-040/`. Each *.test.mjs here is a part of its own, in a
// process of its own, one after another, so that no other work of theirs weighs on a page whose every picture is looked at.
// Check author, from specs/S-040.md (frozen 2026-12-27). Stdlib only.
const { test, describe } = require('node:test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const files = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort();
describe('S-040', { concurrency: 1 }, () => {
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
