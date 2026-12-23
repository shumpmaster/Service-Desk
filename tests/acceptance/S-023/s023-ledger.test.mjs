// S-023 locked check of S-023's own checks (item 9's table and runner, specs/S-023.md:85-90), in the form of S-020's
// s020-ledger.test.mjs. Check author, written from specs/S-023.md (frozen 2026-12-09 at draft 2) before any work
// exists. Stdlib only. No adapter: this runs now. It holds:
// 1. Each completed copy keeps its locked file's `case`, `kind`, `now`, `about` and `altered` notes, holds every
//    record the locked file holds, unchanged (but item 3's corrected environment), adds exactly the records its
//    item lists, each dated no later than the case's `now`, and changes `expect_waiting` only as items 1 and 5 say
//    (:71-81). The copies in cases/d3-j4 and cases/d2/from-d3 are the same, byte for byte; item 6's case has none.
// 2. Item 7's copy is S-020's test, line for line, but :53 (:83); S-023's d2-lib.mjs is S-020's, line for line, but
//    `view`'s one line (:84).
// 3. The loaders table names exactly the test files S-020's runner runs that load these case files, by search
//    (:90), and the runner, with the copies in place, hands each loader S-023's copy (:87).
// 4. README.md holds the line item 9 asks for and the sentence that settles d3-3 (:88).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { HERE23, TA, CASES, UNCHANGED, SUPERSEDED, LOADERS, LOADER_SEARCH, readLocked } from './s023-supersede.mjs';

const rd = (p) => fs.readFileSync(p, 'utf8');
const locked = (c) => JSON.parse(readLocked(c.locked));
const copied = (c) => JSON.parse(rd(path.join(HERE23, c.copy)));
const show = (x) => JSON.stringify(x);
const t = (s) => Date.parse(s);
const byId = (list, key) => new Map((list || []).map((x) => [String(x[key]), x]));

// What each item adds, per project entry (Service-Desk, the cases' one project).
const ADD = {
  1: { commits: ['984f4bc7', 'ba691710'], files: ['docs/gates/P-005/design-gate-1-case.md'] },
  2: { commits: ['3a78b9a1'] },
  3: { deployments: ['8002602958', '6921141774'], statuses: { 8002602958: ['waiting'], 6921141774: ['waiting'] } },
  4: { commits: ['8b6f2cdf', '2e68a77e'] },
  5: {},
};
const MISSING = 'S-020/cases/j4/S020-J4-sd-missing-card.json';

