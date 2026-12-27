// S-020 locked check. Check author, written from specs/S-020.md (frozen 2026-12-06 at draft
// 4) before any work exists. Stdlib only. It supersedes, for S-020, the tests of
// tests/acceptance/S-018/d2-j17-not-recorded.test.mjs that the spec's section "Locked checks whose meaning S-019 changes" changes
// (specs/S-020.md:774): J17, AC55, the two tests that write an address out, the address only; its other tests build theirs through d2-lib.mjs and run from S-018.
// Below the marker line is S-018's file with only those tests kept, each address written out moved under `#/t/`
// (and `#\/` in a pattern under `#\/t\/`), and its imports of S-018's standing helpers naming S-018's files;
// nothing else differs (s020-ledger.test.mjs holds that). Its import of ./d2-lib.mjs or ./d3-lib.mjs is S-020's copy.
import { reviewName } from '../S-035/s035-names.mjs'; const titled = (e, t) => (t.plain_title !== NR ? t.plain_title : reviewName(e) || e.title); // S-035 AC6 (L-0230): a review with no title has a name made from its own record; the three titles below ask this. The tests of the S-018 file not copied here stand and run from tests/acceptance/S-018/ (run.cjs).
// ---- copied from tests/acceptance/S-018/d2-j17-not-recorded.test.mjs ----
// join-test: S-018/J17
// J17 — the operating model's new records -> the desk's places (specs/S-018.md line 434), with AC55
// (lines 169-177), AC52's own words for a missing record (line 166) and AC51's sessions (line 165).
// Every place AC55 names is a row of d2-README's table "AC55's places": its `places` name, the case it
// is checked on (one that holds the thing the place describes) and its exact words, or the open point
// saying why no record or fixed form exists for it. Each test below names the rows it checks. A place
// is read from the view result's `places` map (d2-lib.mjs `place`), never by finding words somewhere on
// the page; a place that draws nothing is null, never "not recorded".
// - Missing: real records that hold none of the batch's records.
// - Present: real records in a form fixed today. T11's record as the owner read it (d2-t11.mjs; the
//   model's 3.8 text and Service-Desk AGENTS.md "Titles, outcomes and purposes"): 55 of
//   S018-D2-history's 60 real commits, and S018-D2-t11-forms's commit, verdict file and pull requests on
//   both sides of the time Service-Desk took the form (2026-12-01T02:20:43Z, L-0062); batch 1's
//   session-line keys (model S-040 AC3; v3_checks.py SESSION_OPTIONAL, SNAPSHOT_KEYS) are sample values
//   on a real session (cases/d2/S018-D2-session-batch1, marked `sample`), beside its real handoff.
// - Unreadable: the session keys broken against the desk's own check, built below and marked `altered`.
// - Present and unreadable for the forms fixed nowhere yet (d2-README D2-1), and for the plan's and the
//   question's sample forms (D2-15): a skipped test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { t11Of, outcomeMeets } from '../S-018/d2-t11.mjs';
import { loadD2, part1Cases, readOf, runRead, view, place, has, flat, j4Of, waitingWorld, projectAddress, eventAddress, sheetAddress, when, instant, NR, enc, deskProject } from './d2-lib.mjs';

const four = loadD2('S018-D2-four-projects').data;
const history = loadD2('S018-D2-history').data;
const levels = loadD2('S018-D2-levels').data;
const atWork = loadD2('S018-D2-at-work').data;
const j1 = (id) => part1Cases('j1').find((x) => x.data.case === id).data;
const NONE = null;

// want: a string (exact, spaces and quotes flattened), NR, NONE (the place draws nothing), or
// { includes: [...] } (every one), { anyOf: [...] } (one of them, exactly), { not: [...] } (none of them).
function check(r, name, want, errs, where) {
  let got;
  try { got = place(r, name); } catch (e) { errs.push(`${where}: ${e.message}`); return; }
  const say = (w) => errs.push(`${where}: place "${name}" draws ${JSON.stringify(got)}, not ${w}`);
  if (want === NONE) { if (got !== null) say('nothing (null)'); return; }
  if (typeof want === 'string') { if (!(typeof got === 'string' && flat(got) === flat(want))) say(JSON.stringify(want)); return; }
  if (typeof got !== 'string') { say(JSON.stringify(want)); return; }
  if (want.includes && !want.includes.every((w) => flat(got).includes(flat(w)))) say(`words holding ${JSON.stringify(want.includes)}`);
  if (want.anyOf && !want.anyOf.some((w) => flat(got) === flat(w))) say(`one of ${JSON.stringify(want.anyOf)}`);
  if (want.not && want.not.some((w) => flat(got).includes(flat(w)))) say(`words without ${JSON.stringify(want.not)}`);
}

