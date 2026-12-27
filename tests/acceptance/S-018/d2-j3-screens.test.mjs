// join-test: S-018/J3
// J3 — event records -> the desk's screens (specs/S-018.md line 420), with AC9's project page (line
// 152), AC47's numbers on the rows (line 161) and AC51's placing of a session (line 165).
// Real-on-real: the reader's side is real records (cases/d2/S018-D2-history.json, the last 60 commits
// on Service-Desk's main; part 1's cases/j1 and cases/j16), run through the adapter's "read" kind;
// the screens' side is the adapter's "view" kind (d2-README.md) on the same records. J3's awkward
// cases hand the screens event records directly (cases/d2/S018-D2-J3-times.json, built from one real
// verdict file and its commit; two copies with their times taken away, marked "altered").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, view, projectAddress, when, NR, deskProject } from './d2-lib.mjs'; import { reviewName, sameTitle, titleOf } from '../S-035/s035-names.mjs';

const history = loadD2('S018-D2-history');

// What a row must draw from its event, field by field (J3: "They work out no field").
function rowErrors(row, e) {
  const v = [];
  if (row.kind !== e.kind) v.push(`icon by kind: row ${JSON.stringify(row.kind)}, event ${JSON.stringify(e.kind)}`);
  if (row.state_word !== e.state_word) v.push(`word by state: row ${JSON.stringify(row.state_word)}, event ${JSON.stringify(e.state_word)}`);
  if (row.writer !== e.writer) v.push(`writer: row ${JSON.stringify(row.writer)}, event ${JSON.stringify(e.writer)}`);
  if (!sameTitle(row.title, e)) v.push(`title by plain_title or else title${reviewName(e) ? ', or for a review with neither the name S-035 AC6 gives it' : ''}: row ${JSON.stringify(row.title)}, want ${JSON.stringify(titleOf(e))}`);
  if (row.number !== e.number) v.push(`number: row ${JSON.stringify(row.number)}, event ${JSON.stringify(e.number)}`);
  if (row.marks.includes('reconstructed') !== e.reconstructed) v.push(`"reconstructed" mark ${row.marks.includes('reconstructed')}, event reconstructed ${e.reconstructed}`);
  if (row.marks.includes('no longer kept') !== (e.kept === 'no longer kept')) v.push(`"no longer kept" mark against kept ${JSON.stringify(e.kept)}`);
  if (row.marks.includes('from a kept copy') !== (e.kept === 'from a kept copy')) v.push(`"from a kept copy" mark against kept ${JSON.stringify(e.kept)}`);
  return v;
}

// Opens a case's project page with every fold open and every earlier page loaded, so the whole list is
// drawn (AC11 folds phases unless opened; d2-README's "open folds" tap).
function wholeList(c, project) {
  return view(c, { address: projectAddress(project), do: ['open folds', ...Array(60).fill('load earlier')] });
}

