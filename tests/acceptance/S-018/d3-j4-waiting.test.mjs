// join-test: S-018/J4
// J4 — the waiting list -> home's priority list, Needs you, each project's pill and wait sheet, every core
// screen not yet replaced, the notification route and the counts (specs/S-018.md line 421; D3). With it:
// AC18 (line 182), AC20 (184), AC22's "leaves the waiting list" (186), AC44 (261), AC58's counts (192)
// and AC59's "until both batch 1 records exist, no handover is listed" (193).
// Real-on-real: cases/d3-j4 hold Service-Desk's main at three moments of 13-17 November 2026, Personal-
// Org-Operating-Model's question and answer files, Model-Lab's and the portfolio's main, and two real
// desk-deploy runs given their waiting state (marked `altered`). The adapter's kind `waiting-list`
// (d3-README.md) runs the desk's card-making code on them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, waitingOf, byRankKeys, sameProject, instant, NR, J4_KINDS, ID_RULE, J4_NAMES, holdsUpEqual } from './d3-lib.mjs';
import { readEvents, isOwner } from './s018-lib.mjs';

const cases = loadCases('d3-j4');
const show = (x) => JSON.stringify(x);
const hit = (list, m) => list.filter((e) => (m.id === undefined || e.id === m.id) && (m.kind === undefined || e.kind === m.kind) && (m.project === undefined || sameProject(e.project, m.project)));

