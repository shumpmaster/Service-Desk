// S-020 locked check of S-020's own checks. Check author, written from specs/S-020.md (frozen 2026-12-06 at draft 4)
// before any work exists. Stdlib only. No adapter: this runs now.
// It holds what README.md says of the supersession, against the spec's section "Locked checks whose meaning S-019
// changes" (specs/S-020.md:766-803), so that nothing the section changes runs from S-018 unchanged and nothing it
// leaves standing is changed:
// 1. S-020's d2-lib.mjs and d3-lib.mjs are S-018's, line for line, but for the lines the section names (:772, :778,
//    :781) and their imports of S-018's standing helpers.
// 2. Each S-020 copy of an S-018 test file is S-018's file with only the superseded tests kept, each address moved
//    under `#/t/` and nothing else, but for the lines the section names in it (:781, :783).
// 3. Every line the section cites lies in a test s020-supersede.mjs supersedes or moves, or in a line it names as
//    no test's, or (for the d2 files whose addresses come from d2-lib.mjs) in a test S-020's d2-lib.mjs changes.
// 4. Every superseded or moved test holds a cited line or reads one through `via`, so none is superseded without
//    cause; every superseded or moved `at` is a real `test(` line of its S-018 file, and d3-ac41 is not run.
// 5. The one standing test that may be red (KNOWN_RED) is AC61's census :27, allowed only AC61's one expected
//    finding (specs/S-020.md:795-798); no test that reads the repository copies may be red (:794).
// 6. The standing tests that read the copies (NEEDS_COPIES) are exactly those: each a real standing `test(` line,
//    a loop's entries exactly its cases that read a clone, each clone one of the three; README.md gives the count.
// 7. The copies rule (requireCopies) fails on S018_CLONES unset and on each of the three absent, not a git
//    repository, shallow or without origin/main, naming the variable and each missing copy (:794).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { HERE18, HERE20, SUPERSEDED, MOVED_FILES, CITED, CITED_NOT_TESTS, KNOWN_RED, KNOWN_RED_COUNT, NEEDS_COPIES, NEEDS_COPIES_COUNT, NEEDS_COPIES_LOOPS, COPIES as REPO_COPIES, requireCopies, knownRedAt, testSpans, toT, fromT, read18, read20, tolerated } from './s020-supersede.mjs';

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

test('ledger: S-020\'s d2-lib.mjs is S-018\'s but for :13 (the import) and the lines specs/S-020.md:772 names, :39, :66 and :184-186', () => {
  const a = read18('d2-lib.mjs').split('\n');
  const b = bodyAfter(read20('d2-lib.mjs'), '// ---- tests/acceptance/S-018/d2-lib.mjs ----');
  const ops = diff(a, b);
  assert.deepEqual(strayOps(ops, new Set([13, 39, 66, 184, 185, 186])), []);
  for (const n of [39, 66, 184, 185, 186]) assert.equal(b[n - 1], toT(a[n - 1]), `d2-lib.mjs:${n} is not S-018's with its address under #/t/`);
});

test('ledger: S-020\'s d3-lib.mjs is S-018\'s but for :13 and :16 (the imports) and the lines specs/S-020.md:778 and :781 name, :72, :73-77, :80-87, :94-96 and :207-216', () => {
  const a = read18('d3-lib.mjs').split('\n');
  const b = bodyAfter(read20('d3-lib.mjs'), '// ---- tests/acceptance/S-018/d3-lib.mjs ----');
  const ops = diff(a, b);
  // an addition before line n+1 extends the range that ends at n
  const allowed = new Set([13, 16, ...R(72, 78), ...R(80, 88), ...R(94, 97), ...R(207, 217)]);
  assert.deepEqual(strayOps(ops, allowed), []);
});

// The copies: the marker line, then S-018's file with the superseded tests kept, the rest of its tests dropped, each
// line moved under `#/t/`; below an optional "S-020's own checks" marker, S-020's own tests.
const COPIES = fs.readdirSync(HERE20).filter((f) => f.endsWith('.test.mjs')).map((f) => {
  const t = read20(f);
  const m = /^\/\/ ---- copied from tests\/acceptance\/S-018\/(\S+) ----$/m.exec(t);
  return m ? { file: f, from: m[1], text: t } : null;
}).filter(Boolean);
// The lines the section changes beyond the address, by S-018 line: d2-ac12 :190 and :193 (specs/S-020.md:783) and
// :153-154 (the cases :193's sample reads, README open point S19-4); d3-ac45 :32 and :34 (:781). Also d2-ac12 :223,
// which the section does not name: the owner's answer "Correct the one (Recommended)"
// (decisions/questions/P-005-research-cut.md) changes its label test to the whole word "search"; and :41, :54 and :72,
// S-028's three edits (specs/S-028.md "Locked tests"; the owner's ruling L-0140).
const HAND = { 'd2-ac12-13-53-56-words.test.mjs': [41, 54, 72, 153, 154, 155, 190, 193, 223], 'd3-ac45-notes.test.mjs': [32, 34], 'd2-j17-not-recorded.test.mjs': [126, 138, 157] };

