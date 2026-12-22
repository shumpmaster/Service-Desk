// join-test: S-023/J1
// Lets `node --test tests/acceptance/S-023/` run the timeline's locked checks for S-023: Node 22 resolves a
// directory argument as a module, and package.json's "main" points here. Stdlib only. Check author, from
// specs/S-023.md (frozen 2026-12-09 at draft 2), "What changes in the locked checks", item 9 (:85-90).
//
// J1 (the reads -> the waiting list, :94-105) is covered, as the spec says (:105), by `join-test: S-019/J4` as
// S-023's copies of the cases run it: s020-j4-waiting.test.mjs (marked `join-test: S-020/J4`) and S-018's
// d3-j4-waiting.test.mjs, run here on the completed copies of items 1 to 5, real records on real records.
//
// It runs, in one process, every test S-020's runner (tests/acceptance/S-020/run.cjs) runs, and S-023's own:
//  1. It registers S-020's hooks (../S-020/s020-hooks.mjs), then S-023's (s023-hooks.mjs), which run first and
//     hand on every import they do not change. So S-018's standing files run as S-020's runner runs them (S-020's
//     node:test stand-in, its supersede table, its copies rule and AC61's allowance; S-020's d3-lib.mjs), and
//     `./d2-lib.mjs` of S-018's files and of S-020's own test files is S-023's copy (item 8). S-020's own test
//     files take s023-node-test.mjs for `node:test`, which skips only item 7's test.
//  2. Before any test file loads, it installs the reading of each completed copy in its locked file's place
//     (s023-supersede.mjs redirectCaseReads), so every test that loads one of the eleven locked case files of
//     items 1 to 5 reads S-023's copy. No locked file is edited (:71).
//  3. It imports every S-018 test file S-020's runner imports (all of tests/acceptance/S-018/*.test.mjs but the
//     files S-020 moves, s020-supersede.mjs MOVED_FILES), then every *.test.mjs of S-020 (as S-020's runner
//     does), then every *.test.mjs here.
// A file that throws while it loads is reported as a failing test of its own ("loads: <file>"), and the files after
// it still load and run.
const fs = require('node:fs');
const path = require('node:path');
const { register } = require('node:module');
const { pathToFileURL } = require('node:url');

register('../S-020/s020-hooks.mjs', pathToFileURL(__filename));
register('./s023-hooks.mjs', pathToFileURL(__filename));

const S018 = path.join(__dirname, '..', 'S-018');
const S020 = path.join(__dirname, '..', 'S-020');

const { test } = require('node:test');
async function load(file, label) {
  try { await import(pathToFileURL(file).href); } catch (e) {
    test(`loads: ${label}`, () => { throw e; });
  }
}

(async () => {
  const { redirectCaseReads } = await import(pathToFileURL(path.join(__dirname, 's023-supersede.mjs')).href);
  redirectCaseReads();
  const { MOVED_FILES } = await import(pathToFileURL(path.join(S020, 's020-supersede.mjs')).href);
  const moved = new Set(Object.keys(MOVED_FILES));
  const standing = fs.readdirSync(S018).filter((f) => /\.test\.mjs$/.test(f) && !moved.has(f)).sort();
  for (const f of standing) await load(path.join(S018, f), `tests/acceptance/S-018/${f}`);
  const s020 = fs.readdirSync(S020).filter((f) => /\.test\.mjs$/.test(f)).sort();
  for (const f of s020) await load(path.join(S020, f), `tests/acceptance/S-020/${f}`);
  const own = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort();
  for (const f of own) await load(path.join(__dirname, f), `tests/acceptance/S-023/${f}`);
})();
