// A project's map card (S-020 AC9's map card: MapCard, ProjectSummary's line, the BranchMap with MilestoneSelect, MapFilter
// with BranchToggle, MapFold; AC12's "selecting a milestone outlines it on the map without filtering the list", MapFilter's
// cuts and BranchToggle's branches the only filters; FixedCentre's station on the map; J3's order). Drawn from the frozen
// design (docs/design/library/components/: MapCard, ProjectSummary, BranchMap, MilestoneSelect, MapFilter, BranchToggle,
// MapFold, FixedCentre; docs/design/mockups/timeline-v56-craft.html), v56 only: the list drives the map, and the map never
// drives the list (decisions/questions/P-005-map-leads-v57.md).
//
// Two halves:
//  - pure (mapBase, mapState, mapModel, cutOf, mapNode): what the card draws, as plain nodes ({ tag, attrs,
//    children }), from the page's list as tl-page.js builds it, the owner's choices in this opening (`view.map`) and
//    what waits on the owner. No DOM, no clock: the moment is handed in. The stations, lanes and sizes are worked out
//    once for each list built (S-025 AC5): a minute's drawing takes them from here.
//  - on the page (centreY, installMap): the window over the rows in view, the pan that keeps it centred, the stations in
//    view drawn as icons, the ring round the step read (S-049), and the taps (a cut, a branch switch, the fold handle, the
//    chip's cross, a milestone opened in the list). It reads the page; it never changes the list's rows itself: a choice
//    is kept in the opening's view and the page drawn again.
//
// Where the design draws something no record holds, nothing is drawn rather than an example: the gate lines and their
// captions, the words under main and in the window (no record yet places a gate on a phase's map, and the merge words
// are the list's own). ProjectSummary's line is piece 14's (AC52; tl-ahead.js `summaryLine`, drawn as its row,
// `summaryNode`, which opens About this project): the card carries it in the row at its foot once the project is read;
// while it is being read, ProjectStates' words stand in its place (S-031 AC6), and where it can't be read, its block above
// the list says so once (S-025 AC6).
//
// S-031 AC4: the card is glass from the page's top edge, under the buttons. So every line and mark lies on a casing: its own
// shape, a little wider, in the card's solid colour, in a drawing of its own just under the map's (`casingSvg`).

import { kindIcon, kindWord, titleOf as stepTitle } from './tl-sheets.js';
import { summaryLine, summaryNode } from './tl-ahead.js';
import { planFrame, shortNames } from './tl-planmap.js';
import { toHtml } from './tl-shell.js';

export const NR = 'not recorded';
const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];

export const MAP_WORDS = {
  filter: 'Filter the map and the list',
  panelHead: 'Show on the map and in the list',
  panelNote: 'What is left out is hidden from the list and faint on the map; the pointer and the ring carry on.',
  branches: 'Branches',
  showAll: 'Show all',
  main: 'Main',
  mainWhat: 'where merged work lands',
  listAll: (k) => `List all ${k} branches`,
  // S-030, the owner's answer 1: the pull requests that feed no milestone are on no phase's map
  noMilestone: (k) => (k === 1 ? '1 more pull request belongs to no milestone. Its rows are in the list.' : `${k} more pull requests belong to no milestone. Their rows are in the list.`),
  branchNote: 'A branch is a separate line of work; once merged, it joins main. Switching one off hides it on the map and in the list.',
  fold: 'Show or hide the map',
  clearSel: 'Clear the selected milestone',
  mainLabel: 'main',
  missing: 'Some steps here are still loading…', // S-032 AC3, where the map's lines break
  noDot: 'Not on this map', // S-049 AC1, at a step with no dot
};

/** MapFilter's six cuts (v44's plain words), in the panel's order. */
export const CUTS = Object.freeze([
  ['all', 'Everything'], ['you', 'Your decisions'], ['turn', 'Big moments'],
  ['review', 'Reviews and checks'], ['research', 'Research'], ['main', 'Only what was merged'],
]);
// all six drawn, "Research" among them: the owner corrected AC56's check to the whole word (decisions/questions/P-005-research-cut.md)
export const DRAWN_CUTS = CUTS;
const CUT_NAME = new Map(DRAWN_CUTS);

