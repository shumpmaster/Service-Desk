// join-test: S-019/J4
// join-test: S-019/AC20
// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9) before any work
// exists. Stdlib only.
// J4 — the waiting list -> home's priority list, Needs you, each project's pill and wait sheet, every core screen
// not yet replaced, the notification route and the counts (specs/S-019.md:659), nine kinds; with AC18 (:416),
// AC20 (:418), AC44 (:498) and AC58 (:426). It supersedes, for S-019, d3-j4-waiting.test.mjs:77-90, :121-147,
// :149-172 and :194-201 (specs/S-019.md:728); that file's other tests stand and run from S-018 (run.cjs), with
// S-019's d3-lib.mjs (nine kinds, :727).
// Real-on-real: S-018's cases/d3-j4 (unchanged) and S-019's cases/j4, each naming its sources: Service-Desk's main
// at 40d198f0 and 6bcce6e4 with the real hold card queue/ci-hold-36132341d06c.md and the real governance runs on
// those heads (failure, then success); at 821406df with status/P-004.toml waiting on dor-fail-1, once with the card
// file taken out (altered: a card that went missing; no main has held one) and once as it is; at 2730c0ce and
// 6d7bc3d9, before and after item/Q-028's real merge, with a sample merge card in the model's own form on Q-028's
// real tip (no main has held a merge card); and the portfolio's main with a real Service-Desk stop card placed in
// a queue/ (altered: the portfolio holds none). README.md, "S-019's cases", says each.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, waitingOf, byRankKeys, sameProject, instant, NR, J4_KINDS, ID_RULE, J4_NAMES, holdsUpEqual, runD3 } from './d3-lib.mjs';
import { loadCases19, case19, NEW3, show } from './s019-lib.mjs';
import { STATES } from '../S-018/s018-lib.mjs';

const OLD = loadCases('d3-j4');
const NEW = loadCases19('j4');
const ALL = [...OLD, ...NEW];
const hit = (list, m) => list.filter((e) => (m.id === undefined || e.id === m.id) && (m.kind === undefined || e.kind === m.kind) && (m.project === undefined || sameProject(e.project, m.project)));
const k = (x) => `${String(x.project).split('/').pop()}|${x.id}`;

// Each S-019 case's expectations, as S-018's J4 test holds its own cases (d3-j4-waiting.test.mjs:20-43, which
// stands for those): present or not, and the fields J4 gives the three kinds and the portfolio's card.
for (const { file, data } of NEW) {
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
      if (x.open_key_ends && !String(e.open_key).endsWith(x.open_key_ends)) errs.push(`${e.id}: open_key ${show(e.open_key)} does not end ${show(x.open_key_ends)} (J4: "<project>|missing-card|status/<item>.toml", the notice key today's desk gives it)`);
    }
    const seen = new Set();
    for (const e of waiting) { const s = `${e.project}|${e.id}`; if (seen.has(s)) errs.push(`two entries for ${s}`); seen.add(s); }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

