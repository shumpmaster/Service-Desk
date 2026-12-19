// S-024 locked checks: the supersede table (specs/S-024.md, "What changes in the locked checks", item 11, :195-212), in
// the form of S-023's s023-supersede.mjs. Check author, written from specs/S-024.md (frozen 2026-12-12 at draft 3)
// before any work exists. Stdlib only. Not a test file.
//
// S-024 edits no file under tests/acceptance/S-018/, S-020/ or S-023/ (:57, :283). It names:
//  - CASES: each locked case file of items 1 to 7 and 12 with its completed S-024 copy under cases/, the line of the
//    spec that says so, and, for sd-2026-11-12-failure and sd-2026-11-17, the S-023 copy that S-024's copy replaces in
//    the run (`replaces`; the copy is made from it, `from`). While S-024's runner runs (run.cjs), every read of a
//    locked case file named here reads S-024's copy in its place (redirectCaseReads). The redirect maps locked paths
//    only: it never maps a path under tests/acceptance/S-023/cases/, so S-023's ledger keeps reading S-023's copies
//    and, through s023-supersede.mjs `readLocked`, the locked bytes (:197);
//  - D3LIB: item 8's copy of S-020's d3-lib.mjs and the one line of S-020's it changes (:150);
//  - LOADERS: every test S-024's runner runs that loads a file of items 1 to 7 and 12, by any route, found by search
//    (LOADER_SEARCH; s024-ledger.test.mjs repeats the search), with how it loads them (:200-207).

import fs from 'node:fs';
import path from 'node:path';
import { syncBuiltinESMExports } from 'node:module';
import { fileURLToPath } from 'node:url';

export const HERE24 = path.dirname(fileURLToPath(import.meta.url));
export const TA = path.join(HERE24, '..');
const S = (n) => `specs/S-024.md:${n}`;

// ---- items 1 to 7 and 12: the locked case files and their completed copies ----
// `locked` is the path under tests/acceptance/; `copy` the path under tests/acceptance/S-024/; `from` the file the copy
// is made from (the locked file, or the S-023 copy it replaces in the run), under tests/acceptance/.
const at = (sub, name, item, spec, s023 = false) => {
  const locked = `S-018/cases/${sub}/${name}.json`;
  const x = { locked, copy: `cases/S-018/${sub}/${name}.json`, item, spec, from: s023 ? `S-023/cases/S-018/${sub}/${name}.json` : locked };
  if (s023) x.replaces = x.from;
  return x;
};
const pair = (name, item, spec, s023 = false) => [at('d3-j4', name, item, spec, s023), at('d2/from-d3', name, item, spec, s023)];
export const CASES = [
  // item 1 (:86-94): the four November cases get their real governance runs; 7 files
  ...pair('S018-D3-J4-sd-2026-11-13', 1, S(89)),
  ...pair('S018-D3-J4-sd-2026-11-17', 1, S(90), true),
  ...pair('S018-D3-J4-sd-2026-11-17-answered', 1, S(91)),
  at('d3-j4', 'S018-D3-J4-sd-2026-11-18-answered', 1, S(92)),
  // item 2 (:96-99): AC62's fifth project
  { locked: 'S-020/cases/ac62/S020-AC62-five.json', copy: 'cases/S-020/ac62/S020-AC62-five.json', item: 2, spec: S(96), from: 'S-020/cases/ac62/S020-AC62-five.json' },
  // item 3 (:101-112): sd-2026-11-12-failure, from S-023's copies
  ...pair('S018-D3-J4-sd-2026-11-12-failure', 3, S(101), true),
  // item 4 (:114-124): the nine ffbefc49 cases
  ...['sd-main', 'sd-main-pulls', 'sd-handover-real', 'sd-handover-sample', 'sd-handover-taken', 'sd-pr473-back-at-ready', 'sd-session-at-work', 'sd-session-done']
    .map((n) => at('d3-j4', `S018-D3-J4-${n}`, 4, S(114))),
  at('d2/from-d3', 'S018-D3-J4-sd-main-pulls', 4, S(114)),
  // item 5 (:126-132): the d2 view cases with status/P-004.toml and no queue/
  ...['S018-D2-levels', 'S018-D2-first-record-altered', 'S018-D2-levels-plan-order-altered'].map((n) => at('d2', n, 5, S(126))),
  // item 6 (:134-136)
  at('d2', 'S018-D2-session-batch1', 6, S(134)),
  // item 7 (:138-146)
  at('d2', 'S018-D2-at-work', 7, S(139)),
  at('d3-j6', 'S018-D3-J6-approve-past-30-days', 7, S(142)),
  // item 12 (:214-252)
  at('j1', 'S018-J1-experiment-checks-and-x', 12, S(214)),
];

