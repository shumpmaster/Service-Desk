// A project's page on the timeline (S-020: AC11, AC12, AC14's as-of time, AC47's numbers on the rows, AC49 and J15's
// At work now, AC51's session items, J3; S-022 AC1 to AC3's numbering as the rows are drawn). Pure: it gives what the
// page draws as a tree of plain nodes ({ tag, attrs, children } or a string), as src/lib/tl-shell.js and tl-home.js do,
// which the page turns into elements (src/public/timeline.js) and the checks' adapter reads as rows, markup, words and
// controls. No DOM, no storage, no network, no clock: the moment is handed in.
//
// What it draws, from the frozen design (docs/design/library/components/: TopPills, LevelRails, ReadingOrder,
// PlainTitle, ProjectStates, FixedCentre, RolledUp, SessionItem, AtWork, SessionList, AheadSection's divider;
// docs/design/mockups/timeline-v56-craft.html):
//  - the top row (TopPills): the project's pill (its name and what waits on the owner there) and the phase pill (the
//    phase its records place it in, or "No phases yet");
//  - what waits on the owner in this project, where the page opens (FixedCentre v34), J4's own rows as home draws them;
//  - the list, top down (ReadingOrder): each phase with events as a heading row at its fixed number (S-022 AC1), its
//    milestones as rows, each folded unless opened (TopPills, AC11), with the milestone's own id after its name in grey
//    (LevelRails, AC12; a standard milestone's hidden, PlainTitle); a sprint as a row inside its milestone; each event
//    as a row drawn from its record alone (J3): its number on its small line, its kind, time and writer, its title
//    (`plain_title`, else `title`), its state word and marks, and the events rolled into it as one line (RolledUp); then
//    the events no phase holds, numbered 5 and on (S-022 AC2), and the session items (AC51), at their times;
//  - earlier events in pages (AC11): the newest page on opening, a row that loads the page before it, back to the first
//    record, never all at once; on a quiet project that row is ProjectStates' one line for the month's earlier work;
//  - Now with the page's as-of time (AC14), "At work now" (AC49, J15) and the Ahead divider (AheadSection);
//  - the project's sessions, newest first, when the At-work-now row is opened (SessionList: the parts AC49 names).
//  - from piece 12 (src/lib/tl-sheets.js): an event's sheet with its Records, links, CheckList and SessionLink (AC13), a
//    waiting step's own sheet and wait sheet (DecodedCard, AC57), the handover card (AC51) and the record reader, each
//    over the page; a session's start item opens SessionList on that session.
//  - from piece 11 (src/lib/tl-map.js): the map card in the floating band with the top row (MapCard: ProjectSummary's
//    line, the BranchMap with MilestoneSelect, MapFilter with BranchToggle, MapFold), and the list as a cut and the
//    branch switches leave it (MapFilter v41: rows left out hidden, the headings that hold them saying how many).
//  - from piece 14 (src/lib/tl-ahead.js, AC52): the project's summary line (ProjectSummary, which the map card carries),
//    About this project, Ahead (AheadSection, GateRow, AheadSheets) and a milestone's sheet with its Gauge.
//  - ShortCard on the list (AC55, T11): under each row's title, what it changed, in the one plain sentence its record
//    gives, else "not recorded"; at an event's address, the row at the pointer is its ShortCard;
//  - PlainTitle's line on what each thing is (AC55, T12): under the project's name, at the head of the list, and under a
//    sprint's name, with the sprint's branch (T16);
//  - a step that no longer waits, opened at its address: its sheet as done, with its record (J13, AC24).

import { pullEvent, pullOf } from './pullof.js';
import { addressOf, place, repoName } from './tl-address.js';
import { clockWords, countWords, agoWords, holdsUpWords, readStateOf, TZ, HOME_WORDS } from './tl-home.js';
import { STANDARD_MILESTONES } from './timeline.js';
import { planMilestones } from './eventnumbers.js';
import { bellNode, newCountNode, newDotNode, isNew, holdsNew } from './tl-bell.js';
import { textOf } from './tl-shell.js';
import { SESSION_ITEMS, sessionIdOf, placedSessions, listedEvents, sessionState } from './sessionevents.js';
import { summaryNode, summaryLine, aboutSheet, aheadNode, milestoneSheet, planOf, purposeOf, cantSinceOf, noListName } from './tl-ahead.js';
import { CHECKS_WORDS, placeChecks, isRunId, runSheet, foldLine, checkLine, keyWords } from './tl-checks.js';
import { eventSheet, handoverCard, waitSheet, readerNode, keyNode, sessionPlaces, sessionNameOf, sessionTagOf, itTookOf, kindWord, titleOf, plainMarks, refOf, NR as SNR,
  sheetFrame, recordRows, recordsOf, recordPathOf, readerAddress, kindIcon, kindWhat, writerWords, ownerMark, ownerMarkNode, ownerWordsOf, ownerWordsNode, recordedBy, STATE_CLASS, fileWords, rolledWords, SHEET_WORDS } from './tl-sheets.js';
export { writerWords };
import { GATE_NAMES, GATE_KINDS, projectConfigOf } from './tl-waiting.js';
import { stateWord } from './states.js';
import { HOLD_RE, parseCardPath, parseMergeCardPath, parseCard, parseQuestion } from './records.js';
import { mapBase, mapState, mapModel, mapNode, cutCounts, summaryShown, brokenCard, downOf, placeInTime } from './tl-map.js';
import { aheadHeadId, GATE_AFTER } from './tl-ahead.js';

export const NR = 'not recorded';
/** How many events a page of the list draws (AC11: the spec gives none; d2-README open point D2-9). */
export const PAGE_SIZE = 20;
export const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];
const ACTIVE = ['queued', 'in_progress', 'waiting'];

export const PAGE_WORDS = {
  noPhases: 'No phases yet',
  earlier: 'Show earlier events',
  later: 'Show later events',
  whole: 'Show all of it',
  less: 'Show less',
  show: 'Show',
  hide: 'Hide',
  now: 'Now',
  nothingNewer: 'Nothing newer',
  checkingNewer: 'Checking for anything newer…',
  cantNewer: 'Can’t check for anything newer',
  cantMap: 'Can’t show the map. The list below still works.', filterOff: 'The filter is off.', // S-031 AC8
  newestChecked: ['Newest steps checked, back to', 'Those with a dashed circle are still being checked.'], olderChecking: 'Older steps are still being checked', stepChecking: 'Still being checked', // S-038 AC4
  putRight: (k) => `${k} ${k === 1 ? 'step was' : 'steps were'} put right after the full check.`,
  checkingAsOf: ', checking for anything newer', cantWithdrawn: '. Can’t check whether this list was withdrawn, so it stays grey.',
  everyRecord: 'Reading every record, which can take', halfHour: 'over half an hour', fiveMinutes: 'about 5 minutes',
  slow: 'The connection is slow, and the desk is still trying.', offline: 'There is no connection. The desk goes on once there is one.',
  cantRead: 'Can’t read',
  atWork: 'At work now',
  noSession: 'No AI session at work', // L-0163
  noSessionEver: 'No AI session has worked here in the records read',
  cantSessions: 'AI sessions: can’t check',
  setOut: 'Set out to:',
  filed: 'Filed here, and waiting on you:',
  unfiltered: 'The map\'s filter is off now: it hid this row.',
  noRow: 'has no row on the timeline, so this is Now.',
  someLoading: 'Some steps here are still loading…', // S-032 AC3
  someHavent: 'Some steps here haven’t loaded.',
  stepLoading: 'is still loading, so this is Now.', // S-032 AC4
  stepHavent: 'hasn’t loaded, so this is Now.',
  restLoading: 'The rest is still loading…',
  restHavent: 'The rest hasn’t loaded.',
  pipeline: 'The pipeline',
  handover: 'Handover needed',
  ahead: 'Ahead',
  noPhasesShort: 'No phases',
  checking: 'Checking',
  menuReading: 'Its phases show here once they are read.',
  menuMore: 'Any other phase shows here once the rest is read.',
  menuNone: 'None on record yet. When the AI team files a plan for this project, its phases and gates show here.', // v56's own line
  sessionsHead: 'At work now · all sessions',
  changed: 'What it changed:',
  whatFor: 'what it is for:',
  whatIs: 'What it is:',
  branch: 'Its branch:',
};

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
const ms = (t) => (typeof t === 'string' ? Date.parse(t.replace(/-00:00$/, 'Z')) : typeof t === 'number' ? t : NaN);
const list = (v) => (Array.isArray(v) ? v : []);
const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const partsOf = (num) => (typeof num === 'string' && /^\d+(\.\d+)*$/.test(num) ? num.split('.').map(Number) : null);
const cmpNum = (a, b) => {
  const x = partsOf(a) || [];
  const y = partsOf(b) || [];
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    if ((x[i] ?? -1) !== (y[i] ?? -1)) return (x[i] ?? -1) - (y[i] ?? -1);
  }
  return 0;
};
/** An event's place in time (J3): `occurred_at`, else `recorded_at`, else none. */
export function timeOf(e) {
  const a = e && e.occurred_at !== NR ? ms(e.occurred_at) : NaN;
  if (Number.isFinite(a)) return a;
  const b = e && e.recorded_at !== NR ? ms(e.recorded_at) : NaN;
  return Number.isFinite(b) ? b : null;
}

// ---------- the names of things ----------
const STANDARD = new Map(STANDARD_MILESTONES.map(([id, phase, name]) => [id, { phase, name }]));

/** Each of a project's own milestones its plans name: id -> { name, phase, order } (plan section 3). */
export function planNames(files) {
  const out = new Map();
  const f = files && typeof files === 'object' ? files : {};
  const placed = planMilestones(f);
  for (const path of Object.keys(f).filter((x) => /^docs\/projects\/[^/]+\.md$/.test(x) && !/_TEMPLATE/.test(x)).sort()) {
    const text = String(f[path]);
    const a = text.indexOf('## 3.');
    if (a < 0) continue;
    const b = text.indexOf('## 4.', a + 1);
    for (const m of text.slice(a, b < 0 ? undefined : b).matchAll(/^- (.*?) \((M[0-9A-Z]+)\) · (.*)$/gm)) {
      if (out.has(m[2]) || / · dropped\b/.test(m[3])) continue;
      const p = placed.get(m[2]);
      // reached, where the plan's line says so ("· reached: 2026-12-12"), as Ahead reads it (tl-ahead.js planOf)
      const re = / · reached: (\d{4}-\d{2}-\d{2})\b/.exec(m[3]);
      out.set(m[2], { name: m[1].trim(), phase: p ? p.phase : null, order: p ? p.order : Infinity, ...(re ? { reached: re[1] } : {}) });
    }
  }
  return out;
}

/** A milestone's plain name and the code drawn after it in grey: a project's own id (M6), a standard one's hidden (PlainTitle). */
export function milestoneTitle(code, plans) {
  if (code && STANDARD.has(code)) return { title: STANDARD.get(code).name, code: null };
  const p = code ? plans.get(code) : null;
  return { title: p ? p.name : code ? `Milestone ${code}` : NR, code: code || null };
}

// the key's one word for each kind (AC53: one name per thing, the same on the row and its sheet)
const kindWords = kindWord;
// a sprint's own title, as its record has it: a ready-made list's head holds it (ready-head.js), so it never takes AC6's names
const recordTitle = (e) => (e.plain_title && e.plain_title !== NR ? e.plain_title : e.title);
/** What an event changed, as its record says it (T11's one plain sentence), or "not recorded". */
const outcomeOf = (e) => (typeof e.outcome === 'string' && e.outcome.trim() ? plainMarks(e.outcome) : NR);

// ---------- the list's rows ----------
/** The marks an event's row draws, from its record (J3). */
function marksOf(e) {
  const out = [];
  if (e.reconstructed === true) out.push('reconstructed');
  if (e.kept === 'no longer kept') out.push('no longer kept');
  if (e.kept === 'from a kept copy') out.push('from a kept copy');
  if (e.occurred_at === NR && e.recorded_at !== NR) out.push('recorded at');
  if (e.occurred_at === NR && e.recorded_at === NR) out.push('time not recorded');
  return out;
}

/**
 * The project's list, whole, before folding and paging: [{ item, number, code, title, …, children }] in reading
 * order (ReadingOrder). `events` are this project's (J1); `levels` the reader's level rows for it (eventnumbers.js).
 * `facts` (S-032 J1; ready-head.js) where the list is only the head of a longer one: each level then carries `count`, how
 * many steps the whole list holds there, and `gaps`, the places among its rows where others are missing.
 */
export function listTree({ events, levels = [], plans = new Map(), sessions = [], facts = null }) {
  // AC51: a session's items only where they are placed, by the rule the bell reads too (sessionevents.js); a head says
  // which of its own the whole list leaves out (S-032)
  const evs = facts ? list(events).filter((e) => !list(facts.unlisted).includes(e.id)) : listedEvents(events, sessions);
  const ids = new Set(evs.map((e) => e.id));
  const rolled = new Map(); // host id -> [rolled events], in number order
  const own = [];
  for (const e of evs) {
    // a pull request, or anything that waits on the owner, keeps its own row: it is never hidden in a rolled line (AC8)
    if (e.rolls_into && ids.has(e.rolls_into) && e.kind !== 'pull request' && e.waits_on_owner !== true) {
      if (!rolled.has(e.rolls_into)) rolled.set(e.rolls_into, []);
      rolled.get(e.rolls_into).push(e);
    } else own.push(e);
  }
  for (const r of rolled.values()) r.sort((a, b) => cmpNum(a.number, b.number) || ((timeOf(a) ?? Infinity) - (timeOf(b) ?? Infinity)));
  const byNumber = new Map(list(levels).map((l) => [l.number, l]));
  const eventRow = (e) => ({ item: SESSION_ITEMS.has(e.kind) ? e.kind : 'event', event: e, number: e.number ?? null, time: timeOf(e),
    rolled: rolled.get(e.id) || [] });
  // the level rows the numbers make: phase n, milestone n.m, sprint n.m.s, each holding its children
  const phases = new Map();
  const levelOf = (parts) => {
    const pn = String(parts[0]);
    if (!phases.has(pn)) {
      const l = byNumber.get(pn);
      phases.set(pn, { item: 'phase', number: pn, phase: (l && l.phase) || PHASES[parts[0] - 1] || NR, children: new Map(), events: [] });
    }
    const ph = phases.get(pn);
    if (parts.length < 2) return ph;
    const mn = `${pn}.${parts[1]}`;
    if (!ph.children.has(mn)) {
      const l = byNumber.get(mn);
      ph.children.set(mn, { item: 'milestone', number: mn, ...milestoneTitle(l ? l.code : null, plans), id: l ? l.code : null, children: new Map(), events: [] });
    }
    const m = ph.children.get(mn);
    if (parts.length < 3) return m;
    const sn = `${mn}.${parts[2]}`;
    if (!m.children.has(sn)) {
      const l = byNumber.get(sn);
      m.children.set(sn, { item: 'sprint', number: sn, code: l ? l.code : null, children: new Map(), events: [] });
    }
    return m.children.get(sn);
  };
  const projectLevel = [];
  const sessionItems = [];
  for (const e of own) {
    const p = partsOf(e.number);
    if (SESSION_ITEMS.has(e.kind) && !p) { sessionItems.push(eventRow(e)); continue; }
    if (!p || (p.length === 1 && p[0] > PHASES.length)) { projectLevel.push(eventRow(e)); continue; }
    // an event row is counted inside the row that holds it: the parts before its own (AC47)
    levelOf(p.slice(0, -1)).events.push(eventRow(e));
  }
  // every level the reader made, an empty one included (a phase's milestones as rows, AC11)
  for (const l of list(levels)) if (partsOf(l.number)) levelOf(partsOf(l.number));
  // a sprint's name: its pull request's own title where the read holds it, its code after it in grey (LevelRails v44)
  const sprintTitle = (s) => {
    const pr = /^PR #(\d+)$/.exec(s.code || '');
    const e = pr ? evs.find((x) => x.kind === 'pull request' && new RegExp(`/pull/${pr[1]}$`).test(String(x.source))) : null;
    return e ? recordTitle(e) : s.code ? 'Sprint' : NR;
  };
  // milestones not begun of a phase drawn: rows after the begun ones, in their plan's section 3 order (AC47, AC11)
  for (const ph of phases.values()) {
    const begun = new Set([...ph.children.values()].map((m) => m.id).filter(Boolean));
    const later = [...plans].filter(([id, p]) => p.phase === ph.phase && !begun.has(id)).sort((a, b) => a[1].order - b[1].order);
    let k = ph.children.size;
    for (const [id] of later) {
      k += 1;
      const mn = `${ph.number}.${k}`;
      ph.children.set(mn, { item: 'milestone', number: mn, ...milestoneTitle(id, plans), id, children: new Map(), events: [], planned: true,
        reached: plans.get(id).reached || null });
    }
  }
  const partial = (num) => (facts ? { count: facts.counts[num], gaps: list(facts.gaps[num]) } : null);
  const flatten = (node) => {
    const kids = [...node.children.values()].map((c) => ({ kind: 'level', number: c.number, node: c }));
    const evRows = node.events.map((r) => ({ kind: 'event', number: r.number, row: r }));
    const all = [...kids, ...evRows].sort((a, b) => cmpNum(a.number, b.number));
    const out = [];
    for (const k of all) {
      if (k.kind === 'event') out.push(k.row);
      else {
        const c = k.node;
        const head = c.item === 'sprint' ? { ...c, title: sprintTitle(c) } : c;
        out.push({ item: c.item, number: c.number, title: head.title || (c.item === 'phase' ? c.phase : NR), code: c.item === 'phase' ? null : (c.item === 'milestone' ? c.code : c.code),
          planned: c.planned === true, ...(c.planned === true ? { reached: c.reached || null } : {}),
          id: c.item === 'milestone' ? c.id || null : undefined, ...partial(c.number), children: flatten(c) });
      }
    }
    return out;
  };
  const tree = [...phases.values()].sort((a, b) => cmpNum(a.number, b.number))
    .map((ph) => ({ item: 'phase', number: ph.number, title: ph.phase, code: null, ...partial(ph.number), children: flatten(ph) }));
  // AC51: a session's items stand among the events of the sprint it worked in: the innermost level that holds all its own
  // commits the list numbers (the start's support, where its commits placed it); at the project's own level where they
  // share none, or no commit of its own is numbered in a phase
  const levelOfSession = sessionLevels(evs);
  const nodeOf = (num) => {
    let at = { children: tree };
    for (let k = 1; at && k <= num.length; k += 1) at = at.children.find((c) => c.children && c.number === num.slice(0, k).join('.'));
    return at;
  };
  const inLevels = new Set();
  if (facts) return seated(tree, projectLevel, sessionItems, facts.seats, nodeOf);
  for (const s of sessionItems.sort((a, b) => (a.time ?? Infinity) - (b.time ?? Infinity))) {
    const num = levelOfSession(s.event);
    const node = num.length ? nodeOf(num) : null;
    if (!node) continue;
    inLevels.add(s);
    const at = s.time == null ? -1 : node.children.findIndex((r) => { const t = rowTime(r); return t != null && t > s.time; });
    if (at < 0) node.children.push(s);
    else node.children.splice(at, 0, s);
  }
  // the project's own level (S-022 AC2): its rows by number; the session items at their times among them (AC51), one
  // with no time at the end
  const pl = projectLevel.sort((a, b) => cmpNum(a.number, b.number) || ((a.time ?? Infinity) - (b.time ?? Infinity)));
  for (const s of sessionItems) {
    if (inLevels.has(s)) continue;
    const at = s.time == null ? -1 : pl.findIndex((r) => r.time != null && r.time > s.time);
    if (at < 0) pl.push(s);
    else pl.splice(at, 0, s);
  }
  return [...tree, ...pl];
}

