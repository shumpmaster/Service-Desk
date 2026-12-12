// S-024 locked check of S-024's own checks: the audit and the guard against another list made from a count
// (specs/S-024.md item 10, :161-193), and items 8 and 11's copy, table and runner. Check author, written from
// specs/S-024.md (frozen 2026-12-12 at draft 3) before any work exists. Stdlib only. No adapter: this runs now. It
// needs the three full clones under S018_CLONES, as the Build gate already requires (S-020:794), and fails without
// them; it never skips. It holds:
// 1. The audit: for every case the runner hands a test, every entry J4's rules list from its read has its record in
//    the read, main's first-parent line told in the clone (s024-audit.mjs). And, read as S-023's runner hands the
//    cases, the audit finds the gaps S-024 closes, in the files S-024 copies and no other.
// 2. Each copy holds every record of its source unchanged, adds exactly the records its item lists, each dated no later
//    than its case's `now` (item 3's run as altered, item 7's deployments cut to their first `waiting` status), changes
//    its expectations and `about` only as the preamble's list says, and keeps its `altered` notes; an `altered` field
//    is created only by items 3 to 7. Each d3-j4 copy and its from-d3 copy are the same, byte for byte.
// 3. S-024's d3-lib.mjs is S-020's, line for line, but S-020's :294 and the helper after `projectAt` (item 8).
// 4. The table names every copy with its spec line; the loaders found by search are exactly LOADERS; with the copies in
//    place every way of loading reads S-024's copy, S-023's copies are read as they are, and the runner loads
//    s023-supersede.mjs before installing S-024's redirect.
// 5. README.md holds the sentences items 9 and 11 ask for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { HERE24, TA, CASES, D3LIB, LOADERS, LOADER_SEARCH, SEARCH_FILES, codeLines, readOwn } from './s024-supersede.mjs';
import { CASES as CASES23 } from '../S-023/s023-supersede.mjs';
import { handedReads, auditRead } from './s024-audit.mjs';
import { requireCopies } from '../S-020/s020-supersede.mjs';

const show = (x) => JSON.stringify(x);
const t = (s) => Date.parse(s);
const src = (c) => JSON.parse(readOwn(c.from));
const cp = (c) => JSON.parse(readOwn(`S-024/${c.copy}`));
const READ = '2026-12-12';
const name = (c) => path.basename(c.locked, '.json');

test('ledger: the audit: every entry J4\'s rules list from every read the runner hands a test has its record in the read, main\'s first-parent line told in the clones (item 10)', () => {
  requireCopies();
  const after = handedReads().flatMap((r) => auditRead(r));
  assert.deepEqual(after, []);
});

test('ledger: read as S-023\'s runner hands the cases, the audit finds the gaps S-024 closes, in the files S-024 copies and the reads built from them, and nowhere else (item 10, :337)', () => {
  requireCopies();
  const before = handedReads({ withS024: false }).map((r) => ({ r, errs: auditRead(r) })).filter((x) => x.errs.length);
  const copied = new Set(CASES.map((c) => c.locked));
  const errs = [];
  for (const { r, errs: e } of before) {
    // a read built at test time from a copied case (records_from, reads_from, fifth_from) counts as that case's
    if (!copied.has(r.file) && !copied.has(r.fromFile)) errs.push(`${r.label}: short as S-023's runner hands it, but S-024 makes no copy of it: ${e.join('; ')}`);
  }
  // each item's files are found short before
  const shortFiles = new Set(before.filter((x) => !x.r.built).map((x) => x.r.file));
  for (const c of CASES) if (c.item !== 2 && !shortFiles.has(c.locked)) errs.push(`${c.locked} (item ${c.item}) is not found short before its copy`);
  if (!before.some((x) => x.r.file === 'S-020/cases/ac62/S020-AC62-five.json')) errs.push('AC62\'s built reads are not found short before item 1\'s copies');
  assert.deepEqual(errs, []);
});

// ---- 2. the copies ----
// What each copy adds, by locked file: commits (first 8 of each sha, in order), runs, deployments; and fields of the
// project entry it adds.
const ADD = {};
const add = (pred, x) => { for (const c of CASES.filter(pred)) ADD[c.locked] = { ...(ADD[c.locked] || {}), ...x }; };
const RUN1 = { 'S018-D3-J4-sd-2026-11-13': 43447486559, 'S018-D3-J4-sd-2026-11-17': 43795053025, 'S018-D3-J4-sd-2026-11-17-answered': 44094522111, 'S018-D3-J4-sd-2026-11-18-answered': 44314129475 };
add((c) => c.item === 1, {});
for (const c of CASES.filter((x) => x.item === 1)) ADD[c.locked] = { runs: [RUN1[name(c)]] };
add((c) => c.item === 2, {});
add((c) => c.item === 3, { commits: ['3a78b9a1', '3c9acc2a'], runs: [43242825939] });
add((c) => c.item === 4, { commits: ['3a78b9a1', '884ce48d', '50e6892c'], runs: [47012580532] });
ADD['S-018/cases/d3-j4/S018-D3-J4-sd-handover-sample.json'].commits = ['3a78b9a1', '884ce48d', '50e6892c', '339f2c98'];
add((c) => c.item === 5, { fields: ['file_history', 'files_at'] });
add((c) => c.item === 6, { commits: ['ffbefc49'] });
ADD['S-018/cases/d2/S018-D2-at-work.json'] = { deployments: [7473470006], statuses: { 7473470006: 21107852232 } };
ADD['S-018/cases/d3-j6/S018-D3-J6-approve-past-30-days.json'] = { deployments: [8002602958], statuses: { 8002602958: 22938675844 } };
add((c) => c.item === 12, { commits: ['763f2a6f', 'bc3aa8b0', '1fbd30b1', '9c6b1be1', '81dee470'], fields: ['files_at'] });
const CREATES_ALTERED = new Set([3, 4, 5, 6, 7]); // item 12 creates none (round 2, N11), so it is not allowed one
const EXPECT_KEYS = ['expect_waiting', 'expect_sent', 'expect_sent_not', 'expect'];

