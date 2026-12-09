// S-023 locked checks: the supersede table (specs/S-023.md, "What changes in the locked checks", item 9, :85-90),
// in the form of S-020's s020-supersede.mjs. Check author, written from specs/S-023.md (frozen 2026-12-09 at
// draft 2) before any work exists. Stdlib only. Not a test file.
//
// S-023 edits no file under tests/acceptance/S-018/ or tests/acceptance/S-020/ (:71, :114). It names:
//  - CASES: each locked J4 case file of items 1 to 5 with its completed S-023 copy under cases/, and the line of
//    the spec that says so. While S-023's runner runs (run.cjs), every read of a locked case file named here
//    reads its copy in its place (redirectCaseReads), so a test that loads it by its folder (loadCases('d3-j4'),
//    loadCases20('j4'), caseByName, case20), by an explicit path (loadD2('from-d3/…'), or
//    s020-d2-ac12-13-53-56-words.test.mjs:144's '../../../S-020/cases/j4/…') or by `records_from` reads S-023's copy;
//  - SUPERSEDED: the one S-020 test S-023 supersedes, by the line of its `test(` call (item 7, :83), with the S-023
//    test that holds it; s023-node-test.mjs skips it, and nothing else;
//  - LOADERS: every test file S-020's runner runs that loads one of these case files, found by search
//    (s023-ledger.test.mjs repeats the search), with how it loads them.

import fs from 'node:fs';
import path from 'node:path';
import { syncBuiltinESMExports } from 'node:module';
import { fileURLToPath } from 'node:url';

export const HERE23 = path.dirname(fileURLToPath(import.meta.url));
export const TA = path.join(HERE23, '..');
const S = (n) => `specs/S-023.md:${n}`;

// ---- item 1 to 5: the locked case files and their completed copies ----
// `locked` is the path under tests/acceptance/; `copy` the path under tests/acceptance/S-023/.
const j4 = (name, item, spec) => ({ locked: `S-020/cases/j4/${name}.json`, copy: `cases/S-020/j4/${name}.json`, item, spec });
const d3 = (sub, name, item, spec) => ({ locked: `S-018/cases/${sub}/${name}.json`, copy: `cases/S-018/${sub}/${name}.json`, item, spec });
export const CASES = [
  j4('S020-J4-sd-merge-by-hand', 1, S(73)),
  j4('S020-J4-sd-merge-conflict', 1, S(73)),
  j4('S020-J4-sd-merge-merged', 1, S(73)),
  j4('S020-J4-sd-missing-card', 2, S(74)),
  j4('S020-J4-sd-missing-card-found', 2, S(74)),
  d3('d3-j4', 'S018-D3-J4-deploy-waiting', 3, S(75)),
  d3('d2/from-d3', 'S018-D3-J4-deploy-waiting', 3, S(75)),
  d3('d3-j4', 'S018-D3-J4-sd-2026-11-12-failure', 4, S(80)),
  d3('d2/from-d3', 'S018-D3-J4-sd-2026-11-12-failure', 4, S(80)),
  d3('d3-j4', 'S018-D3-J4-sd-2026-11-17', 5, S(81)),
  d3('d2/from-d3', 'S018-D3-J4-sd-2026-11-17', 5, S(81)),
];
// Item 6 (:82): no change. Its read already holds 2981b9d; no copy is made.
export const UNCHANGED = [{ locked: 'S-018/cases/d3-j4/S018-D3-J4-po-q033-open.json', item: 6, spec: S(82) }];

// ---- item 7: the one S-020 test superseded (:83) ----
// Per S-020 test file (its name under tests/acceptance/S-020/): each test S-023 does not run from S-020, by the
// line of its `test(` call (`at`); `by` is the S-023 file that holds its superseding copy; `line` the line inside
// it that changes.
export const SUPERSEDED = {
  's020-d2-ac9-14-16-54-home.test.mjs': [{ at: 45, line: 53, by: 's023-d2-ac9-14-16-54-home.test.mjs', item: 7, spec: S(83) }],
};
export function supersededAt(file, line) {
  for (const x of SUPERSEDED[file] || []) if (x.at === line) return x;
  return null;
}