test('ledger: each completed copy keeps its case, holds every record of its locked file unchanged, and adds exactly the records its item lists, each dated no later than the case\'s now', () => {
  const errs = [];
  for (const c of CASES) {
    const a = locked(c), b = copied(c), w = `${c.copy} (item ${c.item}, ${c.spec})`;
    for (const k of ['case', 'kind', 'now', 'about', 'spec', 'note', 'sample_sources']) if (show(a[k]) !== show(b[k])) errs.push(`${w}: ${k} changed`);
    // altered: kept, with notes only added
    if (typeof a.altered === 'string' && !(typeof b.altered === 'string' && b.altered.startsWith(a.altered))) errs.push(`${w}: altered notes not kept`);
    if (Array.isArray(a.altered) && show(b.altered.slice(0, a.altered.length)) !== show(a.altered)) errs.push(`${w}: altered notes not kept`);
    if (a.altered === undefined && b.altered !== undefined) errs.push(`${w}: altered added to a case that had none`);
    for (const s of a.sources) if (!b.sources.some((x) => show(x) === show(s))) errs.push(`${w}: source ${show(s)} dropped`);
    const now = t(a.now);
    const [pa] = a.projects, [pb] = b.projects;
    if (a.projects.length !== 1 || b.projects.length !== 1) { errs.push(`${w}: not one project`); continue; }
    for (const k of Object.keys(pa)) {
      if (['files', 'commits', 'deployments', 'deployment_statuses', 'pending_deployments'].includes(k)) continue;
      if (show(pa[k]) !== show(pb[k])) errs.push(`${w}: ${k} changed`);
    }
    // files: every one kept as it is; the added ones are item 1's
    for (const [p, x] of Object.entries(pa.files)) if (pb.files[p] !== x) errs.push(`${w}: file ${p} changed or dropped`);
    const addedFiles = Object.keys(pb.files).filter((p) => !(p in pa.files));
    if (show(addedFiles) !== show(ADD[c.item].files || [])) errs.push(`${w}: files added ${show(addedFiles)}, not ${show(ADD[c.item].files || [])}`);
    for (const p of addedFiles) if (!b.sources.some((s) => s.path === p && s.commit === pb.main)) errs.push(`${w}: added file ${p} has no source at ${pb.main}`);
    // commits
    const ca = byId(pa.commits, 'sha'), cb = byId(pb.commits, 'sha');
    for (const [s, x] of ca) if (show(cb.get(s)) !== show(x)) errs.push(`${w}: commit ${s} changed or dropped`);
    const addedCommits = [...cb.keys()].filter((s) => !ca.has(s));
    if (show(addedCommits.map((s) => s.slice(0, 8))) !== show(ADD[c.item].commits || [])) errs.push(`${w}: commits added ${show(addedCommits)}, not ${show(ADD[c.item].commits || [])}`);
    for (const s of addedCommits) {
      const x = cb.get(s);
      if (!(t(x.commit.committer.date) <= now)) errs.push(`${w}: commit ${s} is dated after now`);
      if (!b.sources.some((y) => show(y).includes(s))) errs.push(`${w}: added commit ${s} is named in no source`);
      if (!x.files.every((f) => Object.keys(f).join() === 'filename,status')) errs.push(`${w}: commit ${s}'s files keep more than filename and status (README.md:46)`);
    }
    // deployments and their statuses (item 3)
    const da = byId(pa.deployments, 'id'), db = byId(pb.deployments, 'id');
    for (const [s, x] of da) if (show(db.get(s)) !== show(x)) errs.push(`${w}: deployment ${s} changed or dropped`);
    const addedDeps = [...db.keys()].filter((s) => !da.has(s));
    if (show(addedDeps) !== show(ADD[c.item].deployments || [])) errs.push(`${w}: deployments added ${show(addedDeps)}`);
    for (const s of addedDeps) if (!(t(db.get(s).created_at) <= now)) errs.push(`${w}: deployment ${s} is dated after now`);
    const want = ADD[c.item].statuses || {};
    if (show(Object.keys(pb.deployment_statuses || {}).sort()) !== show(Object.keys({ ...(pa.deployment_statuses || {}), ...want }).sort())) errs.push(`${w}: deployment_statuses keys ${show(Object.keys(pb.deployment_statuses || {}))}`);
    for (const [s, states] of Object.entries(want)) {
      const got = pb.deployment_statuses[s] || [];
      if (show(got.map((x) => x.state)) !== show(states)) errs.push(`${w}: deployment ${s}'s statuses are ${show(got.map((x) => x.state))}, not its first waiting status only`);
      for (const x of got) if (!(t(x.created_at) <= now) || x.deployment_url !== db.get(s).url) errs.push(`${w}: deployment ${s}'s status ${x.id} dated after now or of another deployment`);
    }
    // pending_deployments: unchanged but item 3's environment for run 37686411421 (:79)
    if (c.item === 3) {
      const pda = pa.pending_deployments, pdb = pb.pending_deployments;
      if (show(pda['45202613953']) !== show(pdb['45202613953'])) errs.push(`${w}: pending_deployments of 45202613953 changed`);
      const x = JSON.parse(show(pda['37686411421'])), y = pdb['37686411421'];
      if (y[0].environment.name !== 'preview' || x[0].environment.name !== 'production') errs.push(`${w}: run 37686411421's environment is ${y[0].environment.name}, not corrected to preview`);
      x[0].environment = y[0].environment;
      if (show(x) !== show(y)) errs.push(`${w}: pending_deployments of 37686411421 changed beyond its environment`);
      if (db.get('6921141774').environment !== y[0].environment.name) errs.push(`${w}: run 37686411421's environment is not its deployment's`);
      if (b.altered.length !== a.altered.length + 2) errs.push(`${w}: item 3's two alterations are not noted under altered`);
    } else if (show(pa.pending_deployments) !== show(pb.pending_deployments)) errs.push(`${w}: pending_deployments changed`);
    // item 2's status file history and earlier version, in -missing-card.json only (:74)
    const extra = Object.keys(pb).filter((k) => !(k in pa));
    if (c.locked === MISSING) {
      if (show(extra) !== show(['file_history', 'files_at'])) errs.push(`${w}: project fields added ${show(extra)}, not file_history and files_at`);
      const h = (pb.file_history || {})['status/P-004.toml'] || [];
      if (!h.length || !h[0].sha.startsWith('2a09981a')) errs.push(`${w}: status/P-004.toml's history does not start at 2a09981a, the last commit to change it before ${pb.main.slice(0, 8)}`);
      for (const x of h) if (!(t(x.commit.committer.date) <= now)) errs.push(`${w}: history commit ${x.sha} dated after now`);
      const first = (cb.get(h[0] && h[0].sha) || {}).parents;
      const parent = first && first[0].sha;
      const v = ((pb.files_at || {})[parent] || {})['status/P-004.toml'];
      if (!parent || !parent.startsWith('a6c41854') || typeof v !== 'string') errs.push(`${w}: no version of status/P-004.toml at 2a09981a's first parent a6c41854`);
      else if (!/^state = "dispatched"$/m.test(v) || /^(gate|card) =/m.test(v)) errs.push(`${w}: the version at a6c41854 is not \`state = "dispatched"\` with no gate or card`);
      if (!/2a09981a's `files` still lists queue\/P-004-dor-fail-1\.md as added|2a09981a, as GitHub gives it, still lists\s+queue\/P-004-dor-fail-1\.md as added/.test(b.altered)) errs.push(`${w}: altered does not note 2a09981a's files listing queue/P-004-dor-fail-1.md`);
    } else if (extra.length) errs.push(`${w}: project fields added ${show(extra)}`);
    // expect_waiting: unchanged, but item 1's one added entry and item 5's narrowed due_choice
    const ea = a.expect_waiting, eb = b.expect_waiting;
    if (c.item === 1) {
      if (show(eb.slice(0, ea.length)) !== show(ea) || eb.length !== ea.length + 1) errs.push(`${w}: expect_waiting is not the locked one with one entry added`);
      const x = eb[eb.length - 1];
      if (!x || show(x.match) !== show({ id: 'P-005-dor-2' }) || x.present !== true || show(x.fields) !== show({ due_at: { instant: '2026-11-13T05:36:25Z' } }) || !/AC1's gate rule/.test(x.why)) errs.push(`${w}: the added entry is not item 1's: ${show(x)}`);
    } else if (c.item === 5) {
      const qs = ['question:P-005-s012-pr-counted', 'question:P-005-s012-pr-return'];
      if (ea.length !== eb.length) errs.push(`${w}: expect_waiting's length changed`);
      ea.forEach((x, i) => {
        const y = eb[i];
        if (!qs.includes(x.match.id)) { if (show(x) !== show(y)) errs.push(`${w}: ${show(x.match)} changed`); return; }
        const z = { ...y, due_choice: x.due_choice, why: x.why };
        if (show(z) !== show(x) || show(y.due_choice) !== show(['2026-11-16T00:38:17Z']) || !/AC1's question rule/.test(y.why)) errs.push(`${w}: ${x.match.id} is not narrowed to 99560d9e's 00:38:17Z with AC1's question rule`);
      });
    } else if (show(ea) !== show(eb)) errs.push(`${w}: expect_waiting changed`);
  }
  // the two copies of items 3 to 5 are the same, as their locked files are
  for (const c of CASES.filter((x) => x.locked.includes('/d3-j4/'))) {
    const twin = CASES.find((x) => x.locked === c.locked.replace('/d3-j4/', '/d2/from-d3/'));
    if (!twin) { errs.push(`${c.copy}: no from-d3 copy`); continue; }
    if (readLocked(c.locked) !== readLocked(twin.locked)) errs.push(`${c.locked}: the locked pair differ`);
    if (rd(path.join(HERE23, c.copy)) !== rd(path.join(HERE23, twin.copy))) errs.push(`${c.copy} and ${twin.copy} differ`);
  }
  if (CASES.length !== 11) errs.push(`CASES names ${CASES.length} files, not eleven`);
  for (const u of UNCHANGED) if (CASES.some((c) => c.locked === u.locked)) errs.push(`${u.locked} (item 6) has a copy`);
  // every file under cases/ is a copy CASES names, or one of the two samples s023-waiting-since.test.mjs reads, which are new
  const NEW = ['cases/waiting-since/S023-J4-waiting-since-sample.json', 'cases/waiting-since/service-desk-452.json'];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(HERE23, path.join(d, e.name))]));
  const onDisk = walk(path.join(HERE23, 'cases')).sort();
  if (show(onDisk) !== show([...CASES.map((c) => c.copy), ...NEW].sort())) errs.push(`cases/ holds ${show(onDisk)}`);
  assert.deepEqual(errs, []);
});