// J4's form, the id rule and the names, and each case's expectations (present or not, fields).
for (const { file, data } of cases) {
  test(`J4 ${data.case}: ${data.about}`, () => {
    const { waiting } = waitingOf(data);
    const errs = [];
    for (const x of data.expect_waiting) {
      const h = hit(waiting, x.match);
      if (!x.present) { if (h.length) errs.push(`${show(x.match)} is on the list (${h.map((e) => e.id)}) but must not be — ${x.why}`); continue; }
      if (h.length !== 1) { errs.push(`${show(x.match)}: ${h.length} entries, not 1 — ${x.why}\n    list: ${show(waiting.map((e) => e.id))}`); continue; }
      const e = h[0];
      for (const [f, w] of Object.entries(x.fields || {})) {
        if (f === 'holds_up') { if (!holdsUpEqual(e.holds_up, w)) errs.push(`${e.id}: holds_up ${show(e.holds_up)} is not ${show(w)} — ${x.why}`); }
        else if (w && typeof w === 'object' && 'instant' in w) { if (instant(e[f]) !== instant(w.instant)) errs.push(`${e.id}: ${f} ${e[f]} is not ${w.instant} — ${x.why}`); }
        else if (f === 'project') { if (!sameProject(e.project, w)) errs.push(`${e.id}: project ${e.project} is not ${w}`); }
        else if (show(e[f]) !== show(w)) errs.push(`${e.id}: ${f} ${show(e[f])} is not ${show(w)} — ${x.why}`);
      }
      if (x.due_choice && !x.due_choice.some((t) => instant(t) === instant(e.due_at))) errs.push(`${e.id}: due_at ${e.due_at} is none of ${x.due_choice} — ${x.why}`);
      if (x.holds_up_phase && !(e.holds_up !== NR && e.holds_up && (typeof x.holds_up_phase === 'string' ? e.holds_up.phase === x.holds_up_phase : e.holds_up.phase))) errs.push(`${e.id}: holds_up ${show(e.holds_up)} does not name the phase ${typeof x.holds_up_phase === 'string' ? x.holds_up_phase : ''} — ${x.why}`);
    }
    // one entry per (project, id): "an id is unique within its project"
    const seen = new Set();
    for (const e of waiting) { const k = `${e.project}|${e.id}`; if (seen.has(k)) errs.push(`two entries for ${k}`); seen.add(k); }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

// J4 `rank` and AC18's order: a phase first, then most milestones, then gates and stop cards, then the
// earliest due_at, then id; the same records always give the same rank.
test('J4/AC18: rank follows J4\'s keys on every list, ranks are distinct, and the gate holding up its phase leads', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const { waiting } = waitingOf(data);
    const ranks = waiting.map((e) => e.rank);
    if (new Set(ranks).size !== ranks.length) errs.push(`${file}: ranks ${show(ranks)} are not distinct`);
    const byRank = [...waiting].sort((a, b) => a.rank - b.rank).map((e) => e.id);
    const byKeys = [...waiting].sort(byRankKeys).map((e) => e.id);
    if (show(byRank) !== show(byKeys)) errs.push(`${file}: rank order ${show(byRank)} is not J4's key order ${show(byKeys)} (on the holds_up, kind, due_at and id the list itself gives)`);
    if (data.rank_first) {
      const first = [...waiting].sort((a, b) => a.rank - b.rank)[0];
      if (!first || first.id !== data.rank_first.id) errs.push(`${file}: first by rank is ${first && first.id}, not ${data.rank_first.id} — ${data.rank_first.why}`);
    }
    if (data.holds_up_three) {
      const e = waiting.find((x) => x.id === data.holds_up_three.id);
      if (!e) errs.push(`${file}: ${data.holds_up_three.id} is not on the list`);
      else if (!holdsUpEqual(e.holds_up, { phase: null, milestones: data.holds_up_three.milestones })) {
        errs.push(`${file}: ${e.id} holds up ${show(e.holds_up)}, not ${show(data.holds_up_three.milestones)} with no phase — ${data.holds_up_three.why}`);
      }
    }
    const again = waitingOf(JSON.parse(JSON.stringify(data)), { fresh: true }); // the adapter runs again (round 1's C3-L)
    if (show(again.waiting) !== show(waiting)) errs.push(`${file}: a second run on the same records gave another list`);
  }
  assert.deepEqual(errs, []);
});

// J4's test "checks one entry's `id` and `name` of each of the six kinds": across the cases, each kind has
// an entry in its id form and name, each where the records make one by J4's words (the handover from the
// batch 1 sample session lines, d3-README open point d3-2; the pull request #473, open and outside the
// asks-merge delegation, d3-7).
test('J4: one entry of each of the six kinds, each with its id form and its name', () => {
  const want = { card: 'P-005-stop-6', gate: 'P-005-dor-3', question: 'question:P-003-S-009-pre-freeze', 'pull request': 'pr:473', deploy: 'deploy:37686411421/2', handover: 'handover:session_01QBwHGLXS412hMNmKSFwwvb' };
  const errs = [];
  const all = cases.flatMap(({ data }) => waitingOf(data).waiting);
  for (const [kind, id] of Object.entries(want)) {
    const e = all.find((x) => x.id === id);
    if (!e) { errs.push(`no ${kind} entry ${id} on any list`); continue; }
    if (e.kind !== kind) errs.push(`${id}: kind ${e.kind}, not ${kind}`);
    if (!ID_RULE[kind].test(e.id)) errs.push(`${id}: not J4's id form for ${kind}`);
    if (!J4_NAMES[kind].includes(e.name)) errs.push(`${id}: name ${show(e.name)}, not ${J4_NAMES[kind].join(' or ')}`);
  }
  assert.deepEqual(errs, []);
});

// J4: a deploy is `deploy:<run id>/<run attempt>`; a re-run raises its attempt and is a new wait.
test('J4: a deploy awaiting the owner\'s review is on the list as deploy:<run id>/<attempt>, the re-run under its raised attempt', () => {
  const c = cases.find((x) => x.data.case === 'S018-D3-J4-deploy-waiting');
  assert.ok(c, 'case S018-D3-J4-deploy-waiting missing');
  const { waiting } = waitingOf(c.data);
  const ids = waiting.filter((e) => e.kind === 'deploy').map((e) => e.id).sort();
  assert.deepEqual(ids, ['deploy:37686411421/2', 'deploy:45202613953/1']);
});

// J4: a pull request's changed_at is never earlier than the start of its current spell (its latest move to
// ready for review, or created_at). Applied to every pull-request entry any case's list holds (open point d3-7).
test('J4: a pull request\'s changed_at is never before the start of its current spell', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const { waiting } = waitingOf(data);
    for (const e of waiting.filter((x) => x.kind === 'pull request')) {
      const n = Number(e.id.slice(3));
      const proj = data.projects.find((p) => sameProject(p.project, e.project));
      const pr = proj && proj.pulls.find((x) => x.number === n);
      if (!pr) continue;
      const evs = ((proj.pull_events || {})[String(n)] || []).filter((x) => x.event === 'ready_for_review').map((x) => instant(x.created_at));
      const start = Math.max(pr.draft ? -Infinity : instant(pr.created_at), ...evs);
      if (instant(e.changed_at) < start) errs.push(`${file} ${e.id}: changed_at ${e.changed_at} is before its spell's start`);
    }
  }
  assert.deepEqual(errs, []);
});