// T11's record for each event, as the owner read it for both parts (d2-t11.mjs: a commit's subject and
// `Outcome:` sentence where its last paragraph carries `Agent-Session:` and `Outcome:`; a pull request's
// title and outcome sentence where its body has its own `## Purpose`; a verdict file's `Outcome:` after
// `Verdict:` with plain_title "not recorded"; anything else "not recorded"; each only on a Service-Desk
// record made at or after 2026-12-01T02:20:43Z, when L-0062 was written; a commit matched by a sha
// prefix of 7 or more).
function outcomes(data) {
  const m = new Map();
  for (const e of readOf(data)) m.set(e.id, t11Of(e, data));
  return m;
}
const showT = (t) => typeof t === 'string' ? JSON.stringify(t) : `one whole sentence of the "What this means for you" paragraph ${JSON.stringify(t.sentenceOf)}`;
// A place that must draw T11's outcome: exactly, or (a pull request not in PR_OUTCOMES) one sentence of its paragraph.
function checkOutcome(r, name, want, errs, where) {
  if (typeof want === 'string') { check(r, name, want, errs, where); return; }
  let got;
  try { got = place(r, name); } catch (e) { errs.push(`${where}: ${e.message}`); return; }
  if (!outcomeMeets(got, want)) errs.push(`${where}: place "${name}" draws ${JSON.stringify(got)}, not ${showT(want)}`);
}
// A day as the session's tag may give it (AC55: "its role and the day it began").
function dayForms(t) {
  const d = new Date(instant(t) - 6 * 3600000); // Chicago in November and December (UTC-6)
  const mon = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const month = d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
  const n = d.getUTCDate();
  return [`${mon} ${n}`, `${n} ${mon}`, `${month} ${n}`, `${n} ${month}`, d.toISOString().slice(0, 10)];
}
const anyDay = (r, name, t, errs, where) => {
  let got;
  try { got = place(r, name); } catch (e) { errs.push(`${where}: ${e.message}`); return; }
  if (!(typeof got === 'string' && dayForms(t).some((d) => flat(got).includes(d)))) errs.push(`${where}: place "${name}" draws ${JSON.stringify(got)}, not the day it began (${dayForms(t)[0]})`);
};

