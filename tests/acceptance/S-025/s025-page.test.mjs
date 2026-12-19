// S-025 locked checks: s025-page.test.mjs (specs/S-025.md, "What changes in the locked checks", item 3; AC5, AC6, AC8
// to AC12), through the views the adapter's `reads` kind (J2) returns: each minute's view of the project's page, in the
// `view` kind's result form (S-018 d2-README.md, "The view kind"), and `builds`, the event reader's runs by minute.
// Check author, written from the frozen spec (2026-12-18, draft 5) before any work exists. Stdlib only. The runs are
// s025-cases.mjs's, shared with s025-reads.test.mjs. Before the build every test fails with `does not exist yet`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { minutesOf, doneMinute, lastView, listed, late, PROJECT_CHECKING, T0, iso, NR, instant } from './s025-lib.mjs';
import { flat, holdsClock, place } from '../S-023/d2-lib.mjs';
import { R } from './s025-cases.mjs';

const checking = (v) => (String(v.text).match(PROJECT_CHECKING) || []).length;
const rowsKey = (v) => JSON.stringify((v.rows || []).map((r) => [r.item, r.event, r.number, r.title]));
const pill = (v) => { try { return place(v, 'phase pill'); } catch (e) { return `(no phase pill place: ${e.message})`; } };
const UNREAD_WORDS = ['Not begun', 'No events yet'];

test('item 3, AC6: on a first open, while any part is unread: no phase, milestone or event row; "Checking <project>…" once in the page\'s text; the pill says "Checking"; no row says "Not begun" or "No events yet"', () => {
  const run = R.first();
  const done = doneMinute(run.result);
  const errs = [];
  for (const m of minutesOf(run.result.views)) {
    if (done != null && m >= done) break;
    const v = run.result.views[m];
    const bad = (v.rows || []).filter((r) => ['phase', 'milestone', 'event'].includes(r.item));
    if (bad.length) errs.push(`minute ${m}: ${bad.length} phase, milestone or event row(s) drawn while a part is unread`);
    if (checking(v) !== 1) errs.push(`minute ${m}: "Checking Service-Desk…" ${checking(v)} times in the page's text, not once`);
    if (!/Checking/.test(String(pill(v)))) errs.push(`minute ${m}: the phase pill says ${JSON.stringify(pill(v))}, not "Checking"`);
    for (const w of UNREAD_WORDS) if (flat(v.text).includes(w)) errs.push(`minute ${m}: "${w}" drawn while a part is unread`);
    if (errs.length > 20) break;
  }
  if (done == null) errs.push('the list was never drawn');
  assert.deepEqual(errs, []);
});

test('item 3, AC6: on a later open, the kept rows and their numbers are drawn unchanged until the read finishes, then replaced whole; no "Not begun" or "No events yet" while a part is unread', () => {
  const run = R.b9aPush();
  const ms = minutesOf(run.result.views);
  const errs = [];
  const first = run.result.views[ms[0]];
  if (!listed(first)) errs.push(`minute ${ms[0]}: the kept list is not drawn at once`);
  const k0 = rowsKey(first);
  const change = ms.find((m) => rowsKey(run.result.views[m]) !== k0);
  if (change == null) errs.push('the list never changed after a push of 211 commits');
  for (const m of ms) {
    if (change != null && m >= change) break;
    for (const w of UNREAD_WORDS) if (flat(run.result.views[m].text).includes(w)) errs.push(`minute ${m}: "${w}" drawn while a part is unread`);
  }
  if (change != null && rowsKey(run.result.views[change]) !== rowsKey(lastView(run.result))) errs.push(`the new list was not drawn whole in one draw: minute ${change}'s rows differ from the last view's, with no read between that brings a change`);
  assert.deepEqual(errs, []);
});

