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
import { t11Of, outcomeMeets } from './d2-t11.mjs';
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
      const title = t.plain_title !== NR ? t.plain_title : e.title;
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
      const title = t.plain_title !== NR ? t.plain_title : e.title;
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
  const bell = view(history, { address: '#/bell', device: { last_look: look } });
  const fresh = ev.filter((e) => when(e) > instant(look) && !e.waits_on_owner && e.rolls_into === null);
  if (!fresh.length) errs.push('no event after the last look');
  for (const e of fresh) {
    const t = want.get(e.id);
    check(bell, `bell title ${e.id}`, t.plain_title !== NR ? t.plain_title : e.title, errs, '#/bell');
    checkOutcome(bell, `bell outcome ${e.id}`, t.outcome, errs, '#/bell');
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
  check(view(four, { address: '#/' }), 'handover flag', NONE, errs, '#/');
  const more = view(four, { address: '#/more' });
  check(more, 'spend', 'Not recorded yet', errs, '#/more');
  check(more, 'ceiling', 'Not recorded yet', errs, '#/more');
  check(more, 'usage', NR, errs, '#/more');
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
test('J17, AC55, AC52 (T4, T31, T12, T16): each milestone of a real plan shows its plan\'s own Done when, "not recorded" for what it delivers and needs, "No estimate yet", the dashed empty ring; Not milestones yet from intake/later-work.md; a sprint\'s line "not recorded" and its branch GitHub\'s or "not recorded" (S018-D2-levels, S018-D2-sprint)', () => {
  const errs = [];
  const files = levels.projects[0].files;
  const project = deskProject(levels, levels.projects[0].project);
  const ms = [...planMilestones(files['docs/projects/P-003.md']), ...planMilestones(files['docs/projects/P-005.md'])];
  if (ms.length < 6) errs.push(`the plans give ${ms.length} milestone lines, not M4 and M6 to M10`);
  for (const [id, done] of ms) {
    const r = view(levels, { address: `${projectAddress(project)}/s/milestone/${enc(id)}` });
    if (r.not_found) { errs.push(`${id}'s sheet is not found: ${r.not_found}`); continue; }
    check(r, 'delivers', NR, errs, `${id}'s sheet`);
    check(r, 'needs', NR, errs, `${id}'s sheet`);
    check(r, 'finish', 'No estimate yet', errs, `${id}'s sheet`);
    check(r, 'done when', { includes: [done.slice(0, 80)] }, errs, `${id}'s sheet`);
    check(r, 'gauge', 'empty ring', errs, `${id}'s sheet`);
  }
  const page = view(levels, { address: projectAddress(project), do: ['open folds', ...Array(60).fill('load earlier')] });
  check(page, 'not milestones yet', { includes: ['Ask or jot box', 'Upkeep fixes', 'Portfolio pull requests', 'Model-Lab pull request card'] }, errs, project);
  check(page, 'steps next', NONE, errs, project);
  check(page, 'project line', NR, errs, project);
  // a real sprint: M4's PR #465, as P-003's plan names it (S018-D2-sprint). Its line (T12, the pull
  // request's `## Purpose`, which #465 predates) reads "not recorded"; its branch is GitHub's pull request
  // branch or "not recorded" (T16: the desk reads a pull request's branch now; a sprint's own branch
  // record is batch 2), and the pull request's sheet gives GitHub's branch.
  const sp = loadD2('S018-D2-sprint').data;
  const pr = sp.projects[0].pulls[0];
  const spage = view(sp, { address: projectAddress(project), do: ['open folds', ...Array(60).fill('load earlier')] });
  const sprints = spage.rows.filter((x) => x.item === 'sprint');
  if (!sprints.length) errs.push('S018-D2-sprint: no sprint row on the whole list');
  for (const x of sprints) {
    check(spage, `sprint line ${x.number}`, NR, errs, `sprint ${x.number}`);
    check(spage, `sprint branch ${x.number}`, { anyOf: [NR, pr.head.ref] }, errs, `sprint ${x.number}`);
  }
  const pe = readOf(sp).find((e) => e.kind === 'pull request');
  if (!pe) errs.push('S018-D2-sprint: no pull request event for #465');
  else check(view(sp, { address: sheetAddress(pe) }), 'pull branch', { includes: [pr.head.ref] }, errs, `${pe.id}'s sheet`);
  // a gate's sheet: what it waits for is the dashed empty ring (part 3's Design gate P-005-dor-3)
  const d13 = loadD2('from-d3/S018-D3-J4-sd-2026-11-13').data;
  const gate = j4Of(d13).find((e) => e.kind === 'gate');
  if (!gate) errs.push('J4 lists no gate on 13 November');
  else check(view(d13, { address: `${projectAddress(gate.project)}/s/gate/${enc(gate.id)}` }), 'gate gauge', 'empty ring', errs, `${gate.id}'s sheet`);
  assert.deepEqual(errs, [], errs.join('\n'));
});

// ---------- T3, T10, T19, T16: runs and pull requests (table rows 37-41) ----------
test('J17, AC55 (T3, T10, T19): a pipeline run\'s session tag reads Run, its session and tokens "not recorded", and its CheckList row its own word, never "Passed" for a failed run (part 1\'s S018-J1-check)', () => {
  const data = j1('S018-J1-check');
  const ev = readOf(data).filter((e) => e.kind === 'check');
  assert.ok(ev.length > 0, 'part 1\'s S018-J1-check gave no check event');
  const errs = [];
  for (const e of ev) {
    if (e.session !== NR) errs.push(`${e.id}: session ${JSON.stringify(e.session)} for a run, with no batch 1 record for T3`);
    const r = view(data, { address: sheetAddress(e) });
    if (r.session_tag !== 'Run') errs.push(`${e.id}: the tag reads ${r.session_tag}`);
    if (r.session !== NR) errs.push(`${e.id}: the bubble's session is ${JSON.stringify(r.session)}`);
    check(r, 'session', NR, errs, `${e.id}'s sheet`);
    check(r, 'run tokens', NR, errs, `${e.id}'s sheet`);
    const run = data.projects[0].runs.find((x) => e.id.includes(String(x.id)));
    const name = run ? run.name : 'governance';
    check(r, `checklist ${name}`, e.state === 'failed' ? { includes: [e.state_word], not: ['Passed'] } : { includes: [e.state_word] }, errs, `${e.id}'s sheet`);
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17, AC55 (T16): a pull request\'s branch is GitHub\'s, on its sheet (part 1\'s S018-J1-pull-agent)', () => {
  const data = j1('S018-J1-pull-agent');
  const pr = data.projects[0].pulls[0];
  const e = readOf(data).find((x) => x.kind === 'pull request');
  assert.ok(e, 'no pull request event');
  const errs = [];
  check(view(data, { address: sheetAddress(e) }), 'pull branch', { includes: [pr.head.ref] }, errs, `${e.id}'s sheet`);
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17, AC55 (T29): a research record that names no milestone shows its milestone "not recorded"', () => {
  const data = j1('S018-J1-research-no-request');
  const ev = readOf(data).filter((e) => e.kind === 'research');
  assert.ok(ev.length > 0, 'part 1\'s S018-J1-research-no-request gave no research event');
  const errs = [];
  for (const e of ev) check(view(data, { address: sheetAddress(e) }), 'milestone', NR, errs, `${e.id}'s sheet`);
  assert.deepEqual(errs, [], errs.join('\n'));
});

// ---------- T21, T13, T23, T24, T22, T25, T26: every card (table rows 42-56) ----------
const CARD_CASES = ['from-d3/S018-D3-J4-sd-2026-11-13', 'from-d3/S018-D3-J4-sd-2026-11-17', 'from-d3/S018-D3-J4-sd-2026-11-12-failure', 'from-d3/S018-D3-J4-po-q033-open'];
// A question's options as its record gives them: [letter, the option's words].
function optionsOf(text) {
  const a = text.indexOf('OPTIONS:');
  if (a < 0) return [];
  return [...text.slice(a).matchAll(/^\s+([A-Z])\. (.+)$/gm)].map((m) => [m[1], m[2]]);
}
test('J17, AC55 (T21, T13, T23, T24, T22, T25, T26): on every waiting card, gate and question, the decoded card\'s parts read "not recorded" and no outlook mark is drawn; each choice shows its words as the record gives them, its brings, asks and cost "not recorded"; a failed step\'s wording "not recorded"; nothing challenged is drawn; a step\'s cost "not recorded" (part 3\'s real cards)', () => {
  const errs = [];
  const kinds = new Set();
  let choices = 0;
  for (const name of CARD_CASES) {
    const { data } = loadD2(name);
    for (const e of j4Of(data).filter((x) => ['card', 'gate', 'question'].includes(x.kind))) {
      kinds.add(e.kind);
      const r = view(data, { address: `${projectAddress(e.project)}/s/${enc(e.kind)}/${enc(e.id)}` });
      const where = `${name} ${e.id}'s sheet`;
      if (r.not_found) { errs.push(`${where}: not found`); continue; }
      for (const p of ['idea', 'established', 'left open', 'next', 'heading', 'outlook', 'marks', 'step cost']) check(r, p, NR, errs, where);
      for (const p of ['outlook mark', 'challenged']) check(r, p, NONE, errs, where);
      if (e.name === 'Failure card') check(r, 'wording failed', NR, errs, where);
      if (e.kind === 'question') {
        const file = `questions/${e.id.replace(/^question:/, '')}.md`;
        const text = data.projects.map((p) => (p.files || {})[file]).find(Boolean);
        if (!text) { errs.push(`${where}: ${file} is not in the case`); continue; }
        for (const [k, words] of optionsOf(text)) {
          choices += 1;
          check(r, `choice ${k}`, { includes: [words.slice(0, 40)] }, errs, where);
          for (const p of ['brings', 'asks', 'cost']) check(r, `choice ${p} ${k}`, NR, errs, where);
        }
        for (const p of ['sure', 'would change it', 'your answer brings']) check(r, p, NR, errs, where);
      }
    }
  }
  for (const k of ['card', 'gate', 'question']) if (!kinds.has(k)) errs.push(`no waiting ${k} in part 3's cases`);
  if (!choices) errs.push('no question\'s options were read');
  assert.deepEqual(errs, [], errs.slice(0, 40).join('\n'));
});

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

test('J17, AC55, AC51 (missing): a session whose lines hold none of batch 1\'s keys draws "not recorded" in each place, its tag its role and day, no flag or meter; its handover\'s parts "not recorded" and Read the handover opening the file (part 1\'s S018-J16-start-end; S018-D2-at-work)', () => {
  const data = part1Cases('j16').find((x) => x.data.case === 'S018-J16-start-end').data;
  const sid = 'session_01QBwHGNazv3PGnrNErBEZfX';
  const { start, list, card, ho } = sessionViews(data, sid);
  const errs = [];
  for (const p of SESSION_NR) check(list, p, NR, errs, 'SessionList');
  check(list, 'session tag', { includes: ['Chief of Staff'] }, errs, 'SessionList');
  anyDay(list, 'session tag', start.occurred_at, errs, 'SessionList');
  check(list, 'context meter', NONE, errs, 'SessionList');
  check(list, 'handover flag', NONE, errs, 'SessionList');
  assert.ok(card, 'no handover event for docs/handoff/2026-11-09-chief-of-staff-p002-27.md');
  for (const p of HANDOVER_NR) check(card, p, NR, errs, 'the handover card');
  check(card, 'outlook mark', NONE, errs, 'the handover card');
  check(card, 'read the handover', readerOf(ho.project, 'docs/handoff/2026-11-09-chief-of-staff-p002-27.md'), errs, 'the handover card');
  // an open session placed in its project's list (AC51): its SessionItem, At work and its commit's bubble
  const atWork = ((d) => { const f = Object.keys(d.projects[0].files).find((x) => x.startsWith('sessions/chief-of-staff/')); const at = (h) => new Date(Date.parse(d.now) - h * 3600000).toISOString().replace(/\.\d+Z$/, 'Z'); d.projects[0].files[f] = `${d.projects[0].files[f].trimEnd()}\n${JSON.stringify({ event: 'helper', session: f.split('/').pop().replace('.jsonl', ''), role: 'critic', started: at(3), ended: at(2), reported: {} })}\n`; return d; })(JSON.parse(JSON.stringify(loadD2('S018-D2-at-work').data))); const ev = readOf(atWork); // S-036 AC1: at work while it recorded something in the last 24 hours, so a helper's line of two hours before the read is added to the real sample, silent for 30 days: altered
  const s = ev.find((e) => e.kind === 'session start');
  const c = view(atWork, { address: eventAddress(s) });
  check(c, 'it took', NR, errs, `${s.id} at the pointer`);
  check(c, 'session item name', NR, errs, `${s.id} at the pointer`);
  const page = view(atWork, { address: projectAddress(s.project) });
  check(page, 'at work session name', NR, errs, 'At work now');
  check(page, 'context meter', NONE, errs, 'At work now');
  const commit = ev.find((e) => e.kind === 'commit' && e.id.includes('f4800c27'));
  if (!commit) errs.push('no event for f4800c27');
  else check(view(atWork, { address: sheetAddress(commit) }), 'session bubble', NR, errs, `${commit.id}'s sheet`);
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
    if (s.tokens !== NR) errs.push(`J16 tokens ${JSON.stringify(s.tokens)}: the usage object's figures are null (the model: a session cannot read its own tokens)`);
  }
  const { start: ev, list, card, ho } = sessionViews(data, SID);
  if (ev.reconstructed) errs.push(`${ev.id}: placed by its own record (the start line's project), so not reconstructed`);
  const pct = `${Math.round(end.context_used * 100)}%`;
  check(list, 'session name', start.name, errs, 'SessionList');
  check(list, 'started from', start.from_handover, errs, 'SessionList');
  check(list, 'handover needed', { includes: [end.handover_required.reason] }, errs, 'SessionList');
  // The project by its id or its plan's name ("the desk's timeline", docs/projects/P-005.md's heading), in any words around it (C2-AJ).
  try { const sp = place(list, 'session project'); if (!(typeof sp === 'string' && (flat(sp).includes('P-005') || /the desk's timeline/i.test(flat(sp))))) errs.push(`SessionList: place "session project" draws ${JSON.stringify(sp)}, holding neither P-005 nor its plan's name`); } catch (e) { errs.push(e.message); }
  check(list, 'session part', NR, errs, 'SessionList');
  check(list, 'context', { includes: [pct] }, errs, 'SessionList');
  check(list, 'what it took', { includes: [pct] }, errs, 'SessionList');
  try { if (place(list, 'context meter') === null) errs.push('SessionList: no context meter, though the session\'s context share is recorded'); } catch (e) { errs.push(e.message); }
  try { if (place(list, 'handover flag') === null) errs.push('SessionList: no handover flag, though the end line flags one with its reason'); } catch (e) { errs.push(e.message); }
  const c = view(data, { address: eventAddress(ev) });
  check(c, 'it took', { includes: [pct] }, errs, `${ev.id} at the pointer`);
  check(c, 'session item name', start.name, errs, `${ev.id} at the pointer`);
  const commit = readOf(data).find((e) => e.kind === 'commit' && e.session !== NR && e.session.id === SID);
  if (!commit) errs.push(`no commit event whose Agent-Session is ${SID}`);
  else check(view(data, { address: sheetAddress(commit) }), 'session bubble', { includes: [pct] }, errs, `${commit.id}'s sheet`);
  if (!card) errs.push('no handover event for part 35');
  else {
    const text = data.projects[0].files[HO];
    for (const [p, h] of [['got done', 'Got done'], ['you ruled', 'You ruled'], ['still open', 'Still open'], ['next starts with', 'Next starts with']]) {
      check(card, p, { includes: [firstLine(text, h)] }, errs, 'the handover card');
    }
    check(card, 'outlook', end.snapshot[0].outlook, errs, 'the handover card');
    check(card, 'marks', end.snapshot[0].marks.join(', '), errs, 'the handover card');
    try { if (place(card, 'outlook mark') === null) errs.push('the handover card: no outlook mark, though the snapshot records an outlook'); } catch (e) { errs.push(e.message); }
    for (const k of ['idea', 'established', 'left_open', 'next', 'heading']) if (!has(card, end.snapshot[0][k])) errs.push(`the handover card does not show the snapshot's ${k}: ${JSON.stringify(end.snapshot[0][k])}`);
    check(card, 'read the handover', readerOf(ho.project, HO), errs, 'the handover card');
  }
  // the project's list: the start among its rows, by its own record
  const page = view(data, { address: projectAddress(ev.project), do: ['open folds', ...Array(60).fill('load earlier')] });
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
  for (const p of ['session name', 'context', 'what it took', 'handover needed', 'started from']) check(list, p, NR, errs, 'SessionList');
  check(list, 'context meter', NONE, errs, 'SessionList');
  check(list, 'handover flag', NONE, errs, 'SessionList');
  assert.ok(card, 'no handover event for part 35');
  check(card, 'outlook', NR, errs, 'the handover card');
  check(card, 'marks', NR, errs, 'the handover card');
  check(card, 'outlook mark', NONE, errs, 'the handover card');
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('J17: a record whose form is fixed nowhere yet, present -> its value; present but unreadable -> "not recorded"', { skip: 'the pipeline\'s fields (the dispatch log\'s outcome, state_line, started_by; the card\'s block copied from the return), T19\'s waits-on-owner, and batch 2 have no fixed form on any main (d2-README open point D2-1, with the search); J17 forbids assuming field names before the batch is in force; to be written with each. The plan\'s and the question\'s fixed forms (S-040 AC1, AC2) have no sample here: open point D2-15' }, () => {});