// ---------- T11: plain titles and outcomes (table rows 1-9) ----------
const t11forms = loadD2('S018-D2-t11-forms').data;
test('J17, AC55 (T11): each event\'s plain title and outcome are T11\'s record as the owner read it (a commit\'s subject and `Outcome:`, a pull request\'s title and outcome sentence, a verdict file\'s `Outcome:`, each only on Service-Desk records made at or after L-0062 was written, 6fa6c955), else "not recorded": in J1, on its row, its ShortCard, its sheet and the bell\'s entries (S018-D2-history, S018-D2-t11-forms, part 1\'s cases)', () => {
  const errs = [];
  // J1's fields, on every kind and on every record part 1's cases hold
  const P1 = ['j1', 'j2', 'j16', 'ac8'].flatMap((sub) => part1Cases(sub).map((x) => x.data));
  for (const data of [history, four, t11forms, ...P1]) {
    const want = outcomes(data);
    for (const e of readOf(data)) {
      const t = want.get(e.id);
      if (!outcomeMeets(e.outcome, t.outcome)) errs.push(`${data.case} ${e.id} (${e.kind}): J1 outcome ${JSON.stringify(e.outcome)}, T11's record gives ${showT(t.outcome)}`);
      if (e.plain_title !== t.plain_title) errs.push(`${data.case} ${e.id} (${e.kind}): J1 plain_title ${JSON.stringify(e.plain_title)}, T11's record gives ${JSON.stringify(t.plain_title)}`);
    }
  }
  // Not vacuous: S018-D2-history's 55 trailer commits (all made after L-0062 was written) and 5 without;
  // and S018-D2-t11-forms's records on both sides of it (2026-12-01T02:20:43Z).
  const want = outcomes(history);
  const ev = readOf(history);
  const with_ = ev.filter((e) => want.get(e.id).outcome !== NR);
  const without = ev.filter((e) => want.get(e.id).outcome === NR);
  if (with_.length < 50 || without.length < 5) errs.push(`S018-D2-history: ${with_.length} events with T11's record and ${without.length} without, not 55 and 5`);
  const fev = readOf(t11forms);
  const fw = outcomes(t11forms);
  const by = (pred, what, outcomeWanted) => {
    const hit = fev.filter(pred);
    if (!hit.length) errs.push(`S018-D2-t11-forms: J1 drew no event for ${what}`);
    for (const e of hit) if ((fw.get(e.id).outcome === NR) === outcomeWanted) errs.push(`S018-D2-t11-forms: ${what} (${e.id}) ${outcomeWanted ? 'should' : 'should not'} hold T11's record`);
  };
  by((e) => e.kind === 'commit' && /ff94249b/.test(`${e.id} ${e.source}`), 'commit ff94249b (its trailer, made at 02:31:55Z, after L-0062)', true);
  by((e) => e.kind === 'pull request' && /\/pull\/490\b|\/490$/.test(`${e.source} ${e.id}`), 'pull request #490 (`## Purpose`, opened at 01:49:06Z, before L-0062)', false);
  by((e) => e.kind === 'pull request' && /\/pull\/494\b|\/494$/.test(`${e.source} ${e.id}`), 'pull request #494 (`## Purpose`, opened after L-0062)', true);
  by((e) => e.kind === 'pull request' && /\/pull\/497\b|\/497$/.test(`${e.source} ${e.id}`), 'pull request #497 (`## Purpose`, opened after L-0062)', true);
  // Another project's records with the form give "not recorded" (C2-AN): Personal-Org-Operating-Model's
  // #65 and #66 (the model's own batch 1 uptake) and #69, each with its own `## Purpose`.
  for (const n of [65, 66, 69]) {
    const pr = t11forms.projects.flatMap((p) => /Personal-Org-Operating-Model$/.test(p.project) ? p.pulls || [] : []).find((x) => x.number === n);
    if (!pr || !/^##\s*Purpose\s*$/m.test(String(pr.body || ''))) errs.push(`S018-D2-t11-forms: Personal-Org-Operating-Model #${n} with its own \`## Purpose\` is not in the case`);
    by((e) => e.kind === 'pull request' && /Personal-Org-Operating-Model$/.test(e.project) && new RegExp(`/pull/${n}\\b|/${n}$`).test(`${e.source} ${e.id}`), `Personal-Org-Operating-Model's pull request #${n} (\`## Purpose\`, in a project the desk has not taken the form for)`, false);
  }
  by((e) => /^reviews\/490\/reviewer\.md/.test(String(e.source)), 'the verdict file reviews/490/reviewer.md (added by ff94249b, after L-0062)', true);
  // row 1-2: the list's rows (60 taps reach the first record of the 60)
  const rowsOf = (data, list) => {
    const w = outcomes(data);
    const page = view(data, { address: projectAddress(list[0].project), do: ['open folds', ...Array(60).fill('load earlier')] });
    for (const e of list) {
      const row = page.rows.find((x) => x.event === e.id);
      if (!row) continue; // rolled up: its row is its step's
      const t = w.get(e.id);
      const title = titled(e, t);
      if (flat(row.title) !== flat(title)) errs.push(`row of ${e.id}: title ${JSON.stringify(row.title)}, not ${JSON.stringify(title)}`);
      checkOutcome(page, `row outcome ${e.id}`, t.outcome, errs, `row of ${e.id}`);
    }
  };
  rowsOf(history, ev);
  for (const p of new Set(fev.map((e) => e.project))) rowsOf(t11forms, fev.filter((e) => e.project === p));
  // rows 3-6: ShortCard and the sheet, on three events with the record and every one without, and every event of S018-D2-t11-forms
  const cards = (data, list) => {
    const w = outcomes(data);
    for (const e of list) {
      const t = w.get(e.id);
      const title = titled(e, t);
      const c = view(data, { address: eventAddress(e) });
      check(c, 'short card title', title, errs, `${e.id} at the pointer`);
      checkOutcome(c, 'short card outcome', t.outcome, errs, `${e.id} at the pointer`);
      const s = view(data, { address: sheetAddress(e) });
      check(s, 'title', title, errs, `${e.id}'s sheet`);
      checkOutcome(s, 'outcome', t.outcome, errs, `${e.id}'s sheet`);
    }
  };
  cards(history, [...with_.slice(0, 3), ...without]);
  cards(t11forms, fev);
  // rows 7-8: the bell's entries, after a last look before the ten newest events
  const times = ev.map((e) => when(e)).filter((t) => !Number.isNaN(t)).sort((a, b) => a - b);
  const look = new Date(times[times.length - 10] - 1000).toISOString();
  const bell = view(history, { address: '#/t/bell', device: { last_look: look } });
  const fresh = ev.filter((e) => when(e) > instant(look) && !e.waits_on_owner && e.rolls_into === null);
  if (!fresh.length) errs.push('no event after the last look');
  for (const e of fresh) {
    const t = want.get(e.id);
    check(bell, `bell title ${e.id}`, titled(e, t), errs, '#/t/bell');
    checkOutcome(bell, `bell outcome ${e.id}`, t.outcome, errs, '#/t/bell');
  }
  assert.deepEqual(errs, [], errs.slice(0, 40).join('\n'));
});

// ---------- T12, T17, T18, T34, A1-A4, T2, S3: a project with no plan (table rows 10-24) ----------
test('J17, AC55, AC52 (T12, T17, T18, T34, A1-A4, T2, S3): a project with no plan, status or session record draws the design\'s words or "not recorded" on its page, About, home and More, and draws no meter, flag, outlook mark, tag or action plan (S018-D2-four-projects)', () => {
  const errs = [];
  const deskNames = four.projects.map((x) => deskProject(four, x.project)); // the desk's own names for the four
  for (const p of deskNames) {
    const short = p.split('/').pop();
    const r = view(four, { address: projectAddress(p) });
    check(r, 'phase pill', 'No phases yet', errs, p);
    check(r, 'ahead', { includes: ['No plan on record yet'] }, errs, p);
    let ps;
    try { ps = place(r, 'phase series'); } catch (e) { errs.push(`${p}: ${e.message}`); }
    if (ps !== undefined && ps !== null && !flat(ps).includes('No phases yet')) errs.push(`${p}: place "phase series" draws ${JSON.stringify(ps)}, neither nothing nor "No phases yet"`);
    check(r, 'project line', NR, errs, p);
    // `<repo>` or `<owner>/<repo>` (spec line 170; README row 11), whichever name the desk records (C2-AR)
    let nm;
    try { nm = place(r, 'project name'); } catch (e) { errs.push(`${p}: ${e.message}`); }
    if (nm !== undefined && !(typeof nm === 'string' && (flat(nm) === short || new RegExp(`^[^/\\s]+/${short.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`).test(flat(nm))))) errs.push(`${p}: place "project name" draws ${JSON.stringify(nm)}, not "${short}" or "<owner>/${short}"`);
    // Nothing waits in these projects: the summary is "Nothing waits on you" or draws nothing; never
    // "not recorded" and never a count of what waits (AC52; C2-AG).
    let sum;
    try { sum = place(r, 'project summary'); } catch (e) { errs.push(`${p}: ${e.message}`); }
    if (sum !== undefined && sum !== null && (typeof sum !== 'string' || flat(sum).includes(NR) || /\b\d+ things? waits? on you/i.test(flat(sum)) || (/waits? on you/i.test(flat(sum)) && !/Nothing waits on you/i.test(flat(sum)))))
      errs.push(`${p}: place "project summary" draws ${JSON.stringify(sum)}, not "Nothing waits on you" or nothing (with nothing waiting, never "not recorded" or a count of what waits)`);
    check(r, 'not milestones yet', NR, errs, p);
    for (const none of ['context meter', 'handover flag', 'outlook mark', 'action plan']) check(r, none, NONE, errs, p);
    const about = view(four, { address: `${projectAddress(p)}/s/about/${enc(p)}` });
    check(about, 'purpose', NR, errs, `${p} About`);
    check(about, 'where it stands', NR, errs, `${p} About`);
    const head = readOf(four).find((e) => e.project === p && e.kind === 'commit');
    if (head) {
      const c = view(four, { address: eventAddress(head) });
      check(c, 'needs tags', NONE, errs, `${head.id} at the pointer`);
      check(c, 'why tags', NONE, errs, `${head.id} at the pointer`);
    }
  }
  check(view(four, { address: '#/t/' }), 'handover flag', NONE, errs, '#/t/');
  const more = view(four, { address: '#/t/more' });
  check(more, 'spend', 'Not recorded yet', errs, '#/t/more');
  check(more, 'ceiling', 'Not recorded yet', errs, '#/t/more');
  check(more, 'usage', NR, errs, '#/t/more');
  // ProjectSummary with something waiting (AC52: the phase and what waits; no status file here)
  const w = waitingWorld();
  const n = j4Of(w).filter((e) => /Personal-Org-Operating-Model$/.test(e.project)).length;
  const qp = (j4Of(w).find((e) => /Personal-Org-Operating-Model$/.test(e.project)) || { project: deskProject(w, 'Personal-Org-Operating-Model') }).project;
  const q = view(w, { address: projectAddress(qp) });
  let s;
  try { s = place(q, 'project summary'); } catch (e) { errs.push(e.message); }
  if (s !== undefined && !(typeof s === 'string' && new RegExp(`\\b${n} things? waits? on you`).test(flat(s)))) errs.push(`Personal-Org-Operating-Model (Q-033 waiting): place "project summary" draws ${JSON.stringify(s)}, not what waits ("${n} thing waits on you")`);
  assert.deepEqual(errs, [], errs.join('\n'));
});

// ---------- T1, T4, T31, T12, T16: the plan ahead on real plans (table rows 25-36) ----------
// A plan's own milestone lines in section 3: [id, done-when words].
function planMilestones(text) {
  const a = text.indexOf('## 3.');
  const b = text.indexOf('## 4.');
  return [...text.slice(a, b).matchAll(/^- .*?\((M[0-9A-Z]+)\) · done when (.*?) · phase:/gm)].map((m) => [m[1], m[2]]);
}

// ---------- T3, T10, T19, T16: runs and pull requests (table rows 37-41) ----------



// ---------- T21, T13, T23, T24, T22, T25, T26: every card (table rows 42-56) ----------
const CARD_CASES = ['from-d3/S018-D3-J4-sd-2026-11-13', 'from-d3/S018-D3-J4-sd-2026-11-17', 'from-d3/S018-D3-J4-sd-2026-11-12-failure', 'from-d3/S018-D3-J4-po-q033-open'];
// A question's options as its record gives them: [letter, the option's words].
function optionsOf(text) {
  const a = text.indexOf('OPTIONS:');
  if (a < 0) return [];
  return [...text.slice(a).matchAll(/^\s+([A-Z])\. (.+)$/gm)].map((m) => [m[1], m[2]]);
}

// ---------- S1, S2, S3, T9, T32: sessions and handovers (table rows 57-75) ----------
const SESSION_NR = ['session name', 'context', 'what it took', 'handover needed', 'started from', 'session project', 'session part'];
const HANDOVER_NR = ['got done', 'you ruled', 'still open', 'next starts with', 'outlook', 'marks'];
const readerOf = (project, path) => `${projectAddress(project)}/r/${enc(path)}`;

function sessionViews(data, sid) {
  const ev = readOf(data);
  const start = ev.find((e) => e.kind === 'session start' && ((e.session !== NR && e.session.id === sid) || e.id.includes(sid)));
  if (!start) throw new Error(`${data.case}: no session start event for ${sid}`);
  const list = view(data, { address: `${projectAddress(start.project)}/s/sessions/${enc(sid)}` });
  const ho = ev.find((e) => e.kind === 'handover');
  const card = ho ? view(data, { address: sheetAddress(ho, 'handover') }) : null;
  return { start, list, card, ho };
}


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