test('item 3, AC5: on opening, at most 100 event rows are drawn (a first open\'s list once read, and a later open\'s kept list)', () => {
  const errs = [];
  const f = R.first(); const done = doneMinute(f.result);
  for (const [label, v] of [['first open, once read', done == null ? null : f.result.views[done]], ['later open, minute 0', R.later().result.views[minutesOf(R.later().result.views)[0]]]]) {
    if (!v) { errs.push(`${label}: no view`); continue; }
    const n = (v.rows || []).filter((r) => r.item === 'event').length;
    if (n > 100) errs.push(`${label}: ${n} event rows drawn on opening, over 100`);
    if (!n) errs.push(`${label}: no event row drawn`);
  }
  assert.deepEqual(errs, []);
});

test('item 3, AC5: the reader does not run on a poll answered 304 (a later open with nothing changed)', () => {
  const run = R.later();
  const b = run.result.builds || {};
  const total = Object.values(b).reduce((s, n) => s + Number(n || 0), 0);
  const late2 = Object.entries(b).filter(([m, n]) => Number(m) >= 2 && Number(n) > 0);
  assert.ok(total <= 1, `the event reader ran ${total} times at a later open with nothing changed (${JSON.stringify(b)})`);
  assert.deepEqual(late2, [], 'the event reader ran after minute 1, on polls answered 304');
});

test('item 3, AC5: the reader does not run when a minute passes with no read that brings a change (a first open, once every part is read)', () => {
  const run = R.first();
  const done = doneMinute(run.result);
  assert.ok(done != null, 'the list was never drawn');
  const after = Object.entries(run.result.builds || {}).filter(([m, n]) => Number(m) > done + 1 && Number(n) > 0);
  assert.deepEqual(after, [], `the event reader ran after minute ${done + 1}, with nothing new read`);
});

test('item 3, AC8: At work now names the open Chief of Staff sessions AC51 places in the project and no others: on Service-Desk at 131984fa none is placed, so it reads "no AI session here"', () => {
  const v = lastView(R.first().result);
  assert.ok(v && v.at_work, 'the last view has no At work now object');
  assert.deepEqual(v.at_work.sessions || [], [], 'At work now names a session AC51 does not place in Service-Desk (the Design reviewer found 6 or 7 open, none placed; specs/S-025.md AC8)');
  assert.ok(/no AI session here/.test(flat(v.text)), 'the page does not read "At work now · no AI session here"');
});

