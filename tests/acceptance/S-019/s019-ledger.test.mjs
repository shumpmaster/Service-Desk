// S-019 locked check of S-019's own checks. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9)
// before any work exists. Stdlib only. No adapter: this runs now.
// It holds what README.md says of the supersession, against the spec's section "Locked checks whose meaning S-019
// changes" (specs/S-019.md:717-744), so that nothing the section changes runs from S-018 unchanged and nothing it
// leaves standing is changed:
// 1. S-019's d2-lib.mjs and d3-lib.mjs are S-018's, line for line, but for the lines the section names (:721, :727,
//    :730) and their imports of S-018's standing helpers.
// 2. Each S-019 copy of an S-018 test file is S-018's file with only the superseded tests kept, each address moved
//    under `#/t/` and nothing else, but for the lines the section names in it (:730, :732).
// 3. Every line the section cites lies in a test s019-supersede.mjs supersedes or moves, or in a line it names as
//    no test's, or (for the d2 files whose addresses come from d2-lib.mjs) in a test S-019's d2-lib.mjs changes.
// 4. Every superseded or moved test holds a cited line or reads one through `via`, so none is superseded without
//    cause; every superseded or moved `at` is a real `test(` line of its S-018 file, and d3-ac41 is not run.
// 5. The tests that may be red for S-018's own reasons (KNOWN_RED, the critic's finding 1) are exactly the ones
//    listed: each names a real `test(` line of a standing file, none is superseded or moved, a loop's entries are
//    exactly its cases that need a clone, and README.md gives the same count.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { HERE18, HERE19, SUPERSEDED, MOVED_FILES, CITED, CITED_NOT_TESTS, KNOWN_RED, KNOWN_RED_COUNT, KNOWN_RED_LOOPS, testSpans, toT, fromT, read18, read19, tolerated } from './s019-supersede.mjs';

// Lines in a: [i, j] pairs of an LCS alignment; the ops between them are changes.
function diff(a, b) {
  const n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; continue; }
    if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) { ops.push({ op: 'add', at: i + 1, text: b[j] }); j++; }
    else { ops.push({ op: 'del', at: i + 1, text: a[i] }); i++; }
  }
  return ops; // `at` is the S-018 line (1-based) the op removes, or before which it adds
}
const bodyAfter = (text, marker) => {
  const L = text.split('\n');
  const i = L.findIndex((l) => l === marker);
  assert.ok(i >= 0, `no marker line ${marker}`);
  return L.slice(i + 1);
};
const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const strayOps = (ops, allowed) => ops.filter((o) => !allowed.has(o.at)).map((o) => `S-018 line ${o.at}: ${o.op} ${JSON.stringify(o.text.slice(0, 100))}`);
const IMPORTS = (s) => s.replace(/'\.\.\/S-018\/(s018-lib|d2-t11|d3-trap)\.mjs'/g, "'./$1.mjs'");

test('ledger: S-019\'s d2-lib.mjs is S-018\'s but for :13 (the import) and the lines specs/S-019.md:721 names, :39, :66 and :184-186', () => {
  const a = read18('d2-lib.mjs').split('\n');
  const b = bodyAfter(read19('d2-lib.mjs'), '// ---- tests/acceptance/S-018/d2-lib.mjs ----');
  const ops = diff(a, b);
  assert.deepEqual(strayOps(ops, new Set([13, 39, 66, 184, 185, 186])), []);
  for (const n of [39, 66, 184, 185, 186]) assert.equal(b[n - 1], toT(a[n - 1]), `d2-lib.mjs:${n} is not S-018's with its address under #/t/`);
});

test('ledger: S-019\'s d3-lib.mjs is S-018\'s but for :13 and :16 (the imports) and the lines specs/S-019.md:727 and :730 name, :72, :73-77, :80-87, :94-96 and :207-216', () => {
  const a = read18('d3-lib.mjs').split('\n');
  const b = bodyAfter(read19('d3-lib.mjs'), '// ---- tests/acceptance/S-018/d3-lib.mjs ----');
  const ops = diff(a, b);
  // an addition before line n+1 extends the range that ends at n
  const allowed = new Set([13, 16, ...R(72, 78), ...R(80, 88), ...R(94, 97), ...R(207, 217)]);
  assert.deepEqual(strayOps(ops, allowed), []);
});

// The copies: the marker line, then S-018's file with the superseded tests kept, the rest of its tests dropped, each
// line moved under `#/t/`; below an optional "S-019's own checks" marker, S-019's own tests.
const COPIES = fs.readdirSync(HERE19).filter((f) => f.endsWith('.test.mjs')).map((f) => {
  const t = read19(f);
  const m = /^\/\/ ---- copied from tests\/acceptance\/S-018\/(\S+) ----$/m.exec(t);
  return m ? { file: f, from: m[1], text: t } : null;
}).filter(Boolean);
// The lines the section changes beyond the address, by S-018 line: d2-ac12 :190 and :193 (specs/S-019.md:732) and
// :153-154 (the cases :193's sample reads, README open point S19-4); d3-ac45 :32 and :34 (:730).
const HAND = { 'd2-ac12-13-53-56-words.test.mjs': [153, 154, 155, 190, 193], 'd3-ac45-notes.test.mjs': [32, 34] };

