// S-020 locked checks: which of S-018's locked tests S-020 supersedes or moves, test by test, from the spec's
// section "Locked checks whose meaning S-019 changes" (specs/S-020.md:766-803, frozen 2026-12-06 at draft 4), and
// the requirements of its part "The three checks stop card 11 found wrong" (:793-799) on how the standing tests
// that read the repository copies, and AC61's census, are run. Check author. Stdlib only. Not a test file.
//
// S-018's files are never edited. S-020's runner (run.cjs) runs every S-018 test file that the section says
// stands, from tests/acceptance/S-018/, as it is; the node:test shim (s020-node-test.mjs) skips, by the line
// of its `test(` call, each test this table names, printing what supersedes it or where it moved. The
// shared helper files d2-lib.mjs and d3-lib.mjs change in S-019 (spec :772, :778, :781), so S-018's test
// files import S-020's copies of them (s020-hooks.mjs); the other helpers (s018-lib.mjs, d2-t11.mjs,
// d3-trap.mjs) stand (spec :803) and are imported as they are.
//
// A test of a d2 file is superseded where it holds an address written out in its own text ('#/…'), which
// S-019 moves under '#/t/' (spec :771-775: "In each, the address only"), or calls a helper of its own file
// that does; its S-020 copy is the same test with each such address moved and nothing else (s020-ledger
// holds that). A test whose addresses all come from d2-lib.mjs (projectAddress, eventAddress, sheetAddress,
// view's default) runs from S-018 as it is: S-020's d2-lib.mjs gives it the '#/t/' address (spec :772,
// "Every test that builds an address through these lines changes with them").

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const HERE20 = path.dirname(fileURLToPath(import.meta.url));
export const HERE18 = path.join(HERE20, '..', 'S-018');
const S = (n) => `specs/S-020.md:${n}`;

// The S-018 test file moved whole to the weekly count's own spec (L-0073): not run for S-020.
export const MOVED_FILES = {
  'd3-ac41-unseen-count.test.mjs': { spec: S(780), why: 'moved whole with AC41\'s count to the weekly count\'s own spec (L-0073)' },
};

// Per S-018 test file: each test S-019 does not run from S-018, by the line of its `test(` call (`at`), with an
// optional `name` pattern for a test made in a loop from one line. `by` is the S-019 file that holds its
// superseding check; `moved` names the weekly count's own spec instead. `lines` are the lines the section
// cites inside that test (or the helper lines of its own file it calls).
export const SUPERSEDED = {
  'd2-ac9-14-16-54-home.test.mjs': [23, 28, 36, 48, 61, 78, 99, 111].map((at) => ({ at, by: 's020-d2-ac9-14-16-54-home.test.mjs', spec: S(774) })),
  'd2-ac12-13-53-56-words.test.mjs': [
    ...[41, 80, 96, 129, 216].map((at) => ({ at, by: 's020-d2-ac12-13-53-56-words.test.mjs', spec: S(774) })),
    // :116-127 holds no address of its own but reads them from :112-115's `places`, whose :114 the section names.
    { at: 116, by: 's020-d2-ac12-13-53-56-words.test.mjs', spec: S(774), via: [114] },
    { at: 155, by: 's020-d2-ac12-13-53-56-words.test.mjs', spec: `${S(774)}, ${S(783)}` },
  ],
  'd2-j13-addresses.test.mjs': [24, 32, 38, 44, 50, 57, 63, 72, 78, 89, 98, 110, 121, 134, 150].map((at) => ({ at, by: 's020-j13-addresses.test.mjs', spec: S(773) })),
  'd2-j14-last-look.test.mjs': [33, 54, 65, 77, 86].map((at) => ({ at, by: 's020-d2-j14-last-look.test.mjs', spec: S(774) })),
  'd2-j17-not-recorded.test.mjs': [80, 164].map((at) => ({ at, by: 's020-d2-j17-not-recorded.test.mjs', spec: S(774) })),
  // :23-36 and :70-76 read their addresses from :19's `places`, which the section names.
  'd2-j7-outside-check.test.mjs': [23, 38, 56, 70, 79].map((at) => ({ at, by: 's020-d2-j7-outside-check.test.mjs', spec: S(774), ...([23, 70].includes(at) ? { via: [19] } : {}) })),
  'd3-j4-waiting.test.mjs': [77, 121, 149, 194].map((at) => ({ at, by: 's020-j4-waiting.test.mjs', spec: S(779) })),
  'd3-j5-alerts.test.mjs': [{ at: 127, by: 's020-j5-alerts.test.mjs', spec: S(787) }],
  'd3-j6-actions.test.mjs': [{ at: 109, by: 's020-j6-actions.test.mjs', spec: S(775) }],
  'd3-j9-device-log.test.mjs': [110, 115, 120, 123].map((at) => ({ at, moved: true, spec: S(781) })),
  // the test is made in a loop from :20 over KINDS; its `unseen-count` case is the cited data line :16
  'd3-ac38-limits.test.mjs': [{ at: 20, name: /kind unseen-count\b/, moved: true, spec: S(781), via: [16] }],
  'd3-ac45-notes.test.mjs': [{ at: 32, by: 's020-d3-ac45-notes.test.mjs', spec: S(781) }],
  'd3-ac57-card.test.mjs': [25, 40].map((at) => ({ at, by: 's020-ac57-card.test.mjs', spec: S(784) })),
  'd3-ac57b-card.test.mjs': [{ at: 52, by: 's020-ac57-card.test.mjs', spec: S(784) }],
  's018-j11-experiments.test.mjs': [26, 42, 47, 52, 58, 63, 73].map((at) => ({ at, by: 's020-j11-experiments.test.mjs', spec: S(791) })),
};

