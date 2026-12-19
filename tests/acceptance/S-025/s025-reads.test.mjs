// join-test: S-025/J1
// join-test: S-025/J2
// S-025 locked checks: s025-reads.test.mjs (specs/S-025.md, "What changes in the locked checks", item 2; AC1 to AC4,
// AC7), through the adapter's `reads` kind (J2) on Service-Desk at 131984fa. Check author, written from the frozen spec
// (2026-12-18, draft 5) before any work exists. Stdlib only. Every figure compared with comes from git on the clone
// (s025-git.mjs) or from the fake GitHub's own log of what it answered (s025-github.mjs), never from the build; the
// adapter's own log is held to the fake's first (J2). Before the build every test fails with `does not exist yet`.
//
// J1 (the reads -> the page's form -> the event reader) is covered here real on real: the adding commits, places and
// read parts the reads hand over are checked where the reader draws them, in the events and rows of the page's views.
// J2 (the adapter -> these checks) is covered by every test, through `log`, `waits`, `builds`, `views` and `store`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NR, instant, C, SD, clonePath, LEDGER, FLOOR, git, lines, treePaths, revList,
  resultFormErrors, agreementErrors, alwaysErrors, orderErrors, pushDuringLogErrors, heldCommits, pageReqs, countedOf,
  figureReqs, minutesOf, doneMinute, lastView, listed, late, sameEvents, srcPath, gitPlaces, branchesOf, namesBranch,
  commitTimes, PROJECT_CHECKING, commitWriters, sameWriter, raisedFloorErrors,
} from './s025-lib.mjs';
import { pushFigure, oldestCommits, isLikelyRecord } from './s025-git.mjs';
import { R, FAIL_PATH } from './s025-cases.mjs';

const clone = () => clonePath(SD);
const short = (s) => String(s).replace(/([0-9a-f]{8})[0-9a-f]{32}/g, '$1');
// Record files whose events are dated by their adding commit (AC1): every record file but the dispatch log's and the
// ledger's, whose entries take their own times. Read by the Check author's reading of the record files; an event of a
// file outside it is not held to this rule here.
const datedByAdding = (p) => isLikelyRecord(p) && !/^dispatch-log\//.test(p) && p !== LEDGER;
const cyclesIdle = (res, until) => {
  const per = new Map();
  for (const c of res.log) if (c.kind === 'blob') per.set(c.cycle, (per.get(c.cycle) || 0) + 1);
  const cycles = [...new Set(res.log.map((c) => c.cycle))].filter((cy) => res.log.find((c) => c.cycle === cy).minute < until);
  return cycles.filter((cy) => (per.get(cy) || 0) < 6 && !res.waits.includes(res.log.find((c) => c.cycle === cy).minute));
};
// The minute after the desk's own first read's last blob, history or tree request.
const deskReadDone = (fake) => { const xs = fake.filter((x) => x.for === 'desk' && ['blob', 'history', 'tree'].includes(x.kind)); return xs.length ? Math.floor(xs[xs.length - 1].minute) + 1 : 0; };
const fileHistoryReqs = (fake, p) => fake.filter((x) => x.kind === 'history' && x.path === p);

function runChecks(run, opts = {}) {
  const e = [...resultFormErrors(run.result)];
  if (!e.length) e.push(...agreementErrors(run.result, run.fake), ...alwaysErrors(run.result, run.fake, opts));
  return e;
}

test('J2: the reads kind\'s result is in J2\'s form, and its log is the fake\'s, call for call, read kind for read kind', () => {
  const run = R.first();
  assert.deepEqual([...resultFormErrors(run.result), ...agreementErrors(run.result, run.fake)], []);
  assert.ok(run.result.store && typeof run.result.store === 'object', 'the first open keeps no store');
});