// Supersedes d3-j4-waiting.test.mjs:77-90 (J4's test, "checks one entry's `id` and `name` of each of the nine
// kinds", specs/S-019.md:659): the six S-018 named, from its cases, and the three S-019 adds, from S-019's, with a
// card in the portfolio's queue/ in S-009's form, its `name` its gate's.
test('J4: one entry of each of the nine kinds, each with its id form and its name; and a card in the portfolio\'s queue/', () => {
  const want = [
    ['card', 'P-005-stop-6', 'Stop card'], ['gate', 'P-005-dor-3', 'Design gate'], ['question', 'question:P-003-S-009-pre-freeze', 'Question'],
    ['pull request', 'pr:473', 'Pull request'], ['deploy', 'deploy:37686411421/2', 'Deploy'], ['handover', 'handover:session_01QBwHGLXS412hMNmKSFwwvb', 'Start the next session'],
    ['hold', 'ci-hold-36132341d06c', 'Hold card'], ['merge', 'Q-028-merge-by-hand', 'Merge by hand'], ['merge', 'Q-028-merge-conflict', 'Merge conflict'],
    ['missing card', 'status:P-004', 'Card file not found'],
  ];
  const errs = [];
  const all = ALL.flatMap(({ data }) => waitingOf(data).waiting);
  for (const [kind, id, name] of want) {
    const e = all.find((x) => x.id === id);
    if (!e) { errs.push(`no ${kind} entry ${id} on any list`); continue; }
    if (e.kind !== kind) errs.push(`${id}: kind ${show(e.kind)}, not ${show(kind)}`);
    if (!ID_RULE[kind].test(e.id)) errs.push(`${id}: not J4's id form for ${kind}`);
    if (e.name !== name) errs.push(`${id}: name ${show(e.name)}, not ${show(name)} (J4_NAMES ${show(J4_NAMES[kind])})`);
  }
  const pf = waitingOf(case19('j4', 'S019-J4-pf-card')).waiting.filter((e) => /portfolio$/.test(e.project));
  if (!pf.some((e) => e.id === 'Q-026-stop-1' && e.kind === 'card' && e.name === 'Stop card')) errs.push(`the portfolio's queue/Q-026-stop-1.md is not a \`card\` entry named "Stop card" under the portfolio: ${show(pf)}`);
  for (const kind of J4_KINDS) if (!want.some((w) => w[0] === kind)) errs.push(`case fault: no sample of ${kind}`);
  assert.deepEqual(errs, []);
});

// J4's test: "checks that a hold card leaves the list once the head's governance run concluded success, a merge card
// once its tip is merged, and a missing card once its card file is on main" — each pair on real records.
test('J4: a hold card leaves once the head\'s governance run concluded success; a merge card once its tip is merged; a missing card once its card file is on main', () => {
  const errs = [];
  const pairs = [
    ['hold', 'S019-J4-sd-hold-open', 'S019-J4-sd-hold-closed'],
    ['merge', 'S019-J4-sd-merge-by-hand', 'S019-J4-sd-merge-merged'],
    ['missing card', 'S019-J4-sd-missing-card', 'S019-J4-sd-missing-card-found'],
  ];
  for (const [kind, before, after] of pairs) {
    const b = waitingOf(case19('j4', before)).waiting.filter((e) => e.kind === kind);
    const a = waitingOf(case19('j4', after)).waiting.filter((e) => e.kind === kind);
    if (b.length !== 1) errs.push(`${before}: ${b.length} ${kind} entries, not 1 (${show(b.map((e) => e.id))})`);
    if (a.length !== 0) errs.push(`${after}: ${kind} ${show(a.map((e) => e.id))} is still listed`);
  }
  // the hold card listed is the newest only (J4: "the newest hold card queue/ci-hold-<12 hex>.md")
  const m = waitingOf(case19('j4', 'S019-J4-sd-missing-card')).waiting.filter((e) => e.kind === 'hold').map((e) => e.id);
  if (show(m) !== show(['ci-hold-5c01bb4f4ce3'])) errs.push(`at 821406df the hold entries are ${show(m)}, not the newest hold card alone, ci-hold-5c01bb4f4ce3`);
  assert.deepEqual(errs, []);
});