function checkList(file, c) {
  const events = readOf(c);
  assert.ok(events.length > 0, `${file}: the reader gave no events`);
  const byProject = new Map();
  for (const e of events) byProject.set(e.project, [...(byProject.get(e.project) || []), e]);
  for (const [project, evs] of byProject) {
    const r = wholeList(c, project);
    assert.equal(r.screen, 'project', `${file}: ${projectAddress(project)} did not open the project's page`);
    const byId = new Map(evs.map((e) => [e.id, e]));
    const rows = r.rows.filter((x) => x.item === 'event');
    const errs = [];
    // every event is drawn once, as its own row or rolled up into the row of the step it serves
    const drawn = new Map();
    for (const x of rows) {
      if (x.event) drawn.set(x.event, (drawn.get(x.event) || 0) + 1);
      for (const id of x.rolled_up) drawn.set(id, (drawn.get(id) || 0) + 1);
    }
    for (const e of evs) {
      const n = drawn.get(e.id) || 0;
      // a session's start and handover are placed by AC51's own rule (tested below), so they may be absent
      const placedByAC51 = ['session start', 'handover'].includes(e.kind);
      if (placedByAC51 ? n > 1 : n !== 1) errs.push(`${e.id}: drawn ${n} times, not once`);
      if (e.rolls_into !== null && rows.some((x) => x.event === e.id)) errs.push(`${e.id}: rolls into ${e.rolls_into} but has a row of its own (a rolled-up line by rolls_into)`);
      if (e.rolls_into !== null) {
        const host = rows.find((x) => x.rolled_up.includes(e.id));
        if (host && host.event !== e.rolls_into) errs.push(`${e.id}: rolled up into the row of ${host.event}, not of ${e.rolls_into}`);
      }
    }
    for (const x of rows) {
      if (!x.event) { errs.push(`an event row with no event id (${JSON.stringify(x.title)}): the screens draw only what the records hand them`); continue; }
      const e = byId.get(x.event);
      if (!e) { errs.push(`row for ${x.event}, which the reader did not give`); continue; }
      for (const m of rowErrors(x, e)) errs.push(`${x.event}: ${m}`);
      if (x.number === null || x.number === '') errs.push(`${x.event}: an event shown in a project's list carries its number (AC47)`);
    }
    // each level reads oldest first (ReadingOrder): within a level, rows with a time never go back in time
    // (within one level: a phase, milestone or sprint heading starts a new run of events)
    let last = -Infinity; let projectLevel = false; // S-022 item 5 (AC2): the project-level rows are a level after the phases
    for (const x of r.rows) {
      if (['phase', 'milestone', 'sprint', 'earlier'].includes(x.item)) { last = -Infinity; continue; } else if (x.item === 'event' && !projectLevel && typeof x.number === 'string' && /^\d+$/.test(x.number)) { projectLevel = true; last = -Infinity; }
      if (x.item !== 'event') continue;
      const e = byId.get(x.event);
      if (!e) continue;
      const t = when(e);
      if (Number.isNaN(t)) continue;
      if (t < last) errs.push(`${x.event}: drawn after a later event (the list reads oldest first, J3, AC9)`);
      last = Math.max(last, t);
    }
    // ending at Now, with At work now, then Ahead (AC9)
    const items = r.rows.map((x) => x.item);
    const now = items.indexOf('now');
    if (now < 0) errs.push('the list does not end at Now (AC9, J3)');
    else {
      if (items.slice(now + 1).some((i) => !['at work', 'ahead'].includes(i))) errs.push(`after Now come only At work now and Ahead (AC9); got ${JSON.stringify(items.slice(now + 1))}`);
      if (!items.includes('at work') || items.indexOf('at work') < now) errs.push('no At work now row after Now (AC9, AC49)');
      if (!items.includes('ahead') || items.indexOf('ahead') < items.indexOf('at work')) errs.push('no Ahead after At work now (AC9, AC52)');
      if (items.slice(0, now).some((i) => ['at work', 'ahead'].includes(i))) errs.push('At work now or Ahead drawn above Now');
    }
    assert.deepEqual(errs, [], `${file}, ${project}:\n  ${errs.slice(0, 40).join('\n  ')}`);
  }
}

test('J3: on a project\'s page each event\'s row draws only its record\'s fields, once, oldest first, ending at Now, At work now and Ahead (60 real commits)', () => {
  checkList(history.file, history.data);
});

for (const { file, data } of part1Cases('j1')) {
  test(`J3 on part 1's ${data.case}: rows draw their events' fields, oldest first, ending at Now`, () => checkList(file, data));
}

