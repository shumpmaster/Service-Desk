// The order of a project's events and their numbers (spec S-020, AC47 :444; J3 :707). Pure.
//
// AC47: "phase 2, milestone 2.2, sprint 2.2.2, event 2.2.2.10", each level counted inside the one above in
// the order things started, never reused within one read; a phase by the operating model's order of
// phases; a milestone by its first record, or, for one not begun, its plan's section 3 order; an event by
// its time (J3). The same records always give the same numbers; a record that shows up later with an
// earlier time can move the numbers after it, and nothing else does.
//
// How each event is placed, from its own record only (AC1: never a guess):
//  - its milestone is the first its record names (`milestones`, from a spec header's `milestones:` line,
//    a plan's milestone line or a record's `Milestone:` line, AC12);
//  - that milestone's phase is the one its plan's section 3 line gives (` · phase: Build`), or, for a
//    standard milestone, the phase its id names (`Design-4`);
//  - a sprint is read where a plan's section 3 milestone line names it (` · sprints: PR #465`, Service-Desk
//    P-003's M4; tests/acceptance/S-018/d2-README.md:211, D2-17): the pull request's own events, its
//    commits and its merge are that sprint's, inside that milestone; an event no sprint holds is counted
//    inside its milestone, beside its sprints, in the order things started;
//  - a phase keeps the operating model's fixed number (Discovery 1, Design 2, Build 3, Launch 4); an event
//    whose record names no milestone, or whose milestone has no phase, is numbered 5, 6 and on after the
//    phases, in time order (the owner's ruling "After the phases (Recommended)",
//    decisions/questions/P-005-ac47-unplaced-events.md).
// Inside each level, rows and events are ordered by when they started (an event by `occurred_at`, else
// `recorded_at`; a row by its earliest event), ties by id, so the order of the records handed in never
// changes a number. An event with neither time comes after the event it follows, else at the end of its
// level (J3's awkward cases). The session items (session start, handover) are placed by AC51's rule on the
// screens and take no number here.

import { NR, ms, map } from './eventbase.js';

export const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];
const UNNUMBERED = new Set(['session start', 'handover']);

/** Each milestone id a project's plans give, with its phase and its place in its plan's section 3. */
export function planMilestones(files) {
  const out = new Map();
  let k = 0;
  for (const path of Object.keys(map(files)).filter((x) => /^docs\/projects\/[^/]+\.md$/.test(x) && !/_TEMPLATE/.test(x)).sort()) {
    const text = String(files[path]);
    const a = text.indexOf('## 3.');
    const b = text.indexOf('## 4.', a + 1);
    if (a < 0) continue;
    const part = text.slice(a, b < 0 ? undefined : b);
    for (const m of part.matchAll(/^- .*?\((M[0-9A-Z]+)\) · .*$/gm)) {
      const ph = / · phase: (Discovery|Design|Build|Launch)\b/.exec(m[0]);
      if (!out.has(m[1])) out.set(m[1], { phase: ph ? ph[1] : null, order: k += 1 });
    }
  }
  return out;
}

