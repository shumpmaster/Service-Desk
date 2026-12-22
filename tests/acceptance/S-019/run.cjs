// Lets `node --test tests/acceptance/S-019/` run S-019's locked checks: Node 22 resolves a directory argument
// as a module, and package.json's "main" points here. Stdlib only. Check author, from specs/S-019.md (frozen
// 2026-12-05, draft 9), section "Locked checks whose meaning S-019 changes" (:717-744).
//
// It runs, in one process:
//  1. every test file of S-018's locked checks that the section says stands (specs/S-019.md:744), from
//     tests/acceptance/S-018/, as it is: all of them but d3-ac41-unseen-count.test.mjs, which moves whole with
//     AC41's count to the weekly count's own spec (:729). Before they load, s019-hooks.mjs is registered, so
//     that (a) their `import { test } from 'node:test'` takes s019-node-test.mjs, which skips each test
//     s019-supersede.mjs names (printing what supersedes it, or that it moved), and (b) their imports of
//     ./d2-lib.mjs and ./d3-lib.mjs take S-019's copies, which carry the lines the section changes (:721, :727,
//     :730). Nothing else of theirs changes;
//  2. every S-019 test file here (s019-*.test.mjs).
// A file that throws while it loads is reported as a failing test of its own ("loads: <file>"), and the files after
// it still load and run, so one file's load error can't silently drop the tests that follow it.
const fs = require('node:fs');
const path = require('node:path');
const { register } = require('node:module');
const { pathToFileURL } = require('node:url');

register('./s019-hooks.mjs', pathToFileURL(__filename));

const S018 = path.join(__dirname, '..', 'S-018');
const MOVED = new Set(['d3-ac41-unseen-count.test.mjs']);

const { test } = require('node:test');
async function load(file, label) {
  try { await import(pathToFileURL(file).href); } catch (e) {
    test(`loads: ${label}`, () => { throw e; });
  }
}

(async () => {
  const standing = fs.readdirSync(S018).filter((f) => /\.test\.mjs$/.test(f) && !MOVED.has(f)).sort();
  for (const f of standing) await load(path.join(S018, f), `tests/acceptance/S-018/${f}`);
  const own = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort();
  for (const f of own) await load(path.join(__dirname, f), `tests/acceptance/S-019/${f}`);
})();