/** A head's rows (S-032 J1): each session item at the level and the place among the rows there that the whole list gives it. */
function seated(tree, projectLevel, items, seats, nodeOf) {
  const root = [...tree, ...projectLevel.sort((a, b) => cmpNum(a.number, b.number) || ((a.time ?? Infinity) - (b.time ?? Infinity)))];
  const seat = (s) => list(seats[s.event.id]);
  for (const s of items.sort((a, b) => (seat(a)[1] ?? Infinity) - (seat(b)[1] ?? Infinity))) {
    const [num, at] = seat(s);
    const node = num ? nodeOf(num.split('.')) : null;
    const rows = node ? node.children : root;
    rows.splice(at ?? rows.length, 0, s);
  }
  return root;
}

/** The time a row starts at: an event row's own, a level's first event's; null where none is recorded. */
function rowTime(r) {
  if (!r.children) return r.time;
  const ts = r.children.map(rowTime).filter((t) => t != null);
  return ts.length ? ts.reduce((a, t) => Math.min(a, t)) : null;
}

/** The level each session item stands in, by its event: the number's parts, [] for the project's own level (AC51). */
function sessionLevels(evs) {
  const bySha = new Map();
  const bySession = new Map();
  const starts = new Map();
  for (const e of evs) {
    if (e.kind === 'session start') starts.set(sessionOf(e), e);
    if (e.kind !== 'commit') continue;
    bySha.set(e.source, e);
    const sid = sessionOf(e);
    if (!sid) continue;
    if (!bySession.has(sid)) bySession.set(sid, []);
    bySession.get(sid).push(e);
  }
  const memo = new Map();
  return (item) => {
    const sid = sessionOf(item);
    if (memo.has(sid)) return memo.get(sid);
    const start = starts.get(sid);
    const own = start && start.reconstructed === true ? list(start.supported_by).map((x) => bySha.get(x)).filter(Boolean) : bySession.get(sid) || [];
    const levels = own.map((e) => partsOf(e.number)).filter((p) => p && p.length > 1).map((p) => p.slice(0, -1));
    const v = levels.length ? levels.reduce((a, b) => { let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k += 1; return a.slice(0, k); }) : [];
    memo.set(sid, v);
    return v;
  };
}

/** Every event row of a tree, in reading order, with the folds (milestone and sprint numbers) that hold it, and its phase's number. */
function eventRows(tree, holders = [], out = [], phase = null) {
  for (const r of tree) {
    if (r.children) eventRows(r.children, r.item === 'phase' ? holders : [...holders, r.number], out, r.item === 'phase' ? r.number : phase);
    else out.push({ row: r, holders, phase });
  }
  return out;
}
/** S-049 AC7: what a part's fold is kept by: its own name or id, never its number, which can move; a part with none has its number, for this opening alone. */
export const partId = (r) => (r.item === 'phase' ? `phase ${r.title}` : (r.item === 'milestone' ? r.id : r.code) || `#${r.number}`);
const levelsOf = (tree) => tree.flatMap((r) => (r.children ? [r, ...levelsOf(r.children)] : []));
/** The headings round a row, its phase's first. */
const roundIt = (x) => (x.phase ? [x.phase, ...x.holders] : x.holders);

/**
 * The window of the list drawn (AC11): the newest `pages` pages of PAGE_SIZE event rows (a rolled-up line counts with its
 * row), reaching back to `reach` (a time a fold opened needs) if earlier. Rows with no time are always in it (J3 places
 * them after the event they follow, or at the end). Returns { from, hidden: [rows before the window] }.
 */
export function windowOf(rows, pages = 1, reach = null) {
  return windowSorted(rows.filter((x) => x.row.time != null).sort((a, b) => b.row.time - a.row.time), pages, reach);
}
/**
 * The window around the event an address names (J13: "an event at the pointer"; AC11: in pages, never all at once), over
 * rows timed and sorted newest first: half a page each side of the row at `i`, and `earlier` and `later` pages more as
 * the owner asks for them. Returns { from, to, hidden: [rows before it], later: [rows after it] }.
 */
export function windowAround(timed, i, { earlier = 0, later = 0 } = {}) {
  const lo = Math.max(0, i - PAGE_SIZE / 2 - later * PAGE_SIZE);
  const hi = Math.min(timed.length - 1, i + PAGE_SIZE / 2 - 1 + earlier * PAGE_SIZE);
  const to = lo > 0 ? timed[lo].row.time : Infinity;
  const from = hi < timed.length - 1 ? timed[hi].row.time : -Infinity;
  return { from, to, hidden: timed.filter((x) => x.row.time < from), later: timed.filter((x) => x.row.time > to) };
}
/** The window from one time to another, over the rows sorted newest first. */
function windowOver(timed, [from, to]) {
  return { from, to, hidden: timed.filter((x) => x.row.time < from), later: timed.filter((x) => x.row.time > to) };
}
/** windowOf over rows already timed and sorted newest first. */
function windowSorted(timed, pages = 1, reach = null) {
  const k = Math.max(1, pages) * PAGE_SIZE;
  let from = timed.length > k ? timed[k - 1].row.time : -Infinity;
  if (Number.isFinite(reach) && reach < from) from = reach;
  return { from, to: Infinity, hidden: timed.filter((x) => x.row.time < from), later: [] };
}

const idsOf = new WeakMap(); // a list's events -> their ids
/**
 * The event a list holds for an id an address names, or null: the event itself; for a commit that is a merge or a pull
 * request's merge commit, that merge; for a card whose file left queue/ once answered, its ruling (S-027 AC10: a step
 * that no longer waits still shows its row).
 */
export function heldEvent(events, id) {
  if (!Array.isArray(events) || typeof id !== 'string') return null;
  if (!idsOf.has(events)) idsOf.set(events, new Set(events.map((e) => e && e.id)));
  const ids = idsOf.get(events);
  if (ids.has(id)) return id;
  const c = /^(.+)\/commit\/([0-9a-f]{40})$/.exec(id);
  const card = /^(.+)\/(?:gate|stop|decision)\/queue\/([PQ]-\d{3})-([a-z-]+?-\d+)\.md$/.exec(id);
  const other = c ? `${c[1]}/merge/${c[2]}` : card ? `${card[1]}/decision/decisions/${card[2]}/${card[3]}.md` : null;
  return other && ids.has(other) ? other : null;
}

/**
 * The page's model: `input` is { now, tz, project, url, events (this project's J1 events), levels, files, sessions
 * (J16), read: { ok, failed, failing, page (only the page's own reads fail: L-0093) }, unfinished, cantShow, keptAt,
 * listAt (the time of the read the list is drawn from: Now names it), runsActive (GitHub's run objects of this read, or
 * null), waiting (J4's entries for this project, as home ranks them), status (deskStatus), projects (each { project,
 * name, count }), phase ({ current } or null), view: { open: Set of fold numbers | 'all', pages, around, shut, foldPages }, address event }.
 */
// S-025 AC5: the list's rows are made once for each list built (the reader's events, levels, plans and sessions as handed
// in), never because a minute passed: a minute's drawing takes them from here and draws only the rows in view.
const listMemo = new WeakMap();
// Of the files only the plans are read for the rows, so files handed in anew with the same plans keep them: while a greyed
// list's records come in, each piece makes the files anew (S-032). The plans' paths and texts are noted as the rows are made.
const planTexts = (files) => Object.keys(files && typeof files === 'object' ? files : {}).filter((x) => x.startsWith('docs/projects/')).sort().flatMap((x) => [x, files[x]]);
export function listParts(input, project = input.project) {
  const key = Array.isArray(input.events) ? input.events : null;
  const m = key ? listMemo.get(key) : null;
  let texts = null;
  if (m && m.project === project && m.levelsIn === input.levels && m.sessionsIn === input.sessions) {
    if (m.filesIn === input.files) return m;
    texts = planTexts(input.files);
    if (texts.length === m.texts.length && texts.every((x, i) => x === m.texts[i])) {
      m.filesIn = input.files;
      return m;
    }
  }
  const plans = planNames(input.files);
  const events = list(input.events).filter((e) => e && e.project === project);
  const facts = input.facts || null;
  const tree = listTree({ events, levels: list(input.levels).filter((l) => !l.project || l.project === project), plans, sessions: input.sessions, facts });
  const rows = eventRows(tree);
  const levels = levelsOf(tree);
  const timed = rows.filter((x) => x.row.time != null).sort((a, b) => b.row.time - a.row.time);
  // RolledUp: a rolled step leaves the list and keeps its station on the branch map, in the folds of the row holding it
  const stations = rows.flatMap((x) => (x.row.rolled.length ? [x, ...x.row.rolled.map((e) => ({ row: { item: 'event', event: e, number: e.number ?? null, time: timeOf(e), rolled: [] }, holders: x.holders }))] : [x]));
  const v = { project, levelsIn: input.levels, filesIn: input.files, texts: texts || planTexts(input.files), sessionsIn: input.sessions, plans, plan: planOf(input.files), events, tree, rows, levels, stations, timed, facts,
    mine: facts ? newestFirst(list(input.sessions).filter((s) => s && list(facts.here).includes(s.session))) : sessionsHere(input.sessions, events) };
  if (key) listMemo.set(key, v);
  return v;
}

/**
 * The phase the page's own phase pill names (Design B6), from a list built by listParts: the phase holding the newest
 * event (the fold opened at load), else the newest event placed in a phase; with a plan and no event in a phase yet, the
 * plan's first phase. None only when the read shows there is no plan. { current, number } or null.
 */
export function phaseOfList(lp) {
  const phaseOfRow = (x) => { const p = partsOf(x.row.number); return p && p[0] >= 1 && p[0] <= PHASES.length ? p[0] : null; };
  const placed = lp.timed.find((x) => phaseOfRow(x));
  const pn = lp.facts ? lp.facts.phase : placed ? phaseOfRow(placed) : null; // a head may hold no step placed in a phase (S-032)
  const firstPlanned = [...lp.plans.values()].filter((p) => PHASES.includes(p.phase)).sort((a, b) => a.order - b.order)[0];
  return pn ? { current: (lp.tree.find((r) => r.item === 'phase' && r.number === String(pn)) || {}).title || PHASES[pn - 1], number: pn }
    : firstPlanned ? { current: firstPlanned.phase, number: PHASES.indexOf(firstPlanned.phase) + 1 } : null;
}

/**
 * L-0097: the phase a project's page labels, for home's PhaseSeries, from the page's list as read (`input` as pageModel
 * takes it: project, events, levels, files, sessions): { current } where the label names one of the four phases, else
 * null. Null too while the list is unread (`events` null), as the label then says "Checking".
 */
export function pageLabelPhase(input) {
  if (!input || !Array.isArray(input.events)) return null;
  const ph = phaseOfList(listParts(input, input.project));
  return ph && PHASES.includes(ph.current) ? { current: ph.current } : null;
}

/**
 * The map can't be drawn (S-031 AC8): the fault goes to the browser's log, and a filter of the owner's is dropped, as the
 * page can't say what it hides, or take it off again. `view.map.dropped` has the card say so until a map is drawn.
 */
function mapFault(err, view) {
  if (typeof console !== 'undefined') console.error('timeline: drawing the map', err);
  const v = view.map;
  if (!v || typeof v !== 'object') return;
  if ((v.cut && v.cut !== 'all') || (v.off instanceof Set && v.off.size)) v.dropped = true;
  v.cut = 'all';
  v.off = new Set();
  v.panel = v.listed = false;
}

const placed = new WeakMap(); // a small file -> { rows, tips, checks }, so a minute's redraw does not place it again
function checksFor(lp, { value, tipOf }, project) {
  const hit = placed.get(value);
  const tips = tipOf ? value.pulls.map(([k]) => tipOf(k) || '').join() : '';
  if (hit && hit.rows === lp.rows && hit.tips === tips) return hit.checks;
  const checks = placeChecks(value, { project, rows: lp.rows.map((x) => x.row), tipOf });
  placed.set(value, { rows: lp.rows, tips, checks });
  return checks;
}

