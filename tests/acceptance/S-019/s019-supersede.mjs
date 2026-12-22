// S-019 locked checks: which of S-018's locked tests S-019 supersedes or moves, test by test, from the spec's
// section "Locked checks whose meaning S-019 changes" (specs/S-019.md:717-744, frozen 2026-12-05 at draft 9,
// 5631ec2f). Check author. Stdlib only. Not a test file.
//
// S-018's files are never edited. S-019's runner (run.cjs) runs every S-018 test file that the section says
// stands, from tests/acceptance/S-018/, as it is; the node:test shim (s019-node-test.mjs) skips, by the line
// of its `test(` call, each test this table names, printing what supersedes it or where it moved. The
// shared helper files d2-lib.mjs and d3-lib.mjs change in S-019 (spec :721, :727, :730), so S-018's test
// files import S-019's copies of them (s019-hooks.mjs); the other helpers (s018-lib.mjs, d2-t11.mjs,
// d3-trap.mjs) stand (spec :744) and are imported as they are.
//
// A test of a d2 file is superseded where it holds an address written out in its own text ('#/…'), which
// S-019 moves under '#/t/' (spec :720-724: "In each, the address only"), or calls a helper of its own file
// that does; its S-019 copy is the same test with each such address moved and nothing else (s019-ledger
// holds that). A test whose addresses all come from d2-lib.mjs (projectAddress, eventAddress, sheetAddress,
// view's default) runs from S-018 as it is: S-019's d2-lib.mjs gives it the '#/t/' address (spec :721,
// "Every test that builds an address through these lines changes with them").

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE19 = path.dirname(fileURLToPath(import.meta.url));
export const HERE18 = path.join(HERE19, '..', 'S-018');
const S = (n) => `specs/S-019.md:${n}`;

// The S-018 test file moved whole to the weekly count's own spec (L-0073): not run for S-019.
export const MOVED_FILES = {
  'd3-ac41-unseen-count.test.mjs': { spec: S(729), why: 'moved whole with AC41\'s count to the weekly count\'s own spec (L-0073)' },
};

// Per S-018 test file: each test S-019 does not run from S-018, by the line of its `test(` call (`at`), with an
// optional `name` pattern for a test made in a loop from one line. `by` is the S-019 file that holds its
// superseding check; `moved` names the weekly count's own spec instead. `lines` are the lines the section
// cites inside that test (or the helper lines of its own file it calls).
export const SUPERSEDED = {
  'd2-ac9-14-16-54-home.test.mjs': [23, 28, 36, 48, 61, 78, 99, 111].map((at) => ({ at, by: 's019-d2-ac9-14-16-54-home.test.mjs', spec: S(723) })),
  'd2-ac12-13-53-56-words.test.mjs': [
    ...[41, 80, 96, 129, 216].map((at) => ({ at, by: 's019-d2-ac12-13-53-56-words.test.mjs', spec: S(723) })),
    // :116-127 holds no address of its own but reads them from :112-115's `places`, whose :114 the section names.
    { at: 116, by: 's019-d2-ac12-13-53-56-words.test.mjs', spec: S(723), via: [114] },
    { at: 155, by: 's019-d2-ac12-13-53-56-words.test.mjs', spec: `${S(723)}, ${S(732)}` },
  ],
  'd2-j13-addresses.test.mjs': [24, 32, 38, 44, 50, 57, 63, 72, 78, 89, 98, 110, 121, 134, 150].map((at) => ({ at, by: 's019-j13-addresses.test.mjs', spec: S(722) })),
  'd2-j14-last-look.test.mjs': [33, 54, 65, 77, 86].map((at) => ({ at, by: 's019-d2-j14-last-look.test.mjs', spec: S(723) })),
  'd2-j17-not-recorded.test.mjs': [80, 164].map((at) => ({ at, by: 's019-d2-j17-not-recorded.test.mjs', spec: S(723) })),
  // :23-36 and :70-76 read their addresses from :19's `places`, which the section names.
  'd2-j7-outside-check.test.mjs': [23, 38, 56, 70, 79].map((at) => ({ at, by: 's019-d2-j7-outside-check.test.mjs', spec: S(723), ...([23, 70].includes(at) ? { via: [19] } : {}) })),
  'd3-j4-waiting.test.mjs': [77, 121, 149, 194].map((at) => ({ at, by: 's019-j4-waiting.test.mjs', spec: S(728) })),
  'd3-j5-alerts.test.mjs': [{ at: 127, by: 's019-j5-alerts.test.mjs', spec: S(736) }],
  'd3-j6-actions.test.mjs': [{ at: 109, by: 's019-j6-actions.test.mjs', spec: S(724) }],
  'd3-j9-device-log.test.mjs': [110, 115, 120, 123].map((at) => ({ at, moved: true, spec: S(730) })),
  // the test is made in a loop from :20 over KINDS; its `unseen-count` case is the cited data line :16
  'd3-ac38-limits.test.mjs': [{ at: 20, name: /kind unseen-count\b/, moved: true, spec: S(730), via: [16] }],
  'd3-ac45-notes.test.mjs': [{ at: 32, by: 's019-d3-ac45-notes.test.mjs', spec: S(730) }],
  'd3-ac57-card.test.mjs': [25, 40].map((at) => ({ at, by: 's019-ac57-card.test.mjs', spec: S(733) })),
  'd3-ac57b-card.test.mjs': [{ at: 52, by: 's019-ac57-card.test.mjs', spec: S(733) }],
  's018-j11-experiments.test.mjs': [26, 42, 47, 52, 58, 63, 73].map((at) => ({ at, by: 's019-j11-experiments.test.mjs', spec: S(740) })),
};