// The lines the section cites, file by file, as it cites them (specs/S-020.md:772-791). s020-ledger checks that
// each falls in a superseded or moved test above, or lies in a helper this table names (`via`), or is an
// address built through S-020's d2-lib.mjs (no address written out in its own text), so nothing the section
// changes runs from S-018 unchanged.
const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const CITED = {
  'd2-ac11-paging.test.mjs': [24, 36],
  'd2-ac47-numbers.test.mjs': [111],
  'd2-j15-at-work.test.mjs': [15, 107],
  'd2-j3-screens.test.mjs': [33, 43, 109],
  'd2-j13-addresses.test.mjs': [...R(24, 30), 32, 38, 44, 50, 57, 63, 65, 72, 73, 78, 89, 98, 110, 121, 134, 150],
  'd2-ac9-14-16-54-home.test.mjs': [24, 30, 32, 41, 50, 57, 66, 71, 74, 81, 84, 92, 103, 118, 127],
  'd2-ac12-13-53-56-words.test.mjs': [25, 49, 85, 88, 92, 102, 105, 114, 130, 167, ...R(169, 172), 176, 186, 190, 193, 219],
  'd2-j14-last-look.test.mjs': [39, 46, 57, 61, 66, 73, 78, 82, 88],
  'd2-j17-not-recorded.test.mjs': [121, 139, 142, 152, 157, 158, 169, 188, 193, ...R(198, 202), 207, 228, 236, 246, 255, 260, 272, 290, 299, 319, 346, 352, 354, 375, 378, 383, 433, 438, 452],
  'd2-j7-outside-check.test.mjs': [19, 45, 57, 80, 81],
  'd3-j6-actions.test.mjs': R(102, 126),
  'd3-j4-waiting.test.mjs': [...R(77, 90), ...R(121, 147), ...R(149, 172), ...R(194, 201)],
  'd3-j5-alerts.test.mjs': R(127, 140),
  'd3-j9-device-log.test.mjs': R(109, 126),
  'd3-ac38-limits.test.mjs': [16],
  'd3-ac45-notes.test.mjs': R(32, 34),
  'd3-ac57-card.test.mjs': [25, 40],
  'd3-ac57b-card.test.mjs': [52],
  's018-j11-experiments.test.mjs': [26, 42, 47, 52, 58, 63, 73],
};
// Cited lines that are no test's and no address: the J9 file's import of `unseen` (:10) and header (:2-6) move
// with the count (spec :781); S-020's d3-lib.mjs keeps a named `unseen` that only throws, so S-018's :10 still
// loads, and no test S-019 runs calls it. d3-ac38-limits.test.mjs:16 is the loop's data line for the moved test.
export const CITED_NOT_TESTS = {
  'd3-j9-device-log.test.mjs': { lines: [2, 3, 4, 5, 6, 10, 109], spec: S(781), why: ':109 is the comment that heads the moved tests' },
  'd3-ac38-limits.test.mjs': { lines: [16], spec: S(781) },
  'd3-j6-actions.test.mjs': { lines: [102, 103, 104, 105, 106, 107, 108, 125, 126], spec: S(775), why: 'the comment and blank lines around AC24\'s test' },
  'd3-j4-waiting.test.mjs': { lines: [90, 171, 172], spec: S(779), why: 'blank and comment lines after the tests' },
  'd3-j5-alerts.test.mjs': { lines: [], spec: S(787) },
};

// Each `test(` call's span in a file: from its line to the first later line that closes it at the same indent
// (`<indent>});`), the form every S-018 test file is written in; a one-line test is its own span.
export function testSpans(src) {
  const L = src.split('\n');
  const out = [];
  L.forEach((l, i) => {
    const m = /^(\s*)test\(/.exec(l);
    if (!m) return;
    let end = i;
    if (!/\}\);\s*$/.test(l)) {
      for (let j = i + 1; j < L.length; j++) if (L[j] === `${m[1]}});`) { end = j; break; }
    }
    out.push({ start: i + 1, end: end + 1 });
  });
  return out;
}