test('J3 awkward cases: no occurred_at -> placed by recorded_at, marked "recorded at"; neither -> after the event it follows, "time not recorded"; none of these -> at the end of its piece, "time not recorded"', () => {
  const { file, data } = loadD2('S018-D2-J3-times');
  const project = deskProject(data, data.projects[0].project);
  const r = view(data, { address: projectAddress(project) });
  const rows = r.rows.filter((x) => x.item === 'event');
  const at = (id) => rows.findIndex((x) => x.event === id);
  const [none, follows, verdict, commit] = data.events.map((e) => e.id);
  const errs = [];
  for (const id of [none, follows, verdict, commit]) if (at(id) < 0) errs.push(`${id}: not drawn`);
  if (!errs.length) {
    const row = (id) => rows[at(id)];
    if (!row(verdict).marks.includes('recorded at')) errs.push(`${verdict}: occurred_at not recorded, so marked "recorded at"`);
    if (row(commit).marks.includes('recorded at')) errs.push(`${commit}: has its occurred_at, so no "recorded at" mark`);
    if (at(follows) !== at(verdict) + 1) errs.push(`${follows}: neither time, so placed right after the event it follows (${verdict}); it is at ${at(follows)}, that event at ${at(verdict)}`);
    if (!row(follows).marks.includes('time not recorded')) errs.push(`${follows}: shows "time not recorded"`);
    if (at(none) !== rows.length - 1) errs.push(`${none}: with no time and nothing followed, placed at the end of its piece of work (here the last row)`);
    if (!row(none).marks.includes('time not recorded')) errs.push(`${none}: shows "time not recorded"`);
    for (const x of rows) {
      const e = data.events.find((y) => y.id === x.event);
      for (const m of rowErrors(x, e)) errs.push(`${x.event}: ${m}`);
    }
  }
  assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
});

// AC51 (line 165): until a session's own record names its project, it is placed in a project's list only
// where its own commits (by their Agent-Session: trailer) touch that project's piece of work, marked
// "reconstructed" with those commits as its support, and is otherwise in no project's list.
test('AC51: a session whose own commit touches a piece of work is a row of that project\'s list, marked reconstructed, supported by that commit (S018-D2-at-work: f4800c27 adds questions/P-002-plan-place.md)', () => {
  const { file, data } = loadD2('S018-D2-at-work');
  const SID = 'session_01QBwHGJtoNqbcm5CHZ4r84S';
  const ev = readOf(data).filter((e) => e.kind === 'session start' && (e.session !== NR && e.session.id === SID || e.id.includes(SID)));
  assert.equal(ev.length, 1, `${file}: the reader gives ${ev.length} session start events for ${SID}`);
  const e = ev[0];
  assert.equal(e.reconstructed, true, `${e.id}: placed by its commits, so marked reconstructed (AC2, AC51)`);
  assert.ok(e.supported_by.some((x) => x.includes('f4800c27')), `${e.id}: supported_by ${JSON.stringify(e.supported_by)} does not name f4800c27, the session's commit that touches P-002`);
  const r = wholeList(data, e.project);
  const row = r.rows.find((x) => x.item === 'session start' && (x.event === e.id));
  assert.ok(row, `${e.id}: not a row of ${e.project}'s list`);
  assert.ok(row.marks.includes('reconstructed'), `${e.id}: its row lacks the "reconstructed" mark`);
});

test('AC51: a session whose commits touch no piece of work (only its own session lines) has no start in any project\'s list (part 1\'s S018-J16-start-end)', () => {
  const c = part1Cases('j16').find((x) => x.data.case === 'S018-J16-start-end');
  assert.ok(c, 'part 1\'s case S018-J16-start-end is missing');
  const sid = 'session_01QBwHGNazv3PGnrNErBEZfX';
  const ev = readOf(c.data);
  const starts = ev.filter((e) => e.kind === 'session start' && ((e.session !== NR && e.session.id === sid) || e.id.includes(sid))).map((e) => e.id);
  assert.equal(starts.length, 1, `the reader gives ${starts.length} session start events for ${sid}`);
  for (const p of [...new Set(ev.map((e) => e.project))]) {
    const r = wholeList(c.data, p);
    const items = r.rows.filter((x) => x.item === 'session start' && starts.includes(x.event));
    assert.deepEqual(items.map((x) => x.event), [], `${p}: the session ${sid}, whose only commit (bd690d09) touches its own lines, is in the list`);
  }
});
