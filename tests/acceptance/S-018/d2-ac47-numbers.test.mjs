// AC47 — numbers (specs/S-018.md line 161; J1's `number`, line 266; J3, line 420): each level counted
// inside the one above, never reused within one read; the same records always give the same numbers;
// a record that shows up later with an earlier time can move the numbers after it, and nothing else does.
// Real records: cases/d2/S018-D2-levels.json (60 commits on Service-Desk's main with its plans, sprint
// files, status files and specs, so that there are phases, milestones and sprints to count inside),
// S018-D2-history.json and part 1's cases. The rows' numbers are checked against the events' in
// d2-j3-screens.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, view, projectAddress, when, NR } from './d2-lib.mjs';

const history = loadD2('S018-D2-history');
const levels = loadD2('S018-D2-levels');
const sprint = loadD2('S018-D2-sprint');
const all = [levels, history, ...part1Cases('j1')];
const FORM = /^\d+(\.\d+){0,3}$/;

// Every event a project's list draws as its own row carries a number (AC47); J1 allows null only for
// an action between events, which no record here is. A session's items are placed by AC51's rule.
function numbered(events) {
  const missing = events.filter((e) => e.number === null && e.rolls_into === null && !['session start', 'handover'].includes(e.kind));
  if (missing.length) throw new Error(`events with no number: ${missing.slice(0, 10).map((e) => e.id).join(', ')}`);
  return events.filter((e) => e.number !== null);
}