// ---- item 9: the tests that load the case files (:90), confirmed by search ----
// `how`: by folder (every file of the folder is read, the named ones used), by path, or through a case's
// `records_from` / `records_from19` / `fifth_from` (S-020's ac62Reads). `uses` names the locked files of CASES the
// test's own lines name, by the folder they are read from; a folder read reads every copy in that folder.
const D3J4 = 'S-018/cases/d3-j4/';
const FROM = 'S-018/cases/d2/from-d3/';
const J4 = 'S-020/cases/j4/';
const N17 = 'S018-D3-J4-sd-2026-11-17.json', NF = 'S018-D3-J4-sd-2026-11-12-failure.json', ND = 'S018-D3-J4-deploy-waiting.json';
export const LOADERS = {
  // S-018's standing files, run through S-020's hooks
  'S-018/d3-j4-waiting.test.mjs': { how: "by folder: loadCases('d3-j4') (:15)", uses: [D3J4 + ND, D3J4 + NF, D3J4 + N17] },
  'S-018/d3-j10-widget.test.mjs': { how: "by folder: loadCases('d3-j4') (:20)", uses: [D3J4 + ND, D3J4 + NF, D3J4 + N17] },
  'S-018/d3-ac38-limits.test.mjs': { how: "by folder: caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17') (:12, :13)", uses: [D3J4 + N17] },
  'S-018/d3-ac42-hand-check.test.mjs': { how: "by folder: caseByName('d3-j4', …) (:12, :65)", uses: [D3J4 + N17] },
  'S-018/d3-ac57-card.test.mjs': { how: "by records_from: caseByName('d3-j4', data.records_from) (:17), cases/d3-ac57's -failure, -deploy, -question, -stop and -readiness", uses: [D3J4 + NF, D3J4 + ND, D3J4 + N17] },
  'S-018/d3-ac57b-card.test.mjs': { how: "by records_from: caseByName('d3-j4', data.records_from) (:19), cases/d3-ac57b's -stop and -question", uses: [D3J4 + N17] },
  'S-018/d3-j6-actions.test.mjs': { how: "by folder and by records_from: caseByName('d3-j4', …) (:105, :110), and cases/d3-ac22's records_from (:131)", uses: [D3J4 + N17] },
  'S-018/d2-ac12-13-53-56-words.test.mjs': { how: "by path: loadD2('from-d3/…') (:43, :153-154, :218)", uses: [FROM + N17, FROM + NF, FROM + ND] },
  'S-018/d2-j15-at-work.test.mjs': { how: "by path: loadD2('from-d3/S018-D3-J4-deploy-waiting') (:100)", uses: [FROM + ND] },
  'S-018/d2-j17-not-recorded.test.mjs': { how: "by path: loadD2('from-d3/…') (:304)", uses: [FROM + N17, FROM + NF] },
  // S-020's own files
  's020-j4-waiting.test.mjs': { how: "by folder: loadCases('d3-j4') (:23), loadCases20('j4') (:24), case20('j4', …)", uses: [D3J4 + ND, D3J4 + NF, D3J4 + N17, ...['merge-by-hand', 'merge-conflict', 'merge-merged', 'missing-card', 'missing-card-found'].map((n) => `${J4}S020-J4-sd-${n}.json`)] },
  's020-ac57-card.test.mjs': { how: "by records_from and records_from19: caseByName('d3-j4', …) or case20('j4', …) (:31)", uses: [D3J4 + NF, D3J4 + ND, D3J4 + N17, `${J4}S020-J4-sd-merge-by-hand.json`, `${J4}S020-J4-sd-missing-card.json`] },
  's020-ac62-fifth-project.test.mjs': { how: "by fifth_from: ac62Reads (s020-lib.mjs) reads caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17') for cases/ac62's fifth project (:44)", uses: [D3J4 + N17] },
  's020-ac63-shared-code.test.mjs': { how: "by folder: caseByName('d3-j4', …) (:82), case20('j4', …) (:83), and ac62Reads (:85)", uses: [D3J4 + ND, D3J4 + N17, `${J4}S020-J4-sd-merge-by-hand.json`, `${J4}S020-J4-sd-missing-card.json`] },
  's020-d2-ac12-13-53-56-words.test.mjs': { how: "by path: loadD2('from-d3/…') (:32, :142-143, :208) and '../../../S-020/cases/j4/…' (:144); by folder: loadCases20('j4') (:229)", uses: [FROM + N17, FROM + NF, FROM + ND, ...['merge-by-hand', 'merge-conflict', 'merge-merged', 'missing-card', 'missing-card-found'].map((n) => `${J4}S020-J4-sd-${n}.json`)] },
  's020-d2-j17-not-recorded.test.mjs': { how: "by path: loadD2('from-d3/…') (:236)", uses: [FROM + N17, FROM + NF] },
  's020-j13-addresses.test.mjs': { how: "by folder: case20('j4', …) (:193)", uses: [`${J4}S020-J4-sd-merge-by-hand.json`, `${J4}S020-J4-sd-missing-card.json`] },
  's020-j5-alerts.test.mjs': { how: "by folder: case20('j4', …) (:59, :67) and caseByName('d3-j4', …) (:56)", uses: [`${J4}S020-J4-sd-merge-by-hand.json`] },
  's020-j6-actions.test.mjs': { how: "by folder: caseByName('d3-j4', …) (:64, :69) and case20('j4', …) (:127, :133)", uses: [D3J4 + N17, `${J4}S020-J4-sd-merge-by-hand.json`, `${J4}S020-J4-sd-missing-card.json`] },
};
// The search s023-ledger.test.mjs runs over every test file S-020's runner runs: a file is a loader when its own
// text reads the d3-j4 folder, S-020's j4 folder, one of the three from-d3 copies by name, an explicit S-020 j4
// path, or a case's records_from / fifth_from (through caseByName or ac62Reads).
export const LOADER_SEARCH = [
  /loadCases\('d3-j4'\)/, /caseByName\('d3-j4'/, /loadCases20\('j4'\)/, /case20\('j4'/,
  /from-d3\/S018-D3-J4-(deploy-waiting|sd-2026-11-12-failure|sd-2026-11-17)'/, /S-020\/cases\/j4\//, /\bac62Reads\(/,
];

// ---- reading a copy in a locked file's place ----
const MAP = new Map(CASES.map((c) => [path.resolve(TA, c.locked), path.resolve(HERE23, c.copy)]));
const asPath = (p) => (p instanceof URL ? fileURLToPath(p) : typeof p === 'string' ? p : null);
// The copy to read for a path, or null when the path is not a locked case file of CASES.
export function copyFor(p) {
  const s = asPath(p);
  return s === null ? null : MAP.get(path.resolve(s)) || null;
}
// A locked file's own text, as it is on disk, whether or not the copies are in place (s023-ledger.test.mjs compares
// each copy with it). node:fs's readFileSync as this module found it when it loaded, before run.cjs installed the copies.
const ownRead = fs.readFileSync;
export function readLocked(rel) { return ownRead.call(fs, path.join(TA, rel), 'utf8'); }
// Installs, once per process, the reading of each copy in its locked file's place: node:fs's readFileSync,
// readFile and promises.readFile take the copy's path for a locked case file of CASES and are unchanged for
// every other path. run.cjs calls it before any test file loads.
export function redirectCaseReads() {
  if (fs.__s023CaseReads) return;
  const rfs = fs.readFileSync, rf = fs.readFile, prf = fs.promises.readFile;
  fs.readFileSync = function readFileSync(p, ...rest) { return rfs.call(this, copyFor(p) || p, ...rest); };
  fs.readFile = function readFile(p, ...rest) { return rf.call(this, copyFor(p) || p, ...rest); };
  fs.promises.readFile = function readFile(p, ...rest) { return prf.call(this, copyFor(p) || p, ...rest); };
  Object.defineProperty(fs, '__s023CaseReads', { value: true });
  syncBuiltinESMExports();
}
