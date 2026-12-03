// join-test: S-018/J17
// J17 — the operating model's new records -> the desk's places (specs/S-018.md line 434), with AC55
// (lines 169-177), AC52's own words for a missing record (line 166) and AC51's sessions (line 165).
// Each place AC55 names is read from the view result's `places` map (d2-README, "The view kind,
// extended in round 2"), exactly, never by finding "not recorded" somewhere on the page.
// - Missing: real records holding no batch record (cases/d2, part 1's cases).
// - Present and unreadable, for the records whose form is fixed today: batch 1's session-line keys
//   (model S-040 AC3, in force on Service-Desk's main since cb03ee60; governance/checks/v3_checks.py
//   SESSION_OPTIONAL and SNAPSHOT_KEYS) and the handoff's fixed headings (the model's 3.8 text: Got done,
//   You ruled, Still open, Next starts with). cases/d2/S018-D2-session-batch1.json adds sample values of
//   those keys to a real session's lines (marked `sample`), beside its real handoff; the unreadable
//   variant breaks each key against the desk's own check, built below and marked `altered`.
// - Present and unreadable for the records whose form is fixed nowhere yet (d2-README open point D2-1)
//   is a skipped test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, runRead, view, place, has, flat, projectAddress, sheetAddress, NR, enc } from './d2-lib.mjs';

const four = loadD2('S018-D2-four-projects').data;
const j1 = (id) => part1Cases('j1').find((x) => x.data.case === id).data;
const same = (a, b) => flat(a) === flat(b);

