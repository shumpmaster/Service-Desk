// join-test: S-025/J2
// Lets `node --test tests/acceptance/S-025/` run the timeline's locked checks for S-025: Node 22 resolves a directory
// argument as a module, and package.json's "main" points here. Stdlib only. Check author, from specs/S-025.md (frozen
// 2026-12-18 at draft 5), "What changes in the locked checks", item 5: "it runs S-024's runner whole and then the tests
// of items 2 and 3. From the freeze it is the run the Build gate reads for the timeline. S-024's runner stands unchanged
// beside it."
//
// It runs, in one process, exactly what S-024's runner (tests/acceptance/S-024/run.cjs) runs, in the same order and
// with the same hooks and redirects, and then every *.test.mjs here:
//  1. It registers S-020's hooks, then S-023's, then S-024's, as S-024's runner does. S-025 adds no hook: its tests
//     import their own files by path and change no import of any other file.
//  2. It loads s023-supersede.mjs, then s024-supersede.mjs, and installs S-023's redirect, then S-024's, before any test
//     file loads. S-025 adds no case copy and no redirect.
//  3. It imports every S-018 test file S-020's runner imports (all of tests/acceptance/S-018/*.test.mjs but the files
//     S-020 moves, s020-supersede.mjs MOVED_FILES), then every *.test.mjs of S-020, of S-023 and of S-024, then every
//     *.test.mjs here.
// A file that throws while it loads is reported as a failing test of its own ("loads: <file>"), and the files after it
// still load and run. Nothing under tests/acceptance/S-018/, S-020/, S-023/ or S-024/ is edited.
const fs = require('node:fs');
const path = require('node:path');
const { register } = require('node:module');
const { pathToFileURL } = require('node:url');

register('../S-020/s020-hooks.mjs', pathToFileURL(__filename));
register('../S-023/s023-hooks.mjs', pathToFileURL(__filename));
register('../S-024/s024-hooks.mjs', pathToFileURL(__filename));

const S018 = path.join(__dirname, '..', 'S-018');
const S020 = path.join(__dirname, '..', 'S-020');
const S023 = path.join(__dirname, '..', 'S-023');
const S024 = path.join(__dirname, '..', 'S-024');

const { test } = require('node:test');
async function load(file, label) {
  try { await import(pathToFileURL(file).href); } catch (e) {
    test(`loads: ${label}`, () => { throw e; });
  }
}

(async () => {
  const s23 = await import(pathToFileURL(path.join(S023, 's023-supersede.mjs')).href);
  const s24 = await import(pathToFileURL(path.join(S024, 's024-supersede.mjs')).href);
  s23.redirectCaseReads();
  s24.redirectCaseReads();
  const { MOVED_FILES } = await import(pathToFileURL(path.join(S020, 's020-supersede.mjs')).href);
  const moved = new Set(Object.keys(MOVED_FILES));
  const standing = fs.readdirSync(S018).filter((f) => /\.test\.mjs$/.test(f) && !moved.has(f)).sort();
  for (const f of standing) await load(path.join(S018, f), `tests/acceptance/S-018/${f}`);
  for (const [dir, label] of [[S020, 'S-020'], [S023, 'S-023'], [S024, 'S-024'], [__dirname, 'S-025']]) {
    const files = fs.readdirSync(dir).filter((f) => /\.test\.mjs$/.test(f)).sort();
    for (const f of files) await load(path.join(dir, f), `tests/acceptance/${label}/${f}`);
  }
})();