test('item 3, AC9: a first open whose reads fail, nothing kept: "Checking <project>…" before 4 minutes and after, AC14a\'s Late banner joining it after 4, and never "Can\'t read since"', () => {
  const run = R.failFirst();
  const errs = [];
  for (const m of minutesOf(run.result.views)) {
    const v = run.result.views[m];
    if (!checking(v)) errs.push(`minute ${m}: no "Checking Service-Desk…"`);
    if (/Can[’']t read since/.test(String(v.text))) errs.push(`minute ${m}: "Can't read since" for a project the device never read`);
    if (m < 4 && late(v)) errs.push(`minute ${m}: the Late banner before 4 minutes`);
    if (m >= 5 && !/Late: no read has worked/.test(flat(v.text))) errs.push(`minute ${m}: no AC14a Late banner ("Late: no read has worked …") after 4 minutes`);
  }
  if (!minutesOf(run.result.views).some((m) => m >= 5)) errs.push('no view after minute 4');
  assert.deepEqual(errs, []);
});

test('item 3, AC10: with the project\'s page unfinished, its reads waiting at the floor, while the desk\'s own read has finished: no Late banner (the floor case)', () => {
  const run = R.floor();
  const desk = run.fake.filter((x) => x.for === 'desk' && ['blob', 'history', 'tree'].includes(x.kind));
  const md = desk.length ? Math.floor(desk[desk.length - 1].minute) + 1 : 0;
  const waiting = run.result.waits.filter((m) => m >= md);
  assert.ok(waiting.length, `the page's reads never waited at the floor after the desk's own read finished (minute ${md}) (case fault)`);
  const shown = waiting.filter((m) => run.result.views[m] && late(run.result.views[m]));
  assert.deepEqual(shown, [], 'the Late banner shown while only the page\'s reads are unfinished');
});

test('item 3, AC11: "Can\'t read since <time>" gives the kept read\'s time when no read since has finished (a later open, a day on, whose reads fail)', () => {
  const run = R.failKept();
  const kept = R.first();
  const ms = minutesOf(run.result.views);
  const block = ms.map((m) => run.result.views[m]).find((v) => /Can[’']t read since/.test(String(v.text)));
  assert.ok(block, 'no view draws "Can\'t read since" after three failed reads, for a project the device holds a read of');
  const t = flat(block.text).slice(flat(block.text).search(/Can't read since/));
  const keptMinutes = minutesOf(kept.result.views).map((m) => iso(T0 + m * 60000));
  const nowMinutes = ms.map((m) => iso(run.spec.start_ms + m * 60000));
  assert.ok(keptMinutes.some((k) => holdsClock(t.slice(0, 60), k)), `the block's time is not a time of the kept read (${keptMinutes[0]} to ${keptMinutes[keptMinutes.length - 1]}): ${t.slice(0, 60)}`);
  assert.ok(!nowMinutes.some((k) => holdsClock(t.slice(0, 60), k)), `the block's time is a time of this opening's failed reads: ${t.slice(0, 60)}`);
});

// AC12, S25-3: on Service-Desk at 131984fa, once every part is read, an event of the list is placed in a phase, so the
// pill names the phase of the newest event placed in one (the round 3 brief's item 6, as AC12 has it). An event is placed
// in a phase when J1's `number` begins with that phase row's number: S-022 AC1 fixes the phases' numbers by their place
// among Discovery, Design, Build and Launch (1 to 4), and the project-level rows (5 on) hold no phase (S-022 AC2, AC3).
// Its time is its `occurred_at`, else its `recorded_at`. AC12's two other cases (a status-file phase; the plan's first
// phase, with none) need a status file's phase, whose form no record of the four projects holds (README.md, S25-3).
const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];
const phaseWords = (t) => PHASES.filter((p) => new RegExp(`\\b${p}\\b`).test(String(t)));
test('item 3, AC12: once every part is read the pill names the phase of the newest event placed in a phase, never "Checking"; while a part is unread it says "Checking"', () => {
  const run = R.first();
  const done = doneMinute(run.result);
  assert.ok(done != null, 'the list was never drawn');
  if (done > 0) assert.ok(/Checking/.test(String(pill(run.result.views[done - 1]))), 'the pill does not say "Checking" while a part is unread');
  const v = lastView(run.result);
  const evs = ((v && v.events) || []).filter((e) => typeof e.number === 'string' && /^[1-4](\.|$)/.test(e.number) && e.number.includes('.'));
  const when = (e) => instant(e.occurred_at !== NR ? e.occurred_at : e.recorded_at);
  const timed = evs.filter((e) => Number.isFinite(when(e)));
  assert.ok(timed.length, 'no event of Service-Desk\'s list is placed in a phase (numbered inside a phase row, 1 to 4), though its plans and records place them (case fault, or no event numbered)');
  const newest = Math.max(...timed.map(when));
  const want = new Set(timed.filter((e) => when(e) === newest).map((e) => PHASES[Number(e.number.split('.')[0]) - 1]));
  const errs = [];
  for (const [label, view] of [[`minute ${done}, once every part is read`, run.result.views[done]], ['the last minute', v]]) {
    const p = String(pill(view));
    const named = phaseWords(p);
    if (/Checking/.test(p) || /no phase pill place/.test(p)) errs.push(`${label}: the pill says ${JSON.stringify(p)}`);
    else if (named.length !== 1 || !want.has(named[0])) errs.push(`${label}: the pill says ${JSON.stringify(p)}; the newest event placed in a phase (${new Date(newest).toISOString()}) is in ${[...want].join(' or ')}`);
  }
  console.log(`# AC12: newest placed event at ${new Date(newest).toISOString()} in ${[...want].join(' or ')}; the pill says ${JSON.stringify(String(pill(v)))}`);
  assert.deepEqual(errs, []);
});