export function pageModel(input) {
  const now = input.now;
  const tz = input.tz || TZ;
  const project = input.project;
  const lp = listParts(input, project);
  const plans = lp.plans;
  const state0 = readStateOf(input.read, input.cantShow === true);
  // a part the page needs and has not read (its events, the runs at work, the session lines: null) leaves the project
  // being read, never quiet or "No AI session at work" (S-020:553); so does an entry whose due record is not read yet (S-023
  // AC3). Each place that draws a part says "Checking <project>…" for it while it is unread (Reviewer B1).
  // the sessions placed here depend on the events (AC51): unread events leave them unread too
  // Round 3 (Reviewer B3, Design B1, B2): the plans and spec headers (`plan`), the record files (`records`) and the
  // branches the read cannot yet place (`branches`) are parts of the events: any of them unread leaves the list, the
  // phase pill and its menu being read. `unreadParts` null: every part is read (a read handed in whole).
  const up = input.unreadParts && typeof input.unreadParts === 'object' ? input.unreadParts : {};
  // a project whose page keeps no list of events (the portfolio, `lists: false`; L-0094's ruling on the bell, M7 audit B2):
  // nothing is read for its page, so no part is unread and nothing is "Checking"; the page says plainly that the desk
  // keeps no list of its events, draws no map and no phases, and shows what home's read holds (its last move)
  const noList = input.lists === false;
  const main = noList || input.events != null;
  const parts = noList ? { main, plan: true, records: true, branches: true, runs: true, sessions: true }
    : { main, plan: main && up.plan !== true, records: up.records !== true, branches: up.branches !== true,
      runs: input.runsActive != null, sessions: input.sessions != null && input.sessionsUnread !== true && main };
  parts.events = parts.main && parts.plan && parts.records && parts.branches;
  const unread = !parts.events || !parts.runs || !parts.sessions;
  const state = state0 === 'ok' && (input.unfinished === true || unread) ? 'checking' : state0;
  // S-025 AC6: ProjectStates' "Checking <project>…" line under the pills shows while the list (or the desk's own read of
  // the project) is being read; once the list is read, At work now says it for its own unread parts, the only such line
  const line = state === 'checking' && (!parts.events || input.unfinished === true);
  // S-027 AC2: a list from a ready-made set stays greyed, whatever else the desk can or can't read, until it is confirmed
  const asOf = !noList && input.asOf && Number.isFinite(ms(input.asOf.at)) ? { at: input.asOf.at, cant: input.asOf.cant === true } : null;
  const early = asOf && !asOf.cant && input.early ? input.early : null; // S-038: { ok (the steps whose grey has gone), from }
  const { events, tree, rows } = lp;
  const view = input.view || {};
  // the folds open: every one ("open folds"), the ones the owner opened, and the one holding the newest event, unless
  // the owner closed it (`view.closed`)
  const newest = lp.timed[0];
  // S-049 AC7: the owner's own folds, kept by each part's name or id (`view.folds`), as the numbers those parts have now;
  // `view.over`: folded ones the page opened for this visit; `late`: those kept open, whose own rows come once the list is in
  const setOf = (v) => new Set(v instanceof Set ? v : []);
  const [opened, closed, late, over] = [setOf(view.open), setOf(view.closed), new Set(), setOf(view.over)];
  if (view.folds) for (const r of lp.levels) {
    const id = partId(r);
    if (view.folds.get(id) === false && !over.has(r.number)) closed.add(r.number);
    if (view.folds.get(id)) opened.add(r.number);
    if (view.late.has(id)) late.add(r.number);
  }
  let auto = new Set((newest ? newest.holders : []).filter((h) => !closed.has(h)));
  // S-027 AC2: what the page was drawing around the row being read (`view.hold`, timeline.js): its folds stay open, and
  // the window never loses a row it showed, however many newer ones join
  const hold = view.hold && typeof view.hold === 'object' ? view.hold : null;
  const holdFolds = () => { if (hold && open !== 'all') for (const h of hold.folds) { if (!open.has(h)) auto.add(h); open.add(h); } };
  const open = view.open === 'all' ? 'all' : new Set([...opened, ...auto, ...lp.levels.filter((r) => r.item === 'phase' && !closed.has(r.number)).map((r) => r.number)]);
  holdFolds();
  const isOpen = (num) => open === 'all' || open.has(num);
  const seen = () => lp.timed.filter((x) => roundIt(x).every(isOpen));
  // the event the list is drawn around: the one an address names, else the row the owner was left at where the newest
  // page no longer draws it (`view.near`; AC10, AC48), which is no step at the pointer
  // a landing the owner ended before its row was here: the page is theirs, and its row draws no list round itself (S-032 AC4)
  const named = typeof input.event === 'string' && view.passed !== input.event;
  const pointer = named ? heldEvent(lp.events, input.event) || input.event : null;
  const aim = named ? pointer : typeof view.near === 'string' ? view.near : null;
  const target = aim ? rows.find((x) => x.row.event.id === aim || x.row.rolled.some((y) => y.id === aim)) : null;
  // the folds holding the event an address names are opened by the page too, unless the owner closed one there (`view.shut`)
  const shut = !named ? closed : view.shut instanceof Set ? view.shut : new Set();
  const held = target ? target.holders.filter((h) => !shut.has(h)) : [];
  if (target && open !== 'all') {
    for (const h of roundIt(target)) open.add(h);
    auto = new Set([...held, ...auto]);
  }
  // S-049 AC7: what an address opened stays open for this visit, as the owner's own openings do
  if (open !== 'all') for (const h of over) if (!target || !roundIt(target).includes(h)) { opened.add(h); open.add(h); }
  // AC11, Design B3: the window counts the rows the owner can see (those in open folds), so each tap on "Earlier", or
  // scroll up past it, shows more rows than before, from the first tap
  let timed = seen();
  let win = windowSorted(timed, view.pages || 1);
  // no step drawn leaves the list because a part was folded or opened (S-049 AC6): here those beside the parts the owner
  // opened; a step's own part, the innermost, keeps its steps below
  const reach = (w) => {
    if (!hold) return w;
    const drawn = timed.filter((x) => hold.ids.has(x.row.event.id) && !opened.has(x.holders[x.holders.length - 1])).map((x) => x.row.time);
    return windowOver(timed, [Math.min(w.from, hold.from, ...drawn), Math.max(w.to, hold.to, ...drawn)]);
  };
  const toNow = hold && hold.to === Infinity; // the list drawn before reached Now, and goes on doing so
  if (toNow) win = reach(win);
  // J13, AC11: an event's address before the newest page opens a page of rows around it, with earlier and later ones
  // loading from there
  const back = target && target.row.time != null && !toNow && target.row.time < win.from;
  if (back) {
    // the newest event's fold is left shut there, unless it holds the event or the owner opened it
    if (open !== 'all') for (const h of auto) if (!target.holders.includes(h) && !opened.has(h)) open.delete(h);
    auto = new Set(held);
    holdFolds();
    timed = seen();
    const a = view.around && view.around.id === aim ? view.around : {};
    win = windowAround(timed, timed.indexOf(target), { earlier: a.earlier || 0, later: a.later || 0 });
  }
  if (!toNow) win = reach(win);
  win.first = timed.length ? Math.max(win.from, timed[timed.length - 1].row.time) : null; // the earliest it reaches
  // AC11 ("opening a fold … loads earlier events in pages, … never all at once"): a fold the owner opened shows its own
  // newest page, and `view.foldPages` pages of it as they ask for more, wherever the window is; the list between is not
  // drawn for it. `window.foldHidden` is each such fold's own rows not drawn yet.
  const kept = new Set();
  const foldHidden = new Map();
  if (opened.size) {
    const pagesOf = view.foldPages instanceof Map ? view.foldPages : new Map();
    const own = new Map();
    for (const x of timed) {
      const h = x.holders[x.holders.length - 1];
      if (h === undefined || !opened.has(h)) continue;
      if (!own.has(h)) own.set(h, []);
      own.get(h).push(x);
    }
    const inFolds = new Set();
    for (const [h, xs] of own) {
      const first = late.has(h) ? 0 : PAGE_SIZE;
      for (const x of xs.slice(0, first)) kept.add(x.row);
      // the pages after the first are counted from the rows the list does not draw already, so each tap shows more
      const left = xs.slice(first).filter((x) => x.row.time < win.from || x.row.time > win.to);
      // the rows of the fold the page was showing stay with it too (`hold`)
      const k = Math.max(((pagesOf.get(h) || 1) - 1) * PAGE_SIZE, hold ? 1 + left.findLastIndex((x) => hold.ids.has(x.row.event.id)) : 0);
      for (const x of left.slice(0, k)) kept.add(x.row);
      if (left.length > k) foldHidden.set(h, left.slice(k));
      for (const x of left.slice(k)) inFolds.add(x.row);
    }
    // a row left out of such a fold is counted on that fold's own line, never on the list's too
    const out = (x) => !kept.has(x.row) && !inFolds.has(x.row);
    win = { ...win, foldHidden, hidden: win.hidden.filter(out), later: win.later.filter(out) };
  }
  if (target && open !== 'all') for (const h of roundIt(target)) if (shut.has(h)) open.delete(h);
  const visible = rows.filter((x) => roundIt(x).every(isOpen));
  const inWindow = (r) => r.time == null || (r.time >= win.from && r.time <= win.to) || kept.has(r);
  // what waits on the owner here (J4's rows, as home ranks and words them)
  const waiting = list(input.waiting).filter((e) => e.project === project).map((e) => ({ ...e, holds: e.holds || holdsUpWords(e.holds_up) }));
  const soFar = input.soFar === true; // S-027 AC6: a source of what waits here is not in yet, or it can't be read
  const quiet = waiting.length === 0 && state === 'ok' && !soFar;
  // J15: GitHub's own status of the project's runs, read live; a failed read is "unknown", never "No AI session at work"
  const runs = state === 'cant' ? [] : list(input.runsActive).filter((r) => r && ACTIVE.includes(r.status)).map((r) => ({
    workflow: r.name || NR, status: r.status, since: r.run_started_at || r.created_at || NR, html_url: r.html_url || NR }));
  const mine = lp.mine;
  // the lines of one still to be read may say it has ended (`sessionsUnread`: the sessions are those known so far)
  const open_ = state === 'cant' || !parts.sessions ? [] : mine.filter((s) => sessionState(s, now).at_work); // S-036 AC1: not one silent for a day
  // J15: a failed read of the runs at work is "unknown", never "no run" nor the list of an earlier read
  const pipeline = state === 'cant' || state === 'error' || input.runsFailed === true ? 'unknown' : !parts.runs ? 'checking' : null;
  const atWork = { project, runs: pipeline === 'unknown' ? [] : runs, sessions: open_.map((s) => s.session), pipeline };
  const phase = phaseOfList(lp);
  // the map card (piece 11): its drawing worked out once for each list built, the owner's choices kept for the opening
  const offMain = new Set(list(input.offMain));
  // S-031 AC8: a fault in the map alone leaves the rest of the page standing (`mapCardNode` says so in its place)
  const checks = !noList && !lp.facts && input.checks && input.checks.value ? checksFor(lp, input.checks, project) : null;
  let [mm, mapFailed] = [null, false];
  try {
    if (!noList) mm = mapModel(mapBase({ lp: { ...lp, rows: lp.stations }, phase, plan: plans.size > 0, from: win.from, to: win.to, pullHead: typeof input.pullHead === 'function' ? input.pullHead : null,
    offMain, carriers: input.carriers instanceof Map ? input.carriers : null, drafts: list(input.drafts), plans, facts: lp.facts }), mapState(lp.facts ? { map: { ...view.map, cut: 'all', off: new Set(), panel: false, listed: false } } : view), // a filter waits for the whole list (S-032 AC4)
    { auto, waiting, early });
  } catch (err) {
    mapFailed = true;
    mapFault(err, view);
  }
  return { now, tz, project, view, mapFailed, name: repoName(project), url: input.url || `https://github.com/${project}`, state, parts, line, asOf, early, olderAt: early ? olderAt(visible.filter((x) => inWindow(x.row)).map((x) => x.row), early.from) : null, putRight: asOf ? 0 : input.putRight || 0, net: input.net || null, readsAll: input.readsAll === true, mapless: noList || (input.direct === true && !main), mm, lpRows: rows, noList,
    lastMoved: noList && Number.isFinite(ms(input.lastMoved)) ? ms(input.lastMoved) : null,
    read: input.read || null, keptAt: input.keptAt || null, listAt: typeof input.listAt === 'string' ? input.listAt : null, pullsFailed: input.pullsFailed || null, tree, levels: lp.levels, closed, late: [...late].some((h) => foldHidden.has(h)), window: win, isOpen, auto, inWindow, target: named && target ? target.row.event.id : null,
    waiting, stepsAt: tally(waiting.map((x) => heldEvent(events, x.event)).filter(Boolean)), soFar, offMain, quiet, atWork, sessions: mine, openSessions: open_, status: input.status || null,
    projects: list(input.projects), phase, sheet: input.sheet || null, reader: typeof input.reader === 'string' ? input.reader : null, opened: input.opened || null, fileState: typeof input.fileState === 'function' ? input.fileState : () => null,
    rolls: view.rolls instanceof Map ? view.rolls : new Map(),
    // only the head of a ready-made list is here (S-032): its facts of the whole; the lines say what is missing
    head: lp.facts, more: input.more === true && parts.main && !lp.facts, events, allSessions: list(input.sessions), files: input.files && typeof input.files === 'object' ? input.files : {},
    // the list's last whole read ({ files, waiting }), while what is newer is read (timeline.js): what Ahead keeps drawing
    lastWhole: input.lastWhole && typeof input.lastWhole === 'object' ? input.lastWhole : null,
    runName: typeof input.runName === 'function' ? input.runName : null, pullHead: typeof input.pullHead === 'function' ? input.pullHead : null,
    version: typeof input.version === 'string' ? input.version : null, pointer,
    pullChecks: typeof input.pullChecks === 'function' ? input.pullChecks : null,
    // S-036 AC5: the checks and deploys of the small file, by the row each is folded into
    checks, checksState: input.checks ? input.checks.state : null,
    // the waiting steps' own records as the desk's list read them, and the head it read them at (timeline.js heldTexts)
    held: input.held && typeof input.held === 'object' ? input.held : {}, heldAt: typeof input.heldAt === 'string' ? input.heldAt : null,
    holdPage: typeof input.holdPage === 'string' ? input.holdPage : null,
    opener: input.opener && typeof input.opener === 'object' ? input.opener : null,
    // J14: the bell and what is new here since the last look (tl-bell.js bellModel), null where none is handed in
    bell: input.bell && typeof input.bell === 'object' ? input.bell : null,
    plan: lp.plan, order: Array.isArray(view.order) ? view.order : null,
    // Ahead's sheets as the owner left them in this opening (piece 14, Design B3): drawn open by the model, so a redraw
    // keeps them, their typed words and their moves not yet recorded
    aheadUi: view.ahead && typeof view.ahead === 'object' ? view.ahead : null,
    // J13, AC24: whether the list of what waits is known (a good read of the project, finished and drawn), so a step not on
    // it is off it; and the files on main, by which its record is found
    readOnce: Boolean(input.read && input.read.ok) && input.cantShow !== true,
    listKnown: Boolean(input.read && input.read.ok) && input.unfinished !== true && input.cantShow !== true && input.listHeld !== false,
    paths: new Set(Array.isArray(input.paths) ? input.paths : Object.keys(input.files && typeof input.files === 'object' ? input.files : {})),
    hasPlan: plans.size > 0, shown: visible.filter((x) => x.row.time != null && inWindow(x.row)).length, around: back ? aim : null,
    // the long words the owner opened in this opening (checklist 16)
    long: view.long instanceof Set ? view.long : null };
}

/**
 * What the page draws over itself (piece 12): the sheet or reader its address opens, as { kind, node, places, records,
 * tag, session } or null. An event's sheet (AC13), the handover card (AC51), a waiting step's own sheet and its wait
 * sheet (AC57; J4's entry by its id), the project's sessions (SessionList, AC49, AC51) and the reader.
 */
export function overlayOf(m) {
  const closeHref = m.closeTo || pageHref(m.project); // AC48: over an event's own page, back to it (timeline.js)
  const ctx = { now: m.now, tz: m.tz, closeHref, sessions: m.allSessions, files: { ...m.held, ...m.files, ...Object.fromEntries(Object.entries(m.held).filter(([, t]) => typeof t === 'string')) }, url: m.url,
    runName: m.runName, pullHead: m.pullHead, pullChecks: m.pullChecks, checkOf: (k) => (m.checks ? list(m.checks.by.get(`${m.project}/pull request/${k}`))[0] : null), noChecks: (k) => (m.checks && m.checks.bare.has(k) ? CHECKS_WORDS.sheetNoChecks(clockWords(m.checks.bare.get(k), m.now, m.tz)) : null), holdPage: m.holdPage, jumped: m.jumped === true };
  if (m.reader) {
    // the event that recorded the file, where the desk read one: who wrote it and when, and the version it was read at
    const own = m.events.find((e) => { const r = refOf(e.project, e.source); return r && r.path === m.reader; }) || null;
    const ref = own ? refOf(own.project, own.source) : null;
    const by = own ? { writer: own.writer && own.writer !== NR ? writerWords(own.writer) : null, at: own.recorded_at !== NR ? own.recorded_at : own.occurred_at !== NR ? own.occurred_at : null } : null;
    // a handover is read decoded in the card map's parts, from the session that wrote it (RecordReader v54)
    const wrote = /^docs\/handoff\//.test(m.reader) ? m.allSessions.find((x) => x && x.handover === m.reader) || null : null;
    const item = own && /^[PQE]-\d{3,}$/.test(String(own.piece)) ? own.piece : null;
    // a record the desk reads only when it is opened (a gate's case, a question's file; timeline.js world.opened)
    const opened = m.opened && m.opened.path === m.reader ? m.opened : null;
    // ‹ back names and returns to what opened it (the sheet a record row was tapped on), else the page
    const back = m.opener && m.opener.href ? { href: m.opener.href, label: m.opener.label || m.name } : { href: closeHref, label: m.name };
    // of a plan, a list's head holds only what the page draws of it (S-032)
    const cut = m.head && /^docs\/projects\/[^/]+\.md$/.test(m.reader) && typeof m.files[m.reader] === 'string';
    const text = [m.files[m.reader], m.held[m.reader], opened && opened.state === 'read' ? opened.text : null].find((x) => typeof x === 'string') ?? null;
    // only with none of its text here: on its way, with what else is still to come, or not to be had now (S-032 AC4); asked
    // here, of the file drawn, whichever way its card was opened
    const state = text === null ? m.fileState(m.reader) : null;
    const due = state === 'coming' && !m.parts.records;
    const stuck = text === null && (state === 'failed' || (due && m.state === 'cant' && m.net !== 'offline'));
    return { kind: 'reader', node: readerNode({ rest: cut || (due && !stuck) ? restNode(m) : null, project: m.project, path: m.reader, text, state: opened ? opened.state : stuck ? 'failed' : null,
      version: (ref && ref.version) || (typeof m.files[m.reader] !== 'string' && typeof m.held[m.reader] === 'string' && m.heldAt) || m.version, back, by, now: m.now, tz: m.tz, handover: wrote ? { session: wrote, item } : null }), places: {} };
  }
  const sh = m.sheet;
  if (!sh) return null;
  // piece 14 (AC52): About this project, and a milestone's sheet (AheadSheets)
  if (sh.kind === 'about') {
    const r = aboutSheet(m);
    return { kind: 'about', node: r.node, places: r.places };
  }
  if (sh.kind === 'milestone') {
    const r = milestoneSheet(m, sh.id);
    return r ? { kind: 'milestone', node: r.node, places: r.places } : null;
  }
  if (sh.kind === 'sessions') {
    const s = m.allSessions.find((x) => x && x.session === sh.id) || null;
    return { kind: 'sessions', node: sessionsNode(m, sh.id), places: sessionPlaces(s, m.tz) };
  }
  if (sh.kind === 'event' || sh.kind === 'handover') {
    const e = m.events.find((x) => x.id === sh.id);
    if (!e && isRunId(sh.id) && sh.id.startsWith(`${m.project}/`)) {
      const r = runSheet(sh.id, { checks: m.checks, project: m.project, now: m.now, tz: m.tz, closeHref });
      return { kind: 'event', node: r.node, places: r.places };
    }
    if (!e) return null;
    if (sh.kind === 'handover' || e.kind === 'handover') {
      const r = handoverCard(e, ctx);
      return { kind: 'handover', node: r.node, places: r.places };
    }
    const host = m.lpRows.find((x) => x.row.event.id === e.id);
    const r = eventSheet(asListed(e, m), { ...ctx, rolled: host ? host.row.rolled.map((y) => asListed(y, m)) : [] });
    return { kind: 'event', node: r.node, places: r.places, records: r.records, tag: r.tag, session: r.session };
  }
  // an id names its step whatever kind the address gives it: a step that still waits opens its own sheet, never nothing
  const entry = m.waiting.find((x) => x.id === sh.id);
  if (!entry) {
    // J13, AC24: a step no longer waiting opens its sheet as done, or as no longer on the list, with its record. While the
    // list is unread nothing is said of it; an answer on main settles it on
    // its own (J4), so an answered step is said once the project is read, whatever else of the list is still being read.
    if (!m.readOnce) return null;
    const step = stepOf(sh.kind, sh.id, stepCtx(m));
    if (!step || step === UNREAD || !(step.answer || m.listKnown)) return null;
    const r = doneSheet(step, { ...ctx, long: m.long, project: m.project, asOf: m.state === 'cant' ? m.read.ok : null });
    return { kind: 'done', node: r.node, places: r.places, records: r.records };
  }
  const r = waitSheet(entry, ctx);
  return { kind: 'wait', node: r.node, places: r.places, card: r.card };
}

const onMap = new WeakMap(); // a page's model -> the step last asked for on its map
/**
 * S-049 AC1: what the map's drawing doesn't hold of the step read: { folded: the numbers of the steps folded into it, x: where
 * its time stands on the map of the phase `look` (tl-map.js placeInTime) }. Null for a step the list doesn't hold.
 */
export function readOnMap(m, id, look) {
  const was = onMap.get(m);
  if (was && was.id === id && was.look === look) return was.v;
  const host = m.mm ? m.lpRows.find((x) => x.row.event.id === id || x.row.rolled.some((y) => y.id === id)) : null;
  const own = host && host.row.event.id === id;
  const v = host ? { folded: own ? host.row.rolled.map((y) => y.number || y.id) : [], x: placeInTime(m.mm.base, look, own ? host.row.time : timeOf(host.row.rolled.find((y) => y.id === id))) } : null;
  onMap.set(m, { id, look, v });
  return v;
}

const stepCtx = (m) => ({ project: m.project, paths: m.paths, files: m.files, events: m.parts.events ? m.events : null });
/**
 * The places the page draws (d2-README's "AC55's places") outside its sheets: At work now's session, the context meter
 * and the handover flag, and at the pointer on a session's start, its SessionItem's name and what it took.
 */
export function pagePlaces(m) {
  const open = m.openSessions[0] || null;
  const flagged = m.openSessions.find((s) => s.handover_needed && typeof s.handover_needed === 'object' && s.handover_needed.reason) || null;
  const out = { 'at work session name': open ? sessionNameOf(open) : null, 'context meter': null, 'handover flag': flagged ? 'Handover needed' : null };
  const metered = m.openSessions.find((s) => typeof s.context_share === 'number');
  if (metered) out['context meter'] = sessionPlaces(metered, m.tz)['context meter'];
  // piece 14 (AC52, AC55): the summary line, Ahead and its parts; the page draws no action plan, no outlook mark and no
  // PhaseSeries (home's); the project's plain name is its pill's (T12: the repository's name until its record exists)
  const ah = aheadNode(m);
  const ph = m.parts.events && m.phase && PHASES.includes(m.phase.current) ? m.phase.current : null;
  Object.assign(out, { 'phase pill': ph || (m.parts.events ? PAGE_WORDS.noPhases : PAGE_WORDS.checking),
    'project summary': summaryShown(m) ? summaryLine(m).long : null, 'project name': m.name, 'phase series': null, 'action plan': null,
    'outlook mark': null }, ah.places, { ahead: textOf(ah.node) });
  // AC55: what each thing is and what each row changed, for the rows drawn
  if (m.parts.main) out['project line'] = projectLineOf(m) || NR;
  walkDrawn(m, (r) => {
    if (r.item !== 'sprint') return;
    out[`sprint line ${r.number}`] = sprintLineOf(r, m) || (levelsReading(m) ? null : NR);
    out[`sprint branch ${r.number}`] = sprintBranchOf(r, m) || (levelsReading(m) ? null : NR);
  }, (r) => {
    out[`row outcome ${r.event.id}`] = outcomeOf(r.event);
    // ShortCard at the pointer: the row the address opens, or the step rolled into it
    const at = [r.event, ...r.rolled].find((x) => x.id === m.pointer);
    if (at) Object.assign(out, { 'short card title': titleOf(at), 'short card outcome': outcomeOf(at) });
  });
  const id = m.target || m.pointer;
  const at = id ? m.events.find((e) => e.id === id) : null;
  if (at && at.kind === 'session start') {
    const s = m.allSessions.find((x) => x && x.session === sessionOf(at)) || null;
    out['session item name'] = s ? sessionNameOf(s) : SNR;
    out['it took'] = s ? itTookOf(s) : SNR;
  }
  return out;
}