test('ledger: item 7\'s copy is S-020\'s test :45-55 with only :53 changed, and S-023\'s d2-lib.mjs is S-020\'s but `view`\'s one line', () => {
  const errs = [];
  const s20 = rd(path.join(TA, 'S-020', 's020-d2-ac9-14-16-54-home.test.mjs')).split('\n');
  const [x] = SUPERSEDED['s020-d2-ac9-14-16-54-home.test.mjs'];
  if (!/^test\(/.test(s20[x.at - 1])) errs.push(`S-020's :${x.at} is not a test( line`);
  if (s20[x.line - 1] !== "  const quiet = flat(r.text).match(/Nothing waits on you in ([^\\n.]*)/);") errs.push(`S-020's :${x.line} is not the capture item 7 names`);
  const NEW = "  const quiet = r.text.match(/Nothing waits on you in (.*?)(?=\\s*(?:Checking |Can[’']t read|\\.|\\n|$))/);";
  const want = [...s20.slice(9, 31), ...s20.slice(x.at - 1, x.line - 1), NEW, ...s20.slice(x.line, 55)];
  const mine = rd(path.join(HERE23, x.by)).split('\n');
  const at = mine.indexOf('// ---- copied from tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs ----');
  const body = mine.slice(at + 1);
  if (body[body.length - 1] === '') body.pop();
  if (at < 0 || show(body) !== show(want)) errs.push(`${x.by} is not S-020's lines 10-31 and 45-55 with :53 changed`);
  if (s20[54] !== '});') errs.push('S-020\'s test does not end at :55');
  // the new capture: a correct page passes, with or without the full stop; a page whose quiet line names the unread project fails
  const re = new RegExp(NEW.slice(NEW.indexOf('/') + 1, NEW.lastIndexOf('/')));
  const cap = (s) => (s.match(re) || [])[1];
  if (cap('Nothing waits on you in operating model, Model-Lab\nChecking portfolio…') !== 'operating model, Model-Lab') errs.push('no full stop: the capture runs on');
  if (cap('Nothing waits on you in operating model, Model-Lab.\nChecking portfolio…') !== 'operating model, Model-Lab') errs.push('a full stop: the capture runs on');
  if (cap('Nothing waits on you in Model-Lab Checking portfolio…') !== 'Model-Lab') errs.push('flattened: the capture runs into Checking');
  if (cap('Nothing waits on you in Model-Lab, portfolio') !== 'Model-Lab, portfolio') errs.push('a quiet line naming the unread project is not captured whole');
  // d2-lib.mjs
  const a = rd(path.join(TA, 'S-020', 'd2-lib.mjs')).split('\n');
  const b = rd(path.join(HERE23, 'd2-lib.mjs')).split('\n');
  const m = b.indexOf('// ---- tests/acceptance/S-020/d2-lib.mjs ----');
  const rest = b.slice(m + 1);
  const diffs = rest.map((l, i) => (l === a[i] ? null : i)).filter((i) => i !== null);
  if (m < 0 || rest.length !== a.length || diffs.length !== 1) errs.push(`d2-lib.mjs differs from S-020's in ${diffs.length} lines`);
  else if (a[diffs[0]] !== "  for (const k of ['address', 'do', 'device', 'feed', 'next_reads']) if (place[k] !== undefined) c[k] = place[k];"
    || rest[diffs[0]] !== "  for (const k of ['address', 'do', 'device', 'feed', 'next_reads', 'opened_at']) if (place[k] !== undefined) c[k] = place[k];") errs.push(`d2-lib.mjs's changed line is not view's: ${rest[diffs[0]]}`);
  assert.deepEqual(errs, []);
});

test('ledger: the loaders table names exactly the test files S-020\'s runner runs that load these case files (by search), and with the copies in place every loader reads S-023\'s copy', () => {
  const errs = [];
  const files = [
    ...fs.readdirSync(path.join(TA, 'S-018')).filter((f) => f.endsWith('.test.mjs') && f !== 'd3-ac41-unseen-count.test.mjs').map((f) => `S-018/${f}`),
    ...fs.readdirSync(path.join(TA, 'S-020')).filter((f) => f.endsWith('.test.mjs')),
  ];
  const found = files.filter((f) => {
    const src = rd(path.join(TA, f.startsWith('S-018/') ? f : `S-020/${f}`));
    return LOADER_SEARCH.some((re) => re.test(src));
  }).sort();
  if (show(found) !== show(Object.keys(LOADERS).sort())) errs.push(`by search the loaders are ${show(found)}; LOADERS names ${show(Object.keys(LOADERS).sort())}`);
  for (const [f, x] of Object.entries(LOADERS)) for (const u of x.uses) if (!CASES.some((c) => c.locked === u)) errs.push(`${f}: uses ${u}, not a file of CASES`);
  // the spec's list at ab609184 (:90), each named
  for (const f of ['s020-j4-waiting', 's020-ac57-card', 's020-ac63-shared-code', 's020-d2-ac12-13-53-56-words', 's020-d2-j17-not-recorded', 's020-j13-addresses', 's020-j5-alerts', 's020-j6-actions']) if (!LOADERS[`${f}.test.mjs`]) errs.push(`${f} is not in LOADERS`);
  // with the copies in place (as run.cjs installs them), each way of loading reads the copy
  const probe = `
    const sup = await import(${show(pathToFileURL(path.join(HERE23, 's023-supersede.mjs')).href)});
    sup.redirectCaseReads();
    const s18 = await import(${show(pathToFileURL(path.join(TA, 'S-018', 's018-lib.mjs')).href)});
    const s20 = await import(${show(pathToFileURL(path.join(TA, 'S-020', 's020-lib.mjs')).href)});
    const d2 = await import(${show(pathToFileURL(path.join(HERE23, 'd2-lib.mjs')).href)});
    const d3 = await import(${show(pathToFileURL(path.join(TA, 'S-020', 'd3-lib.mjs')).href)});
    const out = {};
    for (const { file, data } of s18.loadCases('d3-j4')) out[file] = data;
    for (const { file, data } of s20.loadCases20('j4')) out[file] = data;
    for (const n of ['S018-D3-J4-deploy-waiting', 'S018-D3-J4-sd-2026-11-12-failure', 'S018-D3-J4-sd-2026-11-17']) { const x = d2.loadD2('from-d3/' + n); out[x.file] = x.data; }
    const e = d2.loadD2('../../../S-020/cases/j4/S020-J4-sd-merge-by-hand');
    out.explicit = e.data;
    out.byName = d3.caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17');
    out.async = JSON.parse(await (await import('node:fs')).promises.readFile(${show(path.join(TA, 'S-020/cases/j4/S020-J4-sd-missing-card.json'))}, 'utf8'));
    process.stdout.write(JSON.stringify(out));`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', probe], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) errs.push(`the probe failed: ${r.stderr.slice(-800)}`);
  else {
    const out = JSON.parse(r.stdout);
    for (const c of CASES) {
      const key = path.join('tests/acceptance', c.locked);
      if (show(out[key]) !== show(copied(c))) errs.push(`${key}: its loader does not read S-023's copy`);
    }
    if (show(out.explicit) !== show(copied(CASES[0]))) errs.push('an explicit path to S-020\'s case does not read the copy');
    if (show(out.byName) !== show(copied(CASES.find((c) => c.locked === 'S-018/cases/d3-j4/S018-D3-J4-sd-2026-11-17.json')))) errs.push('caseByName does not read the copy');
    if (show(out.async) !== show(copied(CASES.find((c) => c.locked === MISSING)))) errs.push('fs.promises.readFile does not read the copy');
    // a case file no item changes is read as it is
    if (show(out['tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-po-q033-open.json']) !== show(JSON.parse(readLocked(UNCHANGED[0].locked)))) errs.push('item 6\'s case is not read as it is');
  }
  // the runner installs the copies before any test file loads, registers S-020's hooks before S-023's, and runs
  // S-018's standing files, S-020's and S-023's
  const run = rd(path.join(HERE23, 'run.cjs'));
  const i20 = run.indexOf("register('../S-020/s020-hooks.mjs'"), i23 = run.indexOf("register('./s023-hooks.mjs'"), iRed = run.indexOf('redirectCaseReads();'), iLoad = run.indexOf('for (const f of standing)');
  if (!(i20 >= 0 && i23 > i20 && iRed > i23 && iLoad > iRed)) errs.push('run.cjs does not register S-020\'s hooks, then S-023\'s, then install the copies before loading the tests');
  if (!/MOVED_FILES/.test(run)) errs.push('run.cjs does not leave out the files S-020 moves');
  assert.deepEqual(errs, []);
});

test('ledger: README.md holds item 9\'s line and the sentence that settles d3-3', () => {
  const readme = rd(path.join(HERE23, 'README.md')).replace(/\*\*/g, '').replace(/\s+/g, ' ').toLowerCase();
  const errs = [];
  for (const s of [
    "a J4 case's read holds the record behind every listed entry's `due_at` by S-023 AC1 and AC2, the history and earlier version of a missing card's status file and every hold card's adding commit among them",
    "J4's `due_at` for a question is the main-line commit holding its file (S-023 AC1), and AC40's start stays its pull request's `created_at`",
  ]) if (!readme.includes(s.toLowerCase())) errs.push(`README.md does not say: ${s}`);
  assert.deepEqual(errs, []);
});