function expectErrs(c, a, b, w) {
  const errs = [];
  const n = name(c);
  for (const k of EXPECT_KEYS) {
    if (!(k in a) && !(k in b)) continue;
    let want = a[k];
    if (k === 'expect_waiting' && c.item === 1) {
      const x = b[k][b[k].length - 1];
      if (show(x && x.match) !== show({ kind: 'hold' }) || x.present !== false || !/S-020:708/.test(x.why) || !x.why.includes(String(RUN1[n])) || Object.keys(x).join() !== 'match,present,why') errs.push(`${w}: item 1's entry is not { kind: hold } present: false naming S-020:708 and run ${RUN1[n]}: ${show(x)}`);
      want = [...a[k], x];
    }
    if (k === 'expect_waiting' && c.item === 3) {
      const [x, y] = b[k].slice(-2);
      if (show(x && [x.match, x.present, x.fields]) !== show([{ id: 'ci-hold-36132341d06c' }, true, { kind: 'hold', due_at: { instant: '2026-11-11T21:44:33Z' } }]) || !/S-023:49/.test(x.why) || !/S-020:708/.test(x.why)) errs.push(`${w}: item 3's hold entry is not as listed: ${show(x)}`);
      if (show(y && [y.match, y.present, y.fields]) !== show([{ id: 'question:P-003-baseline-proof' }, true, { kind: 'question', due_at: { instant: '2026-11-12T03:46:03Z' } }]) || !/S-023:46/.test(y.why)) errs.push(`${w}: item 3's question entry is not as listed: ${show(y)}`);
      want = [...a[k], x, y];
    }
    if (k === 'expect_waiting' && n === 'S018-D3-J4-sd-main') {
      const [x, y, z] = b[k].slice(-3);
      if (show(x && [x.match, x.present, x.fields]) !== show([{ id: 'ci-hold-821406df0efa' }, true, { kind: 'hold', due_at: { instant: '2026-12-02T09:15:39Z' } }])) errs.push(`${w}: item 4's ci-hold-821406df0efa entry is not as listed: ${show(x)}`);
      if (show([y && y.match, y && y.present, y && y.fields, z && z.match, z && z.present, z && z.fields]) !== show([{ id: 'ci-hold-36132341d06c' }, false, undefined, { id: 'ci-hold-5c01bb4f4ce3' }, false, undefined])) errs.push(`${w}: item 4's two older hold cards are not present: false`);
      for (const e of [x, y, z]) if (!e || !/S-023 AC1, AC3|S-023 AC1 and AC3/.test(e.why) || !/S-020:708/.test(e.why)) errs.push(`${w}: an item 4 entry's why does not name S-023 AC1, AC3 and S-020:708`);
      want = [...a[k], x, y, z];
    }
    if (k === 'expect_waiting' && n === 'S018-D3-J4-sd-handover-sample') {
      want = JSON.parse(show(a[k]));
      const e = want.find((x) => show(x.match) === show({ id: 'handover:session_01QBwHGLXS412hMNmKSFwwvb' }));
      if (!e) errs.push(`${w}: no handover entry`); else e.fields.due_at = { instant: '2026-11-29T18:49:50Z' };
    }
    if (c.item === 2 && k === 'expect_sent') want = a[k].filter((x) => x.id !== 'ci-hold-36132341d06c');
    if (c.item === 2 && k === 'expect_sent_not') {
      const x = b[k][b[k].length - 1];
      if (Object.keys(x || {}).join() !== 'kind,id,why' || x.kind !== 'hold' || x.id !== 'ci-hold-36132341d06c' || !/43795053025/.test(x.why) || !/S-020:708/.test(x.why) || !/real runs/.test(x.why)) errs.push(`${w}: the moved entry is not { kind: hold, id: ci-hold-36132341d06c, why } naming the run, S-020:708 and the owner's answer: ${show(x)}`);
      want = [...a[k], x];
    }
    if (c.item === 2 && k === 'expect_sent' && (a[k].length !== 6 || b[k].length !== 5)) errs.push(`${w}: expect_sent does not keep its other five entries`);
    if (c.item === 12 && k === 'expect') {
      want = JSON.parse(show(a[k]));
      const i = want.findIndex((x) => show(x.match) === show({ kind: 'other', source_path: 'specs/S-009.md' }));
      const y = b[k][i];
      if (i < 0 || !y || /76c6e0f1/.test(y.why) || !/1fbd30b1/.test(y.why) || !/2026-11-13T23:26:04Z/.test(y.why) || !/S-022 AC9/.test(y.why)) errs.push(`${w}: the specs/S-009.md entry's why does not name 1fbd30b1 (S-022 AC9) in place of 76c6e0f1`);
      else if (y.why.replace(/\(1fbd30b1[^)]*AC9; "A spec is frozen"\)/, '(76c6e0f1, "A spec is frozen")') !== want[i].why) errs.push(`${w}: the specs/S-009.md entry's why changes more than its commit`);
      else want[i].why = y.why;
    }
    if (show(b[k]) !== show(want)) errs.push(`${w}: ${k} changes beyond the preamble's list`);
  }
  return errs;
}