// the map's measures (BranchMap: 30 between events, 26 at each end; MilestoneSelect: lanes 40 apart; v56: one lane keeps
// main 64 below it)
const BEND = 16; // how far a lane's curve up from main, or down to it, runs along the map
// `gap`: how wide a break is, where marks are missing (S-032 AC3)
export const MAP_SIZES = Object.freeze({ dx: 30, pad: 26, lane: 40, oneLane: 64, top: 48, below: 30, gap: 30 });
// S-031 AC4: the foot of the top row of buttons, from the card's top; and how much lower a map of three rows of lanes or
// fewer starts, so that none of them is ever behind the buttons
export const ROW_EDGE = 52;
const LOWER = 28;
/** How far under the card's top a map starts: 0 where its tallest phase has four rows of lanes or more. */
export const downOf = (base) => (base.ym >= MAP_SIZES.top + 4 * MAP_SIZES.lane ? 0 : LOWER);
// a lane name's width, as drawn (600 11px; the digits and letters average under 6.6 px), before the page measures it
export const nameWidth = (text) => Math.ceil(String(text).length * 6.6) + 4;

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
const list = (v) => (Array.isArray(v) ? v : []);
const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const partsOf = (num) => (typeof num === 'string' && /^\d+(\.\d+)*$/.test(num) ? num.split('.').map(Number) : null);
const titleOf = (e) => (e.plain_title && e.plain_title !== NR ? e.plain_title : e.title || NR);
const prOf = (url) => { const m = /\/pull\/(\d+)(?:$|[/?#])/.exec(String(url || '')); return m ? Number(m[1]) : null; };
const BAD = new Set(['failed', 'stopped']);
const SESSION_ITEMS = new Set(['session start', 'handover']);

const ICONS = {
  funnel: 'M204,136a12,12,0,0,1-12,12H64a12,12,0,0,1,0-24H192A12,12,0,0,1,204,136Zm28-60H24a12,12,0,0,0,0,24H232a12,12,0,0,0,0-24Zm-80,96H104a12,12,0,0,0,0,24h48a12,12,0,0,0,0-24Z',
  close: 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z',
  chev: 'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z',
};
const icon = (name, cls = 'i') => n('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: ICONS[name] }));

// ---------- which rows a cut and the branch switches keep ----------
/** Whether an event is the owner's (Your decisions): it waits on them, or it is a decision or gate the owner made. */
const isYours = (e) => e.waits_on_owner === true || ((e.kind === 'decision' || e.kind === 'gate') && /\bowner\b/i.test(String(e.who || '')));
/**
 * Whether an event row fits a cut (the mockup's fhMatch, on the records' own kinds). `onMain`: what "Only what was merged"
 * keeps, whatever line it is drawn on (S-030 AC5: a merge into another branch stands on a lane and stays in the cut).
 */
export function cutOf(cut, e, onMain) {
  if (cut === 'all' || !cut) return true;
  if (!e || SESSION_ITEMS.has(e.kind)) return false;
  if (cut === 'you') return isYours(e);
  if (cut === 'turn') return ['stop', 'decision', 'merge', 'gate'].includes(e.kind) || isYours(e);
  if (cut === 'review') return e.kind === 'review' || e.kind === 'check';
  if (cut === 'research') return e.kind === 'research';
  if (cut === 'main') return onMain === true;
  return true;
}

/** The owner's choices on the map in this opening (`view.map`), checked for shape. */
export function mapState(view) {
  const v = view && typeof view === 'object' && view.map && typeof view.map === 'object' ? view.map : {};
  return {
    cut: CUT_NAME.has(v.cut) ? v.cut : 'all',
    off: v.off instanceof Set ? v.off : new Set(),
    folded: v.folded === true,
    panel: v.panel === true,
    // "List all": every branch's switch is listed, not only those on the screen (S-030 AC5)
    listed: v.listed === true,
    // undefined: the milestone the page opened on (the one in progress); null: cleared; a number: the one opened last
    sel: v.sel === null ? null : typeof v.sel === 'string' ? v.sel : undefined,
    // the phase at the pointer, where it is not the project's own (TopPills: the map follows it; installMap)
    look: Number.isInteger(v.look) ? v.look : null,
  };
}

// ---------- the map's stations and lanes, once for each list built ----------
const baseMemo = new WeakMap();
/**
 * The map's drawing, before the owner's choices: { mode, phase, stations, lanes, laneOf, ym, w, h, rings, milestones }.
 * `lp` is tl-page.js's list parts ({ tree, rows, events }); `phase` the current phase ({ current, number }) or null;
 * `plan` whether a plan is on record; `from` the earliest time the list draws (a project with no plan maps what it draws);
 * `pullHead(n)` a pull request's branch name where the read holds it; `offMain` the ids of the merges into another branch,
 * and `carriers` (sha -> pull request) which one carried each to main, once that is known (S-030 AC2); `drafts` the numbers of the open ones that are drafts; `plans` the plan's milestones (id -> { name, phase, order }).
 * With a plan, `all` holds every phase's drawing, each as tall as the tallest, so the list stays where it is as the map
 * follows the phase at the pointer (TopPills; MilestoneSelect's "never zooms"); `dy` is how far down that moved this one.
 * `facts` (S-032 J1; ready-head.js): the list is only the head of a longer one, and these are what only the whole tells of
 * its map. Each mark then stands in the row it will have, on a map as tall, with a break where marks are missing.
 */
export function mapBase({ lp, phase, plan, from = -Infinity, to = Infinity, pullHead = null, offMain = new Set(), carriers = null, drafts = [], plans = new Map(), facts = null }) {
  const key = lp && lp.tree ? lp.tree : null;
  const pn = phase && Number.isInteger(phase.number) ? phase.number : null;
  // the desk hands a new pull-request lookup at each drawing (tl-sheets.js pageExtras): the cache is keyed on what it
  // answers for this list's pull requests, never on the function itself; a phase's map does not use it at all
  const sig = `${plan ? 'p' : 'b'}|${pn}|${plan ? '' : `${from}|${to}|${headsOf(lp, pullHead)}`}|${carriedKey(carriers)}|${plan ? drafts.join(',') : ''}`;
  const hit = key ? baseMemo.get(key) : null;
  if (hit && hit.sig === sig) return hit.v;
  const carried = (e) => (carriers && e.kind === 'merge' && carriers.get(shaOf(e.id))) || null;
  const v = plan ? phaseMaps(lp, pn, plans, pullsOfList(lp, offMain, carried, new Set(drafts)), facts) : branchMap(lp, from, to, pullHead, carried, facts);
  if (key) baseMemo.set(key, { sig, v });
  return v;
}

// what the carriers say, as a short name, worked out once for each reading of main's commits
const carriedMemo = new WeakMap();
function carriedKey(carriers) {
  if (!carriers || !carriers.size) return '';
  if (!carriedMemo.has(carriers)) carriedMemo.set(carriers, hashOf([...carriers].map((x) => x.join('=')).sort().join(',')));
  return carriedMemo.get(carriers);
}

const shaOf = (id) => { const m = /\/(?:merge|commit)\/([0-9a-f]{7,40})(?:#status-\w+)?$/.exec(String(id || '')); return m ? m[1] : null; };
/**
 * S-030 AC1: which pull request each event of a list belongs to, by its own record: { of(e), carried(e), into(e), info(n),
 * numbers }. `of` is the one pull request the record names (its source, its links, what it rests on), or the one a commit
 * it names is of; undefined where it names none, and null where it names two: the desk never guesses. A deployment or a
 * check that names a pull request's merge into main is main's own (null), in a sprint the plan names too.
 */
function pullsOfList(lp, offMain, carried, drafts) {
  const all = list(lp.events);
  // every address an event names, and the one value they give (`f`): undefined for none, null for two
  const one = (e, f) => {
    let v;
    const see = (u) => { const k = f(u, e); if (k !== undefined) v = v === undefined || v === k ? k : null; };
    see(e.source);
    for (const u of list(e.links)) see(u);
    for (const u of list(e.supported_by)) see(u);
    return v;
  };
  const pullIn = (u, e) => (typeof u === 'string' && u.includes('/pull/') && u.startsWith(`https://github.com/${e.project}/pull/`) ? prOf(u) ?? undefined : undefined);
  const byCommit = new Map();
  const info = new Map();
  const merges = new Map(); // a merge's commit -> whether it went into main
  const landed = [];
  for (const e of all) {
    if (e.kind === 'pull request') { const k = prOf(e.source); if (k != null) info.set(k, { title: titleOf(e), word: String(e.state) === 'done' || !e.state_word || e.state_word === NR ? null : e.state_word }); }
    if (e.kind !== 'commit' && e.kind !== 'merge') continue;
    const [k, sha] = [one(e, pullIn), shaOf(e.id)];
    if (k === undefined || !sha) continue;
    byCommit.set(sha, k);
    if (e.kind === 'merge') { merges.set(sha, !offMain.has(e.id)); landed.push([k, e]); }
  }
  const numbers = new Set(info.keys());
  // a merged pull request with no row of its own is named by its merge
  for (const [k, e] of landed) if (k != null && !info.has(k)) info.set(k, { title: titleOf(e), word: null });
  const of = (e) => {
    if (e.kind === 'pull request') return prOf(e.source) ?? undefined;
    const k = one(e, pullIn);
    if (k !== undefined || e.kind === 'merge' || e.kind === 'commit') return k;
    const live = e.kind === 'deploy' || e.kind === 'check';
    let main = false;
    const by = one(e, (u) => {
      const sha = shaOf(u);
      if (!sha || !(live && merges.has(sha))) return byCommit.get(sha);
      if (merges.get(sha)) main = true;
      return undefined;
    });
    return by === undefined && main ? null : by;
  };
  return { of, carried, into: (e) => offMain.has(e.id), numbers,
    // an open draft's record says "open"; GitHub's page calls it a draft
    info: (k) => { const x = info.get(k); return !x ? { title: NR, word: null } : x.word === 'open' && drafts.has(k) ? { ...x, word: 'draft' } : x; } };
}

// the pull requests a list names (worked out once for each list built), and what the lookup answers for them now
const prsMemo = new WeakMap();
function headsOf(lp, pullHead) {
  if (!lp || typeof pullHead !== 'function') return '';
  let ks = lp.tree ? prsMemo.get(lp.tree) : null;
  if (!ks) {
    const set = new Set();
    for (const x of lp.rows) {
      const e = x.row.event;
      if (!e) continue;
      if (e.kind === 'pull request') { const k = prOf(e.source); if (k != null) set.add(k); }
      for (const l of list(e.links)) { const k = prOf(l); if (k != null) set.add(k); }
    }
    ks = [...set].sort((a, b) => a - b);
    if (lp.tree) prsMemo.set(lp.tree, ks);
  }
  return ks.map((k) => `${k}=${pullHead(k) || ''}`).join(',');
}

/** A level row of the tree by its number, and the titles of its sprints and milestones. */
function levelsOf(tree) {
  const out = new Map();
  const walk = (nodes) => { for (const r of nodes) if (r.children) { out.set(r.number, r); walk(r.children); } };
  walk(tree);
  return out;
}

/** Each phase's map, the project's own given back with them all (`all`), main at one height in every one. */
function phaseMaps(lp, pn, plans, who, facts) {
  const levels = levelsOf(lp.tree);
  const rows = new Map();
  for (const x of lp.rows) {
    const p = partsOf(x.row.number);
    if (!p || x.row.time == null || SESSION_ITEMS.has(x.row.item)) continue;
    if (!rows.has(p[0])) rows.set(p[0], []);
    rows.get(p[0]).push(x);
  }
  const all = PHASES.map((_, i) => phaseMap(levels, rows.get(i + 1) || [], i + 1, plans, who, facts));
  const own = all[pn - 1] || phaseMap(levels, [], pn, plans, who);
  const drawn = [own, ...all.filter((b) => b !== own && (b.stations.length || b.rings.length || b.breaks.length))];
  // the pull requests on no phase's map (S-030, the owner's answer 1)
  const on = new Set(all.flatMap((b) => b.lanes.map((l) => l.pull)));
  const none = [...who.numbers].filter((k) => !on.has(k)).length;
  const [ym, h] = facts && facts.height ? [facts.height.main, facts.height.map] : [Math.max(...drawn.map((b) => b.ym)), Math.max(...drawn.map((b) => b.h))];
  for (const b of drawn) {
    b.dy = ym - b.ym;
    for (const x of [...b.stations, ...b.lanes]) x.y += b.dy;
    Object.assign(b, { ym, h, own, all: drawn, none });
  }
  return own;
}

/**
 * A whole phase (BranchMap; S-030): each pull request with an event in it a lane above main, and each sprint a plan names,
 * which is its pull request's one lane; a merge into main on main, one into another branch on the lane of the pull request
 * that carried it there; oldest on the left.
 */
function phaseMap(levels, rows, pn, plans, who, facts = null) {
  // an event whose time is not recorded has no turn in time, so no station: J3 places such a record in the list by its
  // number, not by a time, and the map orders by time alone. At its row the map says so in words alone (S-049 AC1), and
  // the window covers only the timed rows in view.
  const ph = pn ? levels.get(String(pn)) : null;
  // a sprint's lane goes by the sprint's number, in every phase its pull request has events in
  const sprintOf = new Map();
  for (const [num, r] of levels) { const m = r.item === 'sprint' ? /^PR #(\d+)$/.exec(r.code || '') : null; if (m) sprintOf.set(Number(m[1]), num); }
  const has = (o, k) => Boolean(o) && Object.prototype.hasOwnProperty.call(o, k);
  const evs = rows.map((x) => {
    const p = partsOf(x.row.number);
    const sprint = p.length >= 4 ? p.slice(0, 3).join('.') : null;
    const e = x.row.event;
    const merge = e.kind === 'merge';
    const by = who.carried(e);
    const k = by || (merge && who.into(e) ? null : who.of(e));
    // what names no pull request and stands in a sprint the plan names is on that sprint's lane
    const lane = facts && has(facts.on, e.id) ? facts.on[e.id] : k == null ? (k === undefined ? sprint : null) : sprintOf.get(k) || `pr:${k}`;
    return { e, t: x.row.time, lane, main: merge && !by, landed: merge, holders: [String(pn), ...x.holders] };
  });
  const laneName = (key) => {
    if (facts && has(facts.names, key)) { const [title, code, word] = facts.names[key]; return { pull: null, label: levels.has(key) && key.startsWith(`${pn}.`) ? key : null, title, code, word }; }
    const r = levels.get(key);
    const code = r ? /^PR #(\d+)$/.exec(r.code || '') : null;
    const pull = r ? (code ? Number(code[1]) : null) : Number(key.slice(3));
    const x = pull == null ? { title: NR, word: null } : who.info(pull);
    // its number in the plan only in that sprint's own phase
    if (r) return { pull, label: key.startsWith(`${pn}.`) ? key : null, title: r.title, code: r.code, word: x.word };
    return { pull, label: null, title: x.title !== NR ? x.title : 'Pull request', code: `#${pull}`, word: x.word };
  };
  const lanes = facts && facts.lanes && facts.lanes[pn];
  const out = drawLanes(evs, laneName, facts ? { at: list(facts.breaks && facts.breaks[pn]), rows: lanes ? lanes.rows : 0, of: lanes ? lanes.of : {} } : null);
  // the phase's milestones as the folded map's squares, in the list's order
  const milestones = ph ? ph.children.filter((c) => c.item === 'milestone').map((c) => ({ number: c.number, title: c.title, code: c.code, planned: c.planned === true })) : [];
  // a phase with no events yet: its planned milestones as numbered rings on a dotted line (BranchMap v34)
  const rings = !out.stations.length && !out.breaks.length && milestones.length ? milestones.map((m, i) => ({ number: m.number, name: m.title, x: MAP_SIZES.pad + i * 60 })) : [];
  if (rings.length) {
    out.w = MAP_SIZES.pad * 2 + (rings.length - 1) * 60;
    out.ym = MAP_SIZES.top + 20;
    out.h = out.ym + MAP_SIZES.below + 8;
  }
  return { mode: 'phase', phase: ph ? ph.title : pn ? PHASES[pn - 1] || NR : null, phaseNumber: pn, ...out, rings, milestones, plans };
}

/** A project with no plan (BranchMap v50): main and its recent branches, each lane named by its branch alone. */
function branchMap(lp, from, to, pullHead, carried, facts) {
  const timed = lp.rows.filter((x) => x.row.time != null && !SESSION_ITEMS.has(x.row.item));
  const rows = timed.filter((x) => x.row.time >= from && x.row.time <= to);
  const head = (k) => (typeof pullHead === 'function' ? pullHead(k) : null);
  // a branch is drawn on its pull request's lane where that pull request names it as its head
  const prByBranch = new Map();
  for (const x of rows) {
    const e = x.row.event;
    if (e.kind !== 'pull request') continue;
    const k = prOf(e.source);
    const b = k != null ? head(k) : null;
    if (b) prByBranch.set(b, k);
  }
  const laneOfEvent = (e) => {
    if (e.kind === 'pull request') { const k = prOf(e.source); return k != null ? `pr:${k}` : null; }
    if (e.kind === 'branch') {
      const name = decodeURIComponent(String(e.id).split('/branch/')[1] || '');
      if (!name) return null;
      return prByBranch.has(name) ? `pr:${prByBranch.get(name)}` : `br:${name}`;
    }
    const k = list(e.links).map(prOf).find((x) => x != null);
    return k != null ? `pr:${k}` : null;
  };
  const evs = rows.map((x) => {
    const e = x.row.event;
    const lane = laneOfEvent(e);
    const landed = e.kind === 'merge' || lane == null;
    const by = carried(e);
    return { e, t: x.row.time, lane: by ? `pr:${by}` : lane, main: landed && !by, landed, holders: [...x.holders] };
  });
  const laneName = (key) => {
    if (key.startsWith('br:')) return { label: null, title: key.slice(3), code: null };
    const k = Number(key.slice(3));
    const b = head(k);
    return b ? { label: null, title: b, code: `#${k}` } : { label: null, title: `Pull request`, code: `#${k}` };
  };
  return { mode: 'branches', phase: null, phaseNumber: null, ...drawLanes(evs, laneName, facts ? { at: breaksIn(timed, rows, list(facts.breaks && facts.breaks[''])) } : null), rings: [], milestones: [], plans: new Map() };
}

/**
 * S-049 AC1: where a time stands on the map `base0` shows for the phase `look`: half-way between the dots before and after it,
 * and half a dot's room past the last or before the first. Null with no time, or no dots.
 */
export function placeInTime(base0, look, t) {
  const { stations } = (look && base0.all && base0.all.find((b) => b.phaseNumber === look)) || base0;
  if (t == null || !stations.length) return null;
  const k = stations.findIndex((s) => s.t > t);
  const [a, b] = [k < 0 ? stations[stations.length - 1] : stations[k - 1], stations[k]];
  return a && b ? (a.x + b.x) / 2 : a ? a.x + MAP_SIZES.dx / 2 : b.x - MAP_SIZES.dx / 2;
}

/** The order of the map's marks: by time, then by id. */
export const markOrder = (a, b) => a.t - b.t || String(a.e.id).localeCompare(String(b.e.id));
/** The breaks (places in a head's marks) that fall among the marks of the window drawn, by their places there. */
function breaksIn(timed, rows, at) {
  if (!at.length) return [];
  const inWin = new Set(rows);
  const all = timed.map((x) => ({ e: x.row.event, t: x.row.time, in: inWin.has(x) })).sort(markOrder);
  const first = all.findIndex((x) => x.in);
  return first < 0 ? [] : at.map((k) => k - first).filter((k) => k > 0 && k < rows.length);
}

/**
 * A lane's name as drawn: its plain words cut to 22 letters (the whole name in its title, and in its switch), so that
 * with its number and code it fits a 360-wide screen's map; and its width.
 */
function shortName(l) {
  const words = String(l.title || NR);
  l.short = words.length > 22 ? `${words.slice(0, 21).trimEnd()}…` : words;
  l.wName = nameWidth([l.label, l.short, l.code, l.word].filter(Boolean).join(' '));
  return l;
}

/**
 * Places the stations and lanes (the mockup's mapData and mapSVG): each event a station at its turn in time, 30 apart;
 * each lane above main from its first event to its last, curving down to main at each merge; a lane freed by its last
 * event takes the next one. A lane whose first event is its merge starts a little before it, so that it has a line to come
 * down from (S-030 AC1). `part` (S-032 AC3), where only some of the marks are here: { at (the places among them where
 * others are missing: the lines break there), rows (how many rows the whole map has), of (each lane's row there) }.
 */
function drawLanes(evs, laneName, part = null) {
  const order = evs.slice().sort(markOrder);
  const { dx, pad, lane: LANE, oneLane, top, below, gap } = MAP_SIZES;
  const at = new Set(part ? part.at : []);
  const given = part && part.of ? part.of : null;
  const breaks = [];
  let x = pad - dx;
  const names = new Map(); // a lane's name and width, where a break may bring two lanes of a row nearer than the whole map has them
  const taken = new Map(); // a row -> how far its last lane and that lane's name reach
  order.forEach((s, i) => {
    if (at.has(i)) { breaks.push([x + dx / 2, x + dx / 2 + gap]); x += gap; }
    x += dx;
    if (given && s.lane) {
      const row = given[s.lane];
      const lead = s.main ? dx : 0;
      if (!names.has(s.lane)) {
        names.set(s.lane, shortName({ ...laneName(s.lane) }).wName);
        if (breaks.length && taken.has(row)) x = Math.max(x, taken.get(row) + BEND + lead);
        taken.set(row, x - lead + names.get(s.lane) + dx);
      }
      taken.set(row, Math.max(taken.get(row), x + dx));
    }
    s.x = x;
  });
  if (at.has(order.length)) breaks.push([x + dx / 2, x + dx / 2 + gap]);
  const byLane = new Map();
  for (const s of order) {
    if (!s.lane) continue;
    if (!byLane.has(s.lane)) byLane.set(s.lane, []);
    byLane.get(s.lane).push(s);
  }
  const lanes = [...byLane.entries()].map(([key, ss]) => shortName({ key, ss, a: ss[0].main ? Math.max(10, ss[0].x - dx) : ss[0].x, ...laneName(key) }))
    .sort((p, q) => p.a - q.a || String(p.key).localeCompare(String(q.key)));
  // a row is taken from a lane's start to past its last event and past the end of its name (MapCard v56 B8: nothing
  // sits on anything), with a station's width between them
  const busy = [];
  for (const l of lanes) {
    const last = l.ss[l.ss.length - 1].x;
    const end = Math.max(last, l.a + l.wName) + dx;
    let k = 1;
    if (given) k = given[l.key] || 1;
    else while (busy[k] !== undefined && busy[k] > l.a - 16) k += 1;
    l.row = k;
    busy[k] = end;
  }
  const rowsUsed = given ? part.rows : Math.max(0, ...lanes.map((l) => l.row));
  const ym = top + (rowsUsed <= 1 ? (rowsUsed ? oneLane : 20) : LANE * rowsUsed);
  const laneY = (r) => (rowsUsed <= 1 ? ym - oneLane : ym - LANE * r);
  const laneOf = new Map();
  for (const l of lanes) {
    l.y = laneY(l.row);
    l.x0 = l.a;
    l.x1 = Math.max(l.x0, ...l.ss.map((s) => (s.main ? s.x - BEND : s.x)));
    for (const s of l.ss) { s.y = s.main ? ym : l.y; laneOf.set(s.e.id, l.key); }
  }
  for (const s of order) if (!s.lane) s.y = ym;
  // the map is as wide as its stations, and as its last lane's name (a name stays inside the frame, BranchMap v33 R4)
  const w = Math.max(pad * 2 + Math.max(0, x - pad), ...breaks.map((b) => b[1] + pad - dx / 2), ...lanes.map((l) => l.x0 + l.wName + 6));
  return { stations: order, lanes, laneOf, ym, w, h: ym + below, rows: rowsUsed, breaks };
}

// ---------- the model: the base and the owner's choices ----------
/**
 * The card's model for a page: { base, state, keep(e), hiddenLanes, sel, selRange, chip, counts, cutName, onMain(id) }.
 * `m` is the page's model as far as tl-page.js has made it (state, waiting, name, project, files).
 */
// S-025 AC5: what the base alone decides is worked out once for each base (each list built), never each minute
const drawMemo = new WeakMap();
let drawSeq = 0;
function baseParts(base) {
  let v = drawMemo.get(base);
  if (!v) {
    v = { waits: base.stations.filter((s) => s.e.waits_on_owner === true), svg: null, panel: null, id: (drawSeq += 1) };
    drawMemo.set(base, v);
  }
  return v;
}
// the events of every phase's map: which are on main, which a map draws, and each one's lane, so that a cut or a hidden
// branch keeps the same rows of the list whichever phase the map shows
const wholeMemo = new WeakMap();
function wholeOf(base) {
  const all = base.all || [base];
  const key = base.all || base;
  let v = wholeMemo.get(key);
  if (!v) {
    v = { onMain: new Set(), landed: new Set(), drawn: new Set(), laneOf: new Map(), counts: null };
    for (const b of all) {
      for (const s of b.stations) { v.drawn.add(s.e.id); if (s.main) v.onMain.add(s.e.id); if (s.landed) v.landed.add(s.e.id); }
      for (const [k, l] of b.laneOf) v.laneOf.set(k, l);
    }
    wholeMemo.set(key, v);
  }
  return v;
}
/** What the drawing of the map depends on besides its base: the owner's choices and the Now station. */
const sigOf = (mm) => JSON.stringify([mm.state.cut, [...mm.state.off].sort(), mm.sel, mm.now, mm.early ? marksOf(mm) : 0]);
/** The stations whose steps have lost their grey (S-038), by their places in the drawing. */
const marksOf = (mm) => mm.base.stations.flatMap((s, i) => (mm.early.ok.has(s.e.id) ? [i] : []));
/**
 * The drawing's own name, the same for as long as what it draws is the same (its base, the owner's choices, the Now
 * station): the page keeps the map's elements across a redraw with the same name (timeline.js domOf; S-025 AC5).
 */
function drawKey(mm) {
  return `m${baseParts(mm.base).id}-${hashOf(sigOf(mm))}`;
}
/** A short name for a string, for `data-sig`: its hash and its length. */
function hashOf(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}-${s.length}`;
}

export function mapModel(base0, state, m) {
  // the phase at the pointer, where it has a map; else the project's own
  const base = (state.look && base0.all && base0.all.find((b) => b.phaseNumber === state.look)) || base0;
  const { onMain, landed, drawn, laneOf } = wholeOf(base0);
  // a station on main's line is main's, a merge into it or an event of no one pull request (BranchToggle: switching Main off hides
  // every event drawn on it); an event the map does not draw belongs to no lane
  const laneKey = (e) => (onMain.has(e.id) ? 'main' : laneOf.get(e.id) || (drawn.has(e.id) ? 'main' : null));
  const off = state.off;
  const keep = (e) => {
    if (!e) return true;
    if (!cutOf(state.cut, e, landed.has(e.id))) return false;
    const k = laneKey(e);
    return !(k && off.has(k));
  };
  const filtering = state.cut !== 'all' || off.size > 0;
  // the selected milestone (MilestoneSelect): the one the page opened on, else the one opened last; cleared by its cross
  const autoSel = (m.auto ? [...m.auto] : []).find((x) => (partsOf(x) || []).length === 2) || null;
  const sel = state.sel === undefined ? autoSel : state.sel;
  const xs = sel ? base.stations.filter((s) => s.holders.includes(sel)).map((s) => s.x) : [];
  const selRange = xs.length ? { a: Math.min(...xs), b: Math.max(...xs) } : null;
  const ms = sel ? base.milestones.find((x) => x.number === sel) : null;
  const chip = selRange && ms ? { number: ms.number, title: ms.title, code: ms.code } : null;
  // the now station: what waits on the owner here, newest (FixedCentre v36); none with nothing waiting (BranchMap v50)
  const waits = baseParts(base).waits;
  const now = m.waiting && m.waiting.length && waits.length ? waits[waits.length - 1].e.id : null;
  return { base, state, at: (look) => mapModel(base0, { ...state, look }, m), keep, filtering, laneKey, onMain: (id) => onMain.has(id), landed: (id) => landed.has(id), sel, selRange, chip, now, cutName: CUT_NAME.get(state.cut), early: m.early || null };
}

/** Each cut's count of the list's event rows it keeps (MapFilter's panel), with the branch switches as they are. */
export function cutCounts(mm, rows) {
  const bp = wholeOf(mm.base);
  const sig = JSON.stringify([...mm.state.off].sort());
  if (bp.counts && bp.counts.rows === rows && bp.counts.sig === sig) return bp.counts.v;
  const out = {};
  for (const [id] of DRAWN_CUTS) {
    let k = 0;
    for (const x of rows) {
      const e = x.row.event;
      if (SESSION_ITEMS.has(x.row.item) && id !== 'all') continue;
      const lk = mm.laneKey(e);
      if (lk && mm.state.off.has(lk)) continue;
      if (cutOf(id, e, mm.landed(e.id))) k += 1 + x.row.rolled.length;
    }
    out[id] = k;
  }
  bp.counts = { rows, sig, v: out };
  return out;
}

// ---------- ProjectSummary's line ----------
/**
 * Whether the card carries ProjectSummary's line (piece 14's, tl-ahead.js): once the project is read, waiting or quiet, and
 * while it can't be read, "Can't read since <time> · tap for what to do" (S-020 AC16, L-0195), what that means in the block
 * above the list. Being read, ProjectStates' words stand in its place (S-025 AC6).
 */
export const summaryShown = (m) => { const { state } = summaryLine(m); return state === 'waiting' || state === 'quiet' || (state === 'cant' && !m.noList); };

// ---------- the drawing ----------

/** What a station is drawn as: main's, Now's or one that waits or failed, left out by the cut, its branch switched off. */
function stationClass(s, mm) {
  const e = s.e;
  const st = String(e.state || '').toLowerCase();
  const k = mm.laneKey(e);
  return [s.main ? 'main' : '', e.id === mm.now ? 'now' : e.waits_on_owner ? 'wait' : BAD.has(st) ? 'bad' : '', mm.filtering && !mm.keep(e) ? 'out' : '', k && mm.state.off.has(k) ? 'off' : '', mm.early && mm.early.ok.has(e.id) ? 'ck' : ''].filter(Boolean);
}

/** How big a station's casing is: 2.5 px wider all round than the mark as it is drawn now, its dot or its icon's disc. */
const casingR = (has) => (has('now') ? 13.75 : has('vis') ? 13 : has('wait') || has('bad') ? 7.25 : 6.5);

/** A station: its dot, and its kind's icon on a disc for when it is in view (BranchMap). */
function stationNode(s, mm) {
  const e = s.e;
  const cls = stationClass(s, mm).join(' ');
  const ic = kindIcon(e.kind);
  const nested = { ...ic, attrs: { ...ic.attrs, class: 'k', x: String(s.x - 6), y: String(s.y - 6), width: '12', height: '12' } };
  // keyed by the event's number, as its row is (data-row), never by its record's id; its title names the event's kind
  // and title, as the list's row does once opened
  return n('g', { class: `st${cls ? ` ${cls}` : ''}`, 'data-n': e.number || e.id, 'data-x': String(s.x), 'data-y': String(s.y), 'data-in': s.holders.join(' ') },
    n('title', {}, `${kindWord(e)}: ${stepTitle(e)}`),
    n('circle', { class: 'dot', cx: String(s.x), cy: String(s.y), r: e.id === mm.now ? '5' : '4' }),
    n('g', { class: 'ic' }, n('circle', { class: 'disc', cx: String(s.x), cy: String(s.y), r: '10.5' }), nested));
}

/**
 * A lane's name: its sprint's number, its plain words, and after them in grey its code and, where it is not merged, GitHub's
 * own word for it (S-030 AC3); a long name is shortened.
 */
function laneText(l, off, under) {
  const words = String(l.title || NR);
  const short = l.short || words;
  // its place along the lane is set on the page (installMap): in sight while any of the lane is, and inside the frame; drawn
  // from its first event until then. Over its line, but for a lane behind the top row of buttons: under it, just below the
  // buttons' edge (S-031 AC4)
  return n('text', { class: `lb${off ? ' off' : ''}`, x: String(l.x0), y: String(under ? l.y + 19 : l.y - 13), 'data-under': under ? 'yes' : null, 'data-lane': l.key, 'data-x0': String(l.x0), 'data-x1': String(l.x1), 'data-w': String(l.wName) },
    n('title', {}, [l.label, words, l.code, l.word].filter(Boolean).join(' ')),
    l.label ? n('tspan', { class: 'no' }, `${l.label} `) : null, short, l.code ? n('tspan', { class: 'cd' }, ` ${l.code}`) : null, l.word ? n('tspan', { class: 'cd w' }, ` ${l.word}`) : null);
}

/**
 * The map's frame (the branch map and main's word), drawn again only when its base or what it depends on changes
 * (S-025 AC5), never for a minute: { key, children, html, stand }. `key` names the drawing (data-sig); `html` is its
 * markup, which the page compares instead of walking the frame (timeline.js domOf; sandbox.js's morph keeps an element
 * whose markup is the same, and puts the new markup in one whose markup changed); `stand` holds its place, as big as
 * the map, in a frame made while the same one is on the screen, until the page moves that one's map into it.
 */
function frameOf(mm) {
  const bp = baseParts(mm.base);
  const sig = sigOf(mm);
  if (!bp.svg || bp.svg.sig !== sig) {
    const children = [n('div', { class: 'tl-bm-in' }, casingSvg(mm), branchSvg(mm)),
      // main's word, inside the frame at its left, under main's line and clear of the selection's outline (MapCard)
      mm.base.rings.length ? null : n('span', { class: 'tl-bm-main', 'aria-hidden': 'true' }, MAP_WORDS.mainLabel)].filter(Boolean);
    // its stand-in: as wide and tall as the map, for the moment between a redraw and the page filling it (installMap)
    const b = mm.base;
    const stand = n('div', { class: 'tl-bm-in' }, n('svg', { class: 'tl-bm-stand', width: String(Math.max(b.w, 1)), height: String(b.h), 'aria-hidden': 'true' }));
    bp.svg = { sig, v: { key: drawKey(mm), children, html: children.map(toHtml).join(''), stand } };
  }
  return bp.svg.v;
}

// the shapes the map and its casing share: a lane's line, and its curve down to main at a merge
const laneD = (l, ym, breaks = []) => `M${l.x0 - BEND} ${ym} C${l.x0 - BEND / 2} ${ym} ${l.x0 - BEND / 2} ${l.y} ${l.x0} ${l.y}${runTo(l.y, l.x0, l.x1, breaks)}`;
/** A line along the map at `y` from `from` to `to`, left out where marks are missing (S-032 AC3). */
const runTo = (y, from, to, breaks) => `${breaks.filter(([a, b]) => a > from && b < to).map(([a, b]) => ` H${a} M${b} ${y}`).join('')} H${to}`;
const mergeD = (l, s, ym) => `M${s.x - BEND} ${l.y} C${s.x - BEND / 2} ${l.y} ${s.x - BEND / 2} ${ym} ${s.x} ${ym}`;
// S-049 AC1, AC3: the ring round the step read's own dot, clear of its icon's disc, 3 wide, and its casing 3 px wider all round;
// a dashed line, with words, stands for a step with no dot. Both are placed by the page (installMap), hidden till then
const RING = 14.5;
const RING_CASE = RING + 1.5 + 3;
const LINE_TOP = ROW_EDGE + 4;
const lineD = (mm) => `M0 ${LINE_TOP - downOf(mm.base)} V${mm.base.ym + 14}`;
/** Where its words stand: half-way between two rows of lanes, the highest under the top row of buttons. */
const wordsAt = (ym) => (ym >= MAP_SIZES.top + 2 * MAP_SIZES.lane ? MAP_SIZES.top + MAP_SIZES.lane / 2 : ym - 32);
const WORDS_W = Math.ceil(nameWidth(MAP_WORDS.noDot)) + 12;
const HIDDEN = { display: 'none' };
/** The chosen milestone's outline, as big as its stations and main. */
const selBox = (mm) => {
  const top = MAP_SIZES.top - 18 + (mm.base.dy || 0);
  const [x, width] = mm.selRange ? [mm.selRange.a - 16, mm.selRange.b - mm.selRange.a + 32] : [0, 0];
  // S-049 AC2: at another part's heading the page draws the same edge round that part's dots, and then puts it back
  return { class: width ? 'sel' : null, x: String(x), y: String(top), width: String(width), height: String(mm.base.ym - top + 14), rx: '10', 'data-own': `${x} ${width}`, ...(width ? {} : HIDDEN) };
};

/**
 * The casings (S-031 AC4): under each line, mark and edge its own shape in the card's solid colour, 2.5 or 3 px wider all
 * round (timeline.css), so that it reads the same over whatever the list brings behind the glass. They lie under all lines,
 * move with the map, and hold no words: a name's casing is its own stroke. A mark left out has its casing as faint as it is.
 */
function casingSvg(mm) {
  const { ym, w, h, rings, lanes, stations } = mm.base;
  const off = (k) => (mm.state.off.has(k) ? ' off' : '');
  const line = (cls, d) => n('path', { class: cls, d });
  const dot = (cls, x, y, r) => n('circle', { class: cls || null, cx: String(x), cy: String(y), r: String(r) });
  return n('svg', { class: 'tl-cs', 'aria-hidden': 'true', focusable: 'false', width: String(Math.max(w, 1)), height: String(h) },
    n('rect', selBox(mm)),
    rings.length ? [line('g', `M0 ${ym} H${w}`), rings.map((r) => dot('', r.x, ym, 12.25))]
      : [line(`g main${off('main')}`, `M0 ${ym} H${Math.max(w, 1)}`),
        lanes.map((l) => [line(`g${off(l.key)}`, laneD(l, ym)), l.ss.filter((s) => s.main).map((s) => line(`g${off(l.key)}`, mergeD(l, s, ym)))]),
        stations.map((s) => { const c = stationClass(s, mm); return dot(`c ${c.filter((x) => x === 'out' || x === 'off').join(' ')}`.trim(), s.x, s.y, casingR((x) => c.includes(x))); })],
    n('path', { class: 'rl', d: lineD(mm), ...HIDDEN }), n('circle', { class: 'rg', r: String(RING_CASE), ...HIDDEN }));
}

/** The branch map's svg (BranchMap, MilestoneSelect's outline, the window, and the ring or the line FixedCentre places). */
export function branchSvg(mm) {
  const b = mm.base;
  const { ym, w, h } = b;
  const down = downOf(b);
  const paths = [];
  const stations = [];
  const labels = [];
  if (b.rings.length) {
    // a phase not begun: its planned milestones as numbered dashed rings on a dotted line, names cut to about nine letters
    paths.push(n('path', { class: 'g plan', d: `M0 ${ym} H${w}` }));
    for (const r of b.rings) {
      stations.push(n('g', { class: 'st plan', 'data-in': r.number }, n('title', {}, `${r.number} ${r.name}`),
        n('circle', { class: 'ring', cx: String(r.x), cy: String(ym), r: '9' })));
      const nm = String(r.name || NR);
      labels.push(n('text', { class: 'fl', x: String(r.x), y: String(ym + 22) }, n('tspan', { class: 'no' }, `${r.number} `), nm.length > 9 ? `${nm.slice(0, 9).trimEnd()}…` : nm));
    }
  } else {
    paths.push(n('path', { class: `g main${mm.state.off.has('main') ? ' off' : ''}`, d: `M0 ${ym}${runTo(ym, 0, Math.max(w, 1), b.breaks)}` }));
    // where marks are missing, main and each lane that runs on are dotted (S-032 AC3)
    for (const [x0, x1] of b.breaks) {
      paths.push(n('g', { class: 'brk', 'data-map-break': 'yes' }, n('title', {}, MAP_WORDS.missing),
        [ym, ...b.lanes.filter((l) => l.x0 < x0 && l.x1 > x1).map((l) => l.y)].map((y) => n('path', { class: 'g gap', d: `M${x0} ${y} H${x1}` }))));
    }
    for (const l of b.lanes) {
      const off = mm.state.off.has(l.key);
      const cls = `g${off ? ' off' : ''}`;
      paths.push(n('path', { class: cls, d: laneD(l, ym, b.breaks) }));
      for (const s of l.ss) if (s.main) paths.push(n('path', { class: cls, d: mergeD(l, s, ym) }));
      labels.push(laneText(l, off, l.y + down < ROW_EDGE));
    }
    for (const s of b.stations) stations.push(stationNode(s, mm));
  }
  const top = MAP_SIZES.top - 18 + (b.dy || 0);
  const wy = wordsAt(ym);
  const label = b.mode === 'phase' ? `Branch map of the ${b.phase || NR} phase` : 'Branch map of main and its recent branches';
  return n('svg', { class: 'tl-bm', 'data-k': 'tl-branch-map', 'data-main': String(ym), width: String(Math.max(w, 1)), height: String(h), viewBox: `0 0 ${Math.max(w, 1)} ${h}`, role: 'img', 'aria-label': label },
    n('rect', { class: 'win', x: '0', y: String(top), width: '0', height: String(ym - top + 14), rx: '10', opacity: '0' }),
    n('rect', selBox(mm)), paths, stations, labels,
    n('g', { class: 'rn', 'data-k': 'tl-ring-none', ...HIDDEN }, n('path', { class: 'rl', d: lineD(mm) }),
      n('g', { class: 'rw' }, n('rect', { x: String(-WORDS_W / 2), y: String(wy - 9), width: String(WORDS_W), height: '18', rx: '9' }), n('text', { y: String(wy + 4) }, MAP_WORDS.noDot))),
    n('g', { class: 'rg', 'data-k': 'tl-ring', ...HIDDEN }, n('circle', { r: String(RING) })));
}

/** MapFilter's button and panel, with BranchToggle's switches below the cuts. */
function filterNode(mm, counts) {
  const st = mm.state;
  const offN = st.off.size;
  const said = [st.cut !== 'all' ? mm.cutName : null, offN ? plural(offN, 'branch hidden', 'branches hidden') : null].filter(Boolean).join(' · ');
  // kept in its place whatever the phase holds (MapFilter v54): it filters the list too
  return n('div', { class: 'tl-mf', 'data-k': 'tl-map-filter' },
    n('details', { class: 'tl-mfd', 'data-map-panel': 'yes', open: st.panel },
      n('summary', { class: `tl-fbtn${said ? ' on' : ''}`, 'aria-label': said ? `Showing ${said}: change the filter` : MAP_WORDS.filter }, icon('funnel'), said ? n('span', {}, said) : null),
      panelNode(mm, counts)),
    said ? n('button', { type: 'button', class: 'tl-fx', 'data-map-clear': 'yes', 'aria-label': 'Show everything' }, icon('close')) : null);
}

/**
 * MapFilter's panel, keyed as the frame is (S-025 AC5): drawn again only when its cut, its switches or its counts change,
 * so a minute that changes none leaves its switch rows as they are (timeline.js domOf; installMap's fill).
 */
function panelNode(mm, counts) {
  const st = mm.state;
  const bp = baseParts(mm.base);
  const sig = JSON.stringify([st.cut, st.listed, [...st.off].sort(), DRAWN_CUTS.map(([id]) => counts[id])]);
  if (!bp.panel || bp.panel.sig !== sig) {
    const children = panelParts(mm, counts);
    bp.panel = { sig, key: `p${bp.id}-${hashOf(sig)}`, children, html: children.map(toHtml).join('') };
  }
  const v = bp.panel;
  const node = n('div', { class: 'tl-fpanel', role: 'group', 'aria-label': MAP_WORDS.panelHead, 'data-sig': v.key }, v.children);
  // its stand-in holds nothing: the panel lies over the page, so the moment before it is filled moves nothing under it
  node.keep = { sig: v.key, html: v.html, stand: ' ' };
  return node;
}

/**
 * BranchToggle's switches (S-030 AC5): Main, then the branches, newest first. Those switched off are always listed, one of
 * another phase's map too; the others carry where their lane runs (`data-a`, `data-b`), hidden until the page shows those
 * on the screen (installMap), or every one once "List all" is pressed, until the panel closes. A branch alone on the map
 * has no "List all", so its switch is never hidden.
 */
function panelParts(mm, counts) {
  const st = mm.state;
  const last = (l) => l.ss[l.ss.length - 1].t;
  const here = mm.base.lanes.slice().sort((p, q) => last(q) - last(p) || q.a - p.a);
  const has = new Set(here.map((l) => l.key));
  const away = (mm.base.all || []).flatMap((b) => b.lanes).filter((l) => st.off.has(l.key) && !has.has(l.key) && has.add(l.key));
  const row = (l) => ({ key: l.key, title: l.title, sub: [l.label, [l.code, l.word].filter(Boolean).join(' ')].filter(Boolean).join(' · ') });
  const lanes = [{ key: 'main', title: MAP_WORDS.main, sub: MAP_WORDS.mainWhat },
    ...here.map((l) => ({ ...row(l), at: st.off.has(l.key) ? null : { 'data-a': String(l.x0), 'data-b': String(l.x1), hidden: !st.listed && here.length > 1 } })), ...away.map(row)];
  return [
    // its first line stays in place while the panel scrolls, with SidePanel's close button: the panel lies over its own button (L-0196)
    n('div', { class: 'hd' }, n('h4', {}, MAP_WORDS.panelHead), n('button', { type: 'button', class: 'x', 'data-map-close': 'yes', 'aria-label': 'Close' }, n('i', {}, icon('close')))),
    n('div', { class: 'chips' }, DRAWN_CUTS.map(([id, name]) => n('button', { type: 'button', 'data-map-cut': id, 'aria-pressed': String(st.cut === id) },
      name, id === 'all' ? null : n('span', {}, ` ${counts[id]}`)))),
    n('p', {}, MAP_WORDS.panelNote),
    n('div', { class: 'tl-br' },
      n('h4', {}, MAP_WORDS.branches, n('button', { type: 'button', class: 'all', 'data-map-lanes': 'all' }, MAP_WORDS.showAll)),
      n('ul', {}, lanes.map((l) => {
        const on = !st.off.has(l.key);
        return n('li', l.at || {}, n('span', { class: 't' }, n('b', {}, l.title), l.sub ? n('small', { class: 'code' }, l.sub) : null),
          n('button', { type: 'button', class: 'sw', role: 'switch', 'aria-checked': String(on), 'data-map-lane': l.key, 'aria-label': `${on ? 'Hide' : 'Show'} ${l.title}` }, n('i', {})));
      })),
      here.length > 1 ? n('button', { type: 'button', class: 'more', 'data-map-list': 'all', hidden: st.listed }, MAP_WORDS.listAll(here.length)) : null,
      n('p', {}, MAP_WORDS.branchNote),
      mm.base.none ? n('p', {}, MAP_WORDS.noMilestone(mm.base.none)) : null)];
}

/** MapFold's one line: the row at the pointer's number, the phase's name, a square per milestone in its colour, Now blue. */
function foldLine(mm, atNumber) {
  const b = mm.base;
  const nowIn = mm.now ? (b.stations.find((s) => s.e.id === mm.now) || { holders: [] }).holders : [];
  const sq = b.milestones.map((x) => {
    const evs = b.stations.filter((s) => s.holders.includes(x.number));
    const cls = nowIn.includes(x.number) ? 'on' : x.planned ? 'plan' : evs.some((s) => s.e.waits_on_owner) ? 'wait'
      : evs.some((s) => BAD.has(String(s.e.state || '').toLowerCase())) ? 'bad' : '';
    return n('i', { class: cls, title: `${x.number} ${x.title}` });
  });
  return n('p', { class: 'tl-mfold' }, n('b', { 'data-k': 'tl-map-at' }, atNumber || ''), atNumber ? ' · ' : null,
    n('span', {}, b.mode === 'phase' ? b.phase || NR : MAP_WORDS.mainLabel), sq.length ? n('span', { class: 'sq', 'aria-hidden': 'true' }, sq) : null);
}

/** The frame's node: its name, its drawing, and its markup for the page to compare (`keep`, not an attribute). */
function frameNode(mm) {
  const f = frameOf(mm);
  const node = n('div', { class: 'tl-bm-vp', 'data-sig': f.key }, f.children);
  node.keep = { sig: f.key, html: f.html, stand: f.stand };
  return node;
}

/** The card's own grounds, under all it holds: the one glass, and the thin veil of the card's colour over it (S-031 AC4). */
const grounds = () => [n('i', { class: 'tl-mg', 'aria-hidden': 'true' }), n('i', { class: 'tl-mv', 'aria-hidden': 'true' })];

/**
 * The card for a map that can't be drawn (S-031 AC8): `words` in the map's place, and `row` at the foot as it was. `was`
 * is the last map drawn here ({ h, down }), whose height the card keeps; with none, or folded, it is as low as when folded.
 * Drawn apart from the map's own code, which has just failed.
 */
export function brokenCard(words, row, was) {
  const said = n('p', { class: 'tl-mbroken', 'data-k': 'tl-map-broken' }, words);
  const bare = row ? '' : ' norow';
  if (!was) return n('section', { class: `tl-mc folded${bare}`, 'data-k': 'tl-map', 'aria-label': 'The map' }, grounds(), rowNode(row, null), said);
  return n('section', { class: `tl-mc${was.down ? ' lower' : ''}${bare}`, 'data-k': 'tl-map', 'aria-label': 'The map' }, grounds(),
    n('div', { class: 'tl-bm-vp' }, n('svg', { class: 'tl-bm-stand', width: '1', height: String(was.h), 'aria-hidden': 'true' }), said), n('i', { class: 'tl-mt', 'aria-hidden': 'true' }), rowNode(row, null));
}

/**
 * The row at the card's foot, 44 high: the line (or what is being read, in its place), and the filter. Never empty: null for
 * a project the desk can't show, which has no line, and the card then ends without it, unless a filter is on, to be taken off.
 */
const rowNode = (line, filter, on = false) => (line || on ? n('div', { class: 'tl-mrow' }, line, filter) : null);

/**
 * MapCard: the branch map (or, folded, its one line), the row under it with ProjectSummary's line (piece 14's) and
 * MapFilter's button, the selected milestone's chip and MapFold's handle. `said` is what the desk is reading, which stands
 * in the line's place (S-031 AC6). `ahead` is Ahead's model (tl-ahead.js): the plan past Now is drawn beside the branch map
 * and shown in its place while Ahead is at the fixed centre (PlanAheadMap; installMap sets `tl-ahead-on` on the document,
 * timeline.css). While the desk checks, the same map is drawn: the page's `reading` greys it, by colour alone, in one place
 * (timeline.css, "the greyed map").
 */
export function mapNode(m, mm, counts, atNumber = null, ahead = null, said = null) {
  const st = mm.state;
  const line = said || (summaryShown(m) ? summaryNode(m) : null);
  const handle = n('button', { type: 'button', class: 'tl-mhd', 'data-map-fold': 'yes', 'aria-label': MAP_WORDS.fold, 'aria-expanded': String(!st.folded) });
  // a first open with nothing read yet: the row alone, under the buttons
  if (!m.parts.main) return n('section', { class: 'tl-mc bare', 'data-k': 'tl-map', 'aria-label': 'The map' }, grounds(), n('i', { class: 'tl-mt', 'aria-hidden': 'true' }), rowNode(line, null));
  if (st.folded) return n('section', { class: `tl-mc folded${line ? '' : ' norow'}`, 'data-k': 'tl-map', 'aria-label': 'The map, folded' }, grounds(), rowNode(line, null), foldLine(mm, atNumber), handle);
  // MilestoneSelect v56: "2.2 M6 ×", the number and the code (its short name where no code is on record), its whole name
  // in the chip's title
  const chip = mm.chip ? n('p', { class: 'tl-mchip', title: [mm.chip.number, mm.chip.title, mm.chip.code].filter(Boolean).join(' ') },
    n('span', { class: 'cw' }, n('span', { class: 'no' }, `${mm.chip.number} `), mm.chip.code ? n('span', { class: 'code' }, mm.chip.code) : shortNames([mm.chip.title])[0]),
    n('button', { type: 'button', 'data-map-sel': 'none', 'aria-label': `${MAP_WORDS.clearSel}, ${mm.chip.number}` }, icon('close'))) : null;
  const down = downOf(mm.base);
  const on = st.cut !== 'all' || st.off.size > 0;
  return n('section', { class: `tl-mc${down ? ' lower' : ''}${line || on ? '' : ' norow'}${on ? ' filtering' : ''}${said ? ' says' : ''}`, 'data-k': 'tl-map', 'aria-label': 'The map' }, grounds(),
    // the frame keeps its elements across a redraw that draws the same (data-sig, and its markup as `keep`;
    // timeline.js domOf; S-025 AC5)
    frameNode(mm), ahead && !ahead.reading ? planFrame(ahead, mm.base, m.name, down) : null,
    n('i', { class: 'tl-mt', 'aria-hidden': 'true' }), chip, rowNode(line, m.head ? null : filterNode(mm, counts), on), handle); // S-032 AC4: the filter comes with the whole list
}

// ---------- on the page ----------
/**
 * Where a floating piece stands when it is shown. A button on its way out or in is a few px off its place (S-031 AC1); the
 * pointer and the list's window are counted from the place itself, so nothing moves with the buttons (J2).
 */
export function shownPlace(el, win) {
  const r = el.getBoundingClientRect();
  const slip = win && typeof win.getComputedStyle === 'function' ? /^\S+ (-?[\d.e-]+)px/.exec(String(win.getComputedStyle(el).translate || '')) : null;
  const by = slip ? Number(slip[1]) : 0;
  const at = (v) => Math.round((v - by) * 100) / 100;
  return { left: r.left, right: r.right, top: at(r.top), bottom: at(r.bottom) };
}
/** The list's window: from the floating band's foot to the tab bar's top. */
function listWindow(win, doc) {
  const h = win && Number.isFinite(win.innerHeight) ? win.innerHeight : 0;
  try {
    const band = doc && doc.querySelector ? doc.querySelector('.tl-band') : null;
    const bar = doc && doc.querySelector ? doc.querySelector('.tl-tabbar') : null;
    const top = band ? Math.max(0, band.getBoundingClientRect().bottom) : 0;
    const bottom = bar ? Math.min(h, shownPlace(bar, win).top) : h;
    return bottom > top ? { top, bottom } : { top: 0, bottom: h };
  } catch {
    return { top: 0, bottom: h };
  }
}
let kept = null;
/**
 * Keeps the centre line where it is on the screen (`y`), or lets it go back to the middle (null). S-030 AC4: a drawing that
 * makes the map a row or more taller moves the middle of what is left under it; the row being read and the pointer on it
 * stay where they are until the owner moves the page.
 */
export function keepCentre(y) {
  kept = Number.isFinite(y) ? y : null;
}
/** FixedCentre's centre line: the middle of the list's window, or where it is kept. */
export function centreY(win, doc) {
  const { top, bottom } = listWindow(win, doc);
  return kept !== null && kept > top && kept < bottom ? kept : (top + bottom) / 2;
}
const UNDER_BAND = 20; // the clear page under the card (S-031 AC4)
/**
 * How far down the page an element stands from where it lands: its middle from the pointer (FixedCentre), a level's heading
 * standing for it; one taller than the room there its top just under the band, so its first words are in view and the
 * pointer is still inside it.
 */
const offPointer = (el, win, doc) => {
  const r = ([...(el.children || [])].find((c) => c.classList && c.classList.contains('hd')) || el).getBoundingClientRect();
  const { top, bottom } = listWindow(win, doc);
  return r.height > bottom - top - 2 * UNDER_BAND ? r.top - top - UNDER_BAND : r.top + r.height / 2 - centreY(win, doc);
};
/**
 * Brings one element to the pointer (FixedCentre). Scrolling moves the floating band, and with it the pointer, so it
 * measures again until the two meet or the page's end stops it.
 */
export function toPointer(el, win, doc) {
  for (let i = 0; i < 6; i++) {
    const off = offPointer(el, win, doc);
    if (Math.abs(off) <= 1) return;
    const was = win.scrollY;
    win.scrollBy(0, off);
    if (win.scrollY === was) return;
  }
}
/**
 * Where each lane's name goes along its lane, in the map's own units (the mockup's v13sync and v33Lanes; S-030 AC4): in
 * sight while any of its lane is, from the frame's left edge and never before the lane's start; inside the frame's right
 * edge; and never past the room its line keeps for it (its lane's end, or a whole name's width from its start where the
 * lane is shorter), and none once its lane's end has left the frame. A name that would still sit on one before it on its
 * line steps right of it.
 *
 * `under` (S-031 AC4): the name of a lane behind the top row stands under its line, where the next lane's names are. They
 * keep their places, and it takes the first room left beside them, whole or cut; where even its number has none, the title in its way gives up what that number
 * needs and no more (L-0197).
 *
 * `view.marks` (S-049 AC1): what no name may touch, the ring ({ x, y, r }) or what stands for it ({ x, y, w, h }, its middle and
 * its size). A name in its way steps past it, as far as the room its line keeps lets it, or is cut before it.
 *
 * `names` are { x0, x1, w, y, under, num }, `num` the width of its pull request's number; `view` is { left, right, marks } in the map's units. Returns each name's x; { x, w }
 * for a name that fits only cut to `w` (cutName); or null for one with no room even cut, or whose lane is out of sight.
 */
export function placeLabels(names, view) {
  const at = names.map(() => null);
  const from = view.left + 4;
  // from where a name may start to where it must end
  const room = (t) => [Math.max(t.x0, from), Math.min(view.right - 6, Math.max(t.x1, t.x0 + t.w)) + 0.5];
  const least = (t) => Math.min(t.w, CUT_MIN);
  const number = (t) => Math.min(t.w, Math.ceil(t.num || CUT_MIN)); // the room its number needs, and no letter of its title
  const placed = new Map(); // a line -> the names on it so far
  // the room each mark takes from a name on its line: { x, w }
  const marksBy = (t) => list(view.marks).flatMap((m) => {
    const dy = Math.max(t.y - 10 - m.y, 0, m.y - (t.y + 2));
    const half = m.r ? (dy < m.r ? Math.sqrt(m.r * m.r - dy * dy) : 0) : dy < m.h / 2 ? m.w / 2 : 0;
    return half ? [{ x: m.x - half - NEAR_MARK + GAP, w: 2 * (half + NEAR_MARK - GAP) }] : [];
  });
  names.forEach((t, i) => {
    if (t.under || t.x1 <= view.left) return;
    let [x, end] = room(t);
    const on = placed.get(t.y) || [];
    for (const p of on) if (x < p.x + p.w + GAP && x + t.w > p.x - GAP) x = p.x + p.w + GAP;
    for (const p of marksBy(t)) {
      const past = p.x + p.w + GAP;
      if (past <= x || p.x - GAP >= Math.min(end, x + t.w)) continue;
      // before it, or past it: whole where it can be, else where more of it is seen. A lane's row is free for a little
      // past its name's end (drawLanes), so a name that steps past the mark over its lane's start keeps its width
      const to = Math.min(view.right - 6, Math.max(end, Math.min(past, t.x0 + MAP_SIZES.dx) + t.w)) + 0.5;
      if (to - past > p.x - GAP - x) [x, end] = [past, to]; else end = p.x - GAP;
    }
    const w = Math.min(t.w, Math.floor(end - x));
    if (w < least(t)) return;
    at[i] = { x, w };
    placed.set(t.y, [...on, at[i]]);
  });
  names.forEach((t, i) => {
    if (!t.under || t.x1 <= view.left) return;
    const [start, end] = room(t);
    const beside = names.flatMap((o, k) => (at[k] && Math.abs(o.y - t.y) < NAME_H ? [{ ...at[k], k }] : []));
    const marks = marksBy(t);
    const gaps = () => {
      const out = [];
      let x = start;
      for (const p of [...beside, ...marks].sort((a, b) => a.x - b.x)) {
        if (p.x + p.w + GAP <= x) continue;
        out.push([x, Math.min(end, p.x - GAP)]);
        x = Math.max(x, p.x + p.w + GAP);
      }
      return [...out, [x, end]].map(([a, b]) => ({ x: a, w: Math.min(t.w, Math.floor(b - a)) }));
    };
    const best = () => { const g = gaps(); return g.find((x) => x.w >= t.w) || g.reduce((a, b) => (b.w > a.w ? b : a)); };
    let to = best();
    if (to.w < number(t)) {
      // the one that has to give up the least, down to its own number; the others are left as they are
      let most = null;
      for (const p of beside) {
        if (p.x >= end || p.x + p.w <= start) continue;
        const whole = p.w;
        for (p.w = Math.floor(whole); p.w >= number(names[p.k]); p.w -= 1) {
          const freed = best();
          if (freed.w < number(t)) continue;
          if (!most || whole - p.w < most.lost) most = { k: p.k, w: p.w, lost: whole - p.w, to: freed };
          break;
        }
        p.w = whole;
      }
      if (most) { at[most.k].w = most.w; to = most.to; }
    }
    if (to.w >= number(t)) at[i] = to;
  });
  return at.map((p, i) => (!p ? null : p.w < names[i].w ? { x: Math.round(p.x), w: p.w } : Math.round(p.x)));
}
const GAP = 8; // between two names on a line
const NAME_H = 14; // two names nearer than this, one above the other, are on one line
const NEAR_MARK = 2; // between a name and a mark's casing

/** The narrowest a cut name is drawn: its pull request's number, or a letter or two before the "…"; narrower, it is hidden. */
export const CUT_MIN = 40;
const DOTS = 10; // the "…", as drawn

/** How wide a name's pull request number is drawn, or null for a name without one. */
function numberWidth(t) {
  const parts = partsOfName(t);
  const i = parts.findIndex((c) => ` ${c.getAttribute ? String(c.getAttribute('class') || '') : ''} `.includes(' cd '));
  if (i < 0) return null;
  const wide = widthsOf(t, parts)[i];
  return wide.at(-1) - wide[spaceAt(parts[i].textContent)];
}
/** How many spaces a part starts with: at the start of a name they are not drawn. */
const spaceAt = (text) => text.length - text.trimStart().length;
const partsOfName = (t) => [...t.childNodes].filter((c) => String(c.nodeName || c.tagName || '').toLowerCase() !== 'title');

/** How wide each part of a name is drawn, letter by letter from its start; measured once, while it is drawn whole. */
function widthsOf(t, parts) {
  if (t._widths) return t._widths;
  const guess = (text) => [...Array(text.length + 1).keys()].map((k) => k * 6.6);
  let at = 0;
  t._widths = parts.map((c) => {
    const text = c.textContent;
    let v = guess(text);
    if (typeof t.getSubStringLength === 'function') {
      try { v = v.map((_, k) => (k ? t.getSubStringLength(at, k) : 0)); } catch { /* the page can't measure it now: the usual width */ }
    }
    at += text.length;
    return v;
  });
  return t._widths;
}

/**
 * A lane's name cut to `w` of the map's units, or drawn whole again (`w` null): its words from the end with "…", then its
 * sprint's number, then GitHub's word for it, and its pull request's number last (S-030 AC3). Its title keeps the whole
 * name. The words drawn whole, and their widths, are kept on the element for the next time.
 */
export function cutName(t, w) {
  const want = w == null ? '' : String(Math.floor(w));
  if ((t.getAttribute('data-cut') || '') === want) return;
  const parts = partsOfName(t);
  if (!t._whole) t._whole = parts.map((c) => c.textContent);
  const wide = widthsOf(t, parts);
  const cls = (c) => ` ${c.getAttribute ? String(c.getAttribute('class') || '') : ''} `;
  const texts = [...t._whole];
  if (w != null) {
    const size = texts.map((x, i) => wide[i][x.length]);
    const words = parts.findIndex((c) => c.nodeType === 3);
    const order = [words, parts.findIndex((c) => cls(c).includes(' no ')), parts.findIndex((c) => cls(c).includes(' w ')), parts.findIndex((c) => cls(c).includes(' cd '))].filter((i) => i >= 0);
    for (const i of order) {
      const first = texts.findIndex(Boolean);
      const over = size.reduce((a, b) => a + b, 0) - (first < 0 ? 0 : wide[first][spaceAt(texts[first])]) - w;
      if (over <= 0) break;
      // only the words end in "…"; a number is there whole or not at all, but where it is all there is
      const alone = i === order[order.length - 1] || (i !== words && size.every((v, j) => j === i || !v));
      let k = 0;
      if (i === words || alone) for (let j = 1; j < texts[i].length; j += 1) if (wide[i][j] + DOTS <= size[i] - over) k = j;
      const kept = texts[i].slice(0, k).trimEnd();
      texts[i] = kept ? `${kept}…` : '';
      size[i] = kept ? wide[i][k] + DOTS : 0;
    }
  }
  parts.forEach((c, i) => { if (c.textContent !== texts[i]) c.textContent = texts[i]; });
  if (w == null) t.removeAttribute('data-cut'); else t.setAttribute('data-cut', want);
}

/** The number of the row at the pointer, as its small line draws it (LevelRails), or its level's number. */
function numberAt(el) {
  if (!el) return '';
  const t = String(el.getAttribute('data-row') || '');
  return /^\d+(\.\d+)*$/.test(t) ? t : '';
}

/**
 * The map's behaviour on the page: the window over the rows in view and the pan that centres it, the stations in view
 * drawn as icons, the ring round the step read, the folded line's number, and the owner's taps. `viewOf(repo)` is
 * the opening's view of a project's page (its `map` holds the choices); `redraw(anchor)` draws the place again, keeping
 * the row `anchor` where it is; `mark()` marks the row at the pointer anew after the page was drawn (a drawing takes the
 * mark off); `drawMap(repo, look)` draws the card's map again alone, for the phase the pointer came to; `readAt(id, look)` tells of the step read what the drawing doesn't hold (tl-page.js
 * readOnMap). Returns { sync }.
 */
export function installMap({ doc, win, viewOf, redraw, mark = null, drawMap = null, readAt = null }) {
  // the page's own document; a document that cannot be searched (a core screen's, or none) has no map to place
  const q = (sel) => (doc && typeof doc.querySelector === 'function' ? doc.querySelector(sel) : null);
  const qa = (sel) => (doc && typeof doc.querySelectorAll === 'function' ? [...doc.querySelectorAll(sel)] : []);
  let raf = 0;
  let scrolled = { panel: null, repo: null, top: 0 }; // the filter's open panel, its project, and where the owner scrolled it
  const state = (repo) => {
    const v = viewOf(repo);
    if (!v.map || typeof v.map !== 'object') v.map = {};
    if (!(v.map.off instanceof Set)) v.map.off = new Set();
    return v.map;
  };
  const shown = () => { const el = q('[data-k="tl-page"]'); return el ? el.getAttribute('data-project') : null; };
  const anchor = () => anchorRow(q('.tl-list .is-centre'));
  const sync = () => {
    raf = 0;
    try {
      place_();
    } catch (err) {
      // the map stays as drawn; the failure is said, never swallowed
      if (typeof console !== 'undefined') console.error('timeline: placing the map', err);
    }
  };
  let drawn = true; // the page was drawn since the map was last placed
  const anchorRow = (el) => (el ? el.getAttribute('data-row') || (el.closest && el.closest('[data-row]') ? el.closest('[data-row]').getAttribute('data-row') : null) : null);
  /**
   * TopPills: the phase pill names the phase of the row at the pointer, and the map shows it (MilestoneSelect: the whole
   * phase); in Ahead, and where a row is in none, the project's own (v54). The phase is the page's own section that holds
   * the row (v56's phInView), as a session's or a handover's row carries an id and no number. Between two rows both stay
   * as they are. The map is drawn again only as the phase changes, and alone.
   */
  const followPhase = (at) => {
    const pill = q('.tl-pill.phase[data-phase]');
    if (!pill) return;
    const own = pill.getAttribute('data-phase');
    const repo = shown();
    const s = repo ? state(repo) : {};
    const sec = at ? at.closest('.tl-lv.phase') : null;
    const p = sec ? partsOf(sec.getAttribute('data-row')) : at && at.hasAttribute('data-row') ? partsOf(at.getAttribute('data-row')) : null;
    const ph = (at ? p && PHASES[p[0] - 1] : PHASES[s.look - 1]) || own;
    const look = ph === own ? null : PHASES.indexOf(ph) + 1;
    if (repo && look !== (s.look || null)) {
      s.look = look;
      if (typeof drawMap === 'function') { drawMap(repo, look); fill(); }
    }
    const nm = pill.querySelector('summary .nm');
    if (!nm || nm.textContent === ph) return;
    nm.textContent = ph;
    const no = String(PHASES.indexOf(ph) + 1);
    const pn = pill.querySelector('summary .pn');
    if (pn) pn.textContent = no;
    pill.querySelector('summary').setAttribute('aria-label', `Phase ${no}, ${ph}: go to a phase`);
  };
  /** PlanAheadMap: the window over the stations whose rows are in the list's window, the pan that centres it, the arrow. */
  const placePlan = (vp, at, top, bottom) => {
    const svg = vp.querySelector('svg.tl-pm');
    const inner = vp.querySelector('.tl-pm-in');
    if (!svg || !inner) return;
    const seen = new Set();
    for (const el of qa('.tl-ahead [data-ahk]')) {
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.bottom > top + 8 && r.top < bottom - 8) seen.add(el.getAttribute('data-ahk'));
    }
    const sts = [...svg.querySelectorAll('g.ps')].map((g) => ({ x: Number(g.getAttribute('data-x')), y: Number(g.getAttribute('data-y')), keys: g.getAttribute('data-in').split(' ') }));
    const xs = sts.filter((s) => s.keys.some((k) => seen.has(k))).map((s) => s.x);
    const W = Number(svg.getAttribute('width')) || 0;
    const width = vp.clientWidth || 0;
    const w = svg.querySelector('rect.win');
    let tx = 0;
    if (xs.length) {
      const [a, b] = [Math.max(1, Math.min(...xs) - 16), Math.max(...xs) + 16];
      if (w) { w.setAttribute('x', String(a)); w.setAttribute('width', String(b - a)); w.setAttribute('opacity', '1'); }
      if (W > width) tx = Math.max(width - W, Math.min(0, width / 2 - (a + b) / 2));
    } else if (w) w.setAttribute('opacity', '0');
    const key = at ? at.getAttribute('data-ahk') : null;
    const g = key ? sts.find((s) => s.keys.includes(key)) : null;
    // a window wider than the card (a phase's heading stands for all its milestones) never leaves the pointer's own station,
    // or its name, at the card's edge
    if (g && W > width) tx = Math.max(width - W, Math.min(0, Math.min(width - 60 - g.x, Math.max(60 - g.x, tx))));
    if (inner.style) inner.style.transform = `translateX(${Math.round(tx)}px)`;
    pointArrow(inner, g && g.x + tx >= 0 && g.x + tx <= width ? `translate(${g.x} ${g.y})` : 'translate(-99 0)');
  };
  /** The plan's arrow, and its casing with it. */
  const pointArrow = (inner, to) => { for (const a of inner.querySelectorAll('path.arw')) if (a.getAttribute('transform') !== to) a.setAttribute('transform', to); };
  const set = (el, k, v) => { if (el && el.getAttribute(k) !== v) el.setAttribute(k, v); };
  /** Shows what marks the step read, and its casing, at `x` and `y`; hides them where `x` is null. At once: nothing slides or fades. */
  const putAt = (els, x, y = 0) => {
    for (const el of els) {
      if (!el) continue;
      if (x == null) { set(el, 'display', 'none'); continue; }
      set(el, 'transform', `translate(${x} ${y})`);
      if (el.hasAttribute('display')) el.removeAttribute('display');
    }
  };
  const place_ = () => {
    if (drawn) { drawn = false; if (typeof mark === 'function') mark(); }
    const card = q('[data-k="tl-map"]');
    // the card turns as Ahead's divider passes the pointer; the mark is the document's, so no redraw of the page takes it off
    const root = doc && doc.documentElement ? doc.documentElement : null;
    const cy = centreY(win, doc);
    const plan = card ? card.querySelector('.tl-pm-vp') : null;
    const dv = plan ? q('.tl-ahead .dv') : null;
    const dr = dv ? dv.getBoundingClientRect() : null;
    const turned = Boolean(dr && dr.height > 0 && dr.top <= cy);
    if (root && root.classList && root.classList.contains('tl-ahead-on') !== turned) root.classList[turned ? 'add' : 'remove']('tl-ahead-on');
    followPhase(q('.tl-list .is-centre'));
    if (!card) return;
    const centre = q('.tl-centre');
    if (centre && centre.style) centre.style.top = `${Math.round(cy)}px`;
    const at = q('.tl-list .is-centre');
    const atNo = card.querySelector('[data-k="tl-map-at"]');
    const no = numberAt(at);
    if (atNo && atNo.textContent !== no) atNo.textContent = no;
    const svg = card.querySelector('svg.tl-bm');
    const vp = card.querySelector('.tl-bm-vp');
    const inner = card.querySelector('.tl-bm-in');
    if (!svg || !vp || !inner) return;
    const { top, bottom } = listWindow(win, doc);
    const byId = new Map();
    for (const g of svg.querySelectorAll('g.st[data-n]')) byId.set(g.getAttribute('data-n'), g);
    if (turned) { placePlan(plan, at, top, bottom); return; }
    const xs = [];
    const vis = new Set();
    for (const el of qa('.tl-list [data-event]')) {
      const g = byId.get(el.getAttribute('data-row'));
      if (!g) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom > top + 8 && r.top < bottom - 8 && r.height > 0) { xs.push(Number(g.getAttribute('data-x'))); vis.add(g); }
    }
    for (const g of byId.values()) {
      if (vis.has(g)) g.classList.add('vis');
      else if (g.classList.contains('vis')) g.classList.remove('vis');
    }
    // each mark's casing is as big as the mark is now
    const under = inner.querySelectorAll('.tl-cs circle.c');
    if (under.length) svg.querySelectorAll('g.st').forEach((g, i) => {
      const size = String(casingR((c) => g.classList.contains(c)));
      if (under[i] && under[i].getAttribute('r') !== size) under[i].setAttribute('r', size);
    });
    // FixedCentre, S-049: the step read has a ring round its own dot, or, with none, a line at its place in time; at a
    // milestone's or sprint's heading, that part's dots have the dashed edge a chosen milestone has
    const num = at ? at.getAttribute('data-row') : null;
    const step = at ? at.getAttribute('data-event') : null;
    const station = step && byId.get(num) ? { x: Number(byId.get(num).getAttribute('data-x')), y: Number(byId.get(num).getAttribute('data-y')) } : null;
    const read = step && typeof readAt === 'function' ? readAt(step, state(shown()).look) : null;
    const line = step && !station && read && read.x != null ? read.x : null;
    const folded = new Set(read && !at.querySelector('[data-roll][aria-expanded="true"]') ? read.folded : []);
    for (const [k, g] of byId) if (g.classList.contains('in') !== folded.has(k)) g.classList[folded.has(k) ? 'add' : 'remove']('in');
    const part = at && !step && at.closest('details.tl-lv') ? num || at.closest('details.tl-lv').getAttribute('data-row') : null;
    const dots = part ? [...byId.values()].filter((g) => g.getAttribute('data-in').split(' ').includes(part)).map((g) => Number(g.getAttribute('data-x'))) : [];
    const edge = dots.length ? [Math.min(...dots) - 16, Math.max(...dots) + 16] : null;
    for (const r of inner.querySelectorAll('rect[data-own]')) {
      const [x, w] = edge ? [edge[0], edge[1] - edge[0]] : part ? [0, 0] : r.getAttribute('data-own').split(' ').map(Number);
      set(r, 'x', String(x));
      set(r, 'width', String(w));
      set(r, 'class', w ? 'sel' : '');
      if (!w) set(r, 'display', 'none'); else if (r.hasAttribute('display')) r.removeAttribute('display');
    }
    const W = Number(svg.getAttribute('width')) || 0;
    const width = vp.clientWidth || 0;
    const win_ = svg.querySelector('rect.win');
    let tx = 0;
    if (xs.length) {
      const a = Math.min(...xs) - 15;
      const b = Math.max(...xs) + 15;
      if (win_) { win_.setAttribute('x', String(a)); win_.setAttribute('width', String(b - a)); win_.setAttribute('opacity', '1'); }
      if (W > width) tx = Math.max(width - W, Math.min(0, width / 2 - (a + b) / 2));
    } else if (win_) {
      win_.setAttribute('opacity', '0');
      // no step with a dot in view: at a phase's heading its first one, else the newest end of the map, unless what is at the
      // pointer says where (below)
      const first = num && !step && [...byId.values()].find((g) => g.getAttribute('data-in').split(' ').includes(num));
      if (W > width) tx = first ? Math.max(width - W, Math.min(0, width / 2 - Number(first.getAttribute('data-x')))) : width - W;
    }
    if (W > width) {
      // S-049 AC1, AC2: the map goes to what is at the pointer, no further than it need: a dotless step's place in time, with
      // its words; the whole ring, clear of the chip under main where the map can go so far; and a part's edge, or as much of
      // it as there is room for
      const chip = station && station.y === Number(svg.getAttribute('data-main')) ? card.querySelector('.tl-mchip') : null;
      const words = WORDS_W / 2 + 12;
      const [lo, hi] = line != null ? [words - line, width - words - line]
        : station ? [(chip ? Math.min(width / 2, chip.offsetLeft + chip.offsetWidth) : 0) + RING_CASE + 2 - station.x, width - RING_CASE - 2 - station.x]
          : edge ? [Math.min(-edge[0], width - edge[1]), Math.max(-edge[0], width - edge[1])] : [-Infinity, Infinity];
      tx = Math.max(width - W, Math.min(0, Math.min(hi, Math.max(lo, tx))));
    }
    if (inner.style) inner.style.transform = `translateX(${Math.round(tx)}px)`;
    // the pan moves rather than slides in from the start: it eases only once this frame has been placed (BranchMap v33)
    if (inner.getAttribute('data-placed') !== 'yes') {
      const mark = () => inner.setAttribute('data-placed', 'yes');
      if (typeof win.requestAnimationFrame === 'function') win.requestAnimationFrame(mark); else mark();
    }
    const cs = inner.querySelector('.tl-cs');
    putAt([svg.querySelector('g.rg'), cs && cs.querySelector('.rg')], station && station.x, station && station.y);
    const none = svg.querySelector('g.rn');
    const says = Boolean(step && !station);
    const marks = station ? [{ ...station, r: RING_CASE }] : [];
    putAt([none], says ? 0 : null);
    putAt([says && none && none.querySelector('.rl'), cs && cs.querySelector('.rl')], line);
    if (says && none) {
      // its words, whole and in sight
      const main = Number(svg.getAttribute('data-main'));
      const x = Math.max(WORDS_W / 2 + 6 - tx, Math.min(width - tx - WORDS_W / 2 - 6, line != null ? line : width / 2 - tx));
      putAt([none.querySelector('.rw')], Math.round(x));
      marks.push({ x, y: wordsAt(main), w: WORDS_W + 6, h: 24 });
      if (line != null) marks.push({ x: line, y: main / 2, w: 8, h: main });
    }
    // the lanes' names: in sight and inside the frame, in the map's own units, from where the pan is going, not where its
    // easing has it now (BranchMap v33 R4)
    const names = [...svg.querySelectorAll('text.lb[data-x0]')];
    if (names.length) {
      const spec = names.map((t) => {
        // a name is placed by its whole width, measured once, before it is cut
        if (t._spec) return t._spec;
        const measured = typeof t.getComputedTextLength === 'function' ? t.getComputedTextLength() : 0;
        const v = { x0: Number(t.getAttribute('data-x0')), x1: Number(t.getAttribute('data-x1')), w: measured || Number(t.getAttribute('data-w')) || 60, y: Number(t.getAttribute('y')), under: t.getAttribute('data-under') === 'yes' };
        if (measured) { v.num = numberWidth(t); t._spec = v; }
        return v;
      });
      const xs2 = placeLabels(spec, { left: -tx, right: -tx + width, marks });
      names.forEach((t, i) => {
        // a name with no room in sight is hidden (its lane's switch and its title still name it), never cut or on another
        if (xs2[i] == null) { if (!t.classList.contains('nr')) t.classList.add('nr'); return; }
        if (t.classList.contains('nr')) t.classList.remove('nr');
        const at = typeof xs2[i] === 'object' ? xs2[i] : { x: xs2[i], w: null };
        cutName(t, at.w);
        if (t.getAttribute('x') !== String(at.x)) t.setAttribute('x', String(at.x));
      });
    }
    // MapFilter's panel stays above the tab bar, with a scroll of its own (BranchToggle: every switch in reach)
    const panel = card.querySelector('details[open] .tl-fpanel');
    const more = panel ? panel.querySelector('[data-map-list]') : null;
    if (more && !state(shown()).listed) {
      // S-030 AC5: the switches of the lanes on the screen, until "List all" is pressed
      let left = 0;
      for (const li of panel.querySelectorAll('li[data-a]')) {
        const there = Number(li.getAttribute('data-b')) > -tx && Number(li.getAttribute('data-a')) < -tx + width;
        if (li.hasAttribute('hidden') === there) { if (there) li.removeAttribute('hidden'); else li.setAttribute('hidden', ''); }
        if (!there) left += 1;
      }
      if (more.hasAttribute('hidden') !== !left) { if (left) more.removeAttribute('hidden'); else more.setAttribute('hidden', ''); }
    }
    if (panel && panel.style) {
      const pr = panel.getBoundingClientRect();
      const max = Math.max(120, Math.floor(bottom - pr.top - 8));
      if (panel.style.maxHeight !== `${max}px`) panel.style.maxHeight = `${max}px`;
    }
    // drawn anew while it is open, the panel stays where it was scrolled, now that it has its rows and its height; one just
    // opened, or another project's, is at its top (set here, as a panel that is not shown can't be scrolled)
    const repo = shown();
    if (panel !== scrolled.panel || repo !== scrolled.repo) {
      if (panel) panel.scrollTop = scrolled.panel && repo === scrolled.repo ? scrolled.top : 0;
      scrolled = { panel, repo, top: panel ? panel.scrollTop : 0 };
    }
  };
  // a frame (or the filter's panel) drawn while the same one was on the screen comes as a stand-in (timeline.js domOf):
  // where the page put it in that one's place (a redraw that replaces the place), the map moves into it from the one it
  // replaced, before the screen is painted; where its markup differs, it is drawn from its markup
  const fill = () => {
    for (const vp of qa('[data-sig]')) {
      const from = vp._from;
      if (!from) continue;
      vp._from = null;
      if (from === vp) continue;
      const own = from.parentNode && from.closest && from.closest('html') ? null : [...from.childNodes];
      if (own && own.length && from._html === vp._html) {
        vp.textContent = '';
        vp.append(...own);
      } else if (typeof vp._html === 'string' && 'innerHTML' in vp) vp.innerHTML = vp._html;
    }
  };
  const later = () => {
    if (raf) return;
    raf = typeof win.requestAnimationFrame === 'function' ? win.requestAnimationFrame(sync) : (setTimeout(sync, 16), 1);
  };
  const act = (repo, fn) => {
    const s = state(repo);
    const keep = anchor();
    // the control tapped keeps the focus where the panel is drawn anew (its markup changed)
    const f = doc.activeElement;
    const ctl = f && f.getAttribute ? ['data-map-lane', 'data-map-cut', 'data-map-lanes', 'data-map-clear'].find((a) => f.hasAttribute(a)) : null;
    const was = ctl ? `[${ctl}="${String(f.getAttribute(ctl)).replace(/["\\]/g, '\\$&')}"]` : null;
    fn(s);
    redraw(keep);
    // the panel drawn as it was comes as a stand-in, filled by the observer only after this task: fill it now, so the
    // control is on the screen to take the focus back (a "Show all" with nothing hidden changes nothing)
    fill();
    if (was) {
      // a choice that closes the panel (a cut, Show everything) takes its control away: the focus goes back to the
      // filter's button, never to the page's body
      const inPanel = ctl !== 'data-map-clear';
      const again = (inPanel && !s.panel ? null : q(was)) || q('details.tl-mfd > summary');
      if (again && again !== doc.activeElement && typeof again.focus === 'function') again.focus({ preventScroll: true });
    }
    later();
  };
  /** The panel closed: it opens next at its top, with the short list again (S-030 AC5), here at once, so that opening it shows no longer one first. */
  const closed = (repo) => {
    const s = state(repo);
    s.panel = false;
    scrolled = { panel: null, repo: null, top: 0 };
    if (!s.listed) return;
    s.listed = false;
    const panel = q('.tl-fpanel');
    const more = panel ? panel.querySelector('[data-map-list]') : null;
    if (!more) return;
    for (const li of panel.querySelectorAll('li[data-a]')) li.setAttribute('hidden', '');
    more.removeAttribute('hidden');
    panel.setAttribute('data-sig', 'short'); // no longer what its name says: the next drawing makes its own
  };
  /** The panel closed by its close button or Escape: the focus goes back to the filter's button. */
  const shut = (open) => {
    open.open = false;
    const repo = shown();
    if (repo) closed(repo);
    const btn = open.querySelector('summary');
    if (btn && btn.focus) btn.focus({ preventScroll: true });
  };
  doc.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target : null;
    const repo = shown();
    if (!t || !repo) return;
    if (t.closest('[data-map-close]')) { shut(t.closest('details')); return; }
    const cut = t.closest('[data-map-cut]');
    const lane = t.closest('[data-map-lane]');
    const all = t.closest('[data-map-lanes]');
    const listed = t.closest('[data-map-list]');
    const clear = t.closest('[data-map-clear]');
    const fold = t.closest('[data-map-fold]');
    const sel = t.closest('[data-map-sel]');
    if (cut) act(repo, (s) => { s.cut = cut.getAttribute('data-map-cut'); s.panel = s.listed = false; if (s.cut === 'all') s.off = new Set(); });
    else if (lane) act(repo, (s) => { const k = lane.getAttribute('data-map-lane'); if (s.off.has(k)) s.off.delete(k); else s.off.add(k); s.panel = true; });
    else if (all) act(repo, (s) => { s.off = new Set(); s.panel = true; });
    else if (listed) {
      const shownNow = new Set(qa('.tl-br [data-map-lane]').filter((x) => !x.closest('li[hidden]')).map((x) => x.getAttribute('data-map-lane')));
      act(repo, (s) => { s.listed = true; s.panel = true; });
      // the button goes once it has done its work: the focus moves on to the first switch it brought
      const next = qa('.tl-br [data-map-lane]').find((x) => !shownNow.has(x.getAttribute('data-map-lane')));
      if (next && typeof next.focus === 'function') next.focus({ preventScroll: true });
    } else if (clear) act(repo, (s) => { s.cut = 'all'; s.off = new Set(); s.panel = s.listed = false; });
    else if (fold) act(repo, (s) => { s.folded = !s.folded; });
    else if (sel) act(repo, (s) => { s.sel = null; });
    else {
      // a tap outside the open panel closes it, as a popover does
      const open = q('details.tl-mfd[open]');
      if (open && t.closest('[data-map-panel]') !== open) { open.open = false; closed(repo); }
    }
  });
  /** A milestone the owner opened in the list is the selected one; folding the selected one clears it. Saying it twice of one tap changes nothing. */
  const tapped = (d) => {
    const repo = shown();
    const key = d.getAttribute('data-fold');
    if (!repo || !key || !d.classList.contains('milestone')) return;
    const num = key.slice(key.lastIndexOf(' ') + 1);
    // a fold drawn as it already was (a redraw) is no tap: only a change from how it was drawn selects (timeline.js)
    const auto = d.getAttribute('data-auto') === 'yes';
    if ((d.getAttribute('data-drawn') === 'open') === d.open) return;
    const s = state(repo);
    const cur = s.sel === undefined ? (auto ? num : null) : s.sel;
    if (d.open) s.sel = num;
    else if (cur === num) s.sel = null;
  };
  // the panel's own opening and closing is kept for the opening (a redraw keeps it as it was); a milestone opened in the
  // list is the selected one, and folding the selected one clears it (MilestoneSelect v34). Taken at the window, before
  // the page draws the fold again.
  win.addEventListener('toggle', (e) => {
    const d = e.target;
    const repo = shown();
    if (!d || !d.getAttribute || !repo) return;
    if (d.getAttribute('data-map-panel') === 'yes') { if (d.open) state(repo).panel = true; else closed(repo); later(); return; }
    tapped(d);
  }, true);
  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = q('details.tl-mfd[open]');
    if (!open) return;
    e.preventDefault();
    shut(open);
  });
  win.addEventListener('scroll', later, { passive: true });
  // the open panel's own scroll, which reaches the page only on its way down
  doc.addEventListener('scroll', (e) => { if (e.target && e.target === scrolled.panel) scrolled.top = e.target.scrollTop; }, { capture: true, passive: true });
  win.addEventListener('resize', later);
  try {
    const obs = new win.MutationObserver(() => { fill(); drawn = true; later(); });
    obs.observe(doc.body, { childList: true, subtree: true });
  } catch {
    // no observer: the map is placed at each scroll
  }
  later();
  return { sync, fill, tapped };
}