test('item 2, first open: AC7\'s figures: at most 30 issued a call, 6 blob calls a cycle, at most 4,500 counted in all and in 60 minutes, no wait at the floor, every part read within 60 minutes, no cycle idle', () => {
  const run = R.first();
  const errs = runChecks(run);
  const done = doneMinute(run.result);
  if (done == null || done > 60) errs.push(`every part of the list read only at minute ${done}, past 60 (AC7)`);
  const counted = countedOf(run.fake.filter((x) => x.minute < (done == null ? 1e9 : done + 1)));
  if (counted > 4500) errs.push(`${counted} counted requests up to the minute every part was read, over 4,500 (AC7)`);
  const inHour = countedOf(run.fake.filter((x) => x.minute < 60));
  if (inHour > 4500) errs.push(`${inHour} counted requests in the first 60 minutes, over 4,500`);
  if (run.result.waits.length) errs.push(`the page's reads waited at the floor at minutes ${run.result.waits.join(', ')}, though the key was used by nothing else`);
  const idle = cyclesIdle(run.result, done == null ? 1e9 : done);
  if (idle.length) errs.push(`cycles ${idle.join(', ')} made fewer than 6 blob calls before every part was read, not waiting at the floor (AC7, "Nothing else makes them idle")`);
  console.log(`# first open: every part read at minute ${done}; ${counted} counted (${countedOf(pageReqs(run.fake))} the page's); ${run.result.log.length} calls`);
  assert.deepEqual(errs, []);
});

test('item 2, first open (AC1, J1): every record file\'s events carry its adding commit\'s time and writer, the oldest commit git log gives; 482de75b dates the merge-added handover; dispatch-log/2026-11.jsonl\'s last page is read; no event "time not recorded" but those whose history is empty', async () => {
  const run = R.first();
  const v = lastView(run.result);
  const errs = [];
  if (!v || !Array.isArray(v.events) || !v.events.length) { assert.fail('the last view holds no events'); return; }
  const paths = [...new Set(v.events.map((e) => srcPath(e.source)).filter((p) => p && datedByAdding(p)))];
  const oldest = await oldestCommits(clone(), C.main, paths);
  const times = commitTimes(clone(), [...oldest.values()]);
  const writers = commitWriters(clone(), [...oldest.values()]);
  let dated = 0;
  for (const e of v.events) {
    const p = srcPath(e.source);
    if (!p || !datedByAdding(p) || e.reconstructed === true) continue;
    const c = oldest.get(p);
    const ts = [e.occurred_at, e.recorded_at].filter((t) => t !== NR).map(instant);
    if (!c) { if (ts.length) errs.push(`${e.id} (${p}): a time, though the path has no history`); continue; }
    if (!ts.length) { errs.push(`${e.id} (${p}): drawn "time not recorded", though its adding commit ${c.slice(0, 8)} is read`); continue; }
    const want = times.get(c) || [];
    if (!ts.some((t) => want.includes(t))) { errs.push(`${e.id} (${p}): times ${e.occurred_at} / ${e.recorded_at}, not its adding commit ${c.slice(0, 8)}'s (${want.map((t) => new Date(t).toISOString()).join(' / ')})`); continue; }
    // dated by its adding commit, so its writer is that commit's, by S-020 J1's record writer (AC1: "its time and
    // writer come from the file's adding commit")
    dated += 1;
    const w = writers.get(c);
    if (!sameWriter(e.writer, w)) errs.push(`${e.id} (${p}): writer ${JSON.stringify(e.writer)}, but its adding commit ${c.slice(0, 8)} gives ${JSON.stringify(w)} by S-020 J1's record writer`);
    if (errs.length > 20) break;
  }
  if (!dated) errs.push('no event is dated by its adding commit');
  console.log(`# adding commits: ${dated} events dated and written by their adding commits`);
  const hand = v.events.filter((e) => srcPath(e.source) === 'docs/handoff/2026-11-15-chief-of-staff-p005-12-building.md');
  if (!hand.some((e) => [e.occurred_at, e.recorded_at].some((t) => instant(t) === Date.parse('2026-11-17T03:20:45Z')))) errs.push('no event of docs/handoff/2026-11-15-chief-of-staff-p005-12-building.md carries 482de75b\'s 2026-11-17T03:20:45Z');
  const dl = fileHistoryReqs(run.fake, 'dispatch-log/2026-11.jsonl').filter((x) => x.status === 200);
  if (!dl.some((x) => x.page === 3 && x.last === 3)) errs.push('dispatch-log/2026-11.jsonl\'s last history page (page 3, whose last commit is 909bac37) was never read');
  assert.deepEqual(errs, []);
});