// ---- item 8 (:148-154): the copy of S-020's d3-lib.mjs ----
export const D3LIB = {
  locked: 'S-020/d3-lib.mjs', copy: 'd3-lib.mjs', item: 8, spec: S(148), line: 294,
  helper: 'addingCommits', head: '// ---- tests/acceptance/S-020/d3-lib.mjs ----',
};

// ---- item 11 (:200-207): the tests that load the items' files, confirmed by search ----
// `how`: by folder (every file of the folder is read, the named ones used), by name or explicit path, or through a
// case's `records_from` / `records_from19` / `reads_from` / `fifth_from`. `uses` names the locked files of CASES the
// test's own lines name; a folder read reads every copy in that folder.
const D3J4 = 'S-018/cases/d3-j4/', FROM = 'S-018/cases/d2/from-d3/', D2 = 'S-018/cases/d2/';
const J1X = 'S-018/cases/j1/S018-J1-experiment-checks-and-x.json';
const J6P = 'S-018/cases/d3-j6/S018-D3-J6-approve-past-30-days.json';
const AC62 = 'S-020/cases/ac62/S020-AC62-five.json';
const n = (s) => `S018-D3-J4-${s}.json`;
const N13 = n('sd-2026-11-13'), N17 = n('sd-2026-11-17'), N17A = n('sd-2026-11-17-answered'), N18A = n('sd-2026-11-18-answered'), NF = n('sd-2026-11-12-failure'), NMP = n('sd-main-pulls'), NHS = n('sd-handover-sample');
const D3J4_ALL = CASES.filter((c) => c.locked.startsWith(D3J4)).map((c) => c.locked);
const J1_FOLDER = 'by folder: part1Cases(\'j1\') / loadCases(\'j1\') reads every file of cases/j1, item 12\'s among them';
export const LOADERS = {
  // S-018's standing files, run through S-020's hooks
  'S-018/d2-ac12-13-53-56-words.test.mjs': { how: `by name: loadD2('from-d3/…') (:43, :153-154) of items 1, 3 and 4; ${J1_FOLDER} (:10)`, uses: [FROM + N13, FROM + N17, FROM + NF, FROM + NMP, J1X] },
  'S-018/d2-ac47-numbers.test.mjs': { how: `by name: loadD2('S018-D2-levels'), -first-record-altered, -levels-plan-order-altered (:13-15, :200-201), item 5; ${J1_FOLDER}`, uses: [D2 + 'S018-D2-levels.json', D2 + 'S018-D2-first-record-altered.json', D2 + 'S018-D2-levels-plan-order-altered.json', J1X] },
  'S-018/d2-j13-addresses.test.mjs': { how: `by name: loadD2('S018-D2-levels') (:135), loadD2('S018-D2-session-batch1') (:139), loadD2('from-d3/S018-D3-J4-sd-2026-11-17-answered') (:151); ${J1_FOLDER}`, uses: [D2 + 'S018-D2-levels.json', D2 + 'S018-D2-session-batch1.json', FROM + N17A, J1X] },
  'S-018/d2-j15-at-work.test.mjs': { how: "by name: loadD2('S018-D2-at-work') (:12), item 7", uses: [D2 + 'S018-D2-at-work.json'] },
  'S-018/d2-j17-not-recorded.test.mjs': { how: `by name: loadD2('S018-D2-levels'), -at-work, -session-batch1 (:24-27, :257) and loadD2('from-d3/…') (:304) of items 1 and 3; ${J1_FOLDER}`, uses: [D2 + 'S018-D2-levels.json', D2 + 'S018-D2-at-work.json', D2 + 'S018-D2-session-batch1.json', FROM + N13, FROM + N17, FROM + NF, J1X] },
  'S-018/d2-j3-screens.test.mjs': { how: `by name: loadD2('S018-D2-at-work') (:107), item 7; ${J1_FOLDER}`, uses: [D2 + 'S018-D2-at-work.json', J1X] },
  'S-018/d3-ac38-limits.test.mjs': { how: "by folder: caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17') (:12, :13) and caseByName('d3-j6', …) (:14), which read every file of cases/d3-j4 and cases/d3-j6", uses: [D3J4 + N17] },
  'S-018/d3-ac42-hand-check.test.mjs': { how: "by folder: caseByName('d3-j4', …) (:12, :65)", uses: [D3J4 + N17, D3J4 + N17A] },
  'S-018/d3-ac57-card.test.mjs': { how: "by records_from: caseByName('d3-j4', data.records_from) (:17), cases/d3-ac57's -failure, -gate, -pull-request, -question, -readiness and -stop", uses: [D3J4 + NF, D3J4 + N13, D3J4 + NMP, D3J4 + N17] },
  'S-018/d3-ac57b-card.test.mjs': { how: "by records_from: caseByName('d3-j4', data.records_from) (:19), cases/d3-ac57b's -gate, -handover, -question and -stop", uses: [D3J4 + N13, D3J4 + NHS, D3J4 + N17] },
  'S-018/d3-j10-widget.test.mjs': { how: "by folder: loadCases('d3-j4') (:20)", uses: D3J4_ALL },
  'S-018/d3-j4-waiting.test.mjs': { how: "by folder: loadCases('d3-j4') (:15), by name (:175, :198, :221)", uses: D3J4_ALL },
  'S-018/d3-j6-actions.test.mjs': { how: "by folder: loadCases('d3-j6') (:113), caseByName('d3-j4', …) (:105, :110, :120), and cases/d3-ac22's records_from (:131)", uses: [J6P, D3J4 + N17, D3J4 + N17A, D3J4 + N18A] },
  'S-018/s018-ac1-8-event-record.test.mjs': { how: "by folder: ['j1', 'j2', 'j16', 'ac8'].flatMap((s) => loadCases(s)) (:10)", uses: [J1X] },
  'S-018/s018-j1-events.test.mjs': { how: "by folder: loadCases('j1') (:11)", uses: [J1X] },
  // S-020's own files
  's020-ac57-card.test.mjs': { how: "by records_from: caseByName('d3-j4', data.records_from) (:31), whose folder read reads every d3-j4 copy (its records_from19 cases read S-020's cases/j4, which S-024 does not copy)", uses: [] },
  's020-ac62-fifth-project.test.mjs': { how: "by folder: case20('ac62', …) (:44); by reads_from and fifth_from: ac62Reads (s020-lib.mjs) reads caseByName('d3-j4', …) for the four projects and the fifth", uses: [AC62, D3J4 + N13, D3J4 + N17, D3J4 + NMP] },
  's020-ac63-shared-code.test.mjs': { how: "by folder: caseByName('d3-j4', n) over a list of names (:82-84), and ac62Reads (:85) on case20('ac62', …)", uses: [D3J4 + N13, D3J4 + N17, D3J4 + NHS, D3J4 + NMP, AC62] },
  's020-d2-ac12-13-53-56-words.test.mjs': { how: `by name: loadD2('from-d3/…') (:32, :35, :142-143) of items 1, 3 and 4, and loadD2('S018-D2-session-batch1') (:142); ${J1_FOLDER} (:23)`, uses: [FROM + N13, FROM + N17, FROM + NF, FROM + NMP, D2 + 'S018-D2-session-batch1.json', J1X] },
  's020-d2-j17-not-recorded.test.mjs': { how: `by name: loadD2('S018-D2-levels'), -at-work (:35-36), -session-batch1 (:260) and loadD2('from-d3/…') (:236) of items 1 and 3; ${J1_FOLDER} (:37)`, uses: [D2 + 'S018-D2-levels.json', D2 + 'S018-D2-at-work.json', D2 + 'S018-D2-session-batch1.json', FROM + N13, FROM + N17, FROM + NF, J1X] },
  's020-j13-addresses.test.mjs': { how: `by name: loadD2('S018-D2-levels') (:147), -session-batch1 (:151), loadD2('from-d3/S018-D3-J4-sd-2026-11-17-answered') (:163); ${J1_FOLDER}`, uses: [D2 + 'S018-D2-levels.json', D2 + 'S018-D2-session-batch1.json', FROM + N17A, J1X] },
  's020-j4-waiting.test.mjs': { how: "by folder: loadCases('d3-j4') (:23), by name (:202)", uses: D3J4_ALL },
  's020-j5-alerts.test.mjs': { how: "by folder: caseByName('d3-j4', 'S018-D3-J4-deploy-no-reviewer') (:56), which reads every file of cases/d3-j4", uses: [] },
  's020-j6-actions.test.mjs': { how: "by folder: loadCases('d3-j6') (:25), caseByName('d3-j4', …) (:64, :69, :79)", uses: [J6P, D3J4 + N17, D3J4 + N18A] },
  // S-023's own files
  // S-024's own files
  'S-024/s024-ledger.test.mjs': { how: 'by explicit path: s024-audit.mjs handedReads() reads every case file the runner hands a test, each resolved to the copy the runner hands (item 10)', uses: CASES.map((c) => c.locked) },
  'S-024/s024-reading.test.mjs': { how: 'by explicit path: s024-audit.mjs handedReads(), the ledger\'s set (item 9)', uses: CASES.map((c) => c.locked) },
  'S-023/s023-ledger.test.mjs': { how: "in its own process only: its probe (:198-215) reads loadCases('d3-j4'), caseByName and loadD2 in a child process with S-023's redirect alone; in this process it reads S-023's copies and the locked files directly (`rd`, `readLocked`), never through S-024's redirect (:197)", uses: [] },
};
// The search s024-ledger.test.mjs runs over every test file S-024's runner runs (S-018's standing files, S-020's,
// S-023's and S-024's own): a file is a loader when its own text, outside comment lines, reads a folder that holds
// one of the items' files, names one of them, or reads a case's records_from / records_from19 / reads_from /
// fifth_from (through caseByName or ac62Reads).
const ITEM_NAMES = 'S018-D3-J4-sd-(?:2026-11-1[2378](?:-answered|-failure)?|main|main-pulls|handover-(?:real|sample|taken)|pr473-back-at-ready|session-(?:at-work|done))|S018-D2-(?:levels|first-record-altered|levels-plan-order-altered|session-batch1|at-work)|S018-D3-J6-approve-past-30-days|S018-J1-experiment-checks-and-x|S020-AC62-five';
export const LOADER_SEARCH = [
  /loadCases\('d3-j4'\)/, /caseByName\('d3-j4'/, /loadCases\('d3-j6'\)/, /caseByName\('d3-j6'/,
  /loadCases\('j1'\)/, /part1Cases\('j1'\)/, /caseByName\('j1'/, /\['j1',/,
  /case20\('ac62'/, /loadCases20\('ac62'\)/, /\bac62Reads\(/, /\bhandedReads\(/,
  new RegExp(`'(?:from-d3/)?(?:${ITEM_NAMES})(?:\\.json)?'`),
];
export const SEARCH_FILES = () => [
  ...fs.readdirSync(path.join(TA, 'S-018')).filter((f) => f.endsWith('.test.mjs') && f !== 'd3-ac41-unseen-count.test.mjs').map((f) => `S-018/${f}`),
  ...fs.readdirSync(path.join(TA, 'S-020')).filter((f) => f.endsWith('.test.mjs')),
  ...fs.readdirSync(path.join(TA, 'S-023')).filter((f) => f.endsWith('.test.mjs')).map((f) => `S-023/${f}`),
  ...fs.readdirSync(HERE24).filter((f) => f.endsWith('.test.mjs')).map((f) => `S-024/${f}`),
];
export function codeLines(src) { return src.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n'); }

// ---- reading a copy in a locked file's place ----
const MAP = new Map(CASES.map((c) => [path.resolve(TA, c.locked), path.resolve(HERE24, c.copy)]));
const asPath = (p) => (p instanceof URL ? fileURLToPath(p) : typeof p === 'string' ? p : null);
// The S-024 copy to read for a path, or null when the path is not a locked case file of CASES.
export function copyFor(p) {
  const s = asPath(p);
  return s === null ? null : MAP.get(path.resolve(s)) || null;
}
// A file's own bytes under tests/acceptance/, whether or not any copies are in place: node:fs's readFileSync as this
// module found it when it loaded. run.cjs loads this module before it installs S-023's or S-024's copies.
const ownRead = fs.readFileSync;
export function readOwn(rel) { return ownRead.call(fs, path.join(TA, rel), 'utf8'); }
// Installs, once per process, the reading of each S-024 copy in its locked file's place: node:fs's readFileSync,
// readFile and promises.readFile take the copy's path for a locked case file of CASES and hand every other path on
// unchanged (to S-023's redirect, when it is installed first, as run.cjs does). So for the four locked paths S-023's
// table also names, S-024's mapping wins.
export function redirectCaseReads() {
  if (fs.__s024CaseReads) return;
  const rfs = fs.readFileSync, rf = fs.readFile, prf = fs.promises.readFile;
  fs.readFileSync = function readFileSync(p, ...rest) { return rfs.call(this, copyFor(p) || p, ...rest); };
  fs.readFile = function readFile(p, ...rest) { return rf.call(this, copyFor(p) || p, ...rest); };
  fs.promises.readFile = function readFile(p, ...rest) { return prf.call(this, copyFor(p) || p, ...rest); };
  Object.defineProperty(fs, '__s024CaseReads', { value: true });
  syncBuiltinESMExports();
}
