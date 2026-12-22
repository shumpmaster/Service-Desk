// join-test: S-024/J1
// join-test: S-024/J2
// Lets `node --test tests/acceptance/S-024/` run the timeline's locked checks for S-024: Node 22 resolves a directory
// argument as a module, and package.json's "main" points here. Stdlib only. Check author, from specs/S-024.md
// (frozen 2026-12-12 at draft 3), "What changes in the locked checks", items 8 and 11 (:148-154, :195-212). From
// S-024's freeze this is the run the Build gate reads for the timeline's locked checks (:208); S-020's and S-023's
// runners stand unchanged beside it.
//
// J1 (the case's read -> the J4 rules, :264-277) is covered, as the spec says (:277), by `join-test: S-019/J4` as
// S-024's copies run it (s020-j4-waiting.test.mjs and S-018's d3-j4-waiting.test.mjs), AC62's test on item 2, S-018's
// J1 test on item 12 (s018-j1-events.test.mjs), s024-reading.test.mjs and s024-ledger.test.mjs's audit. J2 (the clone ->
// d3-ac40b's moments, :278) by d3-ac40b-wait-count.test.mjs:170 as this runner runs it, with S018_CLONES set, on
// S-024's d3-lib.mjs.
//
// It runs, in one process, every test S-023's runner (tests/acceptance/S-023/run.cjs) runs, S-023's own tests, and
// S-024's own:
//  1. It registers S-020's hooks, then S-023's, then S-024's (s024-hooks.mjs), each of which runs before the ones
//     registered earlier and hands on every import it does not change. So everything runs as under S-023's runner,
//     but that every import resolving to S-020's d3-lib.mjs takes S-024's copy (item 8).
//  2. It loads s023-supersede.mjs, then s024-supersede.mjs, then installs S-023's redirect, then S-024's, before any
//     test file loads. S-024's redirect is outermost, so for the four locked paths both tables name S-024's copy
//     wins; it maps locked paths only, so S-023's copies and its ledger's `readLocked` read as they are (:197-198).
//  3. It imports every S-018 test file S-020's runner imports (all of tests/acceptance/S-018/*.test.mjs but the files
//     S-020 moves, s020-supersede.mjs MOVED_FILES), then every *.test.mjs of S-020, then every *.test.mjs of S-023,
//     then every *.test.mjs here.
// A file that throws while it loads is reported as a failing test of its own ("loads: <file>"), and the files after it
// still load and run.
const fs = require('node:fs');
const path = require('node:path');
const { register } = require('node:module');
const { pathToFileURL } = require('node:url');

register('../S-020/s020-hooks.mjs', pathToFileURL(__filename));
register('../S-023/s023-hooks.mjs', pathToFileURL(__filename));
register('./s024-hooks.mjs', pathToFileURL(__filename));

const S018 = path.join(__dirname, '..', 'S-018');
const S020 = path.join(__dirname, '..', 'S-020');
const S023 = path.join(__dirname, '..', 'S-023');

const { test } = require('node:test');
async function load(file, label) {
  try { await import(pathToFileURL(file).href); } catch (e) {
    test(`loads: ${label}`, () => { throw e; });
  }
}

(async () => {
  const s23 = await import(pathToFileURL(path.join(S023, 's023-supersede.mjs')).href);
  const s24 = await import(pathToFileURL(path.join(__dirname, 's024-supersede.mjs')).href);
  s23.redirectCaseReads();
  s24.redirectCaseReads();
  const { MOVED_FILES } = await import(pathToFileURL(path.join(S020, 's020-supersede.mjs')).href);
  const moved = new Set(Object.keys(MOVED_FILES));
  const standing = fs.readdirSync(S018).filter((f) => /\.test\.mjs$/.test(f) && !moved.has(f)).sort();
  for (const f of standing) await load(path.join(S018, f), `tests/acceptance/S-018/${f}`);
  const s020 = fs.readdirSync(S020).filter((f) => /\.test\.mjs$/.test(f)).sort();
  for (const f of s020) await load(path.join(S020, f), `tests/acceptance/S-020/${f}`);
  const s023 = fs.readdirSync(S023).filter((f) => /\.test\.mjs$/.test(f)).sort();
  for (const f of s023) await load(path.join(S023, f), `tests/acceptance/S-023/${f}`);
  const own = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort();
  for (const f of own) await load(path.join(__dirname, f), `tests/acceptance/S-024/${f}`);
})();