// J4: "Each takes `holds_up`, `order` and `rank` by the rules below with no key of its own": a hold card's
// `holds_up` is "not recorded"; a missing card holds up what a decision card of its item would; none is a gate or a
// stop card; the rank follows J4's keys on every S-019 list, and a second run gives the same list.
test('J4/AC18: the three kinds take holds_up, order and rank by J4\'s rules; rank follows J4\'s keys on every S-019 list', () => {
  const errs = [];
  for (const { file, data } of NEW) {
    const { waiting } = waitingOf(data);
    const ranks = waiting.map((e) => e.rank);
    if (new Set(ranks).size !== ranks.length) errs.push(`${file}: ranks ${show(ranks)} are not distinct`);
    const byRank = [...waiting].sort((a, b) => a.rank - b.rank).map((e) => e.id);
    const byKeys = [...waiting].sort(byRankKeys).map((e) => e.id);
    if (show(byRank) !== show(byKeys)) errs.push(`${file}: rank order ${show(byRank)} is not J4's key order ${show(byKeys)}`);
    for (const e of waiting.filter((x) => x.kind === 'hold')) if (e.holds_up !== NR) errs.push(`${file} ${e.id}: holds_up ${show(e.holds_up)}, not "not recorded" (its record names no piece of work)`);
    const again = waitingOf(JSON.parse(JSON.stringify(data)), { fresh: true });
    if (show(again.waiting) !== show(waiting)) errs.push(`${file}: a second run on the same records gave another list`);
  }
  // Both entries must be there (round 1's K2-F): a list missing either fails here, not only in its own case's test.
  const miss = waitingOf(case19('j4', 'S019-J4-sd-missing-card')).waiting.find((e) => e.id === 'status:P-004');
  const card = waitingOf(case19('j4', 'S019-J4-sd-missing-card-found')).waiting.find((e) => e.id === 'P-004-dor-fail-1');
  if (!miss) errs.push('S019-J4-sd-missing-card: no entry status:P-004, so a missing card\'s holds_up is compared with nothing');
  if (!card) errs.push('S019-J4-sd-missing-card-found: no entry P-004-dor-fail-1, P-004\'s decision card, so a missing card\'s holds_up is compared with nothing');
  if (miss && card && !holdsUpEqual(miss.holds_up, card.holds_up)) errs.push(`status:P-004 holds up ${show(miss.holds_up)}, but P-004's decision card on the same records holds up ${show(card.holds_up)} (J4: "a merge card and a missing card hold up what a decision card of their item would")`);
  assert.deepEqual(errs, []);
});

// Supersedes d3-j4-waiting.test.mjs:121-147 (AC18 and AC58; specs/S-019.md:728): the rows, home's and Needs you's
// Waiting on you, are every entry of the list in `rank`, all nine kinds drawn (the owner's answer to open question
// 34), and the badge, the pills and home's sentence count the whole list; the cases now hold the three kinds.
test('AC18/AC58: home\'s rows, Needs you\'s Waiting on you, the pills, the badge and home\'s sentence agree with the one list, all nine kinds', () => {
  const errs = [];
  const drawn = new Set();
  for (const { file, data } of ALL) {
    const r = waitingOf(data);
    const v = r.views;
    if (!v || typeof v !== 'object') { errs.push(`${file}: result.views is missing (d3-README.md, kind waiting-list)`); continue; }
    const want = [...r.waiting].sort((a, b) => a.rank - b.rank).map(k);
    if (!Array.isArray(v.home) || show(v.home.map(k)) !== show(want)) errs.push(`${file}: home's rows ${show((v.home || []).map(k))} are not the list in rank order ${show(want)} (AC18)`);
    if (!Array.isArray(v.needs) || show(v.needs.map(k)) !== show(want)) errs.push(`${file}: Needs you's Waiting on you ${show((v.needs || []).map(k))} is not home's rows (AC18, AC58)`);
    for (const e of r.waiting) if (NEW3.includes(e.kind) && (v.home || []).some((x) => k(x) === k(e))) drawn.add(e.kind);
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
      if (/nothing needs you/i.test(String(v.sentence))) errs.push(`${file}: home's sentence says "Nothing needs you" while ${r.waiting.length} wait (AC18, AC54)`);
    }
  }
  for (const kind of NEW3) if (!drawn.has(kind)) errs.push(`no case's rows drew a ${kind} entry, so AC18 compared none (specs/S-019.md:728)`);
  assert.deepEqual(errs, []);
});