// The lines the section cites, file by file, as it cites them (specs/S-019.md:721-740). s019-ledger checks that
// each falls in a superseded or moved test above, or lies in a helper this table names (`via`), or is an
// address built through S-019's d2-lib.mjs (no address written out in its own text), so nothing the section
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
// with the count (spec :730); S-019's d3-lib.mjs keeps a named `unseen` that only throws, so S-018's :10 still
// loads, and no test S-019 runs calls it. d3-ac38-limits.test.mjs:16 is the loop's data line for the moved test.
export const CITED_NOT_TESTS = {
  'd3-j9-device-log.test.mjs': { lines: [2, 3, 4, 5, 6, 10, 109], spec: S(730), why: ':109 is the comment that heads the moved tests' },
  'd3-ac38-limits.test.mjs': { lines: [16], spec: S(730) },
  'd3-j6-actions.test.mjs': { lines: [102, 103, 104, 105, 106, 107, 108, 125, 126], spec: S(724), why: 'the comment and blank lines around AC24\'s test' },
  'd3-j4-waiting.test.mjs': { lines: [90, 171, 172], spec: S(728), why: 'blank and comment lines after the tests' },
  'd3-j5-alerts.test.mjs': { lines: [], spec: S(736) },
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

// What S-019 changes in an address (J13; spec :720-724): every timeline place moves under `#/t/`. The forward
// form moves each address written out ('#/…', or `#\/…` in a pattern) that is not already under `t/`; the
// back form undoes it, so a copy and its S-018 original can be compared line for line.
export const toT = (s) => s.replace(/#\/(?!t\/)/g, '#/t/').replace(/#\\\/(?!t\\\/)/g, '#\\/t\\/');
export const fromT = (s) => s.replace(/#\/t\//g, '#/').replace(/#\\\/t\\\//g, '#\\/');

// Standing S-018 tests that may fail for S-018's own reasons, which no build can fix (the critic's review of these
// checks, finding 1). These are the only tests that may be red once the build is in, each only with the failure
// named here. s019-node-test.mjs runs each one unchanged. A failure whose message matches `allow`, under `when`, is
// reported as TODO ("known red: …"), so it shows in the run and does not fail it. Any other failure of that test
// stays a failure, and so does every failure of every test not listed here. s019-ledger.test.mjs holds this list:
// each entry names a real `test(` line of a standing file, no superseded or moved test is in it, the loop entries
// are exactly the cases that need a clone, and README.md gives the same count.
//  - `clones`: the test needs full clones under S018_CLONES ("does not exist here", d3-ac40-wait-count.test.mjs:26,
//    d3-ac40b-wait-count.test.mjs:42, :74). It is tolerated only while S018_CLONES is not set. Once it is set, the
//    run claims the clones are there, so a missing clone is a failure (README.md, "Which tests may be red").
//  - `always`: AC61's census reads the four projects' records as they stand today (s018-ac61-census.test.mjs:7-9).
//    S-019 says the first merge card or portfolio queue card on a main branch "will fail AC61's check, as expected"
//    (specs/S-019.md:62). Its census finding, or the census's repositories not being there, is tolerated. The
//    census crashing, or the spec losing its command, is not.
const CLONE_MSG = /^does not exist here: /;
const CENSUS_MSG = /^(the census check reads these repositories, which are not there: |the census check found:)/;
const clones = (at, name) => ({ at, ...(name ? { name } : {}), when: 'clones', allow: CLONE_MSG, why: 'needs full clones under S018_CLONES (Service-Desk, Personal-Org-Operating-Model, Model-Lab)' });
const loopCase = (c) => new RegExp(`^AC40 ${c.replace(/[-]/g, '\\-')}: `);
export const KNOWN_RED = {
  'd3-ac40-wait-count.test.mjs': [
    ...['S018-D3-AC40-po-29nov-1dec', 'S018-D3-AC40-sd-16-18nov', 'S018-D3-AC40-sd-16-19nov', 'S018-D3-AC40-sd-17nov-late', 'S018-D3-AC40-sd-graduation'].map((c) => ({ ...clones(57, loopCase(c)), case: c })),
    clones(81), clones(94), clones(100),
  ],
  'd3-ac40b-wait-count.test.mjs': [
    ...['S018-D3-AC40B-ml-pr51-spells', 'S018-D3-AC40B-sd-16nov-3dec', 'S018-D3-AC40B-sd-cards-by-notes', 'S018-D3-AC40B-sd-deploy', 'S018-D3-AC40B-sd-gates', 'S018-D3-AC40B-sd-pr473-agent-merge', 'S018-D3-AC40B-sd-pr473-draft'].map((c) => ({ ...clones(112, loopCase(c)), case: c })),
    // each reads every case, so the first case that needs a clone stops it; :244 reads only the two sample cases
    // built from `git init` (cases/d3-ac40b/*-samples*.json) and needs no clone, so it is not here
    clones(170), clones(211), clones(224), clones(263),
  ],
  's018-ac61-census.test.mjs': [{ at: 27, when: 'always', allow: CENSUS_MSG, why: 'the census reads the four projects as they stand today; specs/S-019.md:62: the first merge card or portfolio queue card on a main branch "will fail AC61\'s check, as expected"' }],
};
export const KNOWN_RED_COUNT = 20;
// The loops the list names by case: the case directory each reads (its `loadCases` call).
export const KNOWN_RED_LOOPS = { 'd3-ac40-wait-count.test.mjs': { at: 57, dir: 'd3-ac40' }, 'd3-ac40b-wait-count.test.mjs': { at: 112, dir: 'd3-ac40b' } };

export function knownRedAt(file, line, name) {
  for (const x of KNOWN_RED[file] || []) if (x.at === line && (!x.name || x.name.test(name))) return x;
  return null;
}
// Whether a failure of a known-red test is the one it may have.
export function tolerated(x, message, env = process.env) {
  if (!x || !x.allow.test(String(message))) return false;
  if (x.when === 'clones') return !env.S018_CLONES;
  return x.when === 'always';
}

export function supersededAt(file, line, name) {
  for (const x of SUPERSEDED[file] || []) if (x.at === line && (!x.name || x.name.test(name))) return x;
  return null;
}
export const read18 = (f) => fs.readFileSync(path.join(HERE18, f), 'utf8');
export const read19 = (f) => fs.readFileSync(path.join(HERE19, f), 'utf8');