const sessionOf = sessionIdOf;
/** The sessions that worked in this project, newest first: those placed in its list (AC51; J16). */
export function sessionsHere(sessions, events) {
  const here = placedSessions(events, sessions);
  return newestFirst(list(sessions).filter((s) => s && here.has(s.session)));
}
const newestFirst = (sessions) => sessions.sort((a, b) => (ms(b.started_at) || 0) - (ms(a.started_at) || 0));

// ---------- the rows as drawn (for the checks' adapter: d2-README's `rows`) ----------
/** Every row the list draws, top down, under the folds, the window and the cut: `level` for a heading, `event` for an event. */
function walkDrawn(m, level, event) {
  const walk = (nodes, shown) => {
    for (const r of nodes) {
      if (r.children) {
        if (!shown || !matchOf(r, m).any) continue;
        level(r);
        walk(r.children, m.isOpen(r.number));
      } else if (shown && m.inWindow(r) && keeps(m, r.event)) event(r);
    }
  };
  walk(m.tree, true);
}
/**
 * Where a row the owner was left at (`id`, its time `t`) is on the list now: { id, drawn }, `id` the event whose row it is:
 * its own, else the row it is rolled into, else, where the list or the map's filter no longer holds it, the nearest in
 * time; `drawn` whether the page draws that row. Null where nothing says.
 */
export function heldRow(m, { id = null, t = null } = {}) {
  let hit = id ? m.lpRows.find((x) => x.row.event.id === id || x.row.rolled.some((y) => y.id === id)) : null;
  if ((!hit || !keeps(m, hit.row.event)) && Number.isFinite(t)) {
    hit = null;
    for (const x of m.lpRows) if (x.row.time != null && keeps(m, x.row.event) && (!hit || Math.abs(x.row.time - t) < Math.abs(hit.row.time - t))) hit = x;
  }
  return hit ? { id: hit.row.event.id, drawn: roundIt(hit).every(m.isOpen) && m.inWindow(hit.row) && keeps(m, hit.row.event), holders: roundIt(hit) } : null;
}
/** The list's rows as the page draws them, top down: { item, event, number, title, kind, state_word, writer, time, marks, rolled_up, code }. */
export function drawnRows(m) {
  const out = [];
  const row = (x) => out.push({ event: null, number: null, title: '', marks: [], rolled_up: [], code: null, ...x });
  if (m.window.hidden.length || m.more) row({ item: 'earlier', title: earlierWords(m) });
  walkDrawn(m, (r) => row({ item: r.item, number: r.number, title: r.title, code: r.code || null, marks: foldDot(r, m) ? ['new'] : [] }), (r) => {
    const e = r.event;
    row({ item: r.item, event: e.id, number: e.number ?? null, title: titleOf(e), kind: e.kind, state_word: asListed(e, m).state_word, writer: e.writer,
      time: r.time == null ? NR : clockWords(r.time, m.now, m.tz), marks: isNew(m.bell, m.project, e.id) ? [...marksOf(e), 'new'] : marksOf(e),
      rolled_up: r.rolled.map((y) => y.id) });
  });
  // S-025 AC6: no Now row while a first open's list is unread, only its "Checking for anything newer…" line
  if (m.parts.main) row({ item: 'now', title: nowWords(m).title });
  else row({ item: 'checking', title: cantCheck(m) ? PAGE_WORDS.cantNewer : PAGE_WORDS.checkingNewer });
  row({ item: 'at work', title: atWorkWords(m).title });
  row({ item: 'ahead', title: PAGE_WORDS.ahead });
  return out;
}

/** The codes the page draws in grey (PlainTitle): numbers, milestone ids, sprint codes, rolled-up numbers, waiting ids. */
export function drawnCodes(tree) {
  const out = [];
  const walk = (nodes) => {
    for (const r of nodes) {
      if (r.code) out.push(r.code);
      if (r.children) walk(r.children);
    }
  };
  walk(tree);
  return out;
}

// ---------- words ----------
const dayIn = new Map(); // a time zone -> what writes a day in it
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dayOf(t, tz) {
  const o = {};
  if (!dayIn.has(tz)) dayIn.set(tz, new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }));
  for (const p of dayIn.get(tz).formatToParts(new Date(t))) o[p.type] = p.value;
  return { y: Number(o.year), mo: Number(o.month), d: Number(o.day) };
}

/** The earlier line (AC11; ProjectStates: on a quiet project, the month's earlier work as one line that opens it). */
export function earlierWords(m) {
  // none hidden, and the desk's read of the main line reaches further back: the row loads it (AC11)
  // and a head can't tell how many are earlier (S-032 AC3: no number that is not the whole list's)
  if (!m.window.hidden.length || m.head) return PAGE_WORDS.earlier;
  const { k, span, thisMonth } = spanWords(m.window.hidden, m);
  const lead = m.quiet && thisMonth ? 'Earlier this month' : 'Earlier';
  const fresh = newHidden(m);
  return `${lead}: ${plural(k, 'more event', 'more events')}, ${span}${fresh ? `, ${fresh} new since you looked` : ''}`;
}
/** The later line, where the list is drawn around an event an address names: the rows between it and Now. */
export function laterWords(m) {
  if (m.head) return PAGE_WORDS.later;
  const { k, span } = spanWords(m.window.later, m);
  return `Later: ${plural(k, 'more event', 'more events')}, ${span}`;
}
/** The earlier line inside a fold the owner opened: its own rows not drawn yet. */
function foldMoreWords(rows, m) {
  if (m.head) return PAGE_WORDS.earlier;
  const { k, span } = spanWords(rows, m);
  return `Earlier here: ${plural(k, 'more event', 'more events')}, ${span}`;
}
/** Rows not drawn, counted (a rolled-up line with its row) and dated. */
function spanWords(rows, m) {
  const h = rows.map((x) => x.row.time);
  const k = rows.reduce((a, x) => a + 1 + x.row.rolled.length, 0);
  const first = Math.min(...h);
  const a = dayOf(first, m.tz);
  const nowD = Number.isFinite(ms(m.now)) ? dayOf(ms(m.now), m.tz) : null;
  return { k, span: daysWords(first, Math.max(...h), m.tz), thisMonth: nowD && a.y === nowD.y && a.mo === nowD.mo };
}
/** The days from one time to another: "8 Nov", "7 to 22 Nov", "12 Nov to 26 Dec". */
function daysWords(from, to, tz) {
  const [a, b] = [dayOf(from, tz), dayOf(to, tz)];
  const same = a.y === b.y && a.mo === b.mo;
  return `${same && a.d === b.d ? '' : `${a.d}${same ? '' : ` ${MONTHS[a.mo - 1]}`} to `}${b.d} ${MONTHS[b.mo - 1]}`;
}

/** The checking can't finish as things stand, so nothing on the page says or shows that it goes on (S-027 AC2, AC3): no stop record, no pull requests, or no connection. */
const cantCheck = (m) => Boolean(m.asOf && (m.asOf.cant || m.pullsFailed)) || m.net === 'offline';
/** Whether Now can't say yet that nothing is newer: the page is being read, or its list is a ready-made one not confirmed. */
const nowReading = (m) => m.state === 'checking' || (m.state === 'ok' && Boolean(m.asOf));

/**
 * Now, with the page's as-of time (AC14): "Now · <the last good read's time>" and the read line (how long since it was
 * read), or the being-read and can't-read lines (timeline-v56-craft.html:10078-10080).
 */
function nowWords(m) {
  const at = m.read && m.read.ok ? m.read.ok : null;
  // Now names the time of the read the list is drawn from (S-025 AC5, AC11): it moves only when a read brings a change.
  // L-0093: while only the page's own reads fail (`read.page`), none but the list's read, so none where it has none
  const listAt = m.listAt || (m.read && m.read.page ? null : at);
  const title = listAt ? `${PAGE_WORDS.now} · ${clockWords(listAt, m.now, m.tz)}` : PAGE_WORDS.now;
  // AC14: how long since the list was read: the read the list is drawn from, so the time and "Read …" never disagree
  // (piece 10's N2: an old time over "Read just now" while the page's own reads had not yet caught up)
  const ago = agoWords(listAt || at, m.now);
  // a page that keeps no list (the portfolio) compares nothing: it says when the project last moved, by home's read
  const moved = m.noList ? (m.lastMoved != null ? `Last moved ${agoWords(m.lastMoved, m.now)}. ` : '') : null;
  const sub = nowReading(m) ? (cantCheck(m) ? PAGE_WORDS.cantNewer : PAGE_WORDS.checkingNewer) : m.state === 'cant' ? PAGE_WORDS.cantRead
    : m.state === 'error' ? HOME_WORDS.cantShow : moved != null ? `${moved}Read ${ago}.` : `${PAGE_WORDS.nothingNewer}. Read ${ago}.`;
  return { title, sub };
}

/** A session's name (SessionName): its plain name when recorded; else its role and the day it began (AC55). */
export function sessionName(s, m) {
  if (s.name && s.name !== NR) return s.name;
  const t = ms(s.started_at);
  const d = Number.isFinite(t) ? dayOf(t, m.tz) : null;
  const role = s.role && s.role !== NR ? s.role : 'An AI session';
  return d ? `${/^the /i.test(role) ? role : `The ${role}`} · ${d.d} ${MONTHS[d.mo - 1]}` : role;
}
/** L-0163: its name inside a sentence that gives its time: "Spec reviews", else "the Chief of Staff", else "an AI session". */
const plainName = (s) => (s.name && s.name !== NR ? s.name : s.role && s.role !== NR ? `the ${s.role.replace(/^the /i, '')}` : 'an AI session');
/** The session last at work here: the one that ended last (one whose end has no time counts from when it began). */
const lastSession = (m) => {
  const at = (s) => [s.ended_at, s.last_work_at, s.started_at].map(ms).find(Number.isFinite) || 0;
  return m.sessions.reduce((a, b) => (a && at(a) >= at(b) ? a : b), null);
};
const runWords = { queued: 'queued', in_progress: 'in progress', waiting: 'waiting' };

/**
 * The AI sessions the list's own events name (a commit's `Agent-Session:` trailer, J1's `session`), where no session's
 * lines place one in the project: { count, last: { who, at } } (the newest such event's writer and time).
 */
const trailerMemo = new WeakMap();
function trailerSessions(m) {
  const key = Array.isArray(m.events) ? m.events : null;
  if (key && trailerMemo.has(key)) return trailerMemo.get(key);
  const ids = new Set();
  let last = null;
  for (const e of list(m.events)) {
    const id = sessionOf(e);
    if (!id || SESSION_ITEMS.has(e.kind)) continue;
    ids.add(id);
    const t = timeOf(e);
    // the last is a commit's or a merge's an agent or the owner made: a pipeline run's commit written by GitHub is no session's
    if (t != null && (e.kind === 'commit' || e.kind === 'merge') && !/^github\b/i.test(String(e.writer || '')) && (!last || t > last.at)) last = { at: t, who: e.writer && e.writer !== NR ? writerWords(e.writer) : 'a role not recorded' };
  }
  const v = { count: ids.size, last };
  if (key) trailerMemo.set(key, v);
  return v;
}

/** A page that keeps no list reads no runs and no session lines: At work now and its sheet say so, never "No AI session at work" (J15). */
const noRunsWords = (m) => `The desk reads no runs or session lines for ${noListName(m)}`;

/** The At-work-now row's words (AC49, J15). */
function atWorkWords(m) {
  const w = m.atWork;
  const checking = `Checking ${m.name}…`;
  if (w.pipeline === 'unknown') return { title: PAGE_WORDS.atWork, sub: `The pipeline: unknown while the desk can’t read ${m.name}`, idle: false,
    // the green dot only where a session is known to be at work
    unknown: !m.openSessions.length };
  if (m.noList) return { title: PAGE_WORDS.atWork, sub: noRunsWords(m), idle: true };
  // Where the check can't finish as things stand (cantCheck), the session lines not read are said to be so, with a still
  // mark: never "Checking" for as long as it lasts, never that nobody is at work. Runs still to come are left out till then
  if (m.parts.main && !m.parts.sessions && cantCheck(m)) {
    const pipe = m.parts.runs ? `The pipeline: ${w.runs.length ? plural(w.runs.length, 'run', 'runs') : 'no run'} on GitHub · ` : '';
    return { title: PAGE_WORDS.atWork, sub: `${pipe}${PAGE_WORDS.cantSessions}`, idle: false, unknown: !w.runs.length };
  }
  // S-025 AC6: while the page's line says "Checking <project>…", At work now draws its unread parts as its being-read
  // row: "At work now", the pulsing grey dot, no words of its own
  const unreadHere = !m.parts.main || !m.parts.runs || !m.parts.sessions;
  if (unreadHere && m.line) return { title: PAGE_WORDS.atWork, sub: '', idle: false, reading: true };
  if (!m.parts.main) return { title: PAGE_WORDS.atWork, sub: '', idle: false, reading: true };
  // a part unread (the runs at work, the session lines) is being read: never "No AI session at work" (Reviewer B1)
  if (!m.parts.runs || !m.parts.sessions) {
    const k = m.openSessions.length;
    const sub = k ? `${plural(k, 'session', 'sessions')} at work here · the pipeline: ${checking}`
      : w.runs.length ? `The pipeline: ${plural(w.runs.length, 'run', 'runs')} on GitHub · sessions: ${checking}` : checking;
    // nothing known at work: the being-read dot, never the green "at work" one (AC6)
    return { title: PAGE_WORDS.atWork, sub, idle: false, reading: !k && !w.runs.length };
  }
  if (!w.runs.length && !m.openSessions.length) {
    const last = lastSession(m);
    if (last) {
      const when = [['ended', last.ended_at], ['last recorded work', last.last_work_at], ['began', last.started_at]].find((x) => Number.isFinite(ms(x[1])));
      return { title: PAGE_WORDS.noSession, sub: `Last one: ${plainName(last)}${when ? `, ${when[0]} ${clockWords(when[1], m.now, m.tz)}` : ''}`, idle: true };
    }
    // no session's own lines place one here, yet the list's commits may carry a session (their `Agent-Session:` trailer):
    // the last of those is named by its writer and its last commit, never "no AI session has worked here"
    const t = trailerSessions(m);
    // round 2 (Design, pack item 19): the commit and who made it, never "a session of the scheduler" (the glossary's
    // automatic process is not a session)
    return { title: PAGE_WORDS.noSession, sub: t.last ? `The last: a commit by ${t.last.who}, ${clockWords(t.last.at, m.now, m.tz)}`
      : t.count ? `The list’s events name ${plural(t.count, 'AI session', 'AI sessions')}` : PAGE_WORDS.noSessionEver, idle: true };
  }
  const k = m.openSessions.length;
  return { title: PAGE_WORDS.atWork, sub: k ? `${plural(k, 'session', 'sessions')} at work here · all sessions on this project` : `The pipeline: ${plural(w.runs.length, 'run', 'runs')} on GitHub`, idle: false };
}