test('ledger: each S-019 copy is its S-018 file with only the superseded tests kept, its addresses under #/t/ and nothing else but the lines the section names', () => {
  assert.ok(COPIES.length >= 8, `only ${COPIES.length} copies found`);
  const errs = [];
  for (const c of COPIES) {
    const src = read18(c.from);
    const L = src.split('\n');
    const keep = new Set((SUPERSEDED[c.from] || []).filter((x) => x.by === c.file).map((x) => x.at));
    if (!keep.size) { errs.push(`${c.file}: s019-supersede.mjs supersedes no test of ${c.from} by it`); continue; }
    const drop = new Set();
    for (const s of testSpans(src)) if (!keep.has(s.start)) for (let n = s.start; n <= s.end; n++) drop.add(n);
    const want = L.filter((_, i) => !drop.has(i + 1));
    const wantNums = L.map((_, i) => i + 1).filter((n) => !drop.has(n));
    let body = bodyAfter(c.text, `// ---- copied from tests/acceptance/S-018/${c.from} ----`);
    const own = body.findIndex((l) => l.startsWith("// ---- S-019's own checks"));
    if (own >= 0) body = body.slice(0, own);
    const back = body.map((l) => IMPORTS(fromT(l)));
    const ops = diff(want, back).map((o) => ({ ...o, at: wantNums[o.at - 1] ?? (wantNums[wantNums.length - 1] + 1) }));
    const last = wantNums[wantNums.length - 1];
    for (const s of strayOps(ops.filter((o) => !(o.op === 'del' && o.text === '' && o.at === last)), new Set(HAND[c.from] || []))) errs.push(`${c.file} (from ${c.from}): ${s}`);
    // Above the own-checks marker, only a comment line may name an address outside #/t/ (round 1's K1-C): a core
    // address such as '#/' written in code there is an address the copy left unmoved. S-019's own checks below the
    // marker are not S-018's text and are not held to this.
    for (const [i, l] of body.entries()) if (/#\/(?!t\/)/.test(l) && !/^\s*\/\//.test(l)) errs.push(`${c.file}:${i + 1}: an address not under #/t/: ${l.trim().slice(0, 100)}`);
  }
  assert.deepEqual(errs, []);
});

test('ledger: every line the section cites lies in a superseded or moved test, a line it names as no test\'s, or a test whose address S-019\'s d2-lib.mjs builds', () => {
  const errs = [];
  for (const [f, lines] of Object.entries(CITED)) {
    const src = read18(f);
    const spans = testSpans(src);
    const sup = SUPERSEDED[f] || [];
    for (const n of lines) {
      const sp = spans.find((s) => n >= s.start && n <= s.end);
      if ((CITED_NOT_TESTS[f] || { lines: [] }).lines.includes(n)) continue;
      if (sp && sup.some((x) => x.at === sp.start)) continue;
      if (sup.some((x) => (x.via || []).includes(n))) continue;
      // a d2 test whose addresses all come from d2-lib.mjs (spec :721: "Every test that builds an address through these lines changes with them")
      if (sp && f.startsWith('d2-') && !src.split('\n').slice(sp.start - 1, sp.end).some((l) => /#\//.test(l))) continue;
      // a d2 helper line outside any test that writes out no address of its own: its address is d2-lib.mjs's
      if (!sp && f.startsWith('d2-') && !/#\//.test(src.split('\n')[n - 1])) continue;
      errs.push(`${f}:${n} is cited by specs/S-019.md:717-744 but lies in no test S-019 supersedes or moves (${sp ? `the test at :${sp.start}` : 'no test'})`);
    }
  }
  assert.deepEqual(errs, []);
});

// The other way (round 1's K1-C): no test is superseded or moved without cause. Each superseded or moved test's span
// holds a line the section cites, or reads one through its `via` lines.
test('ledger: every superseded or moved test holds a line the section cites, or reads one through `via`', () => {
  const errs = [];
  for (const [f, list] of Object.entries(SUPERSEDED)) {
    const spans = testSpans(read18(f));
    const cited = CITED[f] || [];
    for (const x of list) {
      const sp = spans.find((s) => s.start === x.at);
      if (!sp) continue; // the next test reports it
      const inside = cited.some((n) => n >= sp.start && n <= sp.end);
      const via = (x.via || []).length > 0 && x.via.every((n) => cited.includes(n));
      if (!inside && !via) errs.push(`${f}:${x.at} (the test at :${sp.start}-${sp.end}) is ${x.moved ? 'moved' : 'superseded'} but holds no line specs/S-019.md:717-744 cites, and reads none through \`via\``);
    }
  }
  assert.deepEqual(errs, []);
});

test('ledger: every superseded or moved test names a real `test(` line of its S-018 file; d3-ac41 is not run; every `by` file exists', () => {
  const errs = [];
  for (const [f, list] of Object.entries(SUPERSEDED)) {
    const starts = new Set(testSpans(read18(f)).map((s) => s.start));
    for (const x of list) {
      if (!starts.has(x.at)) errs.push(`${f}:${x.at} is not a test( line`);
      if (x.by && !fs.existsSync(path.join(HERE19, x.by))) errs.push(`${f}:${x.at}: ${x.by} does not exist`);
      if (!x.by && !x.moved) errs.push(`${f}:${x.at}: neither superseded nor moved`);
    }
  }
  for (const f of Object.keys(MOVED_FILES)) if (!fs.existsSync(path.join(HERE18, f))) errs.push(`moved file ${f} is not in S-018`);
  const run = fs.readFileSync(path.join(HERE19, 'run.cjs'), 'utf8');
  if (!/d3-ac41-unseen-count/.test(run) && !/MOVED_FILES/.test(run)) errs.push('run.cjs does not leave out d3-ac41-unseen-count.test.mjs');
  assert.deepEqual(errs, []);
});

test('ledger: the tests that may be red for S-018\'s own reasons are exactly KNOWN_RED, each a real standing test, the loops\' entries exactly their cases that need a clone, and README.md gives the count', () => {
  const errs = [];
  let n = 0;
  for (const [f, list] of Object.entries(KNOWN_RED)) {
    if (MOVED_FILES[f]) errs.push(`${f} is moved, so none of its tests runs`);
    const starts = new Set(testSpans(read18(f)).map((s) => s.start));
    for (const x of list) {
      n++;
      if (!starts.has(x.at)) errs.push(`${f}:${x.at} is not a test( line`);
      if ((SUPERSEDED[f] || []).some((y) => y.at === x.at)) errs.push(`${f}:${x.at} is superseded or moved, not standing`);
      if (!['clones', 'always'].includes(x.when)) errs.push(`${f}:${x.at}: when ${JSON.stringify(x.when)}`);
      if (!x.name && (KNOWN_RED_LOOPS[f] || {}).at === x.at) errs.push(`${f}:${x.at} is a loop: name each case`);
    }
  }
  if (n !== KNOWN_RED_COUNT) errs.push(`KNOWN_RED lists ${n} tests, not ${KNOWN_RED_COUNT}`);
  // A loop's entries are exactly its cases that need a full clone: no `scratch`, or a scratch begun from a clone.
  for (const [f, { at, dir }] of Object.entries(KNOWN_RED_LOOPS)) {
    const d = path.join(HERE18, 'cases', dir);
    const need = fs.readdirSync(d).filter((x) => x.endsWith('.json')).map((x) => JSON.parse(fs.readFileSync(path.join(d, x), 'utf8')))
      .filter((c) => !c.scratch || Object.values(c.scratch).some((l) => l[0] && l[0].base)).map((c) => c.case).sort();
    const listed = KNOWN_RED[f].filter((x) => x.at === at).map((x) => x.case).sort();
    if (JSON.stringify(listed) !== JSON.stringify(need)) errs.push(`${f}:${at} lists ${JSON.stringify(listed)}, but the cases needing a clone are ${JSON.stringify(need)}`);
    for (const x of KNOWN_RED[f].filter((y) => y.at === at)) {
      const c = JSON.parse(fs.readFileSync(path.join(d, `${x.case}.json`), 'utf8'));
      if (!x.name.test(`AC40 ${c.case}: ${c.about}`)) errs.push(`${f}:${at}: the name pattern for ${x.case} does not match its test's name`);
    }
  }
  // The rule on S018_CLONES: a missing clone is tolerated only while it is not set; nothing else is.
  const k = KNOWN_RED['d3-ac40-wait-count.test.mjs'].find((x) => x.at === 81);
  if (!tolerated(k, 'does not exist here: x', {})) errs.push('a missing clone is not tolerated with S018_CLONES unset');
  if (tolerated(k, 'does not exist here: x', { S018_CLONES: '/x' })) errs.push('a missing clone is tolerated with S018_CLONES set');
  if (tolerated(k, 'AC40 x: 2 waits, not 1', {})) errs.push('an AC40 assertion failure is tolerated');
  if (tolerated(k, 'does not exist yet: the S-018 adapter', {})) errs.push('the adapter\'s absence is tolerated');
  const census = KNOWN_RED['s018-ac61-census.test.mjs'][0];
  if (tolerated(census, 'the census check did not run to its end (exit 1)', {})) errs.push('a census crash is tolerated');
  const readme = read19('README.md');
  const m = /in (\d+) tests? that may be red/.exec(readme);
  if (!m || Number(m[1]) !== KNOWN_RED_COUNT) errs.push(`README.md does not say "in ${KNOWN_RED_COUNT} tests that may be red" (${m ? m[0] : 'not found'})`);
  assert.deepEqual(errs, []);
});
