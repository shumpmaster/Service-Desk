// join-test: S-018/J17
// J17 — the operating model's new records -> the desk's places (specs/S-018.md line 434), with AC55
// (lines 169-177), AC52's own words for a missing record (line 166) and AC51's sessions (line 165).
// Every place AC55 names is a row of d2-README's table "AC55's places": its `places` name, the case it
// is checked on (one that holds the thing the place describes) and its exact words, or the open point
// saying why no record or fixed form exists for it. Each test below names the rows it checks. A place
// is read from the view result's `places` map (d2-lib.mjs `place`), never by finding words somewhere on
// the page; a place that draws nothing is null, never "not recorded".
// - Missing: real records that hold none of the batch's records.
// - Present: real records in a form fixed today. T11's commit trailer `Outcome:` (the model's 3.8 text,
//   OPERATING_MODEL.md "Plain titles and outcomes"; Service-Desk AGENTS.md "Titles, outcomes and
//   purposes", on its main since cb03ee60) is on 55 of S018-D2-history's 60 real commits; batch 1's
//   session-line keys (model S-040 AC3; v3_checks.py SESSION_OPTIONAL, SNAPSHOT_KEYS) are sample values
//   on a real session (cases/d2/S018-D2-session-batch1, marked `sample`), beside its real handoff.
// - Unreadable: the session keys broken against the desk's own check, built below and marked `altered`.
// - Present and unreadable for the forms fixed nowhere yet (d2-README D2-1), and for the plan's and the
//   question's sample forms (D2-15): a skipped test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, runRead, view, place, has, flat, j4Of, waitingWorld, projectAddress, eventAddress, sheetAddress, when, instant, NR, enc } from './d2-lib.mjs';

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