// Supersedes d3-j4-waiting.test.mjs:149-172 (AC20; specs/S-019.md:418, :728): the core Waiting screen and the
// timeline's screens take the one list; the core screens in J4's `order`, each row with J4's kind and name and the
// state the timeline's row gives the same step (J2's state value, not the words a row draws: round 2's R2-A); and
// the comparison reached a deploy, a handover, a hold card, a merge card and a card that went missing.
test('AC20: every core screen not yet replaced lists the same waiting steps, with the same states, as the timeline\'s screens, deploys, handovers, hold, merge and missing cards included, in the published order', () => {
  const errs = [];
  const held = new Set();
  for (const { file, data } of ALL) {
    const r = waitingOf(data);
    for (const e of r.waiting) held.add(e.kind);
    const core = r.views && r.views.core;
    if (!core || typeof core !== 'object' || Array.isArray(core)) { errs.push(`${file}: result.views.core is not { "<core screen>": [ { project, id, kind, name } ] } (README.md, S-019's additions)`); continue; }
    if (!Array.isArray(core.Waiting)) errs.push(`${file}: result.views.core has no "Waiting", the core screen that lists every card waiting on the owner (docs/PROJECT.md:116; AC20)`);
    const want = [...r.waiting].sort((a, b) => a.order - b.order);
    for (const [screen, rows] of Object.entries(core)) {
      const got = (rows || []).map(k);
      if (show(got) !== show(want.map(k))) errs.push(`${file}: core screen ${screen} lists ${show(got)}, not the list in J4's \`order\` ${show(want.map(k))}`);
      for (const row of rows || []) {
        const e = r.waiting.find((x) => k(x) === k(row));
        if (e && (row.kind !== e.kind || row.name !== e.name)) errs.push(`${file}: core screen ${screen} draws ${e.id} as ${show([row.kind, row.name])}, not J4's ${show([e.kind, e.name])} (AC20, AC53: "the same on J4, on the core Waiting screen")`);
        // AC20: "the same steps, states and count" (round 1's K2-G; round 2's R2-A): each row's `state` is J2's state
        // value (specs/S-019.md:657, the closed set), the one the timeline's row for the same step gives; never the
        // words a row draws, so a core row form that prints no state word, or words it differently, still passes
        // (README.md, S-019's additions to waiting-list).
        const t = ((r.views && r.views.home) || []).find((x) => k(x) === k(row));
        if (!STATES.includes(row.state)) errs.push(`${file}: core screen ${screen}'s row for ${row.id} has \`state\` ${show(row.state)}, not a J2 state value (${STATES.join(', ')}; AC20: the same states)`);
        else if (t && t.state !== row.state) errs.push(`${file}: core screen ${screen} gives ${row.id} the J2 state ${show(row.state)}, the timeline's home ${show(t.state)} (AC20: the same states)`);
      }
    }
    for (const row of (r.views && r.views.home) || []) if (!STATES.includes(row.state)) errs.push(`${file}: the timeline's home row for ${row.id} has \`state\` ${show(row.state)}, not a J2 state value (AC20: the same states)`);
    const tl = (r.views && r.views.home) || [];
    if (tl.length !== r.waiting.length || (core.Waiting || []).length !== tl.length) errs.push(`${file}: the core Waiting screen lists ${(core.Waiting || []).length} and the timeline's home ${tl.length}, not the same count ${r.waiting.length} (AC20)`);
  }
  for (const kd of ['deploy', 'handover', ...NEW3]) if (!held.has(kd)) errs.push(`no case's list holds a ${kd}, so AC20 compared none (specs/S-019.md:418)`);
  assert.deepEqual(errs, []);
});

// Supersedes d3-j4-waiting.test.mjs:194-201 (AC44; specs/S-019.md:728): "one of J4's six kinds" -> nine.
test('AC44: every entry on every list is one of J4\'s nine kinds; questions and gate cards need no kind of their own', () => {
  const errs = [];
  for (const { file, data } of ALL) for (const e of waitingOf(data).waiting) if (!J4_KINDS.includes(e.kind)) errs.push(`${file}: ${e.id} kind ${e.kind}`);
  assert.deepEqual(errs, []);
  assert.equal(J4_KINDS.length, 9);
  const a = OLD.find((x) => x.data.case === 'S018-D3-J4-sd-2026-11-13');
  const w = waitingOf(a.data).waiting;
  assert.ok(w.some((e) => e.kind === 'question') && w.some((e) => e.kind === 'gate'), 'a question and a gate card are listed by the rules for their kinds');
});

// J4: the list reads no clock of its own, on an S-019 case too.
test('J4: an S-019 list reads no clock of its own (the same records and moment at another clock time give the same list)', () => {
  const c = case19('j4', 'S019-J4-sd-missing-card');
  assert.deepEqual(runD3(c, { shiftMs: 400 * 86400000 }).waiting, runD3(c).waiting);
});