for (const { file, data } of all) {
  test(`AC47 ${data.case}: numbers are "<phase>[.<milestone>[.<sprint>[.<event>]]]" and never reused within one project's list in one read`, () => {
    const ev = numbered(readOf(data));
    const errs = [];
    const seen = new Map();
    for (const e of ev) {
      if (!FORM.test(e.number)) errs.push(`${e.id}: number ${JSON.stringify(e.number)} is not phase 2, milestone 2.2, sprint 2.2.2, event 2.2.2.10`);
      if (e.number.split('.').some((n) => Number(n) < 1)) errs.push(`${e.id}: number ${e.number} counts from 0`);
      // AC47 numbers the events "in a project's list": each project counts its own phases from 1.
      const key = `${e.project} ${e.number}`;
      if (seen.has(key)) errs.push(`${e.id} and ${seen.get(key)} share the number ${e.number} in ${e.project}`);
      seen.set(key, e.id);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

test('AC47: the same records always give the same numbers (read twice, and with every list of records handed in reverse order)', () => {
  const errs = [];
  for (const { data } of all) {
    const a = readOf(data, 'n1');
    const b = readOf(data, 'n2');
    const rev = JSON.parse(JSON.stringify(data));
    for (const p of rev.projects) for (const [k, v] of Object.entries(p)) if (Array.isArray(v)) p[k] = [...v].reverse();
    const c = readOf(rev, 'reversed');
    for (const [name, other] of [['a second read', b], ['the records in reverse order', c]]) {
      const m = new Map(other.map((e) => [e.id, e.number]));
      for (const e of a) {
        if (!m.has(e.id)) errs.push(`${data.case}: ${e.id} missing from ${name}`);
        else if (m.get(e.id) !== e.number) errs.push(`${data.case}: ${e.id} is ${e.number}, and ${m.get(e.id)} in ${name}`);
      }
    }
  }
  assert.deepEqual(errs, []);
});

test('AC47: taking away the newest commit changes no other event\'s number (only a record with an earlier time can move the numbers after it)', () => {
  const full = readOf(history.data, 'full');
  const commits = history.data.projects[0].commits;
  const newest = [...commits].sort((x, y) => Date.parse(y.commit.author.date) - Date.parse(x.commit.author.date))[0];
  const less = JSON.parse(JSON.stringify(history.data));
  less.projects[0].commits = less.projects[0].commits.filter((c) => c.sha !== newest.sha);
  const fewer = readOf(less, 'less-newest');
  const m = new Map(fewer.map((e) => [e.id, e.number]));
  const gone = full.filter((e) => String(e.source).includes(newest.sha) || e.id.includes(newest.sha));
  const latest = Math.max(...full.map(when).filter((t) => !Number.isNaN(t)));
  const errs = [];
  for (const e of full) {
    if (gone.includes(e)) continue;
    if (!m.has(e.id)) continue; // an event that only the newest commit stated
    if (when(e) >= latest) continue; // an event at the same moment as the newest
    if (m.get(e.id) !== e.number) errs.push(`${e.id}: ${e.number} with the newest commit ${newest.sha.slice(0, 8)}, ${m.get(e.id)} without it`);
  }
  assert.deepEqual(errs, []);
});

test('AC47: a record that shows up with an earlier time moves only the numbers after it', () => {
  const full = readOf(history.data, 'full');
  const commits = history.data.projects[0].commits;
  const sorted = [...commits].sort((x, y) => Date.parse(x.commit.author.date) - Date.parse(y.commit.author.date));
  const mid = sorted[Math.floor(sorted.length / 2)];
  const less = JSON.parse(JSON.stringify(history.data));
  less.projects[0].commits = less.projects[0].commits.filter((c) => c.sha !== mid.sha);
  const fewer = readOf(less, 'less-mid');
  const m = new Map(fewer.map((e) => [e.id, e.number]));
  const cut = Date.parse(mid.commit.author.date);
  const errs = [];
  for (const e of full) {
    const t = when(e);
    if (Number.isNaN(t) || t >= cut || !m.has(e.id)) continue;
    if (m.get(e.id) !== e.number) errs.push(`${e.id} (before ${mid.sha.slice(0, 8)}): ${e.number} with that commit, ${m.get(e.id)} without it`);
  }
  assert.deepEqual(errs, []);
});

// ---------- the levels (C2-A, C2-S, C2-T) ----------
// A phase, milestone or sprint row has 1, 2 or 3 parts, inside the row above it. An event row's number
// is the number of the row that holds it plus one part (AC47: "each level counted inside the one
// above"): inside its sprint (2.2.2.10), or, for an event no sprint holds, inside its milestone (2.2.5)
// or phase (2.5); both readings pass (d2-README open point D2-17). Inside each row, its children (rows
// and events, rolled-up events included) are counted 1, 2, 3 … without gaps, in row order.
const DEPTH = { phase: 1, milestone: 2, sprint: 3 };
const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];

function wholeLevels(project, data = levels.data) {
  return view(data, { address: projectAddress(project), do: ['open folds', ...Array(60).fill('load earlier')] });
}
// Where the records hold a sprint: S018-D2-sprint, milestone M4's sprint PR #465 as P-003's plan names it
// (` · sprints: PR #465`). S018-D2-levels' sprint files are the template's, unfilled, so no record there
// ties an event to a sprint, and a sprint row is required only on S018-D2-sprint (d2-README D2-17).
const LEVEL_CASES = [[levels, ['phase', 'milestone', 'event']], [sprint, ['phase', 'milestone', 'sprint', 'event']]];

test('AC47: on a project\'s whole list, phase n, milestone n.m, sprint n.m.s and each event inside the row that holds it, each counted from 1 inside the one above, in order (S018-D2-levels, S018-D2-sprint)', () => {
  const errs = [];
  for (const [{ data }, needed] of LEVEL_CASES) {
  const ev = readOf(data);
  for (const project of [...new Set(ev.map((e) => e.project))]) {
    const r = wholeLevels(project, data);
    const byId = new Map(r.events.map((e) => [e.id, e]));
    const stack = {}; // depth -> the number of the open row at that depth
    const seq = new Map(); // parent number -> its children in row order: the last part, the event (null for a phase, milestone or sprint row) and, for a rolled-up event, the row it is folded into
    const kid = (parent, n, e = null, host = null) => { if (!seq.has(parent)) seq.set(parent, []); seq.get(parent).push({ n, e, host }); };
    const counted = { phase: 0, milestone: 0, sprint: 0, event: 0 };
    for (const x of r.rows) {
      if (!(x.item in DEPTH) && x.item !== 'event') continue;
      counted[x.item] += 1;
      const label = `${x.item} row ${JSON.stringify(x.title)}`;
      if (x.number === null || !FORM.test(x.number)) { errs.push(`${project}: ${label} carries no number (${JSON.stringify(x.number)})`); continue; }
      const parts = x.number.split('.');
      const parent = parts.slice(0, -1).join('.');
      if (x.item === 'event') {
        // the row that holds it is the nearest open one above it (C2-AK): its sprint, else its milestone, else its phase;
        // or, by S-022 (item 3, AC2), the project itself: an unplaced event's row, numbered with one part, 5 or more
        // (parent ''), after which no phase, milestone, sprint or phase-level event row may follow
        const open = [3, 2, 1].map((d) => stack[d]).filter(Boolean);
        if (parts.length === 1 && Number(parts[0]) >= 5) {
          const after = r.rows.slice(r.rows.indexOf(x) + 1).find((y) => y.item in DEPTH || (y.item === 'event' && typeof y.number === 'string' && y.number.includes('.')));
          if (after) errs.push(`${project}: ${label} is numbered ${x.number} at project level, yet ${after.item} row ${JSON.stringify(after.title)} (${JSON.stringify(after.number)}) follows it: the project-level rows come after the last phase row and everything inside it (S-022 AC2)`);
        } else if (open[0] !== parent) { errs.push(`${project}: ${label} is numbered ${x.number}, not the number of the row holding it (${open[0] || 'none'}) plus one part`); continue; }
        kid(parent, Number(parts[parts.length - 1]), byId.get(x.event) || null);
        for (const id of x.rolled_up) {
          const e = byId.get(id);
          if (e && e.number !== null) {
            const ep = e.number.split('.');
            if (ep.slice(0, -1).join('.') !== parent) errs.push(`${project}: ${id}, rolled into ${x.number}, is numbered ${e.number}, outside ${parent}`);
            else kid(parent, Number(ep[ep.length - 1]), e, x.number);
          }
        }
        continue;
      }
      const d = DEPTH[x.item];
      if (parts.length !== d) { errs.push(`${project}: ${label} is numbered ${x.number}, not a ${x.item}'s ${d}-part number`); continue; }
      if (d > 1 && stack[d - 1] !== parent) errs.push(`${project}: ${label} ${x.number} is not inside the ${Object.keys(DEPTH)[d - 2]} row above it (${stack[d - 1] || 'none'})`);
      stack[d] = x.number;
      for (let k = d + 1; k <= 3; k += 1) delete stack[k];
      kid(parent, Number(parts[d - 1]));
    }
    for (const lvl of needed) if (!counted[lvl]) errs.push(`${data.case} ${project}: no ${lvl} row on the whole list of these records`);
    for (const [parent, kids] of seq) { const ns = kids.map((k) => k.n);
      const sorted = [...ns].sort((a, b) => a - b);
      // By S-022 (item 4; AC1, AC2, AC3), inside the project (parent ''): each phase row's number is its place in PHASES plus
      // one, so gaps are allowed among 1 to 4 only; the children numbered 5 or more (AC2's project-level rows, with the
      // events rolled into them, counted inside parent '' above) run 5, 6 … with no gap. Every other parent: 1, 2, 3 ….
      const gaps = [];
      if (parent === '') {
        for (const x of r.rows.filter((y) => y.item === 'phase' && typeof y.number === 'string' && /^\d+$/.test(y.number))) {
          const place = PHASES.findIndex((p) => new RegExp(`\\b${p}\\b`).test(x.title));
          if (Number(x.number) !== place + 1) gaps.push(`${project}: phase row ${JSON.stringify(x.title)} is numbered ${x.number}, not its fixed number (its place among ${PHASES.join(', ')}, counted from 1; S-022 AC1)`);
        }
        const low = sorted.filter((n) => n <= 4);
        const high = sorted.filter((n) => n >= 5);
        if (low.some((n, i) => n < 1 || (i > 0 && n === low[i - 1]))) gaps.push(`${project}: inside the project, the numbers 1 to 4 are ${JSON.stringify(low)}, not each phase's fixed number once (S-022 AC1)`);
        if (high.some((n, i) => n !== i + 5)) gaps.push(`${project}: inside the project, the project-level numbers are ${JSON.stringify(high)}, not 5, 6, 7 … counted without gaps (S-022 AC2, AC3)`);
      } else if (sorted.some((n, i) => n !== i + 1)) gaps.push(`${project}: inside ${parent || 'the project'}, the numbers are ${JSON.stringify(ns)}, not 1, 2, 3 … counted without gaps`);
      if (gaps.length) errs.push(...gaps);
      else errs.push(...orderFaults(kids).map((m) => `${project}: inside ${parent || 'the project'}, ${m}`));
    }
  }
  }
  assert.deepEqual(errs, [], errs.slice(0, 40).join('\n'));
});

// C2-S, C2-AF: "in the order things started" (spec line 161): a phase by the operating model's order of
// phases; a milestone by its first record, else its plan's section 3 order; a sprint by its first record.
// Read from the numbers, wherever the list draws the row (a milestone not begun may be drawn under
// Ahead): a milestone or sprint row's first record is the earliest time among the events numbered inside
// it (its number plus more parts). Sibling rows (one number less one part) are compared two by two: two
// begun ones by their first records; two not begun of one plan by that plan's section 3 order.
// Real records hold no pair whose order differs from their ids (C2-AF), so two altered cases do:
// S018-D2-levels-plan-order-altered (P-005's M10 line before M9's, Build reached by S-022's correction) and S018-D2-first-record-altered
// (M10's work begun before M9's). Each case must compare at least one pair of sibling milestones the way
// it names, so the test cannot pass by comparing nothing.
const ORDER_CASES = [
  [levels.data, null], [sprint.data, null],
  [loadD2('S018-D2-levels-plan-order-altered').data, 'plan order', ['M10', 'M9']],
  [loadD2('S018-D2-first-record-altered').data, 'first record', ['M10', 'M9']],
];
test('AC47: phases follow the model\'s order, and sibling milestones and sprints are numbered in the order their first records came, or milestones not begun in their plan\'s section 3 order (S018-D2-levels, S018-D2-sprint, and two altered cases where that order differs from the ids)', () => {
  const errs = [];
  for (const [data, mustCompare, pair] of ORDER_CASES) {
  const files = data.projects[0].files;
  const plans = ['docs/projects/P-003.md', 'docs/projects/P-005.md'].filter((x) => files[x]).map((x) => milestoneIds(files[x]));
  const planOf = (code) => plans.findIndex((ids) => ids.includes(code));
  const compared = { 'first record': 0, 'plan order': 0 };
  for (const project of [...new Set(readOf(data).map((e) => e.project))]) {
    const r = wholeLevels(project, data);
    const evs = r.events.filter((e) => typeof e.number === 'string');
    const first = (n) => Math.min(Infinity, ...evs.filter((e) => e.number.startsWith(`${n}.`)).map((e) => when(e)).filter((t) => !Number.isNaN(t)));
    const rows = r.rows.filter((x) => x.item in DEPTH && typeof x.number === 'string' && x.number.split('.').length === DEPTH[x.item])
      .map((x) => ({ ...x, depth: DEPTH[x.item], parent: x.number.split('.').slice(0, -1).join('.'), last: Number(x.number.split('.').pop()), first: first(x.number) }));
    const phases = rows.filter((x) => x.depth === 1).sort((p, q) => p.last - q.last);
    const idx = phases.map((x) => PHASES.findIndex((p) => new RegExp(`\\b${p}\\b`).test(x.title)));
    phases.forEach((x, i) => { if (idx[i] < 0) errs.push(`${data.case} ${project}: phase row ${JSON.stringify(x.title)} names none of the model's phases (${PHASES.join(', ')})`); });
    for (let i = 1; i < idx.length; i += 1) if (idx[i] >= 0 && idx[i - 1] >= 0 && !(idx[i] > idx[i - 1])) errs.push(`${data.case} ${project}: phase ${phases[i].number} ${JSON.stringify(phases[i].title)} is numbered after ${JSON.stringify(phases[i - 1].title)}, against the model's order of phases`);
    for (const d of [2, 3]) {
      const groups = new Map();
      for (const x of rows.filter((y) => y.depth === d)) { if (!groups.has(x.parent)) groups.set(x.parent, []); groups.get(x.parent).push(x); }
      for (const sibs of groups.values()) {
        sibs.sort((p, q) => p.last - q.last);
        for (let i = 0; i < sibs.length; i += 1) for (let j = i + 1; j < sibs.length; j += 1) {
          const [x, y] = [sibs[i], sibs[j]]; // x is numbered before y
          if (x.first !== Infinity && y.first !== Infinity) {
            if (d === 2) compared['first record'] += 1;
            if (y.first < x.first) errs.push(`${data.case} ${project}: ${y.item} ${y.number} ${JSON.stringify(y.title)} began ${new Date(y.first).toISOString()}, before ${x.number} ${JSON.stringify(x.title)} (${new Date(x.first).toISOString()}), yet is numbered after it`);
          } else if (d === 2 && x.first === Infinity && y.first === Infinity && x.code && y.code && planOf(x.code) >= 0 && planOf(x.code) === planOf(y.code)) {
            compared['plan order'] += 1;
            const ids = plans[planOf(x.code)];
            if (ids.indexOf(y.code) < ids.indexOf(x.code)) errs.push(`${data.case} ${project}: milestones not begun ${x.number} (${x.code}) and ${y.number} (${y.code}) are not in their plan's section 3 order (${ids.join(', ')})`);
          }
        }
      }
      if (pair && d === 2) {
        const [a, b] = pair.map((code) => rows.find((x) => x.depth === 2 && x.code === code));
        if (!a || !b) errs.push(`${data.case} ${project}: no milestone row for ${pair.filter((c, k) => ![a, b][k]).join(' and ')}, so the altered order is not shown`);
        else if (a.parent !== b.parent) errs.push(`${data.case} ${project}: ${pair[0]} (${a.number}) and ${pair[1]} (${b.number}) are not numbered inside one phase`);
        else if (!(a.last < b.last)) errs.push(`${data.case} ${project}: ${pair[0]} is numbered ${a.number} and ${pair[1]} ${b.number}; by ${mustCompare} ${pair[0]} comes first`);
      }
    }
  }
  if (mustCompare && compared[mustCompare] < 1) errs.push(`${data.case}: no two sibling milestones compared by ${mustCompare}, so their order is not shown`);
  }
  assert.deepEqual(errs, [], errs.slice(0, 40).join('\n'));
});

// A plan's own milestone ids in its section 3 order (the line form `<name> (M<id>) · done when …`).
function milestoneIds(text) {
  const a = text.indexOf('## 3.');
  const b = text.indexOf('## 4.');
  return [...text.slice(a, b).matchAll(/^- .*?\((M[0-9A-Z]+)\) · /gm)].map((m) => m[1]);
}

// The order inside one level (AC47: "each level counted inside the one above in the order things started", "an event
// by its time (J3)"; S-022 AC3: a rolled-up event is counted among its host's parent's children "in the order of their
// time"). A rolled-up event may be older than its host (a merge follows the commits it brought), so its number is held
// to its time, not to its host's place on the page (S-022's known limit, specs/S-022.md:146). So:
// 1. the list's own rows rise, top down; 2. the lines folded into one row rise among themselves; 3. by number, no
// event, rolled-up or not, comes before an earlier one (equal times pass; one with no time is placed by J3, not here).
function orderFaults(kids) {
  const out = [];
  const rising = (ns) => ns.every((n, i) => i === 0 || n > ns[i - 1]);
  const own = kids.filter((k) => k.host === null).map((k) => k.n);
  if (!rising(own)) out.push(`rows read ${JSON.stringify(own)}: each level is counted in the order things started, top down`);
  for (const host of new Set(kids.map((k) => k.host).filter((h) => h !== null))) {
    const ns = kids.filter((k) => k.host === host).map((k) => k.n);
    if (!rising(ns)) out.push(`the lines folded into ${host} read ${JSON.stringify(ns)}, not oldest first`);
  }
  const timed = kids.filter((k) => k.e && !Number.isNaN(when(k.e))).sort((a, b) => a.n - b.n);
  for (let i = 1; i < timed.length; i += 1) {
    const [a, b] = [timed[i - 1], timed[i]];
    if (when(b.e) < when(a.e)) out.push(`${b.e.id} is numbered ${b.e.number}, after ${a.e.id} (${a.e.number}), yet its time is earlier (${new Date(when(b.e)).toISOString()}, ${new Date(when(a.e)).toISOString()})`);
  }
  return out;
}