test('item 2, branches (AC2, J1): the open branches are exactly those git merge-base --is-ancestor finds not on main, each drawn open (not done or passed) at its head commit\'s time and title; claude/new-session-yxwr2g is on main; AC2\'s order; every commit-list page asks sha=131984fa…; no compare with a branch head', () => {
  const run = R.first();
  const v = lastView(run.result);
  const errs = [...orderErrors(run.fake, C.main)];
  const lists = run.fake.filter((x) => x.kind === 'commits');
  const off = lists.filter((x) => x.sha !== C.main || !/^[0-9a-f]{7,40}$/.test(String(x.sha_param || '')));
  if (off.length) errs.push(`${off.length} commit-list page(s) not asked as sha=131984fa…, the first ${off[0].url}`);
  const held = heldCommits(clone(), run.fake);
  if (held.missing.length) errs.push(`commit-list pages never read: ${held.missing.slice(0, 3).join('; ')}`);
  const cmp = run.fake.filter((x) => x.kind === 'compare');
  if (cmp.length) errs.push(`${cmp.length} compare(s) made on a first open with no move, the first ${cmp[0].url} (AC2: no compare of main with a branch head)`);
  const branches = branchesOf(clone());
  const places = gitPlaces(clone(), C.main, branches);
  const evs = ((v && v.events) || []).filter((e) => e.kind === 'branch');
  const heads = new Map(lines(git(clone(), ['log', '--no-walk=unsorted', '--stdin', '--format=%H%x1f%aI%x1f%cI%x1f%B%x1e'], { input: places.open.map((b) => b.sha).join('\n') + '\n' })).join('\n').split('\x1e').map((r) => r.replace(/^\n+/, '')).filter(Boolean).map((r) => { const [h, a, c, msg] = r.split('\x1f'); return [h, { times: [Date.parse(a), Date.parse(c)], headline: (msg || '').split('\n')[0] }]; }));
  for (const b of places.open) {
    const mine = evs.filter((e) => namesBranch(e, b));
    if (!mine.length) { errs.push(`open branch ${b.name} (${b.sha.slice(0, 8)}) is not drawn`); continue; }
    // S25-4: an open branch is drawn open: no event of it done or passed
    const closed = mine.filter((e) => ['done', 'passed'].includes(e.state));
    if (closed.length) errs.push(`open branch ${b.name} (${b.sha.slice(0, 8)}) is drawn ${closed[0].state} (${closed[0].id}), though git finds it not on main`);
    // AC2: drawn at its head commit's time and title, from the branches read
    const h = heads.get(b.sha);
    if (h && !mine.some((e) => [e.occurred_at, e.recorded_at].some((t) => h.times.includes(instant(t))))) errs.push(`open branch ${b.name}: not drawn at its head commit ${b.sha.slice(0, 8)}'s time (${new Date(h.times[1]).toISOString()})`);
    if (h && !mine.some((e) => [e.title, e.plain_title].includes(h.headline))) errs.push(`open branch ${b.name}: not drawn with its head commit's title ${JSON.stringify(h.headline)}`);
    if (errs.length > 30) break;
  }
  for (const b of places.onMain) { const e = evs.find((x) => namesBranch(x, b) && !['done', 'passed'].includes(x.state)); if (e) errs.push(`branch ${b.name} (${b.sha.slice(0, 8)}) is on main by git, but drawn as ${e.state} (${e.id})`); }
  const ns = branches.find((b) => b.name === 'claude/new-session-yxwr2g');
  if (!ns || !places.onMain.includes(ns)) errs.push('claude/new-session-yxwr2g (7bb9c7dd) is not on main by git (case fault)');
  console.log(`# branches: ${places.open.length} open and ${places.onMain.length} on main by git (77 of 229 open in the Facts, at 131984fa on 18 December 2026)`);
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, floor: the key at 2,000 with its reset 30 minutes away: the page\'s reads wait at the floor; no read takes remaining below 500; no call\'s page requests exceed the remaining reported before it less 600 (S-026\'s raised floor); the page stays being read with no Late banner while the desk\'s own reads go fine; every part read within 60 minutes after the reset; no cycle idle unless waiting', () => {
  const run = R.floor();
  const errs = runChecks(run, { floorAll: true });
  errs.push(...raisedFloorErrors(run.fake).map((x) => `raised floor: ${x}`));
  const done = doneMinute(run.result);
  if (!run.result.waits.length) errs.push('the page\'s reads never waited at the floor');
  if (done == null || done > 30 + 60) errs.push(`every part read only at minute ${done}, past 90 (60 minutes after the reset at 30)`);
  const md = deskReadDone(run.fake);
  for (const m of minutesOf(run.result.views)) {
    if (done != null && m >= done) break;
    const vw = run.result.views[m];
    if (listed(vw)) errs.push(`minute ${m}: the list is drawn before every part is read`);
    if (m >= md && late(vw)) errs.push(`minute ${m}: the Late banner, while the page waits or reads and the desk's own reads are done (from minute ${md})`);
  }
  const idle = cyclesIdle(run.result, done == null ? 1e9 : done);
  if (idle.length) errs.push(`cycles ${idle.join(', ')} were idle before every part was read, the page not waiting at the floor`);
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, a push during a first open: pinned to e88db7f8 from minute 0; moves at minute 10 (ede68a51) and at the reset (131984fa); each adds at most AC7\'s push figure over the baseline; run and baseline held to floorAll and the raised floor\'s bound; nothing made again; every commit-list page sha=e88db7f8…; the list joined with the compares\' commits is git rev-list 131984fa\'s; the compares e88db7f8...ede68a51 and ede68a51...131984fa; every part read within 60 minutes after the reset; then a first open\'s at 131984fa', () => {
  const run = R.pushDuring(); const base = R.pushDuringBase();
  const figure = pushFigure(clone(), C.e88, C.ede, isLikelyRecord).figure + pushFigure(clone(), C.ede, C.main, isLikelyRecord).figure;
  const errs = [...runChecks(run, { floorAll: true }), ...runChecks(base, { floorAll: true }).map((x) => `baseline: ${x}`)];
  errs.push(...raisedFloorErrors(run.fake).map((x) => `raised floor: ${x}`), ...raisedFloorErrors(base.fake).map((x) => `raised floor (baseline): ${x}`));
  errs.push(...pushDuringLogErrors({ clone: clone(), fake: run.fake, baseFake: base.fake, pinned: C.e88, moves: [{ base: C.e88, head: C.ede }, { base: C.ede, head: C.main }], final: C.main, figure }));
  const done = doneMinute(run.result);
  if (done == null || done > 90) errs.push(`every part read only at minute ${done}, past 90`);
  errs.push(...sameEvents(lastView(run.result), lastView(R.first().result), 'push during a first open'));
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, the one-move case: the key used by nothing else, the head moved at minute 10 alone: every part read within 60 minutes; every commit-list page sha=e88db7f8…; the list joined with the compare\'s commits is git rev-list ede68a51\'s; one compare, e88db7f8...ede68a51', () => {
  const run = R.oneMove(); const base = R.oneMoveBase();
  const figure = pushFigure(clone(), C.e88, C.ede, isLikelyRecord).figure;
  const errs = [...runChecks(run), ...runChecks(base)];
  errs.push(...pushDuringLogErrors({ clone: clone(), fake: run.fake, baseFake: base.fake, pinned: C.e88, moves: [{ base: C.e88, head: C.ede }], final: C.ede, figure }));
  const done = doneMinute(run.result);
  if (done == null || done > 60) errs.push(`every part read only at minute ${done}, past 60`);
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, a record file whose history read fails: answered with an error three times, its events are drawn "time not recorded" and the page leaves being read; at a later open from that store it is read again', async () => {
  const run = R.histFail();
  const errs = runChecks(run);
  const h = fileHistoryReqs(run.fake, FAIL_PATH);
  if (h.length !== 3 || h.some((x) => x.status !== 502)) errs.push(`${FAIL_PATH}'s history was asked ${h.length} time(s) (${h.map((x) => x.status).join(', ')}); three failures, in three read cycles, end it (AC3)`);
  if (new Set(h.map((x) => x.cycle)).size !== h.length) errs.push(`${FAIL_PATH}'s three failed reads were not in three read cycles`);
  const done = doneMinute(run.result);
  if (done == null || done > 60) errs.push(`the page never left being read (every part read at minute ${done})`);
  const v = lastView(run.result);
  const evs = ((v && v.events) || []).filter((e) => srcPath(e.source) === FAIL_PATH);
  if (!evs.length) errs.push(`no event of ${FAIL_PATH} is drawn`);
  for (const e of evs) if (e.occurred_at !== NR) errs.push(`${e.id}: drawn at ${e.occurred_at}, not "time not recorded"`);
  const later = R.histFailLater();
  errs.push(...runChecks(later));
  const again = fileHistoryReqs(later.fake, FAIL_PATH).filter((x) => x.status === 200);
  if (!again.length) errs.push(`at the later open from that store, ${FAIL_PATH}'s history was not read again`);
  const lv = lastView(later.result);
  const t = commitTimes(clone(), [(await oldestCommits(clone(), C.main, [FAIL_PATH])).get(FAIL_PATH)]);
  const want = [...t.values()][0] || [];
  for (const e of ((lv && lv.events) || []).filter((x) => srcPath(x.source) === FAIL_PATH)) if (!want.includes(instant(e.occurred_at)) && !want.includes(instant(e.recorded_at))) errs.push(`at the later open, ${e.id} is not dated by 08cd0f63`);
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, a failed read of the commit list (AC3): answered with an error four times, it is asked again at each read cycle, once a cycle, never given up; then read to its end, and every part read within 60 minutes', () => {
  const run = R.listFails();
  const errs = runChecks(run);
  const asks = run.fake.filter((x) => x.kind === 'commits' && x.for === 'page');
  const failed = asks.filter((x) => x.fault);
  if (failed.length !== 4) errs.push(`the commit list failed ${failed.length} time(s), not the case's 4 (case fault, or the list was not asked again)`);
  const cyc = failed.map((x) => x.cycle);
  if (new Set(cyc).size !== cyc.length) errs.push(`the commit list was asked again within a read cycle after failing (cycles ${cyc.join(', ')}); AC3 asks it again at each read cycle`);
  for (let i = 1; i < cyc.length; i++) if (cyc[i] !== cyc[i - 1] + 1 && !run.result.waits.some((m) => m > failed[i - 1].minute && m < failed[i].minute)) errs.push(`the commit list was not asked again in the read cycle after cycle ${cyc[i - 1]} (next ask in cycle ${cyc[i]})`);
  const ok = asks.find((x) => x.status === 200);
  if (!ok) errs.push('the commit list was never read after its failures');
  else if (failed.length && ok.cycle !== cyc[cyc.length - 1] + 1) errs.push(`after its last failure (cycle ${cyc[cyc.length - 1]}) the commit list was next read in cycle ${ok.cycle}, not the next read cycle`);
  const held = heldCommits(clone(), run.fake);
  if (held.missing.length) errs.push(`commit-list pages never read: ${held.missing.slice(0, 3).join('; ')}`);
  const done = doneMinute(run.result);
  if (done == null || done > 60) errs.push(`every part read only at minute ${done}, past 60`);
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, a later open with the kept read, nothing changed: in minutes 0 to 4 at most 3 + ⌈b/100⌉ counted requests for the page; the runs at work at later polls all 304; no blob, history, commit-list, compare or tree read; the store the first open leaves is read back whole', () => {
  const run = R.later();
  const errs = runChecks(run);
  const b = branchesOf(clone()).length + (branchesOf(clone()).some((x) => x.name === 'main') ? 0 : 1);
  const allow = 3 + Math.ceil(b / 100);
  const early = countedOf(pageReqs(run.fake).filter((x) => x.minute < 5));
  if (early > allow) errs.push(`${early} counted requests for the page in minutes 0 to 4; AC7 allows 3 + ⌈${b}/100⌉ = ${allow}`);
  const runsReq = pageReqs(run.fake).filter((x) => x.kind === 'runs');
  const later = runsReq.slice(3).filter((x) => x.status !== 304);
  if (later.length) errs.push(`${later.length} runs-at-work read(s) after the first three answered other than 304 (they are asked with their ETags)`);
  const read = pageReqs(run.fake).filter((x) => ['blob', 'history', 'commits', 'compare', 'tree'].includes(x.kind));
  if (read.length) errs.push(`${read.length} blob, history, commit-list, compare or tree read(s) by the page, the first ${read[0].kind} ${read[0].url}`);
  const anyList = run.fake.filter((x) => x.kind === 'commits' || x.kind === 'compare');
  if (anyList.length) errs.push(`${anyList.length} commit-list or compare read(s) at a later open with nothing changed`);
  if (!listed(run.result.views[minutesOf(run.result.views)[0]])) errs.push('the page is not drawn at once from the kept read (AC4)');
  assert.deepEqual(errs, []);
});

test('item 2, a push while the page is shown (b9a001ee to 131984fa, 211 commits, two first-parent versions of docs/LEDGER.md): at most ⌈n/100⌉ + t + 2k + m + ℓ counted requests for the page, from git; no commit-list page; then a first open\'s at 131984fa', () => {
  const run = R.b9aPush();
  const f = pushFigure(clone(), C.b9a, C.main, isLikelyRecord);
  const errs = [...runChecks(R.b9aFirst()), ...runChecks(run)];
  const n = countedOf(figureReqs(run.fake));
  if (n > f.figure) errs.push(`${n} counted requests for the page; AC7 allows ${f.figure} (n ${f.n}, t ${f.t}, k ${f.k}, m ${f.m}, ℓ ${f.l})`);
  const lists = run.fake.filter((x) => x.kind === 'commits');
  if (lists.length) errs.push(`${lists.length} commit-list page(s) read after a push`);
  if (f.v !== 2) errs.push(`git gives ${f.v} first-parent versions of docs/LEDGER.md in b9a001ee..131984fa, not 2 (case fault)`);
  errs.push(...sameEvents(lastView(run.result), lastView(R.first().result), 'b9a001ee to 131984fa'));
  console.log(`# b9a001ee -> 131984fa: ${n} counted for the page, figure ${f.figure} (n ${f.n}, t ${f.t}, k ${f.k}, m ${f.m}, ℓ ${f.l}, over the record files S-025's Words and S-020 J1's census name, RECORD_LIKELY)`);
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, a push from a kept store at 818df643 to 131984fa (1,862 commits, 1,995 files by git): the compare lists 300 files, so one tree read; the figure holds; no commit-list page; then a first open\'s at 131984fa', () => {
  const run = R.s818Push();
  const f = pushFigure(clone(), C.s818, C.main, isLikelyRecord);
  const errs = [...runChecks(R.s818First()), ...runChecks(run)];
  const n = countedOf(figureReqs(run.fake));
  if (n > f.figure) errs.push(`${n} counted requests for the page; AC7 allows ${f.figure}`);
  const cmp = run.fake.filter((x) => x.kind === 'compare' && x.page === 1 && x.status === 200);
  if (!cmp.some((x) => x.files === 300)) errs.push('no compare answered with 300 files (case fault)');
  const trees = run.fake.filter((x) => x.kind === 'tree' && x.status === 200);
  if (!trees.some((x) => x.sha === C.main)) errs.push('main\'s tree at 131984fa was not read');
  if (pageReqs(trees).length > 1) errs.push(`${pageReqs(trees).length} tree reads by the page; the 300-file case reads one`);
  if (run.fake.some((x) => x.kind === 'commits')) errs.push('a commit-list page was read after a push');
  errs.push(...sameEvents(lastView(run.result), lastView(R.first().result), '818df643 to 131984fa'));
  assert.deepEqual(errs.slice(0, 30), []);
});

for (const [name, get, first, target, final] of [
  ['diverged (kept 1ba2efd9, item/P-005, not under 131984fa)', () => R.diverged(), () => R.itemFirst(), C.main, () => R.first()],
  ['behind (kept 131984fa, main back at ede68a51)', () => R.behind(), () => R.first(), C.ede, () => R.oneMove()],
  ['404 (kept d2812dd5, which GitHub no longer has; main at 131984fa)', () => R.gone(), () => R.aheadFirst(), C.main, () => R.first()],
]) {
  test(`item 2, a rewritten main, ${name}: the kept commits, places and adding commits are dropped and read again, the parsed records are not`, () => {
    const one = first(); const run = get();
    const errs = [...runChecks(one), ...runChecks(run)];
    const lists = run.fake.filter((x) => x.kind === 'commits');
    if (!lists.length || lists.some((x) => x.sha !== target)) errs.push(`the commit list was not read again at ${target.slice(0, 8)} (${lists.length} page(s))`);
    const held = heldCommits(clone(), run.fake.filter((x) => x.kind === 'commits'));
    if (held.missing.length) errs.push(`commit-list pages never read: ${held.missing.slice(0, 3).join('; ')}`);
    const tree = new Set(treePaths(clone(), target));
    const hist1 = new Set(pageReqs(one.fake).filter((x) => x.kind === 'history' && x.status === 200 && tree.has(x.path)).map((x) => x.path));
    const hist2 = new Set(pageReqs(run.fake).filter((x) => x.kind === 'history' && x.status === 200).map((x) => x.path));
    const notAgain = [...hist1].filter((p) => !hist2.has(p));
    if (notAgain.length) errs.push(`${notAgain.length} adding commit(s) kept, not read again, e.g. ${notAgain.slice(0, 3).join(', ')}`);
    const blobs1 = new Set(one.fake.filter((x) => x.kind === 'blob' && x.status === 200 && x.blob).map((x) => x.blob));
    const again = pageReqs(run.fake).filter((x) => x.kind === 'blob' && x.blob && blobs1.has(x.blob));
    if (again.length) errs.push(`${again.length} parsed record(s) read again by blob sha, e.g. ${again[0].blob.slice(0, 8)}`);
    errs.push(...sameEvents(lastView(run.result), lastView(final().result), name));
    assert.deepEqual(errs.slice(0, 30), []);
  });
}

test('item 2, a capped read: 12,000 commits added on main (no file touched), about 120 pages more: every part read within 60 minutes; AC2\'s order; the commit list read to its end at the head; no "Checking" once every part is read', () => {
  const run = R.capped();
  const errs = runChecks(run);
  const tip = run.spec.ref;
  const done = doneMinute(run.result);
  if (done == null || done > 60) errs.push(`every part read only at minute ${done}, past 60`);
  errs.push(...orderErrors(run.fake, tip));
  const held = heldCommits(run.spec.clone, run.fake);
  if (held.missing.length) errs.push(`commit-list pages never read: ${held.missing.slice(0, 3).join('; ')}`);
  if (held.shas.size !== revList(run.spec.clone, tip).length) errs.push(`the commits main holds, as read, are ${held.shas.size}, not git's ${revList(run.spec.clone, tip).length}`);
  for (const m of minutesOf(run.result.views)) if (done != null && m > done && (String(run.result.views[m].text).match(PROJECT_CHECKING) || []).length) errs.push(`minute ${m}: "Checking Service-Desk…" after every part was read`);
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, a grown project: 600 record files added on main: the first open passes 4,500 counted requests; the page waits at the floor, no call\'s page requests exceeding the remaining reported before it less 600, stays being read across the reset with no Late banner, and every part is read within 2 hours', () => {
  const run = R.grown();
  const errs = runChecks(run);
  errs.push(...raisedFloorErrors(run.fake).map((x) => `raised floor: ${x}`));
  const done = doneMinute(run.result);
  const total = countedOf(run.fake.filter((x) => x.minute < (done == null ? 1e9 : done + 1)));
  if (total <= 4500) errs.push(`the first open counted ${total} requests, not past 4,500 (case fault, or a read cheaper than AC7's)`);
  if (!run.result.waits.length) errs.push('the page\'s reads never waited at the floor');
  if (done == null || done > 120) errs.push(`every part read only at minute ${done}, past 120`);
  const md = deskReadDone(run.fake);
  for (const m of minutesOf(run.result.views)) {
    if (done != null && m >= done) break;
    if (listed(run.result.views[m])) errs.push(`minute ${m}: the list drawn before every part is read`);
    if (m >= md && late(run.result.views[m])) errs.push(`minute ${m}: the Late banner while the page's reads wait or go on`);
  }
  assert.deepEqual(errs.slice(0, 30), []);
});

test('item 2, a store that refuses writes: that opening reads as a first open, and nothing else changes', () => {
  const run = R.refuse();
  const errs = runChecks(run);
  const done = doneMinute(run.result);
  if (done == null || done > 60) errs.push(`every part read only at minute ${done}, past 60`);
  const counted = countedOf(run.fake.filter((x) => x.minute < (done == null ? 1e9 : done + 1)));
  if (counted > 4500) errs.push(`${counted} counted requests, over a first open's 4,500`);
  errs.push(...sameEvents(lastView(run.result), lastView(R.first().result), 'a store that refuses writes'));
  assert.deepEqual(errs.slice(0, 30), []);
});