// AC18, AC20, AC58: one list, taken by every place that lists what waits. `views` gives what each place
// would draw from the same records and moment (d3-README.md).
test('AC18/AC58: home\'s rows, Needs you\'s Waiting on you, the pills, the badge and home\'s sentence agree with the one list', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const r = waitingOf(data);
    const v = r.views;
    if (!v || typeof v !== 'object') { errs.push(`${file}: result.views is missing (d3-README.md, kind waiting-list)`); continue; }
    const want = [...r.waiting].sort((a, b) => a.rank - b.rank).map((e) => `${e.project}|${e.id}`);
    const key = (x) => `${x.project}|${x.id}`;
    if (!Array.isArray(v.home) || show(v.home.map(key)) !== show(want)) errs.push(`${file}: home's rows ${show((v.home || []).map(key))} are not the list in rank order ${show(want)} (AC18)`);
    if (!Array.isArray(v.needs) || show(v.needs.map(key)) !== show(want)) errs.push(`${file}: Needs you's Waiting on you ${show((v.needs || []).map(key))} is not home's rows (AC18, AC58)`);
    const counts = {};
    for (const e of r.waiting) counts[e.project] = (counts[e.project] || 0) + 1;
    for (const [p, n] of Object.entries(counts)) {
      const got = Object.entries(v.pills || {}).find(([q]) => sameProject(q, p));
      if (!got || got[1] !== n) errs.push(`${file}: ${p}'s pill counts ${got && got[1]}, not ${n} (AC18)`);
    }
    for (const [q, n] of Object.entries(v.pills || {})) if (n !== 0 && !Object.keys(counts).some((p) => sameProject(p, q))) errs.push(`${file}: pill ${q} counts ${n} with nothing of its own waiting`);
    if (v.badge !== r.waiting.length) errs.push(`${file}: the tab's badge ${v.badge} is not the waiting count ${r.waiting.length} (AC58)`);
    if (r.waiting.length) {
      const nproj = Object.keys(counts).length;
      if (typeof v.sentence !== 'string' || !new RegExp(`\\b${r.waiting.length}\\b`).test(v.sentence) || !new RegExp(`\\b${nproj}\\b`).test(v.sentence)) {
        errs.push(`${file}: home's sentence ${show(v.sentence)} does not give ${r.waiting.length} things in ${nproj} projects ("2 things need you, in 2 projects. Start at the top.", AC18)`);
      }
    }
  }
  assert.deepEqual(errs, []);
});

test('AC20: every core screen not yet replaced lists the same waiting steps as the timeline\'s screens, deploys and handovers included, in the published order', () => {
  const errs = [];
  const held = new Set();
  for (const { file, data } of cases) {
    const r = waitingOf(data);
    for (const e of r.waiting) if (e.kind === 'deploy' || e.kind === 'handover') held.add(e.kind);
    const core = r.views && r.views.core;
    if (!core || typeof core !== 'object' || Array.isArray(core)) { errs.push(`${file}: result.views.core is not { "<core screen>": [ { project, id } ] } (d3-README.md)`); continue; }
    // Waiting (docs/PROJECT.md:116, M3G) is a core screen that lists waiting steps and stays until M10 (spec line 13):
    // it must be among them (round 2's C3-Z).
    if (!Array.isArray(core.Waiting)) errs.push(`${file}: result.views.core has no "Waiting", the core screen that lists every card waiting on the owner (docs/PROJECT.md:116; AC20)`);
    const want = [...r.waiting].sort((a, b) => a.order - b.order).map((e) => `${e.project}|${e.id}`);
    for (const [screen, rows] of Object.entries(core)) {
      const got = (rows || []).map((x) => `${x.project}|${x.id}`);
      if (show(got) !== show(want)) errs.push(`${file}: core screen ${screen} lists ${show(got)}, not the list in J4's \`order\` ${show(want)}`);
    }
  }
  // AC20: "A test hands both the same sample records holding … one handover": the deploy cases and the batch 1
  // handover sample must reach the comparison above, or the check never saw them (round 1's C3-G).
  for (const k of ['deploy', 'handover']) if (!held.has(k)) errs.push(`no case's list holds a ${k}, so AC20 compared none`);
  assert.deepEqual(errs, []);
});