// What S-019 changes in an address (J13; spec :771-775): every timeline place moves under `#/t/`. The forward
// form moves each address written out ('#/…', or `#\/…` in a pattern) that is not already under `t/`; the
// back form undoes it, so a copy and its S-018 original can be compared line for line.
export const toT = (s) => s.replace(/#\/(?!t\/)/g, '#/t/').replace(/#\\\/(?!t\\\/)/g, '#\\/t\\/');
export const fromT = (s) => s.replace(/#\/t\//g, '#/').replace(/#\\\/t\\\//g, '#\\/');

// ---- The three checks stop card 11 found wrong (specs/S-020.md:793-799) ----
//
// Item 1 (specs/S-020.md:794): AC40's tests and the three repository copies. The three copies are Service-Desk,
// Personal-Org-Operating-Model and Model-Lab, and no other. Every test for S-020 that reads the copies S018_CLONES
// names fails when S018_CLONES is unset, or when any one of the three is absent from what it names, is not a git
// repository, or lacks its full history to origin/main (a shallow clone); its message names the variable and each of
// the three that is missing, by its repository name. It never turns to TODO, skip or pass in that case.
// The form of S018_CLONES, stated here as the item asks ("in the form the tests for S-020 state in their own
// files"): an absolute path to one directory that holds the three copies as subdirectories named by repository
// name, <S018_CLONES>/Service-Desk, <S018_CLONES>/Personal-Org-Operating-Model and <S018_CLONES>/Model-Lab, each a
// git repository (its own top level, or a bare repository) that is not shallow and has origin/main
// (refs/remotes/origin/main). These are the directory names S-018's AC40 cases already use (cases/d3-ac40 and
// cases/d3-ac40b, `clones` and `scratch` `base.clone`). With the copies at /home/user/<name>, the paths AC61's script
// reads, S018_CLONES=/home/user. There is no default.
export const COPIES = ['Service-Desk', 'Personal-Org-Operating-Model', 'Model-Lab'];
const gitOut = (dir, args) => {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
};
// What is wrong with each of the three copies, by repository name; [] when all three are there.
export function copyFaults(env = process.env) {
  const root = env.S018_CLONES || '';
  if (!root) return COPIES.map((n) => `${n} (S018_CLONES is not set)`);
  const out = [];
  for (const n of COPIES) {
    const dir = path.join(root, n);
    if (!fs.existsSync(dir)) { out.push(`${n} (absent: no ${dir})`); continue; }
    const real = fs.realpathSync(dir);
    const top = gitOut(dir, ['rev-parse', '--show-toplevel']);
    const bare = gitOut(dir, ['rev-parse', '--is-bare-repository']) === 'true'
      && fs.realpathSync(path.resolve(dir, gitOut(dir, ['rev-parse', '--git-dir']) || '.')) === real;
    if (!bare && (top === null || fs.realpathSync(top) !== real)) { out.push(`${n} (not a git repository: ${dir})`); continue; }
    if (gitOut(dir, ['rev-parse', '--is-shallow-repository']) !== 'false') { out.push(`${n} (a shallow clone, without its full history: ${dir})`); continue; }
    if (gitOut(dir, ['rev-parse', '--verify', '-q', 'refs/remotes/origin/main^{commit}']) === null) out.push(`${n} (no origin/main in ${dir})`);
  }
  return out;
}
// Throws, naming the variable and each missing copy, unless all three are there.
export function requireCopies(env = process.env) {
  const f = copyFaults(env);
  if (!f.length) return;
  const v = env.S018_CLONES ? `S018_CLONES=${env.S018_CLONES}` : 'S018_CLONES is not set';
  throw new Error(`the three repository copies are not all there (${v}); missing: ${f.join('; ')}. AC40's tests need full clones of Service-Desk, Personal-Org-Operating-Model and Model-Lab under S018_CLONES; at gate and Build runs the Orchestrator provides them (specs/S-020.md:794)`);
}

// S-018's standing tests that read the copies: each is run with requireCopies() first (s020-node-test.mjs), so a
// missing copy fails it with item 1's message before its own body runs. These are the tests S-019's checks let turn
// to TODO while S018_CLONES was unset, which stop card 11 found wrong: they read full clones under S018_CLONES
// (d3-ac40-wait-count.test.mjs:16, :26; d3-ac40b-wait-count.test.mjs:19, :42, :74). A loop's entries are exactly
// its cases that read a clone; d3-ac40b's :244 reads only the two sample cases built from `git init` and is not here.
// S-020's own AC40 case (s020-ac40-new-kinds.test.mjs) calls requireCopies() itself.
const reads = (at, name) => ({ at, ...(name ? { name } : {}) });
const loopCase = (c) => new RegExp(`^AC40 ${c.replace(/[-]/g, '\\-')}: `);
export const NEEDS_COPIES = {
  'd3-ac40-wait-count.test.mjs': [
    ...['S018-D3-AC40-po-29nov-1dec', 'S018-D3-AC40-sd-16-18nov', 'S018-D3-AC40-sd-16-19nov', 'S018-D3-AC40-sd-17nov-late', 'S018-D3-AC40-sd-graduation'].map((c) => ({ ...reads(57, loopCase(c)), case: c })),
    reads(81), reads(94), reads(100),
  ],
  'd3-ac40b-wait-count.test.mjs': [
    ...['S018-D3-AC40B-ml-pr51-spells', 'S018-D3-AC40B-sd-16nov-3dec', 'S018-D3-AC40B-sd-cards-by-notes', 'S018-D3-AC40B-sd-deploy', 'S018-D3-AC40B-sd-gates', 'S018-D3-AC40B-sd-pr473-agent-merge', 'S018-D3-AC40B-sd-pr473-draft'].map((c) => ({ ...reads(112, loopCase(c)), case: c })),
    // each reads every case, so the first case that needs a clone needs the copies
    reads(170), reads(211), reads(224), reads(263),
  ],
};
export const NEEDS_COPIES_COUNT = 19;
// The loops the list names by case: the case directory each reads (its `loadCases` call).
export const NEEDS_COPIES_LOOPS = { 'd3-ac40-wait-count.test.mjs': { at: 57, dir: 'd3-ac40' }, 'd3-ac40b-wait-count.test.mjs': { at: 112, dir: 'd3-ac40b' } };
export function needsCopiesAt(file, line, name) {
  for (const x of NEEDS_COPIES[file] || []) if (x.at === line && (!x.name || x.name.test(name))) return x;
  return null;
}

// Item 2 (specs/S-020.md:795-798): AC61's one expected finding. S-018's s018-ac61-census.test.mjs stands and runs.
// The one standing test that may be red once the build is in is its :27, and only with the one finding S-019 named
// as expected (specs/S-019.md:62; specs/S-020.md:109): a merge card or a card in the portfolio's queue/ on a main
// branch. The allowance is the two whole-line patterns of specs/S-020.md:796-797, nothing wider. Its message is
// `the census check found:\n<the script's lines, at most 60>` (s018-ac61-census.test.mjs:39); the failure is
// allowed only when every line it shows matches one of the two patterns and the message shows all of them (fewer
// than 60, since the test cuts at 60 and a line past the cut cannot be seen). Not allowed, and so a failure: the
// repositories not being there (:33), the script not running to its end (:38), any other line, and every other
// failure. s020-ac61-census.test.mjs runs the same script with the same allowance on its whole output and prints
// each allowed line as AC61's expected finding.
export const AC61_ALLOWED = [
  /^(SD|ML|PO|PF) origin\/main queue\/[^/]+-merge-(by-hand|conflict)\.md: no group$/,
  /^PF origin\/main queue\/[^/]+: no group$/,
];
export const isExpectedFinding = (line) => AC61_ALLOWED.some((re) => re.test(line));
const CENSUS_FOUND = 'the census check found:\n';
export const KNOWN_RED = {
  's018-ac61-census.test.mjs': [{ at: 27, when: 'census', why: 'AC61\'s one expected finding, a merge card or a card in the portfolio\'s queue/ on a main branch (specs/S-019.md:62; specs/S-020.md:795-798)' }],
};
export const KNOWN_RED_COUNT = 1;

export function knownRedAt(file, line, name) {
  for (const x of KNOWN_RED[file] || []) if (x.at === line && (!x.name || x.name.test(name))) return x;
  return null;
}
// Whether a failure of a known-red test is the one it may have.
export function tolerated(x, message) {
  if (!x || x.when !== 'census') return false;
  const m = String(message);
  if (!m.startsWith(CENSUS_FOUND)) return false;
  // node's assert appends a diff after the message only when no message is given; the test gives one, so the
  // message is exactly the prefix and the lines
  const lines = m.slice(CENSUS_FOUND.length).split('\n');
  if (!lines.length || lines.length >= 60) return false;
  return lines.every(isExpectedFinding);
}

export function supersededAt(file, line, name) {
  for (const x of SUPERSEDED[file] || []) if (x.at === line && (!x.name || x.name.test(name))) return x;
  return null;
}
export const read18 = (f) => fs.readFileSync(path.join(HERE18, f), 'utf8');
export const read20 = (f) => fs.readFileSync(path.join(HERE20, f), 'utf8');