function exactly(r, name, want, errs, where) {
  let got;
  try { got = place(r, name); } catch (e) { errs.push(`${where}: ${e.message}`); return; }
  if (want === null ? got !== null : !(typeof got === 'string' && same(got, want))) {
    errs.push(`${where}: place "${name}" draws ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  }
}

// ---------- missing (every batch record AC55 names, absent from real records) ----------
test('J17, AC55 (T11): an event\'s title is its record\'s own subject and its outcome "not recorded", on its row and its sheet', () => {
  const errs = [];
  for (const { data } of [...part1Cases('j1'), { data: four }]) {
    for (const e of readOf(data)) {
      if (e.plain_title !== NR) errs.push(`${data.case} ${e.id}: plain_title ${JSON.stringify(e.plain_title)} with no batch 1 record for T11`);
      if (e.outcome !== NR) errs.push(`${data.case} ${e.id}: outcome ${JSON.stringify(e.outcome)} with no batch 1 record for T11`);
    }
  }
  for (const e of readOf(four)) {
    const r = view(four, { address: sheetAddress(e) });
    exactly(r, 'title', e.title, errs, `${e.id}'s sheet`);
    exactly(r, 'outcome', NR, errs, `${e.id}'s sheet`);
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17, AC55, AC52 (T12, T17, T18, T31, T16, T2, A1-A4, T21; S2, S3): each project\'s page and About draw the design\'s words or "not recorded", and draw no meter, flag, outlook mark, tag or action plan', () => {
  const errs = [];
  for (const p of [...new Set(readOf(four).map((e) => e.project))]) {
    const r = view(four, { address: projectAddress(p) });
    exactly(r, 'phase pill', 'No phases yet', errs, p);
    exactly(r, 'ahead', 'No plan on record yet', errs, p);
    exactly(r, 'project line', NR, errs, p);
    exactly(r, 'sprint branch', NR, errs, p);
    for (const none of ['context meter', 'handover flag', 'outlook mark', 'needs tags', 'why tags', 'action plan', 'gauge number']) exactly(r, none, null, errs, p);
    const about = view(four, { address: `${projectAddress(p)}/s/about/${enc(p)}` });
    exactly(about, 'purpose', NR, errs, `${p} About`);
    const home = view(four, { address: '#/' });
    exactly(home, 'handover flag', null, errs, `#/ (${p}'s line)`);
  }
  const more = view(four, { address: '#/more' });
  exactly(more, 'spend', 'Not recorded yet', errs, '#/more');
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17, AC55 (T3): a pipeline run\'s session tag reads Run and its session "not recorded", never a session matched by time', () => {
  const data = j1('S018-J1-check');
  const ev = readOf(data).filter((e) => e.kind === 'check');
  assert.ok(ev.length > 0, 'part 1\'s S018-J1-check gave no check event');
  const errs = [];
  for (const e of ev) {
    if (e.session !== NR) errs.push(`${e.id}: session ${JSON.stringify(e.session)} for a run, with no batch 1 record for T3`);
    const r = view(data, { address: sheetAddress(e) });
    if (r.session_tag !== 'Run') errs.push(`${e.id}: the tag reads ${r.session_tag}`);
    if (r.session !== NR) errs.push(`${e.id}: the bubble's session is ${JSON.stringify(r.session)}`);
    exactly(r, 'session', NR, errs, `${e.id}'s sheet`);
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17, AC55 (T29): a research record that names no milestone shows its milestone "not recorded"', () => {
  const data = j1('S018-J1-research-no-request');
  const ev = readOf(data).filter((e) => e.kind === 'research');
  assert.ok(ev.length > 0, 'part 1\'s S018-J1-research-no-request gave no research event');
  const errs = [];
  for (const e of ev) exactly(view(data, { address: sheetAddress(e) }), 'milestone', NR, errs, `${e.id}'s sheet`);
  assert.deepEqual(errs, [], errs.join('\n'));
});

// ---------- sessions: missing, present, unreadable (S1, S2, S3, T9, T32; J16) ----------
const SESSION_PLACES = ['session name', 'context', 'handover needed', 'started from', 'session project'];
const HANDOVER_PLACES = ['got done', 'you ruled', 'still open', 'next starts with', 'outlook'];

function sessionViews(data, sid) {
  const ev = readOf(data);
  const start = ev.find((e) => e.kind === 'session start' && ((e.session !== NR && e.session.id === sid) || e.id.includes(sid)));
  if (!start) throw new Error(`${data.case}: no session start event for ${sid}`);
  const list = view(data, { address: `${projectAddress(start.project)}/s/sessions/${enc(sid)}` });
  const ho = ev.find((e) => e.kind === 'handover');
  const card = ho ? view(data, { address: sheetAddress(ho, 'handover') }) : null;
  return { start, list, card, ho };
}

test('J17, AC55, AC51 (missing): a session whose lines hold none of batch 1\'s keys, and a handoff without its fixed headings, draw "not recorded" in each place and no flag or meter (part 1\'s S018-J16-start-end)', () => {
  const data = part1Cases('j16').find((x) => x.data.case === 'S018-J16-start-end').data;
  const { list, card } = sessionViews(data, 'session_01QBwHGNazv3PGnrNErBEZfX');
  const errs = [];
  for (const p of SESSION_PLACES) exactly(list, p, NR, errs, 'SessionList');
  exactly(list, 'context meter', null, errs, 'SessionList');
  exactly(list, 'handover flag', null, errs, 'SessionList');
  assert.ok(card, 'no handover event for docs/handoff/2026-11-09-chief-of-staff-p002-27.md');
  for (const p of HANDOVER_PLACES) exactly(card, p, NR, errs, 'the handover card');
  assert.deepEqual(errs, [], errs.join('\n'));
});

const B1 = loadD2('S018-D2-session-batch1');
const SID = 'session_01QBwHGKTEFs33uZUc51nZ5x';
const SF = `sessions/chief-of-staff/${SID}.jsonl`;
const HO = 'docs/handoff/2026-12-03-chief-of-staff-p005-35.md';
const linesOf = (data) => data.projects[0].files[SF].trim().split('\n').map((l) => JSON.parse(l));
// A heading's section of the handoff: its first line of text.
function firstLine(text, heading) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => l.startsWith(`## ${heading}`));
  if (i < 0) return null;
  for (let k = i + 1; k < lines.length && !lines[k].startsWith('## '); k += 1) if (lines[k].trim()) return lines[k].replace(/^[-*\s]+/, '').replace(/\*\*/g, '').trim();
  return null;
}

test('J17, AC55, AC51, J16 (present): batch 1\'s session keys and the handoff\'s headings, in their fixed form, are shown as recorded (cases/d2/S018-D2-session-batch1, sample values on a real session)', () => {
  const data = B1.data;
  const L = linesOf(data);
  const start = L[0];
  const end = L[L.length - 1];
  const errs = [];
  // J16's object (line 433), through part 1's read kind
  const r = runRead(data);
  const s = (r.sessions || []).find((x) => x.session === SID);
  if (!s) errs.push(`J16: no session object for ${SID}`);
  else {
    if (s.name !== start.name) errs.push(`J16 name ${JSON.stringify(s.name)}, the start line's is ${JSON.stringify(start.name)}`);
    if (s.started_from !== start.from_handover) errs.push(`J16 started_from ${JSON.stringify(s.started_from)}, the start line's from_handover is ${JSON.stringify(start.from_handover)}`);
    if (s.handover !== end.handover) errs.push(`J16 handover ${JSON.stringify(s.handover)}, the end line's is ${JSON.stringify(end.handover)}`);
    if (!(s.handover_needed && s.handover_needed.reason === end.handover_required.reason)) errs.push(`J16 handover_needed ${JSON.stringify(s.handover_needed)}, the end line's handover_required is ${JSON.stringify(end.handover_required)}`);
    if (![end.context_used, end.context_used * 100].includes(s.context_share)) errs.push(`J16 context_share ${JSON.stringify(s.context_share)}, the end line's context_used is ${end.context_used}`);
    if (!(Array.isArray(s.projects) && s.projects.some((x) => x.project === 'P-005' || String(x.project).endsWith('P-005')))) errs.push(`J16 projects ${JSON.stringify(s.projects)} does not hold P-005`);
    if (s.tokens !== NR) errs.push(`J16 tokens ${JSON.stringify(s.tokens)}: the usage object's figures are null`);
  }
  const { start: ev, list, card } = sessionViews(data, SID);
  if (ev.reconstructed) errs.push(`${ev.id}: placed by its own record (the start line's project), so not reconstructed`);
  exactly(list, 'session name', start.name, errs, 'SessionList');
  exactly(list, 'started from', start.from_handover, errs, 'SessionList');
  exactly(list, 'handover needed', end.handover_required.reason, errs, 'SessionList');
  exactly(list, 'session project', 'P-005', errs, 'SessionList');
  try { if (!/91\s*%/.test(place(list, 'context') || '')) errs.push(`SessionList: place "context" draws ${JSON.stringify(place(list, 'context'))}, not 91%`); } catch (e) { errs.push(e.message); }
  try { if (place(list, 'context meter') === null) errs.push('SessionList: no context meter, though the session\'s context share is recorded'); } catch (e) { errs.push(e.message); }
  if (!card) errs.push('no handover event for part 35');
  else {
    const text = data.projects[0].files[HO];
    for (const [p, h] of [['got done', 'Got done'], ['you ruled', 'You ruled'], ['still open', 'Still open'], ['next starts with', 'Next starts with']]) {
      const want = firstLine(text, h);
      let got;
      try { got = place(card, p); } catch (e) { errs.push(e.message); continue; }
      if (!(typeof got === 'string' && flat(got).includes(flat(want)))) errs.push(`the handover card's "${p}" draws ${JSON.stringify(got)}, which does not hold the handoff's ${JSON.stringify(want)}`);
    }
    exactly(card, 'outlook', end.snapshot[0].outlook, errs, 'the handover card');
    exactly(card, 'marks', end.snapshot[0].marks.join(', '), errs, 'the handover card');
    for (const k of ['idea', 'established', 'left_open', 'next', 'heading']) if (!has(card, end.snapshot[0][k])) errs.push(`the handover card does not show the snapshot's ${k}: ${JSON.stringify(end.snapshot[0][k])}`);
  }
  // the project's list: the start among its rows, by its own record
  const page = view(data, { address: projectAddress(ev.project), do: ['open folds', ...Array(10).fill('load earlier')] });
  const row = page.rows.find((x) => x.item === 'session start' && x.event === ev.id);
  if (!row) errs.push(`${ev.id}: not in ${ev.project}'s list, though its start line names P-005`);
  else if (row.marks.includes('reconstructed')) errs.push(`${ev.id}: marked reconstructed, though placed by its own record`);
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17 (unreadable): a batch 1 key the desk cannot parse is "not recorded", never a partial or guessed value', () => {
  const data = JSON.parse(JSON.stringify(B1.data));
  data.case = 'S018-D2-session-batch1-unreadable';
  const L = linesOf(data);
  // each against the desk's own check (v3_checks SESSION_RULES): a name holding a code and a backtick,
  // a context share above 1, a flag with no reason, an empty from_handover, an outlook not in the five
  L[0].name = 'Freezing `S-018`';
  L[0].from_handover = '';
  for (const l of L) if (l.event === 'checkin') l.context_used = 1.7;
  const end = L[L.length - 1];
  end.context_used = 1.7;
  end.handover_required = {};
  end.snapshot[0].outlook = 'Fine';
  data.projects[0].files[SF] = L.map((l) => JSON.stringify(l)).join('\n') + '\n';
  data.altered = [{ file: SF, note: 'name with a code and a backtick; from_handover empty; context_used 1.7; handover_required {}; snapshot outlook "Fine": each refused by v3_checks sessions' }];
  const { list, card } = sessionViews(data, SID);
  const errs = [];
  for (const p of ['session name', 'context', 'handover needed', 'started from']) exactly(list, p, NR, errs, 'SessionList');
  exactly(list, 'context meter', null, errs, 'SessionList');
  exactly(list, 'handover flag', null, errs, 'SessionList');
  if (card) exactly(card, 'outlook', NR, errs, 'the handover card');
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17: a record whose form is fixed nowhere yet, present -> its value; present but unreadable -> "not recorded"', { skip: 'the pipeline\'s fields (outcome, state_line, started_by, the card\'s block), T19\'s waits-on-owner, and batch 2 have no fixed form on any main (d2-README open point D2-1, with the search); J17 forbids assuming field names before the batch is in force; to be written with each' }, () => {});