test('ledger: each S-020 copy is its S-018 file with only the superseded tests kept, its addresses under #/t/ and nothing else but the lines the section names', () => {
  assert.ok(COPIES.length >= 8, `only ${COPIES.length} copies found`);
  const errs = [];
  for (const c of COPIES) {
    const src = read18(c.from);
    const L = src.split('\n');
    const keep = new Set((SUPERSEDED[c.from] || []).filter((x) => x.by === c.file).map((x) => x.at));
    if (!keep.size) { errs.push(`${c.file}: s020-supersede.mjs supersedes no test of ${c.from} by it`); continue; }
    const drop = new Set();
    for (const s of testSpans(src)) if (!keep.has(s.start)) for (let n = s.start; n <= s.end; n++) drop.add(n);
    const want = L.filter((_, i) => !drop.has(i + 1));
    const wantNums = L.map((_, i) => i + 1).filter((n) => !drop.has(n));
    let body = bodyAfter(c.text, `// ---- copied from tests/acceptance/S-018/${c.from} ----`);
    const own = body.findIndex((l) => l.startsWith("// ---- S-020's own checks"));
    if (own >= 0) body = body.slice(0, own);
    const back = body.map((l) => IMPORTS(fromT(l)));
    const ops = diff(want, back).map((o) => ({ ...o, at: wantNums[o.at - 1] ?? (wantNums[wantNums.length - 1] + 1) }));
    const last = wantNums[wantNums.length - 1];
    for (const s of strayOps(ops.filter((o) => !(o.op === 'del' && o.text === '' && o.at === last)), new Set(HAND[c.from] || []))) errs.push(`${c.file} (from ${c.from}): ${s}`);
    // Above the own-checks marker, only a comment line may name an address outside #/t/ (round 1's K1-C): a core
    // address such as '#/' written in code there is an address the copy left unmoved. S-020's own checks below the
    // marker are not S-018's text and are not held to this.
    for (const [i, l] of body.entries()) if (/#\/(?!t\/)/.test(l) && !/^\s*\/\//.test(l)) errs.push(`${c.file}:${i + 1}: an address not under #/t/: ${l.trim().slice(0, 100)}`);
  }
  assert.deepEqual(errs, []);
});

test('ledger: every line the section cites lies in a superseded or moved test, a line it names as no test\'s, or a test whose address S-020\'s d2-lib.mjs builds', () => {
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
      // a d2 test whose addresses all come from d2-lib.mjs (spec :772: "Every test that builds an address through these lines changes with them")
      if (sp && f.startsWith('d2-') && !src.split('\n').slice(sp.start - 1, sp.end).some((l) => /#\//.test(l))) continue;
      // a d2 helper line outside any test that writes out no address of its own: its address is d2-lib.mjs's
      if (!sp && f.startsWith('d2-') && !/#\//.test(src.split('\n')[n - 1])) continue;
      errs.push(`${f}:${n} is cited by specs/S-020.md:766-803 but lies in no test S-020 supersedes or moves (${sp ? `the test at :${sp.start}` : 'no test'})`);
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
      if (!inside && !via) errs.push(`${f}:${x.at} (the test at :${sp.start}-${sp.end}) is ${x.moved ? 'moved' : 'superseded'} but holds no line specs/S-020.md:766-803 cites, and reads none through \`via\``);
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
      if (x.by && !fs.existsSync(path.join(HERE20, x.by))) errs.push(`${f}:${x.at}: ${x.by} does not exist`);
      if (!x.by && !x.moved) errs.push(`${f}:${x.at}: neither superseded nor moved`);
    }
  }
  for (const f of Object.keys(MOVED_FILES)) if (!fs.existsSync(path.join(HERE18, f))) errs.push(`moved file ${f} is not in S-018`);
  const run = fs.readFileSync(path.join(HERE20, 'run.cjs'), 'utf8');
  if (!/d3-ac41-unseen-count/.test(run) && !/MOVED_FILES/.test(run)) errs.push('run.cjs does not leave out d3-ac41-unseen-count.test.mjs');
  assert.deepEqual(errs, []);
});

test('ledger: the one standing test that may be red is AC61\'s census :27, with AC61\'s one expected finding only, and README.md gives the count', () => {
  const errs = [];
  let n = 0;
  for (const [f, list] of Object.entries(KNOWN_RED)) {
    if (MOVED_FILES[f]) errs.push(`${f} is moved, so none of its tests runs`);
    const starts = new Set(testSpans(read18(f)).map((s) => s.start));
    for (const x of list) {
      n++;
      if (!starts.has(x.at)) errs.push(`${f}:${x.at} is not a test( line`);
      if ((SUPERSEDED[f] || []).some((y) => y.at === x.at)) errs.push(`${f}:${x.at} is superseded or moved, not standing`);
      if (x.when !== 'census') errs.push(`${f}:${x.at}: when ${JSON.stringify(x.when)}; only AC61's finding may be allowed (specs/S-020.md:795-798)`);
    }
  }
  if (n !== KNOWN_RED_COUNT || n !== 1) errs.push(`KNOWN_RED lists ${n} tests, not 1`);
  if (JSON.stringify(Object.keys(KNOWN_RED)) !== JSON.stringify(['s018-ac61-census.test.mjs'])) errs.push(`KNOWN_RED names ${Object.keys(KNOWN_RED)}`);
  // No test that reads the copies may be red, whatever S018_CLONES holds (specs/S-020.md:794).
  for (const [f, list] of Object.entries(NEEDS_COPIES)) for (const x of list) {
    const k = knownRedAt(f, x.at, x.case ? `AC40 ${x.case}: ` : '');
    if (k) errs.push(`${f}:${x.at} reads the copies and is listed as may-be-red`);
    if (tolerated(k, 'does not exist here: x')) errs.push(`${f}:${x.at}: a missing clone is tolerated`);
  }
  const readme = read20('README.md');
  const m = /in (\d+) tests? that may be red/.exec(readme);
  if (!m || Number(m[1]) !== KNOWN_RED_COUNT) errs.push(`README.md does not say "in ${KNOWN_RED_COUNT} test that may be red" (${m ? m[0] : 'not found'})`);
  assert.deepEqual(errs, []);
});

// specs/S-020.md:794 (item 1): the tests that read the copies are exactly NEEDS_COPIES, and each runs only once the
// three copies are there.
test('ledger: the standing tests that read the three copies are exactly NEEDS_COPIES, each a real standing test, the loops\' entries exactly their cases that read a clone, and README.md gives the count', () => {
  const errs = [];
  let n = 0;
  for (const [f, list] of Object.entries(NEEDS_COPIES)) {
    const src = read18(f);
    const starts = new Set(testSpans(src).map((s) => s.start));
    if (!/process\.env\.S018_CLONES/.test(src)) errs.push(`${f} does not read S018_CLONES`);
    for (const x of list) {
      n++;
      if (!starts.has(x.at)) errs.push(`${f}:${x.at} is not a test( line`);
      if ((SUPERSEDED[f] || []).some((y) => y.at === x.at)) errs.push(`${f}:${x.at} is superseded or moved, not standing`);
      if (!x.name && (NEEDS_COPIES_LOOPS[f] || {}).at === x.at) errs.push(`${f}:${x.at} is a loop: name each case`);
    }
  }
  if (n !== NEEDS_COPIES_COUNT) errs.push(`NEEDS_COPIES lists ${n} tests, not ${NEEDS_COPIES_COUNT}`);
  // Every standing test of a file that reads S018_CLONES is listed, or reads no clone (named here with why).
  const NO_CLONE = { 'd3-ac40b-wait-count.test.mjs': [244] };
  for (const f of Object.keys(NEEDS_COPIES)) {
    for (const sp of testSpans(read18(f))) {
      const listed = NEEDS_COPIES[f].some((x) => x.at === sp.start);
      if (!listed && !(NO_CLONE[f] || []).includes(sp.start)) errs.push(`${f}:${sp.start} is a test of a file that reads the copies, and is neither in NEEDS_COPIES nor named as reading no clone`);
    }
  }
  for (const [f, { at, dir }] of Object.entries(NEEDS_COPIES_LOOPS)) {
    const d = path.join(HERE18, 'cases', dir);
    const need = fs.readdirSync(d).filter((x) => x.endsWith('.json')).map((x) => JSON.parse(fs.readFileSync(path.join(d, x), 'utf8')))
      .filter((c) => !c.scratch || Object.values(c.scratch).some((l) => l[0] && l[0].base)).map((c) => c.case).sort();
    const listed = NEEDS_COPIES[f].filter((x) => x.at === at).map((x) => x.case).sort();
    if (JSON.stringify(listed) !== JSON.stringify(need)) errs.push(`${f}:${at} lists ${JSON.stringify(listed)}, but the cases needing a clone are ${JSON.stringify(need)}`);
    for (const x of NEEDS_COPIES[f].filter((y) => y.at === at)) {
      const c = JSON.parse(fs.readFileSync(path.join(d, `${x.case}.json`), 'utf8'));
      if (!x.name.test(`AC40 ${c.case}: ${c.about}`)) errs.push(`${f}:${at}: the name pattern for ${x.case} does not match its test's name`);
      // every clone a case reads is one of the three copies, by its directory name
      for (const v of Object.values(c.clones || {})) if (!/^\(scratch/.test(v) && !REPO_COPIES.includes(v)) errs.push(`${x.case} reads a clone ${v}, not one of the three`);
      for (const l of Object.values(c.scratch || {})) if (l[0] && l[0].base && !REPO_COPIES.includes(l[0].base.clone)) errs.push(`${x.case}'s scratch starts from ${l[0].base.clone}, not one of the three`);
    }
  }
  const readme = read20('README.md');
  const m = /(\d+) standing tests that read the copies/.exec(readme);
  if (!m || Number(m[1]) !== NEEDS_COPIES_COUNT) errs.push(`README.md does not say "${NEEDS_COPIES_COUNT} standing tests that read the copies"`);
  assert.deepEqual(errs, []);
});

// specs/S-020.md:794 (item 1): the copies rule itself, on directories built here. Runs now, with no clone.
test('ledger: a missing, non-git or shallow copy of any of the three, or S018_CLONES unset, fails with a message naming the variable and each missing copy', () => {
  const errs = [];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's020-copies-'));
  const git = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };
  // an "origin" with two commits, and full clones of it under the three names
  const origin = path.join(tmp, 'origin');
  fs.mkdirSync(origin);
  git(origin, 'init', '-q', '-b', 'main');
  for (const i of [1, 2]) { fs.writeFileSync(path.join(origin, 'f'), String(i)); git(origin, 'add', 'f'); git(origin, '-c', 'user.name=t', '-c', 'user.email=t@t.invalid', 'commit', '-q', '-m', `c${i}`); }
  const full = path.join(tmp, 'full');
  fs.mkdirSync(full);
  for (const n of REPO_COPIES) spawnSync('git', ['clone', '-q', origin, path.join(full, n)]);
  const msg = (env) => { try { requireCopies(env); return null; } catch (e) { return e.message; } };
  if (msg({ S018_CLONES: full }) !== null) errs.push(`three full copies fail: ${msg({ S018_CLONES: full })}`);
  // unset
  const unset = msg({});
  if (!unset || !/S018_CLONES is not set/.test(unset) || !REPO_COPIES.every((n) => unset.includes(n))) errs.push(`unset: ${unset}`);
  // each one missing in turn, then a non-git directory, then a shallow clone
  for (const n of REPO_COPIES) {
    const d = path.join(tmp, `miss-${n}`);
    fs.mkdirSync(d);
    for (const o of REPO_COPIES) if (o !== n) spawnSync('git', ['clone', '-q', origin, path.join(d, o)]);
    const m1 = msg({ S018_CLONES: d });
    if (!m1 || !m1.includes(`S018_CLONES=${d}`) || !m1.includes(`${n} (absent`) || REPO_COPIES.some((o) => o !== n && m1.includes(`${o} (`))) errs.push(`${n} absent: ${m1}`);
    fs.mkdirSync(path.join(d, n));
    const m2 = msg({ S018_CLONES: d });
    if (!m2 || !m2.includes(`${n} (not a git repository`)) errs.push(`${n} not a git repository: ${m2}`);
    fs.rmSync(path.join(d, n), { recursive: true });
    spawnSync('git', ['clone', '-q', '--depth', '1', `file://${origin}`, path.join(d, n)]);
    const m3 = msg({ S018_CLONES: d });
    if (!m3 || !m3.includes(`${n} (a shallow clone`)) errs.push(`${n} shallow: ${m3}`);
  }
  // a copy with no origin/main
  const noOrigin = path.join(tmp, 'no-origin');
  fs.mkdirSync(noOrigin);
  for (const n of REPO_COPIES) spawnSync('git', ['clone', '-q', origin, path.join(noOrigin, n)]);
  git(path.join(noOrigin, 'Model-Lab'), 'remote', 'remove', 'origin');
  const m4 = msg({ S018_CLONES: noOrigin });
  if (!m4 || !m4.includes('Model-Lab (no origin/main')) errs.push(`no origin/main: ${m4}`);
  // the portfolio is not one of the three, and the three are exactly these
  if (JSON.stringify(REPO_COPIES) !== JSON.stringify(['Service-Desk', 'Personal-Org-Operating-Model', 'Model-Lab'])) errs.push(`COPIES is ${REPO_COPIES}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  assert.deepEqual(errs, []);
});