test('ledger: each copy holds every record of its source unchanged, adds exactly the records its item lists, each dated no later than its case\'s now, changes its expectations and about only as listed, and keeps its altered notes (items 1 to 7 and 12)', () => {
  const errs = [];
  for (const c of CASES) {
    const a = src(c), b = cp(c), w = `${c.copy} (item ${c.item}, ${c.spec})`;
    const x = ADD[c.locked] || {};
    const now = t(a.now || (a.case && a.now));
    // top-level fields
    const topA = Object.keys(a).filter((k) => !['sources', 'altered', 'projects', 'about', ...EXPECT_KEYS].includes(k));
    for (const k of topA) if (show(a[k]) !== show(b[k])) errs.push(`${w}: ${k} changed`);
    const extraTop = Object.keys(b).filter((k) => !(k in a));
    if (extraTop.some((k) => k !== 'altered')) errs.push(`${w}: fields added ${show(extraTop)}`);
    // about: unchanged but item 12's correction
    if (c.item === 12) {
      const want = a.about.replace('specs/S-009.md (added 23256968, frozen 76c6e0f1)', 'specs/S-009.md (added by 763f2a6f and frozen by 1fbd30b1 on main\'s first-parent line; on its branch, 23256968 and 76c6e0f1)');
      if (want === a.about || b.about !== want) errs.push(`${w}: about is not corrected as item 12 says`);
    } else if (a.about !== b.about) errs.push(`${w}: about changed`);
    // altered: kept; created only by items 3 to 7
    if (a.altered === undefined) {
      if (b.altered !== undefined && !CREATES_ALTERED.has(c.item)) errs.push(`${w}: altered created by item ${c.item}`);
      if (b.altered !== undefined && !(Array.isArray(b.altered) && b.altered.length === 1 && /^S-024 \(specs\/S-024\.md:\d+/.test(b.altered[0]))) errs.push(`${w}: the altered field created is not one S-024 note`);
    } else if (typeof a.altered === 'string') {
      if (!(typeof b.altered === 'string' && b.altered.startsWith(a.altered))) errs.push(`${w}: altered notes not kept`);
    } else if (show(b.altered.slice(0, a.altered.length)) !== show(a.altered)) errs.push(`${w}: altered notes not kept`);
    const notes = typeof b.altered === 'string' ? (a.altered === b.altered ? [] : [b.altered.slice(a.altered.length).trim()]) : (b.altered || []).slice((a.altered || []).length).map((y) => (typeof y === 'string' ? y : y.note));
    const wantNote = [3, 4, 5, 6, 7].includes(c.item) && !(c.item === 4 && name(c) !== 'S018-D3-J4-sd-handover-sample');
    if (notes.length !== (wantNote ? 1 : 0) || notes.some((y) => !/S-024 \(specs\/S-024\.md:\d+/.test(y))) errs.push(`${w}: ${notes.length} S-024 altered notes, not ${wantNote ? 1 : 0}`);
    // expectations
    errs.push(...expectErrs(c, a, b, w));
    // sources: kept, with exactly one per added object
    if (!Array.isArray(a.sources)) {
      if (show(a.sources) !== show(b.sources)) errs.push(`${w}: sources changed`);
      if (c.item !== 2) errs.push(`${w}: its sources are not a list`);
      continue;
    }
    if (show(b.sources.slice(0, a.sources.length)) !== show(a.sources)) errs.push(`${w}: sources not kept`);
    const added = b.sources.slice(a.sources.length);
    for (const s of added) if (s.repo !== 'shumpmaster/Service-Desk' || !/^GET \/repos\/shumpmaster\/Service-Desk\//.test(s.object) || s.read !== READ) errs.push(`${w}: source ${show(s)} is not a GitHub object read on ${READ}`);
    // the project entry
    const [pa] = a.projects, [pb] = b.projects;
    if (a.projects.length !== 1 || b.projects.length !== 1) { errs.push(`${w}: not one project`); continue; }
    const recordKeys = ['commits', 'runs', 'deployments', 'deployment_statuses', 'file_history', 'files_at'];
    for (const k of Object.keys(pa)) if (!recordKeys.includes(k) && show(pa[k]) !== show(pb[k])) errs.push(`${w}: ${k} changed`);
    const newKeys = Object.keys(pb).filter((k) => !(k in pa));
    if (show(newKeys) !== show(x.fields || [])) errs.push(`${w}: project fields added ${show(newKeys)}, not ${show(x.fields || [])}`);
    const objs = [];
    // commits
    if (show(pb.commits.slice(0, pa.commits.length)) !== show(pa.commits)) errs.push(`${w}: commits not kept`);
    const ac = pb.commits.slice(pa.commits.length);
    if (show(ac.map((y) => y.sha.slice(0, 8))) !== show(x.commits || [])) errs.push(`${w}: commits added ${show(ac.map((y) => y.sha.slice(0, 8)))}, not ${show(x.commits || [])}`);
    for (const y of ac) {
      objs.push(`commits/${y.sha}`);
      if (!(t(y.commit.committer.date) <= now)) errs.push(`${w}: commit ${y.sha} is dated after now`);
      if (!y.files.every((f) => Object.keys(f).join() === 'filename,status')) errs.push(`${w}: commit ${y.sha}'s files keep more than filename and status (README.md:46)`);
    }
    // runs
    if (show(pb.runs.slice(0, pa.runs.length)) !== show(pa.runs)) errs.push(`${w}: runs not kept`);
    const ar = pb.runs.slice(pa.runs.length);
    if (show(ar.map((y) => y.id)) !== show(x.runs || [])) errs.push(`${w}: runs added ${show(ar.map((y) => y.id))}, not ${show(x.runs || [])}`);
    for (const y of ar) {
      objs.push(`actions/runs/${y.id}`);
      if (!(t(y.created_at) <= now && t(y.updated_at) <= now)) errs.push(`${w}: run ${y.id} is dated after now`);
      if (y.run_attempt !== 1 || y.path !== '.github/workflows/governance.yml' || y.head_sha !== pb.main) errs.push(`${w}: run ${y.id} is not the head's governance run, attempt 1`);
      if ('repository' in y || 'head_repository' in y) errs.push(`${w}: run ${y.id} keeps the repository objects S-018's README leaves out`);
      if (y.id === 43242825939) {
        if (y.status !== 'in_progress' || y.conclusion !== null || y.updated_at !== y.run_started_at || y.updated_at !== '2026-11-12T14:58:50Z') errs.push(`${w}: run 43242825939 is not altered to its state at now`);
        const al = Array.isArray(b.altered) ? b.altered.join(' ') : String(b.altered);
        if (!/"completed"/.test(al) || !/"success"/.test(al) || !/2026-11-12T15:04:28Z/.test(al)) errs.push(`${w}: altered does not name run 43242825939's three real values`);
      } else if (y.status !== 'completed' || !['success', 'failure'].includes(y.conclusion)) errs.push(`${w}: run ${y.id} is not as GitHub gives it`);
    }
    // deployments and their statuses (item 7)
    if (show(pb.deployments.slice(0, pa.deployments.length)) !== show(pa.deployments)) errs.push(`${w}: deployments not kept`);
    const ad = pb.deployments.slice(pa.deployments.length);
    if (show(ad.map((y) => y.id)) !== show(x.deployments || [])) errs.push(`${w}: deployments added ${show(ad.map((y) => y.id))}`);
    for (const [k, v] of Object.entries(pa.deployment_statuses || {})) if (show(pb.deployment_statuses[k]) !== show(v)) errs.push(`${w}: deployment_statuses ${k} changed`);
    const sk = Object.keys(pb.deployment_statuses || {}).filter((k) => !(k in (pa.deployment_statuses || {})));
    if (show(sk) !== show(Object.keys(x.statuses || {}))) errs.push(`${w}: deployment_statuses added ${show(sk)}`);
    for (const y of ad) {
      objs.push(`deployments/${y.id}`, `deployments/${y.id}/statuses`);
      if (!(t(y.created_at) <= now)) errs.push(`${w}: deployment ${y.id} is dated after now`);
      const st = pb.deployment_statuses[String(y.id)] || [];
      if (st.length !== 1 || st[0].id !== x.statuses[y.id] || st[0].state !== 'waiting' || !(t(st[0].created_at) <= now) || st[0].deployment_url !== y.url) errs.push(`${w}: deployment ${y.id}'s statuses are not its first waiting status only`);
    }
    // item 5: the status file's history and its version at the first parent
    if (c.item === 5) {
      const h = pb.file_history['status/P-004.toml'] || [];
      if (show(Object.keys(pb.file_history)) !== show(['status/P-004.toml']) || show(h.map((y) => y.sha.slice(0, 8))) !== show(['2a09981a', '7f62d93c', '51633938'])) errs.push(`${w}: file_history is not GitHub's list for status/P-004.toml, 2a09981a, 7f62d93c, 51633938`);
      for (const y of h) if ('files' in y || !(t(y.commit.committer.date) <= now)) errs.push(`${w}: history commit ${y.sha} holds files or is dated after now`);
      const par = h[0] && h[0].parents[0].sha;
      const v = ((pb.files_at || {})[par] || {})['status/P-004.toml'];
      if (show(Object.keys(pb.files_at)) !== show([par]) || !par.startsWith('a6c41854') || typeof v !== 'string' || !/^state = "dispatched"$/m.test(v) || /^(gate|card) =/m.test(v)) errs.push(`${w}: files_at is not status/P-004.toml at a6c41854, state "dispatched", no gate or card`);
      objs.push(`commits?sha=${pb.main}&path=status/P-004.toml`, `contents/status/P-004.toml?ref=${par}`);
      if (pb.commits.some((y) => h.some((z) => z.sha === y.sha) && !pa.commits.some((z) => z.sha === y.sha))) errs.push(`${w}: a history commit was put in commits`);
    }
    // item 12: specs/S-009.md at each first-parent commit that changed it
    if (c.item === 12) {
      const want = ac.slice(0, 3).map((y) => y.sha);
      if (show(Object.keys(pb.files_at)) !== show(want)) errs.push(`${w}: files_at is not specs/S-009.md at 763f2a6f, bc3aa8b0 and 1fbd30b1`);
      const l3 = want.map((s) => ((pb.files_at[s] || {})['specs/S-009.md'] || '').split('\n')[2] || '');
      if (!l3[0].startsWith('status: draft') || !l3[1].startsWith('status: draft') || !l3[2].startsWith('status: frozen   frozen_at: 2026-11-13')) errs.push(`${w}: line 3 at the three commits is not draft, draft, frozen`);
      if ((pb.files_at[want[2]] || {})['specs/S-009.md'] !== pb.files['specs/S-009.md']) errs.push(`${w}: the file at 1fbd30b1 is not the file at main`);
      for (const s of want) objs.push(`contents/specs/S-009.md?ref=${s}`);
      const fl = (s, f) => ((ac.find((y) => y.sha.startsWith(s)) || {}).files || []).find((z) => z.filename === f);
      if (show([fl('763f2a6f', 'specs/S-009.md'), fl('bc3aa8b0', 'specs/S-009.md'), fl('1fbd30b1', 'specs/S-009.md'), fl('9c6b1be1', 'experiments/EXP-007-widget-refresh.md'), fl('81dee470', 'library/facts/F-git-dates-settable-01.md')].map((z) => z && z.status)) !== show(['added', 'modified', 'modified', 'added', 'added'])) errs.push(`${w}: the five commits do not list the three files as item 12 says`);
      if (show(ac.map((y) => y.files.length)) !== show([6, 8, 48, 26, 22])) errs.push(`${w}: the five commits' files are not 6, 8, 48, 26 and 22 entries`);
    }
    if (show(added.map((s) => s.object.replace('GET /repos/shumpmaster/Service-Desk/', '')).sort()) !== show(objs.sort())) errs.push(`${w}: sources added ${show(added.map((s) => s.object))}, not one per added object`);
  }
  // the pairs: each d3-j4 copy and its from-d3 copy are the same, as their sources are
  for (const c of CASES.filter((y) => y.locked.includes('/d3-j4/'))) {
    const twin = CASES.find((y) => y.locked === c.locked.replace('/d3-j4/', '/d2/from-d3/'));
    const lockedTwin = c.locked.replace('/d3-j4/', '/d2/from-d3/');
    if (!twin) { if (fs.existsSync(path.join(TA, lockedTwin))) errs.push(`${c.locked}: its from-d3 copy has no S-024 copy`); continue; }
    if (readOwn(c.from) !== readOwn(twin.from)) errs.push(`${c.from} and ${twin.from} differ`);
    if (readOwn(`S-024/${c.copy}`) !== readOwn(`S-024/${twin.copy}`)) errs.push(`${c.copy} and ${twin.copy} differ`);
  }
  assert.deepEqual(errs, []);
});

test('ledger: the table names each of the 26 copies with its spec line and its source; S-024 replaces exactly S-023\'s copies of sd-2026-11-12-failure and sd-2026-11-17; cases/ holds exactly the copies (item 11)', () => {
  const errs = [];
  if (CASES.length !== 26) errs.push(`CASES names ${CASES.length} files, not 26`);
  const counts = {};
  for (const c of CASES) counts[c.item] = (counts[c.item] || 0) + 1;
  if (show(counts) !== show({ 1: 7, 2: 1, 3: 2, 4: 9, 5: 3, 6: 1, 7: 2, 12: 1 })) errs.push(`files per item ${show(counts)}`);
  for (const c of CASES) {
    const m = /^specs\/S-024\.md:(\d+)$/.exec(c.spec);
    if (!m) errs.push(`${c.locked}: no spec line`);
    if (c.copy !== `cases/${c.locked.replace('/cases/', '/')}`) errs.push(`${c.locked}: its copy is not at cases/<spec>/<folder>/<file>`);
    if (!fs.existsSync(path.join(TA, c.locked))) errs.push(`${c.locked}: no locked file`);
  }
  const s23 = CASES23.filter((c) => CASES.some((d) => d.locked === c.locked)).map((c) => `S-023/${c.copy}`).sort();
  const rep = CASES.filter((c) => c.replaces).map((c) => c.replaces).sort();
  if (show(rep) !== show(s23)) errs.push(`replaces ${show(rep)}; S-023's copies of the same locked files are ${show(s23)}`);
  for (const c of CASES) if (c.from !== (c.replaces || c.locked)) errs.push(`${c.locked}: made from ${c.from}`);
  if (show(rep.map((p) => path.basename(p)).sort()) !== show(['S018-D3-J4-sd-2026-11-12-failure.json', 'S018-D3-J4-sd-2026-11-12-failure.json', 'S018-D3-J4-sd-2026-11-17.json', 'S018-D3-J4-sd-2026-11-17.json'])) errs.push('the S-023 copies replaced are not sd-2026-11-12-failure and sd-2026-11-17\'s');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(HERE24, path.join(d, e.name))]));
  const onDisk = walk(path.join(HERE24, 'cases')).sort();
  if (show(onDisk) !== show(CASES.map((c) => c.copy).sort())) errs.push(`cases/ holds ${show(onDisk)}`);
  assert.deepEqual(errs, []);
});