/** The sprints a project's plans name: [{ code, milestone, pull }] from ` · sprints: PR #<n>[, PR #<m>]`. */
export function planSprints(files) {
  const out = [];
  for (const path of Object.keys(map(files)).filter((x) => /^docs\/projects\/[^/]+\.md$/.test(x) && !/_TEMPLATE/.test(x)).sort()) {
    const text = String(files[path]);
    const a = text.indexOf('## 3.');
    if (a < 0) continue;
    const b = text.indexOf('## 4.', a + 1);
    for (const m of text.slice(a, b < 0 ? undefined : b).matchAll(/^- .*?\((M[0-9A-Z]+)\) · .*$/gm)) {
      const sp = / · sprints: ([^·]+)/.exec(m[0]);
      if (!sp) continue;
      for (const n of sp[1].matchAll(/PR #(\d+)/g)) out.push({ code: `PR #${n[1]}`, milestone: m[1], pull: n[1] });
    }
  }
  return out;
}

function phaseOf(code, plan) {
  const std = /^(Discovery|Design|Build|Launch)-\d+$/.exec(code);
  if (std) return std[1];
  const p = plan.get(code);
  return p ? p.phase : null;
}

const timeOf = (e) => {
  const t = e.occurred_at !== NR ? ms(e.occurred_at) : ms(e.recorded_at);
  return Number.isFinite(t) ? t : null;
};

/** Sorts events by time, ties by id; one with no time after the event it follows, else last. */
function byTime(events) {
  const timed = events.filter((e) => timeOf(e) !== null).sort((a, b) => (timeOf(a) - timeOf(b)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const untimed = events.filter((e) => timeOf(e) === null).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const out = [...timed];
  for (const e of untimed) {
    const after = (e.follows || []).map((id) => out.findIndex((x) => x.id === id)).filter((i) => i >= 0);
    if (after.length) out.splice(Math.max(...after) + 1, 0, e);
    else out.push(e);
  }
  return out;
}

/**
 * Gives each event of a read its `number` (AC47), in place, and returns the events. `filesOf(project)`
 * gives the files a project's read got (its plans are read for their milestones' phases and order).
 */
export function numberEvents(events, filesOf = () => ({}), sprintsOf = () => [], levels = null) {
  // `levels`, when handed a list, is given each phase, milestone and sprint row the numbers make, as { project, item,
  // number, phase, code } (the code: a milestone's id, a sprint's `PR #<n>`), so the screens draw the rows the events
  // are counted in without working them out again (S-020 J3: "They work out no field").
  const level = (row) => { if (Array.isArray(levels)) levels.push(row); };
  const byProject = new Map();
  for (const e of events) {
    if (UNNUMBERED.has(e.kind)) { e.number = null; continue; }
    if (!byProject.has(e.project)) byProject.set(e.project, []);
    byProject.get(e.project).push(e);
  }
  for (const [project, evs] of byProject) {
    const plan = planMilestones(filesOf(project));
    const sprints = sprintsOf(project) || [];
    const sprintOf = new Map(); // event -> its sprint's code
    const phases = new Map(); // phase -> Map(milestone -> events)
    const unplaced = [];
    const byId = new Map(evs.map((e) => [e.id, e]));
    for (const e of evs) {
      // An event rolled into another is counted inside the row that holds its host (J3: its line sits in
      // that row), so it is placed by its host's record.
      const basis = (e.rolls_into && byId.get(e.rolls_into)) || e;
      let code = Array.isArray(basis.milestones) && basis.milestones.length ? basis.milestones[0] : null;
      const sp = sprints.find((x) => (!code || code === x.milestone) && x.holds(basis));
      if (sp) { code = sp.milestone; sprintOf.set(e, sp.code); }
      const phase = code ? phaseOf(code, plan) : null;
      if (!phase) { unplaced.push(e); continue; }
      if (!phases.has(phase)) phases.set(phase, new Map());
      const ms2 = phases.get(phase);
      if (!ms2.has(code)) ms2.set(code, []);
      ms2.get(code).push(e);
    }
    // The project's own level (AC47; the owner's ruling "After the phases (Recommended)",
    // decisions/questions/P-005-ac47-unplaced-events.md): each phase keeps the operating model's fixed
    // number (Discovery 1, Design 2, Build 3, Launch 4), whether or not the read holds events in it, and
    // the events no phase holds are numbered 5, 6 and on after them, in the order of their time.
    const tops = [
      ...PHASES.filter((x) => phases.has(x)).map((phase) => ({ kind: 'phase', phase, top: PHASES.indexOf(phase) + 1 })),
      ...byTime(unplaced).map((e, i) => ({ kind: 'event', event: e, top: PHASES.length + i + 1 })),
    ];
    for (const t of tops) {
      const { top } = t;
      if (t.kind === 'event') { t.event.number = String(top); continue; }
      const phase = t.phase;
      level({ project, item: 'phase', number: String(top), phase, code: null });
      const rows = [...phases.get(phase)].map(([code, list]) => {
        const sorted = byTime(list);
        const firsts = sorted.map(timeOf).filter((t) => t !== null);
        return { code, events: sorted, first: firsts.length ? Math.min(...firsts) : null, order: plan.has(code) ? plan.get(code).order : Infinity };
      }).sort((a, b) => {
        if (a.first !== null && b.first !== null && a.first !== b.first) return a.first - b.first;
        if (a.first === null && b.first !== null) return 1;
        if (b.first === null && a.first !== null) return -1;
        if (a.order !== b.order) return a.order - b.order;
        return a.code < b.code ? -1 : a.code > b.code ? 1 : 0;
      });
      rows.forEach((row, mi) => {
        level({ project, item: 'milestone', number: `${top}.${mi + 1}`, phase, code: row.code });
        // Inside a milestone: its sprints (each at its first record) and the events no sprint holds, in
        // the order they started; a sprint's events counted inside it.
        const groups = new Map();
        const loose = [];
        for (const e of row.events) {
          const c = sprintOf.get(e);
          if (c) { if (!groups.has(c)) groups.set(c, []); groups.get(c).push(e); } else loose.push(e);
        }
        const kids = [
          ...[...groups].map(([code, list], i) => {
            const ts = list.map(timeOf).filter((t) => t !== null);
            return { sprint: code, events: list, start: ts.length ? Math.min(...ts) : null, rank: i };
          }).sort((a, b) => ((a.start ?? Infinity) - (b.start ?? Infinity)) || (a.sprint < b.sprint ? -1 : 1)).map((k, i) => ({ ...k, rank: i })),
          ...loose.map((e, i) => ({ event: e, start: timeOf(e), rank: i })),
        ];
        kids.sort((a, b) => {
          if (a.start !== null && b.start !== null && a.start !== b.start) return a.start - b.start;
          if (a.start === null && b.start !== null) return 1;
          if (b.start === null && a.start !== null) return -1;
          if (Boolean(a.sprint) !== Boolean(b.sprint)) return a.sprint ? -1 : 1;
          return a.rank - b.rank;
        });
        kids.forEach((k, ci) => {
          if (k.event) { k.event.number = `${top}.${mi + 1}.${ci + 1}`; return; }
          level({ project, item: 'sprint', number: `${top}.${mi + 1}.${ci + 1}`, phase, code: k.sprint, milestone: row.code });
          byTime(k.events).forEach((e, ei) => { e.number = `${top}.${mi + 1}.${ci + 1}.${ei + 1}`; });
        });
      });
    }
  }
  return events;
}
