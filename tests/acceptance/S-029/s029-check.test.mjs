// S-029 AC2, the Builder's own browser check (tests/desk/browser/s029-joined.mjs), which guards every later change: it
// passes the desk as it is, and fails a desk whose code goes wrong only once joined. The faults are planted in a copy
// (s029-copy.mjs, `plant`): among the separate files each does nothing. Check author, from specs/S-029.md (frozen
// 2026-12-23), before any work exists. Red before the build: the check does not exist.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHECK, HERE, copy, has, must, plant, run, scratch, sync } from './s029-copy.mjs';

const CHROME = [process.env.S029_CHROME, process.env.S027_CHROMIUM, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome'].find((f) => f && fs.existsSync(f));
async function check(dir, env = {}) { assert.ok(has(dir, CHECK), `${CHECK} does not exist`); return run(process.execPath, [CHECK], { cwd: dir, env: { S029_CHROME: CHROME, ...env }, ms: 400000 }); }
const tail = (r) => r.out.trim().slice(-2500);
// Puts words on one screen, while it is up.
const words = (when, sel) => `if (${when}) setInterval(() => { const at = document.querySelector(${JSON.stringify(sel)}); const p = document.querySelector('.s029-planted'); if (at && at.getClientRects().length && !p) { const e = document.createElement('p'); e.className = 's029-planted'; e.textContent = 'S029 planted words'; document.getElementById('view').append(e); } else if (!at && p) p.remove(); }, 50);`;

describe('S-029 the browser check of every change', { concurrency: 1 }, () => {
  test('AC2: it passes the desk as it is, says the browser\'s version, and loads nothing but Node\'s own parts, the desk\'s files and the joining tool', async () => {
    const dir = await copy(); const log = path.join(scratch(), 'seen-check'); const r = await check(dir, { NODE_OPTIONS: `--import=${path.join(HERE, 's029-seen.mjs')}`, S029_SEEN: log }); assert.equal(r.code, 0, tail(r)); assert.match(r.out, /\b\d+\.\d+\.\d+\.\d+\b/, 'Chrome\'s version is printed');
    const seen = [...new Set(fs.readFileSync(log, 'utf8').trim().split('\n'))]; assert.deepEqual(seen.filter((u) => !u.startsWith('node:') && !(u.startsWith('file:') && (!u.includes('/node_modules/') || /\/node_modules\/@?esbuild\//.test(u)))), [], 'a package was loaded');
  });
  test('AC2: it passes a change that reads the same joined and apart', async () => {
    const dir = await copy(); plant(dir, words('true || joined', '[data-screen="home"]')); await must(sync(dir), 'sync'); const r = await check(dir); assert.equal(r.code, 0, tail(r));
  });
  const FAULTS = {
    'home reads otherwise': words('joined', '[data-screen="home"]'),
    'a project\'s page reads otherwise': words('joined', '[data-k="tl-now"]'),
    'Needs you reads otherwise': words('joined', '[data-screen="needs"]'),
    'the worker does not start': 'if (joined) window.Worker = class { constructor() { throw new Error(\'S029: planted\'); } };',
    'another code file is asked for': 'if (joined) { const s = document.createElement(\'script\'); s.type = \'module\'; s.src = \'lib/timefmt.js\'; document.head.append(s); }',
    'a content rule is broken': 'if (joined) { const s = document.createElement(\'script\'); s.textContent = \'1\'; document.head.append(s); }',
  };
  for (const [what, code] of Object.entries(FAULTS)) {
    test(`AC2: it fails a desk where, once joined, ${what}`, async () => {
      const dir = await copy(); plant(dir, code); await must(sync(dir), 'sync'); const r = await check(dir); assert.ok(r.code !== 0 && !/stopped after \d+ s/.test(r.out), `it ended with ${r.code}:\n${tail(r)}`);
    });
  }
  test('AC2: on GitHub a missing browser fails it, and it says the browser is at fault', async () => {
    const r = await check(await copy(), { S029_CHROME: path.join(scratch(), 'no-browser-here'), GITHUB_ACTIONS: 'true', CI: 'true' }); assert.notEqual(r.code, 0); assert.match(r.out, /chrome|browser/i); assert.doesNotMatch(r.out, /Cannot find module/);
  });
});