test('ledger: S-024\'s d3-lib.mjs is S-020\'s, line for line, but :294, projectAt\'s return, and the one helper added directly after projectAt (item 8)', () => {
  const errs = [];
  const a = readOwn(D3LIB.locked).split('\n');
  const b = readOwn(`S-024/${D3LIB.copy}`).split('\n');
  const m = b.indexOf(D3LIB.head);
  if (m < 0) { assert.fail('no S-020 marker line'); }
  const rest = b.slice(m + 1);
  if (a[a.length - 1] === '') a.pop();
  if (rest[rest.length - 1] === '') rest.pop();
  const OLD = "  return { project: repo, main, files, commits: [], branches: [], branch_commits: {}, pulls, pull_commits: {}, reviews: {}, runs: [], approvals: {}, statuses: {}, deployments: [], deployment_statuses: {}, not_got: ['commits (the list is asked only which pull requests it holds)'], pull_events };";
  const NEW = '  return { project: repo, main, files, commits: addingCommits(cloneDir, main, files), branches: [], branch_commits: {}, pulls, pull_commits: {}, reviews: {}, runs: [], approvals: {}, statuses: {}, deployments: [], deployment_statuses: {}, not_got: [], pull_events };';
  if (a[D3LIB.line - 1] !== OLD) errs.push(`S-020's :${D3LIB.line} is not projectAt's return`);
  if (a.length !== 295 || a[294] !== '}') errs.push('S-020\'s projectAt does not end the file at :295');
  for (let i = 0; i < a.length; i++) {
    if (i === D3LIB.line - 1) { if (rest[i] !== NEW) errs.push(`:${D3LIB.line} is not item 8's return: ${rest[i]}`); continue; }
    if (rest[i] !== a[i]) errs.push(`:${i + 1} differs from S-020's`);
  }
  const helper = rest.slice(a.length);
  if (!helper.some((l) => /^export function addingCommits\(cloneDir, main, files\) \{$/.test(l)) || helper.filter((l) => /^(export )?(async )?function /.test(l)).length !== 1) errs.push('the lines after projectAt are not the one helper addingCommits');
  if (!/const DIRS = \['queue', 'questions', 'decisions', 'dispatch-log', 'specs', 'docs\/projects', 'docs\/gates', 'sessions'\];/.test(rest.join('\n'))) errs.push('DIRS changed');
  // the helper's list, on the clone: the first first-parent commit adding each file, in S-018's form
  requireCopies();
  const probe = `
    const m = await import(${show(pathToFileURL(path.join(HERE24, 'd3-lib.mjs')).href)});
    const dir = ${show(path.join(process.env.S018_CLONES || '', 'Service-Desk'))};
    const p = m.projectAt(dir, 'shumpmaster/Service-Desk', 'ffbefc4978d77b7b160d8c95e68adfa8824e22a5', Date.parse('2026-12-03T00:00:00Z'), { pulls: [] });
    process.stdout.write(JSON.stringify({ main: p.main, not_got: p.not_got, runs: p.runs, files: Object.keys(p.files), commits: p.commits }));`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', probe], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) errs.push(`the probe failed: ${r.stderr.slice(-800)}`);
  else {
    const o = JSON.parse(r.stdout);
    const by = new Map();
    for (const c of o.commits) for (const f of c.files) by.set(f.filename, c);
    const want = o.files.filter((f) => /^(queue|questions)\//.test(f) || /^decisions\/.+-notes\.md$/.test(f));
    if (show([...by.keys()].sort()) !== show(want.sort())) errs.push('the moment\'s commits do not name each queue/, questions/ and decisions/**-notes.md file once');
    if (o.not_got.length || o.runs.length) errs.push('not_got or runs is not empty');
    if (o.files.some((f) => f.startsWith('status/'))) errs.push('a moment holds a status file');
    const at = (f) => (by.get(f) || { sha: '' }).sha.slice(0, 8);
    if (show(['queue/ci-hold-36132341d06c.md', 'queue/ci-hold-5c01bb4f4ce3.md', 'queue/ci-hold-821406df0efa.md'].map(at)) !== show(['3a78b9a1', '884ce48d', '50e6892c'])) errs.push('the hold cards\' adding commits are not 3a78b9a1, 884ce48d and 50e6892c');
    for (const c of o.commits) {
      if (show(Object.keys(c)) !== show(['sha', 'commit', 'parents', 'files']) || !/Z$/.test(c.commit.committer.date) || c.files.some((f) => f.status !== 'added')) errs.push(`${c.sha}: not in S-018's form`);
      if (c.commit.author.email.endsWith('@gmail.com')) errs.push(`${c.sha}: a personal address`);
    }
  }
  assert.deepEqual(errs, []);
});

test('ledger: the loaders found by search are exactly LOADERS; with the copies in place every way of loading reads S-024\'s copy, S-023\'s copies are read as they are, and the runner installs S-023\'s redirect, then S-024\'s, before loading any test (item 11)', () => {
  const errs = [];
  const found = SEARCH_FILES().filter((f) => {
    const p = f.startsWith('S-') ? f : `S-020/${f}`;
    const s = codeLines(readOwn(p));
    return LOADER_SEARCH.some((re) => re.test(s));
  }).sort();
  if (show(found) !== show(Object.keys(LOADERS).sort())) errs.push(`by search the loaders are ${show(found)}; LOADERS names ${show(Object.keys(LOADERS).sort())}`);
  for (const [f, x] of Object.entries(LOADERS)) for (const u of x.uses) if (!CASES.some((c) => c.locked === u)) errs.push(`${f}: uses ${u}, not a file of CASES`);
  // every candidate the spec names that reads an item's file (:201-205) is named
  for (const f of ['S-018/d2-j13-addresses.test.mjs', 's020-j13-addresses.test.mjs', 'S-018/d2-ac47-numbers.test.mjs', 'S-018/d2-ac12-13-53-56-words.test.mjs', 'S-018/d2-j3-screens.test.mjs', 'S-018/d2-j17-not-recorded.test.mjs',
    's020-d2-ac12-13-53-56-words.test.mjs', 's020-d2-j17-not-recorded.test.mjs', 's020-j6-actions.test.mjs', 'S-018/d3-j6-actions.test.mjs', 'S-018/s018-j1-events.test.mjs', 'S-018/s018-ac1-8-event-record.test.mjs', 's020-ac62-fifth-project.test.mjs']) if (!LOADERS[f]) errs.push(`${f} is not in LOADERS`);
  // with the copies in place, as run.cjs installs them
  const probe = `
    const s23 = await import(${show(pathToFileURL(path.join(TA, 'S-023', 's023-supersede.mjs')).href)});
    const s24 = await import(${show(pathToFileURL(path.join(HERE24, 's024-supersede.mjs')).href)});
    s23.redirectCaseReads(); s24.redirectCaseReads();
    const s18 = await import(${show(pathToFileURL(path.join(TA, 'S-018', 's018-lib.mjs')).href)});
    const s20 = await import(${show(pathToFileURL(path.join(TA, 'S-020', 's020-lib.mjs')).href)});
    const d2 = await import(${show(pathToFileURL(path.join(TA, 'S-023', 'd2-lib.mjs')).href)});
    const d3 = await import(${show(pathToFileURL(path.join(TA, 'S-020', 'd3-lib.mjs')).href)});
    const fs = (await import('node:fs')).default;
    const out = { folder: {}, name: {}, fs23: {}, locked23: {} };
    for (const sub of ['d3-j4', 'd2', 'd2/from-d3', 'd3-j6', 'j1']) for (const { file, data } of s18.loadCases(sub)) out.folder[file] = data;
    for (const { file, data } of s20.loadCases20('ac62')) out.folder[file] = data;
    out.name.d2 = d2.loadD2('S018-D2-levels').data;
    out.name.fromd3 = d2.loadD2('from-d3/S018-D3-J4-sd-2026-11-17').data;
    out.name.byName = d3.caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-12-failure');
    out.name.j6 = d3.caseByName('d3-j6', 'S018-D3-J6-approve-past-30-days');
    out.name.async = JSON.parse(await fs.promises.readFile(${show(path.join(TA, 'S-018/cases/j1/S018-J1-experiment-checks-and-x.json'))}, 'utf8'));
    out.name.cb = await new Promise((res) => fs.readFile(${show(path.join(TA, 'S-018/cases/d3-j4/S018-D3-J4-sd-main.json'))}, 'utf8', (e, d) => res(JSON.parse(d))));
    out.fifth = s20.ac62Reads(s20.case20('ac62', 'S020-AC62-five'))['shumpmaster/Fifth-Sample'];
    for (const c of s23.CASES) { out.fs23[c.copy] = fs.readFileSync(${show(path.join(TA, 'S-023'))} + '/' + c.copy, 'utf8'); out.locked23[c.locked] = s23.readLocked(c.locked); }
    process.stdout.write(JSON.stringify(out));`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', probe], { encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status !== 0) errs.push(`the probe failed: ${r.stderr.slice(-800)}`);
  else {
    const out = JSON.parse(r.stdout);
    const copyOf = (l) => cp(CASES.find((c) => c.locked === l));
    for (const c of CASES) {
      const key = path.join('tests/acceptance', c.locked);
      if (show(out.folder[key]) !== show(cp(c))) errs.push(`${key}: its folder loader does not read S-024's copy`);
    }
    if (show(out.name.d2) !== show(copyOf('S-018/cases/d2/S018-D2-levels.json'))) errs.push('loadD2 by name does not read the copy');
    if (show(out.name.fromd3) !== show(copyOf('S-018/cases/d2/from-d3/S018-D3-J4-sd-2026-11-17.json'))) errs.push('loadD2(from-d3/…) does not read S-024\'s copy over S-023\'s');
    if (show(out.name.byName) !== show(copyOf('S-018/cases/d3-j4/S018-D3-J4-sd-2026-11-12-failure.json'))) errs.push('caseByName does not read S-024\'s copy over S-023\'s');
    if (show(out.name.j6) !== show(copyOf('S-018/cases/d3-j6/S018-D3-J6-approve-past-30-days.json'))) errs.push('caseByName(d3-j6) does not read the copy');
    if (show(out.name.async) !== show(copyOf('S-018/cases/j1/S018-J1-experiment-checks-and-x.json'))) errs.push('fs.promises.readFile does not read the copy');
    if (show(out.name.cb) !== show(copyOf('S-018/cases/d3-j4/S018-D3-J4-sd-main.json'))) errs.push('fs.readFile does not read the copy');
    if (!out.fifth || !out.fifth.runs.some((x) => x.id === 43795053025)) errs.push('AC62\'s fifth project does not hold run 43795053025 (fifth_from reads S-024\'s copy)');
    for (const c of CASES23) {
      if (out.fs23[c.copy] !== readOwn(`S-023/${c.copy}`)) errs.push(`S-023/${c.copy} is not read as it is`);
      if (out.locked23[c.locked] !== readOwn(c.locked)) errs.push(`${c.locked}: S-023's readLocked does not give the locked bytes`);
    }
    // an unchanged case is read as it is
    if (show(out.folder['tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-po-q033-open.json']) !== show(JSON.parse(readOwn('S-018/cases/d3-j4/S018-D3-J4-po-q033-open.json')))) errs.push('a case no item changes is not read as it is');
  }
  // the runner
  const run = readOwn('S-024/run.cjs');
  const order = ["register('../S-020/s020-hooks.mjs'", "register('../S-023/s023-hooks.mjs'", "register('./s024-hooks.mjs'", "'s023-supersede.mjs'", "'s024-supersede.mjs'", 's23.redirectCaseReads();', 's24.redirectCaseReads();', 'for (const f of standing)', 'for (const f of s020)', 'for (const f of s023)', 'for (const f of own)'];
  const idx = order.map((s) => run.indexOf(s));
  if (idx.some((i) => i < 0) || idx.some((i, k) => k && i < idx[k - 1])) errs.push(`run.cjs does not ${order.join(', then ')} (${show(idx)})`);
  if (!/MOVED_FILES/.test(run)) errs.push('run.cjs does not leave out the files S-020 moves');
  const hooks = readOwn('S-024/s024-hooks.mjs');
  if (!/S-020\/d3-lib\.mjs/.test(hooks) || !/d3-lib\.mjs/.test(hooks)) errs.push('s024-hooks.mjs does not send S-020\'s d3-lib.mjs to S-024\'s copy');
  assert.deepEqual(errs, []);
});

test('ledger: README.md holds the sentences items 9 and 11 ask for (the J4-case sentence for every case, the form of a read not finished, runs at the moments, S23-3 closed)', () => {
  const readme = readOwn('S-024/README.md').replace(/\*\*/g, '').replace(/\s+/g, ' ').toLowerCase();
  const errs = [];
  for (const s of [
    "A J4 case's read holds the record behind every listed entry's `due_at` by S-023 AC1 and AC2, the history and earlier version of a missing card's status file and every hold card's adding commit among them. This now holds for every case S-024's runner runs, and s024-ledger.test.mjs checks it",
    '"reading": [ "<owner/repo>", … ]',
    '`runs` stays `[]` at the moments',
    'S23-3',
    'closed by S-024',
    'node --test tests/acceptance/S-024/',
  ]) if (!readme.includes(s.replace(/\s+/g, ' ').toLowerCase())) errs.push(`README.md does not say: ${s}`);
  assert.deepEqual(errs, []);
});