// AC22: on the next read after the record lands, the step leaves the list and shows as done, by the owner,
// at the record's time.
test('AC22: once the answer records are on main, the questions leave the list and their decision events read done, by the owner, at the record\'s time', () => {
  const c = cases.find((x) => x.data.case === 'S018-D3-J4-sd-2026-11-17-answered');
  assert.ok(c, 'case missing');
  const ev = readEvents({ ...c.data, kind: 'read' });
  const errs = [];
  for (const x of c.data.answered_events) {
    const h = ev.filter((e) => String(e.source).startsWith(x.source_path));
    if (h.length !== 1) { errs.push(`${x.source_path}: ${h.length} events, not 1`); continue; }
    const e = h[0];
    if (e.state !== 'done') errs.push(`${x.source_path}: state ${e.state}, not done — ${x.why}`);
    if (!isOwner(e.who)) errs.push(`${x.source_path}: who ${e.who}, not the owner — ${x.why}`);
    if (![e.occurred_at, e.recorded_at].some((t) => x.moments.some((m) => instant(m) === instant(t)))) errs.push(`${x.source_path}: times ${e.occurred_at} / ${e.recorded_at} are not the record's (${x.moments}) — ${x.why}`);
  }
  assert.deepEqual(errs, []);
});

// AC44: the owner's feedback question and the review card pass through J4 unchanged: a question file is a
// `question` entry by the question rule, a gate card a `gate` entry. Held by the cases above (the
// question rule on four projects; the Design gate card P-005-dor-3); this check confirms no kind outside
// J4's six is ever listed, so nothing needs a change to the desk.
test('AC44: every entry on every list is one of J4\'s six kinds; questions and gate cards need no kind of their own', () => {
  const errs = [];
  for (const { file, data } of cases) for (const e of waitingOf(data).waiting) if (!J4_KINDS.includes(e.kind)) errs.push(`${file}: ${e.id} kind ${e.kind}`);
  assert.deepEqual(errs, []);
  const a = cases.find((x) => x.data.case === 'S018-D3-J4-sd-2026-11-13');
  const w = waitingOf(a.data).waiting;
  assert.ok(w.some((e) => e.kind === 'question') && w.some((e) => e.kind === 'gate'), 'a question and a gate card are listed by the rules for their kinds');
});

// AC59: until both batch 1 records (S3, T32) exist, no handover is listed; with them (the sample session
// lines in batch 1's form, cases marked `batch1_sample`), a session that ended with work open and wrote
// its handover is listed as "Start the next session" until a later session names that handover.
test('AC59: with no batch 1 session lines, no handover is on any list; with them, the handover is listed until a later session names it', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const hs = waitingOf(data).waiting.filter((e) => e.kind === 'handover');
    if (!data.batch1_sample) { for (const e of hs) errs.push(`${file}: ${e.id} is listed with no batch 1 session line`); continue; }
    const want = data.batch1_sample.listed;
    const got = hs.map((e) => e.id).sort();
    if (show(got) !== show([...want].sort())) errs.push(`${file}: handovers ${show(got)}, not ${show(want)} — ${data.batch1_sample.why}`);
  }
  assert.ok(cases.some(({ data }) => data.batch1_sample && data.batch1_sample.listed.length), 'a case lists a handover (case fault)');
  assert.deepEqual(errs, []);
});

// J4's own determinism: the list is made "from the records and a moment it is handed", reading no clock.
test('J4: the list reads no clock of its own (the same records and moment at another clock time give the same list)', () => {
  const c = cases.find((x) => x.data.case === 'S018-D3-J4-sd-2026-11-17');
  const a = runD3(c.data);
  const b = runD3(c.data, { shiftMs: 400 * 86400000 });
  assert.deepEqual(b.waiting, a.waiting);
});