// ---------- the drawing ----------
const ICONS = {
  chev: 'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z',
  down: 'M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z',
  up: 'M216.49,168.49a12,12,0,0,1-17,0L128,97,56.49,168.49a12,12,0,0,1-17-17l80-80a12,12,0,0,1,17,0l80,80A12,12,0,0,1,216.49,168.49Z',
  close: 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z',
  ok: 'M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z',
  wait: 'M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.59A16.09,16.09,0,0,0,200,75.64ZM184,180.36V216H72V180l48-36v24a8,8,0,0,0,16,0V144.08Zm0-104.72L178.23,80H77.33L72,76V40H184Z',
};
const icon = (name, cls = 'i') => n('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: ICONS[name] }));
const code = (s) => (s ? n('span', { class: 'code' }, s) : null);
const pageHref = (project, extra = {}) => addressOf(place('project', { project, ...extra }));

/**
 * The phase pill's menu (TopPills): the phases, top down, with the gates between them. Each goes to its row in the list;
 * one after the current phase to its heading in Ahead (v53). Each phase's percent is on no record yet, so none is drawn.
 */
function phaseMenu(m, rows, ph) {
  const cur = PHASES.indexOf(ph);
  const a = cur >= 0 && m.parts.events ? aheadNode(m).model : null;
  const ahead = new Set(a && a.hasPlan ? a.later.filter((b) => b.kind === 'phase').map((b) => b.phase) : []);
  const own = PHASES.map((p, i) => {
    const row = rows.find((r) => r.number === String(i + 1));
    return ahead.has(p) ? { p, i, to: aheadHeadId(p) } : row ? { p: row.title, i, to: `row-${row.number}` } : null;
  }).filter(Boolean);
  const rest = rows.filter((r) => !PHASES[Number(r.number) - 1]);
  const item = (to, no, words, sub) => n('button', { type: 'button', class: 'tl-menu-row', role: 'menuitem', 'data-goto': to },
    n('span', { class: 'code' }, no), n('span', {}, words), sub ? n('span', { class: 'sub' }, sub) : null);
  return [own.map((x, k) => {
    const gate = a && a.hasPlan && k < own.length - 1 ? GATE_AFTER[PHASES[x.i]] : null;
    return [item(x.to, String(x.i + 1), x.p, x.i === cur ? 'now' : null),
      gate ? n('p', { class: `tl-menu-gate${x.i < cur ? ' ok' : ''}` }, n('i', { 'aria-hidden': 'true' }), `${gate}${x.i < cur ? ' · passed' : x.i === cur ? ' · yours' : ''}`) : null];
  }), rest.map((r) => item(`row-${r.number}`, r.number, r.title, null))];
}

/** TopPills: the project's pill (its name and what waits there) and the phase pill. */
function pillsNode(m) {
  const count = m.waiting.length;
  // while the events are unread (the main line, the plans, the record files, the branches) the pill is being read: it
  // says "Checking", never "No phases" (Design B6)
  const reading = !m.parts.events;
  // a list read whole before keeps its phase's name while a newer one is read, greyed (S-031 AC6)
  const known = !reading || m.lastWhole !== null || m.asOf !== null;
  const ph = known && !m.noList && m.phase && PHASES.includes(m.phase.current) ? m.phase.current : null;
  const phNum = ph ? String(PHASES.indexOf(ph) + 1) : null;
  // the phase pill's menu: the list's phases; while the plans or the list are unread, it is being read (Reviewer B3)
  const phaseRows = m.tree.filter((r) => r.item === 'phase');
  // S-025 AC6: "Checking <project>…" is said once on the page (its read state above the list); the pill says "Checking",
  // and its menu says what is being read in its own words, never the pill's word again (piece 10, N5: "Checking Checking")
  // a ready-made list, greyed, holds its phases, its head too (S-032 AC4)
  const menu = !m.parts.main || (!m.parts.plan && !m.asOf) ? n('p', { class: 'tl-menu-none' }, PAGE_WORDS.menuReading)
    : phaseRows.length ? [phaseMenu(m, phaseRows, ph), reading ? n('p', { class: 'tl-menu-none' }, PAGE_WORDS.menuMore) : null]
      : reading ? n('p', { class: 'tl-menu-none' }, PAGE_WORDS.menuReading)
        // the pill says "No phases yet", the menu why (v56), whether or not the desk keeps a list of the project's events
        : n('p', { class: 'tl-menu-none' }, ph ? `No work is on record in a phase yet; the plan begins with ${ph}.` : PAGE_WORDS.menuNone);
  const others = m.projects.filter((p) => p.project !== m.project);
  return n('div', { class: 'tl-pills', 'data-k': 'tl-pills' },
    n('details', { class: 'tl-pill proj' },
      n('summary', { 'aria-label': `${m.name}${count ? `, ${plural(count, 'thing waits', 'things wait')} on you${m.soFar ? ' so far, may be more' : ''}` : ''}: switch project` },
        n('span', { class: 'nm' }, m.name), count ? n('span', { class: 'tl-badge' }, countWords(count, m.soFar)) : null, icon('down', 'cv')),
      n('div', { class: 'tl-menu', role: 'menu' }, others.length ? others.map((p) => n('a', { class: 'tl-menu-row', role: 'menuitem', href: pageHref(p.project) },
        n('span', {}, p.name), p.count ? n('span', { class: 'tl-badge' }, countWords(p.count, p.more)) : null)) : n('p', { class: 'tl-menu-none' }, 'No other project is connected.'))),
    // below 370 points wide the phase pill shows its ring and number alone (v45), or "No phases", never cut
    // `data-phase`: the project's phase, which the pill names in Ahead; above it the pill follows the row at the pointer (tl-map.js)
    n('details', { class: `tl-pill phase${ph ? '' : reading ? ' none reading' : ' none'}`, 'data-phase': ph },
      n('summary', { 'aria-label': ph ? `Phase ${phNum}, ${ph}: go to a phase` : reading ? `Checking ${m.name}: the phases` : `${PAGE_WORDS.noPhases}: the phases` },
        n('i', { class: `ring${ph ? '' : ' hollow'}`, 'aria-hidden': 'true' }, ph ? n('span', { class: 'pn' }, phNum) : null),
        ph ? n('span', { class: 'nm' }, ph) : reading ? n('span', { class: 'nm' }, PAGE_WORDS.checking)
          : n('span', { class: 'nm' }, PAGE_WORDS.noPhasesShort, n('span', { class: 'yet' }, PAGE_WORDS.noPhases.slice(PAGE_WORDS.noPhasesShort.length))),
        icon('down', 'cv')),
      n('div', { class: 'tl-menu', role: 'menu' }, menu)),
    // TopPills' row ends with the bell (TopCapsule; AC50): its dot means new since the owner looked
    m.bell ? n('span', { class: 'tl-capsule' }, bellNode(m.bell)) : null);
}

// ---------- MapFilter's cut and BranchToggle's switches on the list (v41, v44, v45) ----------
/** Whether the cut and the branch switches keep an event's row. */
const keeps = (m, e) => !m.mm || !m.mm.filtering || m.mm.keep(e);
/** A level's rows under the cut: { any: whether one is kept, total: its events, a rolled-up line counted with its row }. */
function matchOf(r, m) {
  if (!m.mm || !m.mm.filtering) return { any: true, total: 0 };
  const memo = m.mm.levels || (m.mm.levels = new Map());
  if (memo.has(r)) return memo.get(r);
  let any = false;
  let total = 0;
  for (const c of r.children) {
    if (c.children) { const x = matchOf(c, m); any = any || x.any; total += x.total; } else { total += 1 + c.rolled.length; any = any || keeps(m, c.event); }
  }
  const v = { any, total };
  memo.set(r, v);
  return v;
}
/** How many rows the cut hides under a heading it keeps: its own, and those of the headings under it folded away (v45). */
function hiddenUnder(r, m) {
  if (!m.mm || !m.mm.filtering) return 0;
  let k = 0;
  for (const c of r.children) {
    if (c.children) { const x = matchOf(c, m); if (!x.any) k += x.total; } else if (!keeps(m, c.event)) k += 1 + c.rolled.length;
  }
  return k;
}
/** Whether any event row the list draws is kept (MapFilter v41: else one line says nothing open matches). */
function anyKeptDrawn(m) {
  const walk = (nodes, shown) => nodes.some((r) => (r.children ? shown && matchOf(r, m).any && walk(r.children, m.isOpen(r.number))
    : shown && m.inWindow(r) && keeps(m, r.event)));
  return walk(m.tree, true);
}

/**
 * Where what the cut keeps is, when no row it keeps is drawn (MapFilter v41's one line): in folded milestones only where
 * a folded heading the list draws holds a kept row; else earlier than the list draws; else nowhere in what was read.
 */
function emptyWhere(m) {
  const folded = (nodes) => nodes.some((r) => r.children && matchOf(r, m).any && (!m.isOpen(r.number) || folded(r.children)));
  if (folded(m.tree)) return 'What it would show sits in folded milestones: open one, or clear the cut to see everything.';
  if (m.lpRows.some((x) => keeps(m, x.row.event))) return 'What it would show is earlier than the list shows: tap the earlier row, or clear the cut to see everything.';
  return `Nothing in ${m.name}’s records read matches it; clear the cut to see everything.`;
}

/**
 * Whether a heading carries NewMark's dot (Design 5): it holds a new row the cut keeps (piece 15, N7-2) that the owner
 * would see by it: a folded heading, any such row under it; an open one, such a row drawn in it (in the window, under
 * open folds) or a folded heading under it that carries the dot. A new row the window leaves out is counted on the
 * Earlier row instead (N7-3), so the dots and the rows drawn agree.
 */
function dotOf(r, m) {
  if (!holdsNew(m.bell, m.project, r)) return false;
  const kept = (c) => isNew(m.bell, m.project, c.event.id) && keeps(m, c.event);
  const anyKept = (x) => x.children.some((c) => (c.children ? anyKept(c) : kept(c)));
  if (!m.isOpen(r.number)) return anyKept(r);
  return r.children.some((c) => (c.children ? matchOf(c, m).any && dotOf(c, m) : m.inWindow(c) && kept(c)));
}
/** Whether its line draws the dot: an open phase's never does, as its milestones' own do. */
const foldDot = (r, m) => (r.item !== 'phase' || !m.isOpen(r.number)) && dotOf(r, m);
/** The new rows the window leaves out, that the cut keeps (N7-3: the Earlier row says how many). */
function newHidden(m) {
  if (!m.bell || m.bell.first) return 0;
  return m.window.hidden.filter((x) => isNew(m.bell, m.project, x.row.event.id) && keeps(m, x.row.event)).length;
}

// ---------- what each thing is (PlainTitle's line; AC55, T12) ----------
/** What the project is for, as its record says it, or null (tl-ahead.js purposeOf; About this project says the same). */
const projectLineOf = (m) => purposeOf(m.files);
/** The line at the head of the list (v56 .pw-proj): the project's name, then what it is for. Drawn once a list is read. */
function projectLineNode(m) {
  if (!m.parts.main) return null;
  const v = projectLineOf(m);
  return n('p', { class: 'tl-what proj', 'data-k': 'tl-project-line' }, n('b', {}, v ? `${m.name}:` : `${m.name}, ${PAGE_WORDS.whatFor}`), ' ', v || NR);
}
/** A sprint's branch (T16): its pull request's, as GitHub gives it, or null. */
const sprintBranchOf = (r, m) => { const pr = /^PR #(\d+)$/.exec(r.code || ''); return (pr && m.pullHead && m.pullHead(Number(pr[1]))) || null; };
/** What a sprint is, as its pull request's event says it, or null. */
function sprintLineOf(r, m) {
  const pr = /^PR (#\d+)$/.exec(r.code || '');
  const e = pr ? m.events && m.events.find((x) => x.kind === 'pull request' && x.id.endsWith(`/pull request/${pr[1].slice(1)}`)) : null;
  return e && e.purpose && e.purpose !== NR ? e.purpose : null;
}
/**
 * S-025 AC6: while a part of the events is unread, or the page is greyed for its check, no milestone says a state the unread
 * records could change, and nothing is "not recorded". The runs at work and the session lines, read later, change neither.
 */
/**
 * S-038 AC4: the step above which the list says that the older ones are still being checked: the first since `from` after one
 * from before it, where the days turn once and not back and forth (the longest run on both sides). Null with none in view.
 */
function olderAt(rows, from) {
  const day = rows.filter((r) => r.time != null).map((r) => ({ id: r.event.id, new: r.time >= Date.parse(from) }));
  let [best, most, run, i] = [null, 0, 0, 0];
  while (i < day.length) {
    let j = i;
    while (j < day.length && day[j].new === day[i].new) j += 1;
    if (day[i].new && i && Math.min(run, j - i) > most) { best = day[i].id; most = Math.min(run, j - i); }
    run = j - i;
    i = j;
  }
  return best;
}
/** Whether a step's row has lost its grey while the rest of its list is checked (S-038). */
const isChecked = (m, id) => Boolean(m.early && m.early.ok.has(id));
/** While part of the list is checked, a step that isn't says so: to the eye by a dashed circle (S-055), to a screen reader by its title's link, described by the page's one hidden line. */
const UNCHECKED = 'tl-unchecked';
const uncheckedNode = (m) => (m.early ? n('p', { id: UNCHECKED, hidden: true, 'data-k': UNCHECKED }, PAGE_WORDS.stepChecking) : null);
/** The circle, of the row but in none of its lines: it takes no room. Its place is found on the row as it is drawn (timeline.js markDash). */
const dashNode = () => n('svg', { class: 'tl-dash', 'data-still': true, 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 14 14', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' },
  n('circle', { cx: '7', cy: '7', r: '5.75', pathLength: '40', 'stroke-dasharray': '3 2' }));
function described(row, m, id) {
  if (!m.early || isChecked(m, id)) return row;
  const link = (x) => (x.children || []).reduce((found, c) => found || (c.tag === 'a' && c.attrs.class === 't' ? c : link(c)), null);
  const a = link(row);
  if (a) a.attrs['aria-describedby'] = UNCHECKED;
  row.children.push(dashNode());
  return row;
}
const olderNode = () => n('p', { class: 'tl-checking tl-still', 'data-k': 'tl-older' }, n('i', { class: 'spin', 'aria-hidden': 'true' }), n('span', {}, PAGE_WORDS.olderChecking));
export const levelsReading = (m) => !m.parts.events || m.line || Boolean(m.asOf);
/**
 * The lines under a sprint's name (v56 .pw-what): what it is (T12: its pull request's `## Purpose`, from that pull
 * request's event), and its branch. While the project is being read, neither is called "not recorded" for want of a read.
 */
function sprintLines(r, m) {
  const b = sprintBranchOf(r, m);
  const what = sprintLineOf(r, m);
  return [what || !levelsReading(m) ? n('span', { class: 'tl-what' }, `${PAGE_WORDS.whatIs} ${what || NR}`) : null,
    b || !levelsReading(m) ? n('span', { class: 'tl-what' }, `${PAGE_WORDS.branch} `, b ? code(b) : NR) : null];
}

/** A level's heading row (LevelRails): PHASE, MILESTONE or SPRINT with its number, its name and its code in grey. */
const stated = {}; // each part's state as last said, for a folded line's height while greyed (AC5)
/** What each phase is for, in v56's own words, under its heading (PlainTitle; timeline-v56-craft.html:8638-8641). */
const PHASE_WORDS = {
  Discovery: 'Shape the idea: what success means, what already exists, the risks and the scope, into a brief you rule on.',
  Design: 'Decide exactly what will be built and how it will be checked, for you to approve before Build.',
  Build: 'Write the checks first, then build the work and have it reviewed independently.',
  Launch: 'Put it live and hand it over; you rule whether it goes live and leaves the desk.',
};
// ---------- what a part's line says (S-049 AC5), from the records alone ----------
/** How many times each id is there. */
const tally = (ids) => ids.reduce((by, id) => by.set(id, (by.get(id) || 0) + 1), new Map());
/** How many things in a part wait on the owner, one step may hold several: worked out once for each model, by the part's number. */
function waitsIn(r, m) {
  if (!m.waitsBy) {
    m.waitsBy = new Map();
    for (const x of m.lpRows) {
      const k = [x.row.event, ...x.row.rolled].reduce((a, e) => a + (rowColour(asListed(e, m)) === ' c-wait' ? m.stepsAt.get(e.id) || 1 : 0), 0);
      if (k) for (const h of roundIt(x)) m.waitsBy.set(h, (m.waitsBy.get(h) || 0) + k);
    }
  }
  return m.waitsBy.get(r.number);
}
/** The state the desk draws for a part, or null for none: a phase before the project's own has passed its gate, as in Ahead; a milestone's is its plan's. */
function partState(r, m) {
  const at = PHASES.indexOf(r.title);
  if (r.item === 'phase') return m.phase && at >= 0 && at < PHASES.indexOf(m.phase.current) ? 'Gate passed' : null;
  const own = r.item === 'milestone' ? list(m.plan && m.plan.milestones).find((x) => x.id === r.id) : null;
  return r.reached || (own && own.reached) ? 'Reached' : r.planned ? 'Not begun' : own ? 'In progress' : null;
}
/** The times of a part's steps, those rolled into others too. */
const timesIn = (r) => r.children.flatMap((c) => (c.children ? timesIn(c) : [c.time, ...c.rolled.map(timeOf)])).filter((x) => x != null);

/**
 * A level's heading and what it holds (LevelRails, S-049 AC4 to AC9). A milestone or sprint is a `details`, whose whole
 * heading takes the tap; a phase is a section with a button. Each is one control, named with all its line says. Folded, it
 * is one line for its number and name and one for what the records say of it.
 */
function levelNode(r, m) {
  if (!matchOf(r, m).any) return null;
  const open = m.isOpen(r.number);
  const phase = r.item === 'phase';
  const kind = r.item[0].toUpperCase() + r.item.slice(1);
  const reading = levelsReading(m);
  const [evs, hid, w] = [countEvents(r), hiddenUnder(r, m), waitsIn(r, m)];
  const ms_ = phase ? r.children.filter((c) => c.item === 'milestone').length : 0;
  const waits = w ? `${w} ${w === 1 ? 'waits' : 'wait'} on you` : null;
  const state = reading ? null : partState(r, m);
  const key = m.project + r.number;
  if (!reading) stated[key] = state;
  const count = ms_ ? plural(ms_, 'milestone', 'milestones') : evs ? plural(evs, 'event', 'events') : null;
  const told = count || (reading ? PAGE_WORDS.checking : 'No events yet');
  const ts = open || m.head || m.more ? [] : timesIn(r); // the days, once the whole list is in
  const days = ts.length ? daysWords(Math.min(...ts), Math.max(...ts), m.tz) : null;
  // NewMark on a fold that holds a new row, beside the row's label as on an event row's number, so the heading's count
  // and the dots agree without opening it (Design 5)
  const fresh = foldDot(r, m) ? newDotNode() : null;
  const num = n('span', { class: 'code' }, r.number);
  const hides = hid ? `${hid} hidden` : null;
  const hidden = hides && n('span', { class: 'tl-hid' }, hides);
  const lines = open && r.item === 'sprint' ? sprintLines(r, m) : null;
  // a folded line's facts. While the page is checked the line with its state stands under the one without, its words drawn by the
  // stylesheet alone, unseen and unread: greyed the line is as high as it was (AC5)
  const line = (st, c) => [waits && n('span', { class: 'w' }, waits), st && n('b', { class: /d$/.test(st) ? 'ok' : null }, st), n('span', { class: 'cnt' }, c), days && n('span', {}, days), hidden];
  const words = open ? [n('span', { class: 'lv' }, fresh, `${kind} `, num), n('span', { class: 't' }, r.title), code(r.code),
    // a milestone with no work of its own on record: "Not begun", or "Reached" where its plan says so (Ahead agrees)
    r.planned && state ? n('span', { class: 'tl-ktag' }, state) : null, hidden, phase ? null : n('span', { class: 'cnt' }, told), lines]
    : [n('span', { class: 'fa' }, phase ? n('span', { class: 'lv' }, fresh, 'Phase ', num) : fresh, ' ', n('span', { class: 't' }, phase ? null : [num, ' '], r.title)),
      n('span', { class: 'fw' }, n('span', { class: 'fb' }, line(state, told)), reading && n('span', { class: 'fb gh' }, line(stated[key], count || 'No events yet').map((x) => x && n(x.tag, { ...x.attrs, 'data-w': textOf(x) }))))];
  const says = [`${kind} ${r.number}`, r.title, waits, state, told, days, hides, fresh && 'new', ...list(lines).map((x) => x && textOf(x))].filter((x) => x).join(', ');
  const sign = icon(open ? 'down' : 'chev');
  const own = { class: `tl-lv ${r.item}${open ? '' : ' fd'}`, 'data-row': r.number, id: `row-${r.number}`, 'data-part': partId(r) };
  if (phase) {
    return n('section', own, n('div', { class: 'hd' },
      n('button', { type: 'button', class: 'rb', 'data-fold-phase': r.number, 'aria-expanded': String(open), 'aria-label': says }, sign),
      n('span', { class: 'ph', 'aria-hidden': 'true' }, words), open && m.phase && String(m.phase.number) === r.number ? newCountNode(m.bell, m.project) : null),
      open && PHASE_WORDS[r.title] ? n('p', { class: 'tl-phw', 'data-k': `tl-phase-words-${r.number}` }, n('b', {}, `${r.title}:`), ` ${PHASE_WORDS[r.title]}`) : null,
      open ? rowsNodes(r.children, r.gaps, m, r.number) : null);
  }
  // a folded row holds nothing until it is opened: opening it draws its newest page, and a row above them the page before
  const more = open && m.window.foldHidden ? m.window.foldHidden.get(r.number) : null;
  const moreW = more ? foldMoreWords(more, m) : null;
  // a fold the page opens itself (the newest event's, an address's event's) says so (`data-auto`), and every fold says how
  // the page drew it (`data-drawn`): the browser's own word that a fold opened as it was drawn is not the owner's tap.
  // Its key carries that too: a redraw (sandbox.js's morph) leaves a fold it keeps as the owner has it, and draws it anew
  // where the page now means it open or shut (an event's page, its project's page, a sheet closed: AC48)
  return n('details', { ...own, 'data-fold': `${m.project} ${r.number}`, 'data-k': `tl-fold ${m.project} ${r.number} ${open ? 'open' : 'shut'}`, open,
    'data-auto': m.auto && m.auto.has(r.number) ? 'yes' : null, 'data-drawn': open ? 'open' : 'shut' },
    n('summary', { class: 'hd', 'aria-label': says }, n('span', { class: 'rb', 'aria-hidden': 'true' }, sign), words),
    open ? n('div', { class: 'kids' },
      more ? n('button', { type: 'button', class: 'tl-earlier', 'data-fold-earlier': r.number, 'aria-label': `${r.number}: ${moreW}` }, icon('up'), n('span', {}, moreW)) : null,
      rowsNodes(r.children, r.gaps, m, r.number)) : null);
}
/**
 * The bar under the map (S-049 AC4, AC8): the open milestone round the step read, once its heading has gone up under the
 * card (its number `num`: timeline.js seeBar); with none, an empty mark for its place.
 */
export function foldBarNode(m, num) {
  const r = m.levels.find((x) => x.number === num);
  return n('div', { class: `tl-fbar${r ? '' : ' off'}`, 'data-k': 'tl-fold-bar' },
    r ? [n('span', {}, num), n('b', {}, r.title), n('button', { type: 'button', 'data-fold-bar': num, 'aria-label': `Fold milestone ${num}, ${r.title}` }, 'Fold', icon('up'))] : null);
}
// S-025 AC5: a level row's count is worked out once for each list built (its rows are kept across minutes)
const counted = new WeakMap();
export const countEvents = (r) => {
  if (Number.isFinite(r.count)) return r.count; // the whole list's, where only its head is here (S-032)
  if (counted.has(r)) return counted.get(r);
  const v = r.children.reduce((a, c) => a + (c.children ? countEvents(c) : 1 + c.rolled.length), 0);
  counted.set(r, v);
  return v;
};

// ---------- the list's cards (S-035, J1): which pull request a row belongs to, by its own record alone, and which rows share
// a card (pullof.js). For a list's first 300 steps and the whole list alike ----------
export { pullOf, pullEvent };

/**
 * What is drawn at one level of the list, in its order, each `{ event }` for a step's row and anything else for what ends
 * a card (a level, a line): [{ pull, items }], the neighbours of one pull request together, any other item alone (`pull` null).
 */
export function cardsOf(items, events) {
  const out = [];
  for (const x of items) {
    const pull = x.event ? pullOf(x.event, events) : null;
    const last = out[out.length - 1];
    if (pull && last && last.pull === pull) last.items.push(x);
    else out.push({ pull, items: [x] });
  }
  return out;
}

/**
 * A level's rows as drawn, and in each place where steps are missing (a head's `gaps`, S-032 AC3) the line that says so. A
 * place earlier than the list draws yet has none, as "Earlier" stands for it: it is drawn with the nearest step below it,
 * toward Now, or the nearest above where none is below.
 */
function rowsNodes(rows, gaps, m, where) {
  const at = m.head && list(gaps).length ? gapsDrawn(rows, gaps, m) : new Set();
  const items = [];
  const line = (k) => { if (at.has(k)) items.push({ node: stillNode(m, `${where} ${k}`) }); };
  rows.forEach((r, i) => {
    line(i);
    if (!r.children && m.olderAt === r.event.id) items.push({ node: olderNode() });
    const node = r.children ? levelNode(r, m) : null;
    if (node) items.push({ node });
    else if (!r.children && drawnRow(r, m)) items.push({ row: r, event: r.event });
  });
  line(rows.length);
  return cardsOf(items, m.events).map((c) => (c.pull ? cardNodes(c, m) : c.items.map((x) => x.node || eventNode(x.row, m))));
}
const drawnRow = (r, m) => m.inWindow(r) && keeps(m, r.event);
function gapsDrawn(rows, gaps, m) {
  const steps = rows.map((r, i) => (r.children ? null : i)).filter((i) => i !== null);
  const drawn = (k) => { const i = steps.find((x) => x >= k) ?? steps[steps.length - 1]; return i === undefined || m.inWindow(rows[i]); };
  return new Set(gaps.filter(drawn));
}
/**
 * A card (S-035): neighbouring rows of one pull request, under a heading where there are two or more; a lone row says the
 * number itself. No box stands round them: each part draws its own piece of the card (`cd`, the first `cd1`, the last
 * `cdn`; `cdw` where one waits on the owner), so the rows stay neighbours in the list and none is drawn anew as a card grows.
 */
function cardNodes({ pull, items }, m) {
  const pr = pullEvent(pull, m.events);
  const title = pr && titleOf(pr) !== NR ? titleOf(pr) : null;
  // S-038 AC3: the heading loses its grey with the pull request's own step, wherever that stands: its title is that step's. Where the
  // list has no such step, it stays grey to the end
  const own = Boolean(pr) && isChecked(m, pr.id);
  const parts = [items.length > 1 ? n('p', { class: `tl-chd${own ? ' ck' : ''}`, 'data-k': `tl-chd ${items[0].event.id}`, role: 'heading', 'aria-level': '4', 'aria-label': `Pull request ${pull}${title ? `, ${title}` : ''}` }, n('b', {}, title || 'Pull request'), n('span', {}, `#${pull}`)) : null,
    items.map((x) => eventNode(x.row, m, items.length > 1 ? null : pull))].flat(3).filter(Boolean);
  const waits = parts.some((x) => [x, ...x.children].some((y) => y.attrs && / c-wait/.test(y.attrs.class)));
  parts.forEach((x, i) => { x.attrs.class += ` cd${i ? '' : ' cd1'}${i < parts.length - 1 ? '' : ' cdn'}${waits ? ' cdw' : ''}`; });
  return parts;
}
const stillNode = (m, key) => n('p', { class: 'tl-checking tl-still', 'data-k': `tl-still ${key}` },
  n('i', { class: m.net === 'offline' ? 'dot' : 'spin', 'aria-hidden': 'true' }), n('span', {}, m.net === 'offline' ? PAGE_WORDS.someHavent : PAGE_WORDS.someLoading));

/** ShortCard's second line on the list (AC55, T11): what the event changed, in its record's one plain sentence. */
function outcomeNode(e, m) {
  const v = outcomeOf(e);
  if (v === NR) return n('p', { class: 'oc nr' }, `${PAGE_WORDS.changed} ${NR}`);
  const long = longWords(v, `row ${e.id}`, m.long);
  return n('p', { ...long.attrs, class: `oc${long.attrs.class ? ` ${long.attrs.class}` : ''}` }, long.words);
}
/** The button that opens what a row's outcomeNode cut, or null. */
const outcomeMore = (e, m) => (outcomeOf(e) === NR ? null : longWords(outcomeOf(e), `row ${e.id}`, m.long).more);

// The design's checklist, item 16 (docs/design/audit-2026-10-22.md): long text shows its first three lines, faded, and
// the whole of it opens with one tap. Words this short never run past three lines at 360 wide, so they carry no button.
const SHORT_WORDS = 90;
/**
 * Words that may run past three lines: { attrs, words, more }. `attrs` marks their element, cut at three lines by the
 * page's styles until `key` is in `open` (the ones the owner opened); `more` is the button that opens and closes them,
 * hidden until the page finds the words longer than they show (timeline.js), or null where they are short.
 */
function longWords(words, key, open) {
  const s = String(words ?? '');
  if (s.length <= SHORT_WORDS) return { attrs: {}, words: s, more: null };
  const on = open instanceof Set && open.has(key);
  return { attrs: { class: `tl-long${on ? ' on' : ''}`, 'data-long': key }, words: s,
    more: n('button', { type: 'button', class: 'tl-more', 'data-whole': key, 'aria-expanded': on ? 'true' : 'false', hidden: !on }, on ? PAGE_WORDS.less : PAGE_WORDS.whole) };
}

// EventWeight's turning points: a stop, a decision, a gate, a merge, or anything waiting on the owner
const TURNING = new Set(['stop', 'card', 'decision', 'question', 'answer', 'ruling', 'gate', 'merge']);
/**
 * An event as it is drawn: one that J4's list says waits on the owner reads so on its own row and sheet (AC8; open
 * question 37 (i)): GitHub's own record of a pull request or a deploy says only that it is open or waiting. So does the
 * event a step names as its own (`m.stepsAt`; S-028 AC7): the commit that filed a question, a hold, a hand merge or a
 * missing card is done, and keeps that state, while a step it filed waits.
 */
function asListed(e, m) {
  // S-036 AC1: a session's state is by the moment it is drawn, not by when its list was made
  if (e.kind === 'session start' && (e.state === 'running' || e.state === 'other')) {
    const s = m.allSessions.find((x) => x && x.session === sessionOf(e));
    const st = s ? sessionState(s, m.now) : null;
    return !st || (st.state === e.state && st.word === e.state_word) ? e : { ...e, state: st.state, state_word: st.word };
  }
  if (e.waits_on_owner !== true && m.stepsAt.has(e.id)) return { ...e, waits_on_owner: true, filed: e.kind === 'commit' || e.kind === 'merge' };
  if (e.waits_on_owner === true || (e.kind !== 'pull request' && e.kind !== 'deploy')) return e;
  const on = m.waiting.some((w) => { const x = /^(pr|deploy):(\d+)/.exec(String(w.id)); return x && (x[1] === 'pr') === (e.kind === 'pull request') && new RegExp(`/(?:pull|actions/runs)/${x[2]}(?:/|$)`).test(String(e.source)); });
  return on ? { ...e, state: 'waiting on you', state_word: stateWord('waiting on you'), waits_on_owner: true } : e;
}
/**
 * An event's colour on its row (S-028 AC7, J2), as a class: amber where it waits on the owner, red where a check or a deploy
 * failed, none for any other. Of an event as it is listed (asListed), whose state already says what is on the waiting list.
 * `owner-verdict` is the owner's own word on a pull request, mostly nothing broken: that one status is never red.
 */
export function rowColour(e) {
  const state = String(e.state || '').toLowerCase();
  if (e.waits_on_owner === true || state === 'waiting on you') return ' c-wait';
  if (state !== 'failed' || (e.kind !== 'check' && e.kind !== 'deploy')) return '';
  const verdict = e.kind === 'check' && String(e.id).startsWith(`${e.project}/check/status-`) && /^owner-verdict(: |$)/.test(String(e.title));
  return verdict ? '' : ' c-bad';
}
/**
 * How heavy an event's row is (EventWeight, the owner's option A; v56 :6172-6178), as its class: a turning point, a
 * commit's quiet line, or a check's plain row (every other kind). A merge into another branch, no turning point, takes the
 * plain row (`offMain`, the reader's; eventreader.js). A commit that filed what waits stays a commit's quiet line, with no
 * mark: its tag and the row's colour say it (S-028 AC7).
 */
function weightOf(e, m) {
  if ((TURNING.has(e.kind) && !(e.kind === 'merge' && m.offMain.has(e.id))) || (e.waits_on_owner === true && e.kind !== 'commit') || STATE_CLASS[String(e.state || '').toLowerCase()] === 'wait') return ' turn';
  return e.kind === 'commit' ? ' routine' : '';
}
// StatusMark's round mark, by the state word's own tone: a check, a cross, an hourglass; none for unknown or other
const STATE_MARK = { ok: 'ok', bad: 'close', wait: 'wait', moving: 'wait' };
/**
 * A row's kind icon (AC4), as v56 draws it: a thin line icon with no disc (LevelRails: the owner's option 1, round 7,
 * answer 10), a little larger on a turning point (EventWeight), in full ink for a merge; a session's own mark in a ring
 * (SessionItem). On its corner the state's round mark (AC5), which a routine row, a commit, does not wear (EventWeight).
 */
function kindMark(r, m) {
  const e = asListed(r.event, m);
  const tone = e.waits_on_owner === true ? 'wait' : STATE_CLASS[String(e.state || '').toLowerCase()];
  const weight = r.item === 'event' ? weightOf(e, m) : '';
  const plain = r.item !== 'event' || weight === ' routine';
  return n('i', { class: `tl-ki${weight === ' turn' ? ' turn' : ''}${e.kind === 'merge' && weight ? ' main' : e.kind === 'research' ? ' research' : ''}`, 'aria-hidden': 'true' }, kindIcon(e.kind),
    !plain && STATE_MARK[tone] ? n('i', { class: `mk ${tone}` }, icon(STATE_MARK[tone])) : null);
}

/** The checks and deploys folded into a row (S-036 AC5; tl-checks.js). */
const linesOf = (r, m) => (m.checks && (!m.asOf || isChecked(m, r.event.id)) && m.checks.by.get(r.event.id)) || [];
/**
 * RolledUp's Show and Hide: which of the steps rolled into a row are drawn back in place, as the owner left it
 * (`m.rolls`: the pages of them asked for, 0 where they hid them), and always the page around the one an address opens
 * until they hide it. { on, runs: [[steps drawn together]], hidden (between or before them) }: the newest pages of PAGE_SIZE,
 * never a long branch's steps all at once (AC11).
 */
function rollOf(r, m) {
  const xs = r.rolled;
  const i = m.pointer ? xs.findIndex((y) => y.id === m.pointer) : -1;
  const asked = m.rolls.get(r.event.id);
  const pages = asked === undefined ? (i >= 0 ? 1 : 0) : asked;
  if (!pages || !(xs.length || linesOf(r, m).length)) return { on: false, runs: [], hidden: 0 };
  const from = Math.max(0, xs.length - pages * PAGE_SIZE);
  const a = i >= 0 ? Math.max(0, i - PAGE_SIZE / 2) : from;
  const b = i >= 0 ? Math.min(from, i + PAGE_SIZE / 2) : from;
  const near = a < b ? xs.slice(a, b) : [];
  return { on: true, runs: [near, xs.slice(from)], hidden: from - near.length };
}

/**
 * A step's first line (S-035 AC3), as its own row and its row under a rolled line both draw it: the kind, its state as a
 * tag, whose decision it was, and the time last, at the right. `pull` is the number of a pull request whose card holds
 * this row alone: it stands just before the time (timeline.js markLong gives it the second line where both don't fit).
 */
function eventHead(e, t, m, pull = null) {
  const tone = STATE_CLASS[String(e.state || '').toLowerCase()] || 'q';
  const you = ownerMark(e);
  // NewMark: a new row's dot before its kind; a step that waits says so in its owner's mark, never twice
  return n('span', { class: 'num ln1' }, isNew(m.bell, m.project, e.id) ? newDotNode() : null, n('span', {}, kindWords(e)),
    you && you.waits && !e.filed ? null : n('span', { class: `tl-state ${tone}` }, e.state_word || NR), you ? ownerMarkNode(you) : null,
    pull ? n('span', { class: 'prn' }, `#${pull}`) : null, t == null ? null : n('span', { class: 'tm' }, clockWords(t, m.now, m.tz)));
}
/**
 * The line after a step's details: who wrote it and its number, with its marks, and at the end the button that opens long
 * details (`more`). A decision's writer is named as its writer, never as if it had decided (AC3).
 */
function whoNode(e, more) {
  const you = ownerMark(e);
  const wrote = you && !e.filed ? (e.writer && e.writer !== NR ? `written by ${writerWords(e.writer)}` : `writer ${NR}`) : writerWords(e.writer);
  return n('div', { class: 'who' }, n('span', { class: 'w' }, wrote, e.number ? [' · ', n('span', { class: 'code' }, e.number)] : null, markNodes(e).map((x) => [' ', x])), more);
}
const markNodes = (e) => marksOf(e).map((x) => n('span', { class: `tl-mark${x === 'no longer kept' || x === 'time not recorded' ? ' q' : ''}` }, x));

/**
 * What a waiting step asks, in the record's own words where it gives any (S-027 AC10): its kind and its title. A commit's
 * 40-character name, and a title that only repeats the step's code, are no words; a deploy with none asks for approval.
 */
function stepWords(e) {
  const bare = (t) => t.replace(/\b[0-9a-f]{40}\b/g, '').replace(/\s+([:,.])/g, '$1').replace(/\s+/g, ' ').trim();
  const title = typeof e.title === 'string' ? bare(e.title) : '';
  const code_ = String(e.id || '').replace(/^[a-z ]+:/, '');
  if (e.kind === 'deploy') {
    const what = title.replace(/: waiting for your approval$/, '');
    return !what || /^(a )?deploy$/i.test(what) ? 'A deploy waiting for your approval' : `A deploy waiting for your approval, “${what}”`;
  }
  return title && title !== e.name && title !== code_ && title !== e.id ? `${e.name}, “${title}”` : e.name;
}

/**
 * S-027 AC10: the waiting steps a row stands for where the row itself does not name them (the commit that filed them),
 * said on the row while it is the one at the pointer; and that the map's filter was taken off to show it, where it was.
 */
function filedNode(id, m) {
  const steps = id === m.pointer && /\/(?:commit|merge)\/[0-9a-f]{40}$/.test(id) ? m.waiting.filter((x) => x.event && heldEvent(m.events, x.event) === id) : [];
  steps.sort((a, b) => (b.id === m.tappedStep) - (a.id === m.tappedStep)); // the one tapped first
  return [
    steps.length ? n('p', { class: 'tl-filed', 'data-k': 'tl-filed' }, `${PAGE_WORDS.filed} `, steps.map((x, i) => [i ? '; ' : null, stepWords(x), ' ', code(x.id)])) : null,
    m.unfiltered && id === m.pointer ? n('p', { class: 'tl-filed', role: 'status', 'data-k': 'tl-unfiltered' }, PAGE_WORDS.unfiltered) : null];
}
/** S-027 AC10: the one line, beside Now, for a step with no row (`m.noRow`, its J4 entry): its plain words, its id after them in grey. */
const noRowNode = (m) => (m.stepLoading ? stepLoadingNode(m) : m.noRow ? n('p', { class: 'tl-norow', role: 'status', 'data-k': 'tl-no-row' },
  `${stepWords(m.noRow).replace(/”$/, '”,')} ${PAGE_WORDS.noRow} `, code(m.noRow.id)) : null);
/** S-032 AC4: the same line for a step an address names while only the list's head is here (`m.stepLoading`, its id): all that is known of it is what its address says. */
function stepLoadingNode(m) {
  const [kind, ...at] = m.stepLoading.slice(m.project.length + 1).split('/');
  const source = at.join('/');
  return n('p', { class: 'tl-norow', role: 'status', 'data-k': 'tl-step-loading' }, `${kindWord({ kind, id: m.stepLoading })} `, code(/^[0-9a-f]{40}$/.test(source) ? source.slice(0, 7) : source),
    ` ${m.net === 'offline' ? PAGE_WORDS.stepHavent : PAGE_WORDS.stepLoading}`);
}
/** The line under what is opened to be read, where the rest of it comes with the whole list (S-032 AC4). */
const restNode = (m) => n('p', { class: 'tl-checking tl-still', 'data-k': 'tl-rest' }, n('i', { class: m.net === 'offline' ? 'dot' : 'spin', 'aria-hidden': 'true' }), n('span', {}, m.net === 'offline' ? PAGE_WORDS.restHavent : PAGE_WORDS.restLoading));

/** A step brought back in place under the row it is rolled into, in its own weight (EventWeight), its title opening its own sheet. */
function rolledNode(event, m) {
  const y = asListed(event, m);
  const at = y.id === m.pointer;
  return described(n('div', { class: `tl-ev rolled${weightOf(y, m)}${rowColour(y)}${at ? ' is-centre' : ''}${isChecked(m, y.id) ? ' ck' : ''}`, 'data-checked': isChecked(m, y.id) ? 'yes' : null, 'data-row': y.number || y.id, 'data-event': y.id, 'data-k': `tl-ev ${y.id}` },
    kindMark({ item: 'event', event }, m),
    n('div', { class: 'tx' }, eventHead(y, timeOf(y), m),
      n('a', { class: 't', href: pageHref(m.project, { sheet: { kind: 'event', id: y.id } }) }, titleOf(y)),
      at ? outcomeNode(y, m) : null, filedNode(y.id, m), whoNode(y, at ? outcomeMore(y, m) : null))), m, y.id);
}

/** SessionItem's handover (AC51): the full card in the list, its title opening the card's own sheet. */
function handoverItemNode(e, m) {
  const c = handoverCard(e, { now: m.now, tz: m.tz, closeHref: '', sessions: m.allSessions, files: m.files });
  const href = pageHref(m.project, { sheet: { kind: 'handover', id: e.id } });
  return n('div', { class: 'tl-ho', 'data-k': `tl-ho ${e.id}` },
    c.body(n('a', { class: 't', href }, c.title, c.partNode), (h, words) => {
      const long = longWords(`${h}: ${words}`, `${h} ${e.id}`, m.long);
      return [n('p', { ...long.attrs, class: `ln${long.attrs.class ? ` ${long.attrs.class}` : ''}` }, n('b', {}, `${h}:`), ' ', words), long.more];
    }));
}

/** An event's row (J3, S-035 AC3): what and its state, the time last; the title; what it changed; who and number, with its marks; the rolled-up line. `pull`: eventHead's. */
function eventNode(r, m, pull = null) {
  const e = asListed(r.event, m);
  const st = String(e.state || '').toLowerCase();
  const time = r.time == null ? null : clockWords(r.time, m.now, m.tz);
  const plain = r.item === 'event';
  const words = ownerWordsOf(e, m.files);
  const wrote = r.item === 'handover' ? m.allSessions.find((x) => x && x.session === sessionOf(e)) : null;
  const roll = rollOf(r, m);
  const lines = linesOf(r, m);
  // the step an address opens is at the pointer itself where its row is drawn, else the row it is rolled into
  const centre = m.target === e.id && !(roll.on && r.rolled.some((y) => y.id === m.pointer));
  const row = n('div', { class: `tl-ev${plain ? weightOf(e, m) : ' session'}${e.kind === 'merge' && !m.offMain.has(e.id) ? ' mg' : ''}${rowColour(e)}${centre ? ' is-centre' : ''}${isChecked(m, e.id) ? ' ck' : ''}`, 'data-checked': isChecked(m, e.id) ? 'yes' : null, 'data-row': e.number || e.id, 'data-event': e.id, 'data-k': `tl-ev ${e.id}` },
    kindMark(r, m),
    n('div', { class: 'tx' },
      plain ? eventHead(e, r.time, m, pull)
        : [isNew(m.bell, m.project, e.id) ? n('span', { class: 'num' }, newDotNode(), e.number ? n('span', { class: 'code' }, e.number) : null)
          : e.number ? n('span', { class: 'num code' }, e.number) : null,
        n('span', { class: 'meta' }, [kindWords(e), time, wrote ? sessionName(wrote, m) : writerWords(e.writer)].filter(Boolean).join(' · '))],
      r.item === 'session start' ? sessionItemNode(e, m) : r.item === 'handover' ? handoverItemNode(e, m)
        : n('a', { class: 't', href: pageHref(m.project, { sheet: { kind: 'event', id: e.id } }) }, titleOf(e)),
      words ? ownerWordsNode(words, longWords(words.words, `words ${e.id}`, m.long)) : null,
      outcomeNode(e, m), plain ? null : outcomeMore(e, m), filedNode(e.id, m),
      plain ? whoNode(e, outcomeMore(e, m)) : n('span', { class: 'st' }, n('span', { class: `tl-state ${STATE_CLASS[st] || 'q'}` }, e.state_word || NR), markNodes(e)),
      // RolledUp's line: what is rolled into this step, and Show or Hide at its end
      r.rolled.length || lines.length ? n('button', { type: 'button', class: 'tl-roll', 'data-roll': e.id, 'data-k': `tl-roll ${e.id}`, 'aria-expanded': roll.on ? 'true' : 'false' },
        n('span', { class: 'w' }, foldLine(lines, r.rolled.length ? rolledWords(r.rolled.map((y) => asListed(y, m))) : null)), n('b', {}, roll.on ? PAGE_WORDS.hide : PAGE_WORDS.show)) : null));
  described(row, m, e.id);
  if (!roll.on) return row;
  const more = roll.hidden ? n('button', { type: 'button', class: 'tl-earlier', 'data-roll-more': e.id }, icon('up'), n('span', {}, `${PAGE_WORDS.show} ${plural(roll.hidden, 'more step', 'more steps')}`)) : null;
  return [row, n('div', { class: 'tl-rolls', role: 'group', 'data-k': `tl-rolls ${e.id}`, 'aria-label': `Rolled into ${titleOf(e)}` }, lines.map((l) => checkLine(l, m)), roll.runs[0].map((y) => rolledNode(y, m)), more, roll.runs[1].map((y) => rolledNode(y, m)))];
}

/**
 * SessionItem's start (AC51): its plain name (SessionName), "Set out to:" its doing line, where it started from, its session
 * id small in grey; a tap opens the project's sessions on that session (SessionList).
 */
function sessionItemNode(e, m) {
  const sid = sessionOf(e);
  const s = sid ? m.allSessions.find((x) => x && x.session === sid) : null;
  const doing = s && s.doing && s.doing !== NR ? s.doing : e.title && e.title !== NR ? e.title : NR;
  const long = longWords(doing, `doing ${e.id}`, m.long);
  const from = s && typeof s.started_from === 'string' && s.started_from !== NR ? s.started_from : null;
  return [n('a', { class: 't', href: sid ? pageHref(m.project, { sheet: { kind: 'sessions', id: sid } }) : pageHref(m.project, { sheet: { kind: 'event', id: e.id } }) },
    s ? (sessionNameOf(s) !== NR ? s.name : sessionTagOf(s, m.tz)) : titleOf(e)),
  n('p', { ...long.attrs, class: `sl${long.attrs.class ? ` ${long.attrs.class}` : ''}` }, n('b', {}, PAGE_WORDS.setOut), ' ', doing), long.more,
  from ? n('p', { class: 'sl' }, `Started from ${from}`) : null,
  silentWords(s, m) ? n('p', { class: 'sl' }, `Last recorded work: ${clockWords(s.last_work_at, m.now, m.tz)}`) : null,
  sid ? n('p', { class: 'sid' }, code(sid)) : null];
}

/** S-036 AC1: the word of a session with no end and no work recorded for a day, or null. */
const silentWords = (s, m) => { const st = s ? sessionState(s, m.now) : null; return st && st.state === 'other' ? st.word : null; };

/** The page's read state above the list (ProjectStates): being read, or can't read with what that means. */
function stateNode(m) {
  return [readStateNode(m), m.mapless ? putRightNode(m) : null];
}
function readStateNode(m) {
  // what is being read is said in the map card's row (S-031 AC6); here only on a page with no map
  const said = m.mapless ? checkingNode(m) : null;
  if (m.state === 'cant' && m.asOf) return [said, cantNode(m)];
  if (said) return said;
  // ProjectStates' line, for a page that keeps no list: said once, with no being-read dot
  if (m.noList && m.state !== 'cant' && m.state !== 'error') return n('p', { class: 'tl-pstate', 'data-k': 'tl-page-nolist' }, `The desk keeps no list of ${noListName(m)}’s events.`);
  // a greyed ready-made list says in the card's row that its pull requests can't be read, so not here as well
  if (m.state !== 'cant' && m.state !== 'error') return m.asOf ? null : pullsCantNode(m);
  return cantNode(m);
}

/**
 * S-038 AC4: how many checked steps the full check put right, under the line at the map card's foot, so it is in sight wherever the list
 * stands; above the list on a page with no map. The element is there from the first drawing, empty: a screen reader says only the words
 * that come into a status it already holds. Null on a page that keeps no list.
 */
function putRightNode(m) {
  if (m.noList) return null;
  const said = m.putRight && !m.asOf && m.state !== 'cant' && m.state !== 'error';
  return n('p', { class: 'tl-pstate tl-put', role: 'status', 'data-k': 'tl-put-right' }, said ? PAGE_WORDS.putRight(m.putRight) : null);
}
/** The map card with that line, right after the row at its foot. */
function withPutRight(card, m) {
  const line = putRightNode(m);
  const at = card.children.findIndex((x) => x.attrs && /^tl-mrow\b/.test(x.attrs.class)) + 1 || card.children.length;
  if (line) card.children.splice(at, 0, line);
  return card;
}

/**
 * The one line that says the page is being read, or null: a ready-made list's own time while it is greyed (S-027 AC2, AC9),
 * else "Checking <project>…", with how long every record can take once the desk reads them one by one (AC5); and how the
 * connection stands where nothing comes (AC3), in place of "checking for anything newer" (S-031 AC6).
 */
/** The day a set's new records begin with, in full ("6 December"): the job counts whole days of UTC (tools/ready-cut.mjs). */
const longDay = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
function checkingNode(m) {
  // no list to draw, and nothing to read one with, beside the summary's word on the desk's own read (S-032 AC6)
  const cut = m.state === 'cant' && !m.asOf && !m.parts.main && m.readsAll && m.net === 'offline';
  if (!m.asOf && !cut && !(m.state === 'checking' && m.line)) return null;
  // a read that failed says so itself, in the summary's line (L-0195); but why a ready-made list stays grey, and no connection, first
  if (m.state === 'cant' && !cut && !m.asOf.cant && !m.pullsFailed && m.net !== 'offline') return null;
  const net = m.net === 'offline' ? PAGE_WORDS.offline : m.net === 'slow' ? PAGE_WORDS.slow : null;
  let said;
  if (m.asOf) {
    const as = `As of ${clockWords(m.asOf.at, m.now, m.tz)}`;
    said = m.asOf.cant ? `${as}${PAGE_WORDS.cantWithdrawn}` : m.pullsFailed ? `${as}. ${cantPullsWords(m)}, so it stays grey.` : m.early ? `${PAGE_WORDS.newestChecked[0]} ${longDay(m.early.from)}. ${PAGE_WORDS.newestChecked[1]}${net ? ` ${net}` : ''}` : net ? `${as}. ${net}` : `${as}${PAGE_WORDS.checkingAsOf}`;
  } else if (cut) said = PAGE_WORDS.offline;
  else {
    const long = m.readsAll ? ` ${PAGE_WORDS.everyRecord} ${m.name === 'Service-Desk' ? PAGE_WORDS.halfHour : PAGE_WORDS.fiveMinutes}` : '';
    said = `Checking ${m.name}…${long}${net ? `${long ? '.' : ''} ${net}` : ''}`;
  }
  return n('p', { class: 'tl-checking', 'data-k': 'tl-page-checking' }, n('i', { class: 'd', 'aria-hidden': 'true' }), n('span', {}, said));
}

function cantNode(m) {
  const shown = m.state === 'error';
  const since = cantSinceOf(m);
  return n('section', { class: 'tl-npcant', 'data-k': 'tl-page-cant' },
    n('p', { class: 'hr' }, n('i', { class: 'd', 'aria-hidden': 'true' }), shown ? HOME_WORDS.cantShow : since ? `Can’t read since ${since}` : 'Can’t read'),
    n('p', { class: 's' }, `So nothing from ${m.name}${since ? ` after ${since}` : ''} shows, even something that waits on you. What waits on you there: ${shown ? HOME_WORDS.unknownShow : HOME_WORDS.unknown}.`),
    n('div', { class: 'tl-npacts' },
      n('button', { type: 'button', class: 'tl-npbtn main', 'data-again': m.project }, HOME_WORDS.tryAgain),
      n('a', { class: 'tl-npbtn', href: m.url, target: '_blank', rel: 'noopener' }, HOME_WORDS.github)));
}

const cantPullsWords = (m) => `Can’t read ${m.name}’s pull requests${typeof m.pullsFailed === 'string' ? ` since ${clockWords(m.pullsFailed, m.now, m.tz)}` : ''}`;

/** AC16's can't-read state for one part of the list, its pull requests: one line, the list as last read under it (S-020:553). */
function pullsCantNode(m) {
  if (!m.pullsFailed) return null;
  return n('p', { class: 'tl-pstate', 'data-k': 'tl-page-pulls-cant' }, `${cantPullsWords(m)}, so some may not show here.`);
}

/** HandoverFlag as the session's own record raises it (J16's `handover_needed`), with the reason the record gives (AC51). */
const flagged = (s) => s.handover_needed === true || Boolean(s.handover_needed && typeof s.handover_needed === 'object' && s.handover_needed.reason);
const flagNode = (s) => (flagged(s) ? n('span', { class: 'tl-flag' }, PAGE_WORDS.handover, s.handover_needed.reason ? `: ${s.handover_needed.reason}` : null) : null);

/** At work now (AtWork; AC49, J15): who is at work here and on what, opening the project's sessions. */
function atWorkNode(m) {
  const w = atWorkWords(m);
  const lines = [];
  for (const s of m.openSessions) {
    lines.push(n('p', { class: 'who' }, n('b', {}, sessionName(s, m)), ` · since ${clockWords(s.started_at, m.now, m.tz)}`,
      flagNode(s)));
    if (s.doing && s.doing !== NR) lines.push(n('p', { class: 'sl' }, n('b', {}, PAGE_WORDS.setOut), ' ', s.doing));
  }
  for (const r of m.atWork.runs) {
    lines.push(n('p', { class: 'run' }, n('b', {}, r.workflow), ` · ${runWords[r.status] || r.status} since ${clockWords(r.since, m.now, m.tz)}`));
  }
  const newest = m.openSessions.length ? m.sessions[0] : lastSession(m); // the one the row names
  // AC5: with no session and every run held for an approval that is the owner's, nothing moves: amber and still
  const held = !m.openSessions.length && m.atWork.runs.length > 0 && m.atWork.runs.every((r) => r.status === 'waiting') && projectConfigOf(m.project).deploysNeedOwner === true;
  const body = [n('i', { class: `d${held ? ' held' : w.idle ? ' idle' : w.reading ? ' reading' : w.unknown ? ' unknown' : ''}`, 'aria-hidden': 'true' }),
    n('span', { class: 't' }, n('b', {}, w.title), n('small', {}, w.sub), lines)];
  return newest
    ? n('a', { class: 'tl-work', 'data-k': 'tl-at-work', href: pageHref(m.project, { sheet: { kind: 'sessions', id: newest.session } }) }, body)
    : n('div', { class: 'tl-work', 'data-k': 'tl-at-work' }, body);
}

/**
 * SessionList's words with no session placed here: why none is listed (the sessions' lines read do not record their
 * project, or name others), then the sessions the list's commits name, or none in the records read. Round 2 (Design,
 * pack item 19): said plainly, in the glossary's words; the commit's maker is named as such, never "a session of" it.
 */
function sessionsNone(m) {
  const t = trailerSessions(m);
  if (!t.count) return `${PAGE_WORDS.noSessionEver}.`;
  const read = list(m.allSessions).filter((s) => s && s.session);
  const unsaid = read.filter((s) => !Array.isArray(s.projects) || !s.projects.length).length;
  const why = !read.length ? `No AI session’s lines are read for ${m.name}, so none is listed here.`
    : unsaid === read.length ? (read.length === 1 ? `One AI session’s lines are read, but they do not record which project it worked on, so it is not listed here.`
      : `${read.length} AI sessions’ lines are read, but none of them records which project it worked on, so none is listed here.`)
      : `No AI session’s lines name ${m.name} as a project it worked on, so none is listed here.`;
  if (!t.last) return `${why} The list’s events name ${plural(t.count, 'AI session', 'AI sessions')}.`;
  return `${why} The list’s commits name ${plural(t.count, 'AI session', 'AI sessions')}; the newest of their commits is by ${t.last.who}, ${clockWords(t.last.at, m.now, m.tz)}.`;
}

/** SessionList: the project's sessions, newest first, the pipeline's state and last step, and Handover needed (AC49, AC51). */
export function sessionsNode(m, on = null) {
  const top = [n('a', { class: 'tl-sheet-close', href: pageHref(m.project), 'aria-label': 'Close' }, icon('close')),
    n('p', { class: 'kd' }, PAGE_WORDS.sessionsHead),
    n('h2', {}, `${m.name}’s AI sessions`)];
  const sheet = (...body) => n('section', { class: 'tl-sheet', role: 'dialog', 'aria-label': PAGE_WORDS.sessionsHead, 'data-k': 'tl-sessions' }, top, body);
  if (m.noList) return sheet(n('p', { class: 'by' }, `${noRunsWords(m)}.`));
  const k = m.openSessions.length;
  const checking = `Checking ${m.name}…`;
  const rows = m.sessions.map((s) => {
    const at = m.openSessions.includes(s);
    return n('li', { class: `tl-ses${s.session === on ? ' on' : ''}`, 'data-session': s.session, 'aria-current': s.session === on ? 'true' : null },
      n('p', { class: 'st' }, n('i', { class: `d${at ? '' : ' idle'}`, 'aria-hidden': 'true' }),
        at ? `At work since ${clockWords(s.started_at, m.now, m.tz)}` : s.ended_at && m.parts.sessions ? `Ended ${clockWords(s.ended_at, m.now, m.tz)}`
          : silentWords(s, m) && m.parts.sessions ? `${silentWords(s, m)} · last recorded work ${clockWords(s.last_work_at, m.now, m.tz)}` : `Began ${clockWords(s.started_at, m.now, m.tz)}`),
      n('p', { class: 'nm' }, n('b', {}, sessionName(s, m)), ' · ', s.role && s.role !== NR ? s.role : NR,
        flagNode(s)),
      n('p', { class: 'sl' }, n('b', {}, PAGE_WORDS.setOut), ' ', s.doing && s.doing !== NR ? s.doing : NR),
      n('p', { class: 'code' }, s.session));
  });
  const runs = m.atWork.runs;
  const pipe = m.atWork.pipeline === 'unknown' ? `Unknown while the desk can’t read ${m.name}.`
    : !m.parts.runs ? checking
    : runs.length ? runs.map((r) => `${r.workflow}: ${runWords[r.status] || r.status} since ${clockWords(r.since, m.now, m.tz)}`).join('; ') + '. It runs on GitHub on its own: a log, not a conversation.'
      : 'No run is queued, in progress or waiting on GitHub. It runs on GitHub on its own: a log, not a conversation.';
  const ended = m.sessions.filter((s) => s.ended_at != null && flagged(s));
  const hand = !m.parts.sessions ? checking : ended.length ? `${plural(ended.length, 'session here has', 'sessions here have')} ended with work open: starting the next one waits on you.`
    : 'No session here has ended with work open on record.';
  const asOf = m.read && m.read.ok ? clockWords(m.read.ok, m.now, m.tz) : null;
  return sheet(
    n('p', { class: 'by' }, !m.parts.sessions ? (cantCheck(m) ? `${PAGE_WORDS.cantSessions}.` : checking) : `${k ? `${k} at work now` : 'None at work here now'} · newest first${asOf ? ` · as of ${asOf}` : ''}. Each is a Claude conversation.`),
    // the sessions unread: said once, in the line above (Reviewer 11), not again for the list or the handovers
    rows.length ? n('ol', { class: 'tl-ses-list' }, rows) : m.parts.sessions && !m.head ? n('p', { class: 'by' }, sessionsNone(m)) : null,
    m.head ? restNode(m) : null,
    n('h3', {}, PAGE_WORDS.pipeline), n('p', { class: 'pipe' }, pipe),
    m.parts.sessions ? [n('h3', {}, PAGE_WORDS.handover), n('p', { class: 'pipe' }, hand)] : null);
}

/** A project's page inside the shell's frame. `banners` are the shell's (every page's), drawn under the top row. */
export function pageNode(m, banners = []) {
  const nowW = nowWords(m);
  const hidden = m.window.hidden.length;
  // the map card first: where the map can't be drawn, the list under it is drawn with no filter (S-031 AC8)
  const ah = aheadNode(m);
  m.aheadModel = ah.model;
  const card = mapCardNode(m);
  const items = [projectLineNode(m)];
  // MapFilter v41: nothing open matches the cut: one line says so and where the rows are, at the head of the list (v56
  // puts it first, before every row), so on every project it comes before the new count (piece 15, N7-1)
  if (m.mm && m.mm.filtering && !anyKeptDrawn(m)) {
    const said = [m.mm.state.cut !== 'all' ? m.mm.cutName : null, m.mm.state.off.size ? plural(m.mm.state.off.size, 'branch hidden', 'branches hidden') : null].filter(Boolean).join(' · ');
    items.push(n('p', { class: 'tl-mempty', 'data-k': 'tl-map-empty' }, `Nothing open matches “${said}”. ${emptyWhere(m)}`));
  }
  if (hidden || m.more) {
    items.push(n('button', { type: 'button', class: 'tl-earlier', 'data-earlier': m.project, 'data-hidden': hidden ? 'yes' : 'no', 'data-shown': String(m.shown), 'data-around': m.around,
      'data-k': 'tl-earlier', 'aria-label': hidden && !m.head ? `${earlierWords(m)}: ${PAGE_WORDS.earlier}` : PAGE_WORDS.earlier },
      icon('up'), n('span', {}, earlierWords(m))));
  }
  // J14: with no current phase's heading drawn open on the page (a project with no plan, or a cut that leaves that phase
  // empty, which levelNode then does not draw), NewMark's count heads the list on a line of its own
  if (!m.tree.some((r) => r.item === 'phase' && m.phase && String(m.phase.number) === r.number && m.isOpen(r.number) && matchOf(r, m).any)) items.push(newCountNode(m.bell, m.project));
  items.push(...rowsNodes(m.tree, m.head && m.head.gaps[''], m, 'project').flat());
  // J13, AC11: the list drawn around an event an address names: the events after it load a page at a time from here
  if (m.window.later.length) {
    items.push(n('button', { type: 'button', class: 'tl-earlier later', 'data-later': m.project, 'data-k': 'tl-later', 'aria-label': m.head ? PAGE_WORDS.later : `${laterWords(m)}: ${PAGE_WORDS.later}` },
      icon('down'), n('span', {}, laterWords(m))));
  }
  items.push(noRowNode(m)); // right above Now, so it is in view where the page opens
  // Now: a hairline line, the blue dot and "Now · <time>" in blue, then the read line (timeline-v56-craft.html:3183-3185).
  // S-025 AC6: on a first open, while any part is unread, the list draws no row: it ends "Checking for anything newer…"
  // (the page's read state above it says "Checking <project>…" once)
  if (!m.parts.main) {
    items.push(n('p', { class: 'tl-checking tl-list-checking', 'data-row': 'checking', 'data-k': 'tl-list-checking' }, n('i', { class: cantCheck(m) ? 'dot' : 'spin', 'aria-hidden': 'true' }), cantCheck(m) ? PAGE_WORDS.cantNewer : PAGE_WORDS.checkingNewer));
  } else {
    items.push(n('div', { class: `tl-now${m.state === 'cant' ? ' bad' : ''}`, 'data-row': 'now', 'data-k': 'tl-now' },
      nowReading(m) && !cantCheck(m) ? n('i', { class: 'spin', 'aria-hidden': 'true' }) : n('i', { class: 'dot', 'aria-hidden': 'true' }),
      n('b', {}, nowW.title), n('span', { class: 's' }, nowW.sub)));
  }
  items.push(atWorkNode(m));
  items.push(ah.node);
  // the timeline's key (AC4), last on the page, so what is planned next follows Now (S-041 AC1); no row, so the pointer
  // never takes it (timeline.js crossed); a page that keeps no list has none
  if (!m.noList) items.push(keyNode(keyWords(m.checks, m.checksState, m)));
  const ov = overlayOf(m);
  const sheet = ov ? ov.node : null;
  // the floating band (BranchMap, MapFold: "still floating, with the top row"): the top row and the map card
  // with the map open its card reaches the page's top, under the row; else the row stands on a strip of the page's ground (S-031 AC3)
  const full = card && !card.attrs.class.includes(' folded');
  const band = n('div', { class: `tl-band${full ? ' full' : card ? ' slim' : ''}`, 'data-k': 'tl-band' }, pillsNode(m), foldBarNode(m, m.foldBar), card);
  // `asread`: the desk could not read the project, so the plan below Now claims nothing newer than its last read (AC7)
  return n('div', { class: `tl-pp${m.line || m.asOf ? ' reading' : ''}${m.state === 'cant' || m.state === 'error' ? ' asread' : ''}`, 'data-k': 'tl-page', 'data-project': m.project, 'data-head': m.head ? 'yes' : null },
    // ProjectSummary's line (AC52): once the project is read, in the map card (tl-map.js `summaryShown`), in its own slot
    // under the top row only where no card is drawn
    band, card ? null : summaryShown(m) ? summaryNode(m) : null, banners, stateNode(m),
    n('div', { class: 'tl-list', 'data-k': 'tl-list' }, items), uncheckedNode(m),
    n('i', { class: 'tl-centre', 'aria-hidden': 'true' }),
    sheet ? [n('a', { class: 'tl-scrim', href: m.closeTo || pageHref(m.project), 'aria-label': 'Close the sheet', tabindex: '-1' }), sheet] : null);
}

/**
 * The map card of the page's model; with `look`, the map of that phase (its number, or null for the project's own). Null
 * for a page with no map. A map that can't be drawn leaves its place saying so, as tall as the last one (S-031 AC8).
 */
export function mapCardNode(m, look) {
  if (m.mapless) return null; // the portfolio's page has its map card once it has steps (S-036 AC7)
  return withPutRight(cardNode(m, look), m);
}
function cardNode(m, look) {
  const v = m.view.map && typeof m.view.map === 'object' ? m.view.map : (m.view.map = {});
  const said = checkingNode(m);
  if (m.mm) {
    try {
      if (look !== undefined) m.mm = m.mm.at(look);
      const at = m.target ? (m.events.find((e) => e.id === m.target) || {}).number : null;
      const node = mapNode(m, m.mm, cutCounts(m.mm, m.lpRows), typeof at === 'string' ? at : null, m.aheadModel || null, said);
      v.dropped = false;
      if (m.parts.main) v.drawn = { h: m.mm.base.h, down: downOf(m.mm.base) };
      return node;
    } catch (err) {
      m.mm = null;
      m.mapFailed = true;
      mapFault(err, m.view);
    }
  }
  return brokenCard(`${PAGE_WORDS.cantMap}${v.dropped ? ` ${PAGE_WORDS.filterOff}` : ''}`, said || (summaryShown(m) ? summaryNode(m) : null), v.folded === true ? null : v.drawn || null);
}

// ---------- a step that no longer waits on the owner (J13's "a step no longer waiting → its sheet as done", AC24, AC48) ----------
// A notice, a kept place or a link can open a step's address after the step left the list of what waits. Its sheet then
// says so from the records alone, with its record: "Answered" where its answer is on main (an answer record under
// decisions/, or a v2.5 project's owner answer under reviews/), GitHub's own word for a pull request or a deploy, and
// otherwise "No longer on the list". A step no record the desk has read holds has no sheet: the address opens the project
// with AC48's one line (tl-address.js `hasSheet`, answered here by `hasStep`).
export const STEP_KINDS = ['card', 'question', 'gate', 'pull request', 'deploy', 'hold', 'merge', 'missing card'];
export const DONE_WORDS = {
  answered: 'Answered',
  gone: 'No longer on the list',
  answeredLine: 'This is answered, so it no longer waits on you.',
  goneLine: 'It is no longer on the list of what waits on you.',
  noAnswer: 'No answer to it is on record.',
  answer: 'The answer on record',
  unread: 'The desk has not read the answer’s own words yet. Open on GitHub shows them.',
};
/** What `stepOf` gives while a part it needs is not read yet: neither found nor missing. */
export const UNREAD = 'unread';

/** The kind a J4 id is of, from the id's own form (J4), or null where no form fits. */
function kindOfId(id) {
  if (/^question:./.test(id)) return 'question';
  if (/^pr:\d+$/.test(id)) return 'pull request';
  if (/^deploy:\d+\//.test(id)) return 'deploy';
  if (/^status:./.test(id)) return 'missing card';
  const path = `queue/${id}.md`;
  if (HOLD_RE.test(path)) return 'hold';
  if (parseMergeCardPath(path)) return 'merge';
  const c = parseCardPath(path);
  return c ? (GATE_KINDS.includes(c.gate) ? 'gate' : 'card') : null;
}

// ---------- the question, as its answer record puts it ----------
// how a record names where its question is filed, or that none was: not the question's own words
const NO_QUESTION = /^(?:questions\/|none\b|reviews\/|put (?:in|to)\b)/i;
/** The words between `open` and the quote mark that closes it, inner quotations and escaped marks kept, or null where none closes it. */
function quotedWords(s) {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\') { i += 1; continue; }
    if (!/["“”]/.test(s[i])) continue;
    const opens = s[i] === '“' || (s[i] === '"' && (i === 0 || (/[\s([—]/.test(s[i - 1]) && /\S/.test(s[i + 1] || ' '))));
    depth += opens ? 1 : -1;
    if (depth === 0) return s.slice(1, i).replace(/\\(["\\])/g, '$1').trim();
  }
  return null;
}
/** One question's words from what follows its key: quoted, or plain up to its last question mark. */
function askedWords(s) {
  const t = s.replace(/\s+/g, ' ').trim();
  const q = /^["“]/.test(t) ? quotedWords(t) : null;
  if (q) return q;
  const plain = t.replace(/^["“]/, '').replace(/([?.:])\s\((?:questions|decisions|reviews)\/.*$/, '$1').trim();
  const at = plain.lastIndexOf('?');
  return (at > 0 ? plain.slice(0, at + 1) : plain) || null;
}
/**
 * The question an answer record says was put to the owner, whole, or null where the record quotes none. The forms on
 * record: "Question, as put: …" and "Question (asked …): …", quoted or plain, over one line or several; "Questions …:"
 * with a numbered list, each item's question; and "Put as: …" or "as put …: …" further down.
 */
export function questionPut(text) {
  const t = String(text || '').replace(/\r\n?/g, '\n');
  // a key's words run to a blank line, the next key or the choices under it
  const para = (from) => t.slice(from).split(/\n(?=\s*\n|[A-Z][\w ,()-]{0,40}:|#|\s*[-*]?\s*(?:\*\*)?[A-Z][.:)] )/)[0];
  for (const m of t.matchAll(/^Question(s?)\b[^:\n]*?(?:\([^\n]*?\)[^:\n]*)?:[ \t]*/gm)) {
    const from = m.index + m[0].length;
    const rest = para(from);
    if (NO_QUESTION.test(rest.trim())) continue;
    const items = [...t.slice(from).split(/\n\s*\n(?!\s*(?:\d+\.|- ))|\n#/)[0].matchAll(/^ {0,2}(?:\d+\.|-)[ \t]+([\s\S]*?)(?=\n {0,2}(?:\d+\.|-)[ \t]|$(?![\s\S]))/gm)]
      .map((x) => (/["“]/.test(x[1][0]) ? askedWords(x[1]) : (/^[^?]*\?/.exec(x[1].replace(/\s+/g, ' ')) || [])[0])).filter(Boolean);
    if (!rest.trim() || m[1] || /^\s*1\. /.test(rest)) {
      if (items.length) return items.join(' ');
      if (!rest.trim()) continue;
    }
    const w = askedWords(rest);
    if (w) return w;
  }
  const later = /(?:^|[\s(])(?:[Tt]he question, as put|[Aa]s put(?: [^:"“\n]{0,60})?|Put as|Asked by the question tool|Asked in chat):\s*(?=["“])/m.exec(t);
  return later ? askedWords(para(later.index + later[0].length)) : null;
}

/** The record that answers a step, among the paths read, or null: J4's own rules for what takes a card or a question off the list. */
function answerPathOf(kind, id, paths) {
  if (kind === 'card' || kind === 'gate') {
    const p = parseCardPath(`queue/${id}.md`).answerPath;
    return paths.has(p) ? p : null;
  }
  if (kind !== 'question') return null;
  const name = id.replace(/^question:/, '');
  const p = `decisions/questions/${name}.md`;
  if (paths.has(p)) return p;
  const q = /^Q-(\d+)-/.exec(name);
  if (!q || [...paths].some((x) => x.startsWith('decisions/'))) return null;
  return [...paths].find((x) => { const m = /^reviews\/[^/]+\/_owner-answer-q(\d+)\.md$/.exec(x); return m && Number(m[1]) === Number(q[1]); }) || null;
}

/**
 * What the records read hold of a step: { kind, id, name, title, answer (its answer record's path), own (its own record's
 * path), event (the event of its pull request, its run or its answer), records (rows) }; null where none holds it; UNREAD
 * while the events are not read and only they could tell. `ctx` { project, paths (Set, the files on main), files (their
 * texts as read), events (null while unread) }.
 */
export function stepOf(sheetKind, id, ctx) {
  const kind = kindOfId(id);
  if (!kind || (sheetKind !== 'wait' && sheetKind !== kind)) return null;
  const files = ctx.files || {};
  const textOf = (p) => (p && typeof files[p] === 'string' ? files[p] : null);
  const events = list(ctx.events);
  const eventAt = (re) => events.find((e) => e.project === ctx.project && re.test(String(e.source))) || null;
  if (kind === 'pull request' || kind === 'deploy') {
    const num = /^(?:pr|deploy):(\d+)/.exec(id)[1];
    const e = eventAt(new RegExp(kind === 'deploy' ? `/actions/runs/${num}(?:/|$)` : `/pull/${num}$`));
    if (!e) return ctx.events == null ? UNREAD : null;
    return { kind, id, name: kindWord({ kind }), title: titleOf(e), answer: null, own: null, event: e, records: recordsOf(e) };
  }
  const answer = answerPathOf(kind, id, ctx.paths);
  const ownPath = recordPathOf({ kind, id });
  const own = ctx.paths.has(ownPath) ? ownPath : null;
  if (!answer && !own) return null;
  const at = (p) => (p ? events.find((e) => { const r = e.project === ctx.project ? refOf(e.project, e.source) : null; return r && r.path === p; }) || null : null);
  const card = parseCardPath(`queue/${id}.md`);
  const merge = parseMergeCardPath(`queue/${id}.md`);
  const name = card ? GATE_NAMES[card.gate] || kindWord({ kind }) : merge ? (merge.step === 'conflict' ? 'Merge conflict' : 'Merge by hand')
    : kind === 'hold' ? 'Hold card' : kind === 'missing card' ? 'Card file not found' : kindWord({ kind });
  // its title: its own record's where that is still on main, else the question as its answer quotes it, else its name
  const text = textOf(own);
  const quoted = questionPut(textOf(answer));
  const asked = text != null && kind === 'question' ? parseQuestion(text, id) : null;
  const title = (asked && asked.titleFromFile && asked.title)
    || (text != null && card && parseCard(text).title) || quoted || (card ? `${name} ${card.n}` : name);
  const row = (p) => ({ title: fileWords(p), file: p, opens: readerAddress(ctx.project, p), note: null });
  return { kind, id, name, title, answer, own, event: at(answer), records: [answer, own].filter(Boolean).map(row) };
}

/** Whether the records read hold a step, for tl-address.js `hasSheet`: true, false, or null while they cannot tell. */
export function hasStep(sheetKind, id, ctx) {
  if (sheetKind !== 'wait' && !STEP_KINDS.includes(sheetKind)) return null;
  if (sheetKind === 'wait' && /^handover:/.test(id)) return null; // AC59's handovers are not on the list yet (M8)
  const s = stepOf(sheetKind, id, ctx);
  return s === UNREAD ? null : s !== null;
}

/** The answer record's own first line, without its key and its code marks, or null. */
function answerWords(text) {
  const m = /^(?:Ruling|Decision):[ \t]*(\S.*?)\s*$/m.exec(String(text || '').replace(/\r\n?/g, '\n'));
  return m ? m[1].replace(/`/g, '') : null;
}

/**
 * The sheet of a step that no longer waits: `ctx` { now, tz, closeHref, files, project, asOf (the time of the desk's last
 * good read, where it cannot read the project now) }. Returns { node, records, places }.
 */
export function doneSheet(step, ctx) {
  const tz = ctx.tz || TZ;
  const e = step.event;
  const github = step.kind === 'pull request' || step.kind === 'deploy';
  const word = step.answer ? DONE_WORDS.answered : DONE_WORDS.gone;
  const asOf = ctx.asOf ? ` That is as the desk last read it, ${clockWords(ctx.asOf, ctx.now, tz)}.` : '';
  const line = step.answer ? DONE_WORDS.answeredLine
    : `${DONE_WORDS.goneLine}${step.kind === 'pull request' && e.state_word === 'Merged' ? ' It is merged.' : ''}${['question', 'card', 'gate'].includes(step.kind) ? ` ${DONE_WORDS.noAnswer}` : ''}${asOf}`;
  const t = step.answer && e ? Date.parse(e.occurred_at !== NR ? e.occurred_at : e.recorded_at) : NaN;
  const words = step.answer ? answerWords(ctx.files && ctx.files[step.answer]) : null;
  const path = step.answer || step.own;
  const gh = github ? e.source : `https://github.com/${ctx.project}/blob/main/${path.split('/').map(encodeURIComponent).join('/')}`;
  const what = kindWhat(step.kind, step.name);
  const you = step.answer && e ? ownerMark(e) : null;
  const quote = step.answer && e ? ownerWordsOf(e, ctx.files) : null;
  const long = longWords(step.title, `step ${step.id}`, ctx.long);
  const node = sheetFrame(`${step.name}: ${word}`, ctx.closeHref, [
    n('p', { class: 'kd' }, kindIcon(step.kind, step.name), step.name, ' ', code(step.id)),
    what ? n('p', { class: 'kl' }, what) : null,
    n('h2', long.attrs, long.words),
    long.more,
    n('p', { class: 'by', 'data-k': 'tl-done-state' }, n('span', { class: `tl-state ${step.answer ? 'ok' : 'q'}` }, word), Number.isFinite(t) ? ` ${clockWords(t, ctx.now, tz)}` : null, you ? [' ', ownerMarkNode(you)] : null),
    n('p', { class: 'oc' }, line),
    words ? n('p', { class: 'ln' }, n('b', {}, `${DONE_WORDS.answer}:`), ' ', words)
      : step.answer && typeof (ctx.files && ctx.files[step.answer]) !== 'string' ? n('p', { class: 'ln', 'data-k': 'tl-done-unread' }, DONE_WORDS.unread) : null,
    quote ? ownerWordsNode(quote) : null,
    n('p', { class: 'acts' }, n('a', { class: 'tl-ink', href: gh, target: '_blank', rel: 'noopener', 'data-k': 'tl-open-github' }, SHEET_WORDS.openGitHub)),
    recordRows(step.records, SHEET_WORDS.records, step.name, e ? recordedBy(e) : null),
  ], 'tl-done-sheet');
  return { node, records: step.records, places: {} };
}