// T11's record on a commit: the trailer paragraph's `Outcome: <one plain sentence>`.
function outcomeOf(message) {
  const paras = String(message).trim().split(/\n\s*\n/);
  const m = /^Outcome:\s*(.+)$/m.exec(paras[paras.length - 1]);
  return m ? m[1].trim() : NR;
}
function commitsOf(data) {
  const all = new Map();
  for (const p of data.projects) for (const c of [...(p.commits || []), ...Object.values(p.branch_commits || {}).flat(), ...Object.values(p.pull_commits || {}).flat()]) all.set(c.sha, c);
  return all;
}
// The outcome J17 hands each event: a commit's trailer, else "not recorded" (no verdict file in these
// cases has an `Outcome:` line; no other record holds one).
function outcomes(data) {
  const cs = commitsOf(data);
  const m = new Map();
  for (const e of readOf(data)) {
    const sha = e.kind === 'commit' ? e.id.split('/').pop() : null;
    m.set(e.id, sha && cs.has(sha) ? outcomeOf(cs.get(sha).commit.message) : NR);
  }
  return m;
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
test('J17, AC55 (T11): each event\'s title is its record\'s own subject, and its outcome the commit\'s `Outcome:` trailer where it has one, else "not recorded": in J1, on its row, its ShortCard, its sheet and the bell\'s entries (S018-D2-history, part 1\'s cases)', () => {
  const errs = [];
  // J1's fields
  for (const data of [history, four, ...part1Cases('j1').map((x) => x.data)]) {
    const want = outcomes(data);
    for (const e of readOf(data)) {
      const o = want.get(e.id);
      if (e.outcome !== o) errs.push(`${data.case} ${e.id}: J1 outcome ${JSON.stringify(e.outcome)}, the record gives ${JSON.stringify(o)}`);
      if (o === NR && e.plain_title !== NR) errs.push(`${data.case} ${e.id}: plain_title ${JSON.stringify(e.plain_title)} with no batch 1 record for T11`);
      if (o !== NR && ![NR, e.title].includes(e.plain_title)) errs.push(`${data.case} ${e.id}: plain_title ${JSON.stringify(e.plain_title)}, though an agent commit's plain title is its subject ${JSON.stringify(e.title)}`);
    }
  }
  const want = outcomes(history);
  const ev = readOf(history);
  const with_ = ev.filter((e) => want.get(e.id) !== NR);
  const without = ev.filter((e) => want.get(e.id) === NR);
  if (with_.length < 50 || without.length < 5) errs.push(`S018-D2-history: ${with_.length} events with an Outcome trailer and ${without.length} without, not 55 and 5`);
  // row 1-2: the list's rows
  const project = ev[0].project;
  const page = view(history, { address: projectAddress(project), do: ['open folds', ...Array(10).fill('load earlier')] });
  for (const e of ev) {
    const row = page.rows.find((x) => x.event === e.id);
    if (!row) continue; // rolled up: its row is its step's
    if (flat(row.title) !== flat(e.title)) errs.push(`row of ${e.id}: title ${JSON.stringify(row.title)}, not its record's subject`);
    check(page, `row outcome ${e.id}`, want.get(e.id), errs, `row of ${e.id}`);
  }
  // rows 3-6: ShortCard and the sheet, on three events with the trailer and every one without
  for (const e of [...with_.slice(0, 3), ...without]) {
    const c = view(history, { address: eventAddress(e) });
    check(c, 'short card title', e.title, errs, `${e.id} at the pointer`);
    check(c, 'short card outcome', want.get(e.id), errs, `${e.id} at the pointer`);
    const s = view(history, { address: sheetAddress(e) });
    check(s, 'title', e.title, errs, `${e.id}'s sheet`);
    check(s, 'outcome', want.get(e.id), errs, `${e.id}'s sheet`);
  }
  // rows 7-8: the bell's entries, after a last look before the ten newest events
  const times = ev.map((e) => when(e)).filter((t) => !Number.isNaN(t)).sort((a, b) => a - b);
  const look = new Date(times[times.length - 10] - 1000).toISOString();
  const bell = view(history, { address: '#/bell', device: { last_look: look } });
  const fresh = ev.filter((e) => when(e) > instant(look) && !e.waits_on_owner && e.rolls_into === null);
  if (!fresh.length) errs.push('no event after the last look');
  for (const e of fresh) {
    check(bell, `bell title ${e.id}`, e.title, errs, '#/bell');
    check(bell, `bell outcome ${e.id}`, want.get(e.id), errs, '#/bell');
  }
  assert.deepEqual(errs, [], errs.slice(0, 40).join('\n'));
});

// ---------- T12, T17, T18, T34, A1-A4, T2, S3: a project with no plan (table rows 10-24) ----------
test('J17, AC55, AC52 (T12, T17, T18, T34, A1-A4, T2, S3): a project with no plan, status or session record draws the design\'s words or "not recorded" on its page, About, home and More, and draws no meter, flag, outlook mark, tag or action plan (S018-D2-four-projects)', () => {
  const errs = [];
  for (const p of four.projects.map((x) => x.project)) {
    const short = p.split('/').pop();
    const r = view(four, { address: projectAddress(p) });
    check(r, 'phase pill', 'No phases yet', errs, p);
    check(r, 'ahead', { includes: ['No plan on record yet'] }, errs, p);
    let ps;
    try { ps = place(r, 'phase series'); } catch (e) { errs.push(`${p}: ${e.message}`); }
    if (ps !== undefined && ps !== null && !flat(ps).includes('No phases yet')) errs.push(`${p}: place "phase series" draws ${JSON.stringify(ps)}, neither nothing nor "No phases yet"`);
    check(r, 'project line', NR, errs, p);
    check(r, 'project name', { anyOf: [short, p] }, errs, p);
    check(r, 'project summary', { not: [NR, 'waits on you', 'wait on you'] }, errs, p);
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
  const q = view(w, { address: projectAddress('shumpmaster/Personal-Org-Operating-Model') });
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
  const project = levels.projects[0].project;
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
  const spage = view(sp, { address: projectAddress(project), do: ['open folds', ...Array(10).fill('load earlier')] });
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
  const ev = readOf(atWork);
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
  check(list, 'session project', { anyOf: ['P-005', 'the desk\'s timeline', 'The desk\'s timeline'] }, errs, 'SessionList');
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
