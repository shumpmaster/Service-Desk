// S-027 AC4 and S-029 AC5, as the owner changed them under S-038: early.js asks for the worker's file early on a page with
// no ready-made list on its way, and leaves it to app.js where one is. Without a browser. Check author. Red before the build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { wrong, standin } from './s027-early.mjs';

test('AC4: tl-build.js is asked for early where no list is on its way, and never before app.js runs where one is', async () => {
  const text = fs.readFileSync(new URL('../../../src/public/early.js', import.meta.url), 'utf8');
  assert.deepEqual(await wrong(process.env.S027_EARLY ? standin(text, process.env.S027_EARLY) : text), []);
});
