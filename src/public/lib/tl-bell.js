// The bell and the last look (S-020: AC50, J14). Pure, as src/lib/tl-shell.js is: it gives what the bell, its sheet
// (BellSheet), the new marks (NewMark), the phase heading's count and home's project line (ProjectLine) draw, as trees
// of plain nodes, from the events read and the last look. The last look is the one value Mark as seen writes, the moment
// it was pressed (RFC 3339), to the device's own storage for the desk (J14); it is read and written here through the
// store handed in, and never sent anywhere, committed, or put in the device log (decisions/questions/P-005-sort.md,
// ruling 4). No DOM, no network, no clock: the moment is handed in.
//
// What it draws, from the frozen design (docs/design/library/components/: TopCapsule, BellSheet, NewMark, ProjectLine,
// ProjectStates; docs/design/mockups/timeline-v56-craft.html, v55's bell.js and v56's B2 and B6): the bell, its dot
// meaning new since the owner looked and nothing else, its label with the count; the sheet, "Since you last looked",
// what happened since then across projects, oldest first, a group per project with its count, each entry two lines
// (what happened in plain words, then its time and codes in grey), commits rolled into the step they served, session
// starts and handovers as entries, one line pointing to Needs you in place of what waits, the projects with nothing new
// on one line, the alerts line, and Mark as seen; the first-open and cannot-keep states. Where the design draws an
// example no record holds (the alerts sent, which steps), the words are "not recorded".

import { addressOf, place, repoName } from './tl-address.js';
import { clockWords, TZ } from './tl-home.js';
import { kindWord, plainMarks, titleOf } from './tl-sheets.js';
import { listedEvents } from './sessionevents.js';

export const NR = 'not recorded';
/** Where the device keeps the last looks (J14): one value per project, the moment of Mark as seen. */
export const LOOK_KEY = 'desk-tl-last-look-v2';
/** S-036 AC5: and, per project, the time of the small file of checks and deploys held at that look. */
export const LOOK_FILES_KEY = 'desk-tl-last-look-files-v1';

export const BELL_WORDS = {
  kind: 'Since you last looked',
  firstLabel: 'Since you last looked: nothing to compare yet, this is your first look',
  firstSheet: 'Nothing to compare yet: this is your first look',
  // v56 B6's paragraph is an example in the mockup ("From your next visit …"); J14 has only Mark as seen write the last
  // look, so the words say what starts it
  firstLine: 'Once you tap Mark as seen, this shows what happened since then, and the bell gets its dot when something is new. Nothing is marked new until then.',
  nothingLabel: 'Nothing new since you last looked',
  nothingNew: 'Nothing new',
  needs: 'What waits on you is in Needs you, not here.',
  needsLink: 'Needs you',
  seen: 'Mark as seen',
  cantKeep: 'Mark as seen can’t be kept on this device: its storage can’t be written here, so each visit is a first look.',
  // where looks are held and only the write was refused, the old looks are still read: never "each visit is a first look"
  // (Design round 5)
  cantSave: 'Mark as seen can’t be saved on this device right now. The bell still counts from your last saved look.',
  welcome: 'This is all your projects at once. Once you tap Mark as seen on the bell, anything new since then is marked.',
  // with no project counted the bell offers no Mark as seen: the welcome says where the count starts, as the sheet does
  welcomeAll: 'This is all your projects at once.',
  welcomeStarts: 'The count of what’s new starts from a project’s page, once you open it.',
  nothing: 'nothing new',
  notCounted: 'not counted yet',
  // S-032 AC4: only the head of the project's list is here
  loading: 'still loading',
  noCompare: 'nothing to compare yet',
  // L-0094: a project the desk holds no list of is named, with how to count it; no read is made for it
  howToCount: 'Open a project to count it.',
  // B3: with no project counted, what starts the count (Mark as seen, with nothing counted, would write nothing)
  starts: 'The count starts from a project’s page, once you open it.',
  // a project whose page keeps no list of events (the portfolio): opening it counts nothing, so it is said plainly
  noList: 'not counted: the desk keeps no list of its events',
};

/** "The portfolio" (a repository named so reads as the thing, not a name); any other project by its name. */
const theName = (name) => (name === 'portfolio' ? 'The portfolio' : name);
/** The sentence for the projects whose page keeps no list: "The portfolio isn't counted: the desk keeps no list of its events." */
export function noListWords(list_) {
  if (!list_.length) return null;
  const names = list_.map((p) => theName(p.name));
  const who = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
  return list_.length > 1 ? `${who} aren’t counted: the desk keeps no list of their events` : `${who} isn’t counted: the desk keeps no list of its events`;
}

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
const list = (v) => (Array.isArray(v) ? v : []);
const ms = (t) => (typeof t === 'string' && t !== NR ? Date.parse(t.replace(/-00:00$/, 'Z')) : typeof t === 'number' ? t : NaN);
const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const RFC3339 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

// ---------- the last look on the device (J14) ----------
// J14's one value is one value per project (the owner's answer "One time per project (Recommended)",
// questions/P-005-bell-mark-seen.md): { "<project>": "<RFC 3339>" }, kept on the device only.
const isMoment = (v) => typeof v === 'string' && RFC3339.test(v) && Number.isFinite(ms(v));
/**
 * The last looks the device holds: { looks, files, writable }. `files` is LOOK_FILES_KEY's, `looks` { project: RFC 3339 } (empty on a first open,
 * storage cleared, or storage that cannot be written: then the first-open state each time); anything else kept is
 * dropped. `writable` false where the store is known not to keep a write (no storage, or one that refused one).
 */
export function readLook(store) {
  try {
    if (!store || store.usable === false) return { looks: {}, files: {}, writable: false };
    const timesOf = (key) => {
      const v = store.getJSON(key, null);
      return v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, t]) => isMoment(t))) : {};
    };
    return { looks: timesOf(LOOK_KEY), files: timesOf(LOOK_FILES_KEY), writable: true };
  } catch {
    return { looks: {}, files: {}, writable: false };
  }
}

const iso = (t) => new Date(t).toISOString().replace(/\.000Z$/, 'Z');
/**
 * Mark as seen: written for each project the bell counted (`counted`: project names, or the model's `seen`, each
 * { project, upTo, file }, `file` the time of the small file held); a project it did not count keeps its earlier time, or none, so none of its events is lost (L-0095).
 * The time written is the earlier of the tap and the as-of time of the list the project was counted from (`upTo`),
 * whether that list was kept from an earlier visit or read in this one (it can be hours old: the tab hidden, the rate
 * limit, reads failing), since what happened after it is not in the list the owner saw; the tap's moment where no list's
 * time is known; and a project's time never moves back (R3-B1, L-0095). Returns { looks, files, kept }: `kept` false where the device's storage cannot be
 * written, the looks then as before (the sheet says it cannot be kept).
 */
export function markSeen(store, nowIso, counted = [], looks = {}, files = {}) {
  const at = isMoment(nowIso) ? ms(nowIso) : NaN;
  if (!Number.isFinite(at) || !store || store.usable === false) return { looks, files, kept: false };
  const next = { ...looks };
  const held = { ...files };
  for (const c of list(counted)) {
    const p = typeof c === 'string' ? c : c && c.project;
    if (typeof p !== 'string') continue;
    const upTo = c && typeof c === 'object' && isMoment(c.upTo) ? Math.min(ms(c.upTo), at) : at;
    const was = isMoment(looks[p]) ? ms(looks[p]) : -Infinity;
    next[p] = upTo > was ? iso(upTo) : looks[p];
    if (c && isMoment(c.file)) held[p] = c.file;
  }
  try {
    if ((Object.keys(held).length && store.setJSON(LOOK_FILES_KEY, held) === false) || store.setJSON(LOOK_KEY, next) === false || store.usable === false) return { looks, files, kept: false };
    return { looks: next, files: held, kept: true };
  } catch {
    return { looks, files, kept: false };
  }
}

// ---------- what is new (J14) ----------
/** An event's place in time: occurred_at, else recorded_at; NaN where neither is recorded (never new). */
export function whenOf(e) {
  const a = ms(e && e.occurred_at);
  if (Number.isFinite(a)) return a;
  return ms(e && e.recorded_at);
}

/**
 * What is new per project since `look`: Map(project -> Map(step id -> { step, rolled, at })), J14's rule: the events whose
 * occurred_at (else recorded_at) is after the last look, each rolled-up event counted in the step it rolls into, waiting
 * steps left out (what waits is Needs you's), an event whose time is "not recorded" not counted. `step` is the step's own
 * event where the read holds it; `rolled` the new events rolled into it; `at` the step's own time where the step is new,
 * else the newest new event's (never a time before the last look).
 */
export function newSteps(events, look, listAt = null) {
  const t = ms(look);
  const out = new Map();
  if (!Number.isFinite(t)) return out;
  // N-3: an event cannot have happened after the read of the list that holds it; one dated later (a clock ahead) is
  // taken at the list's read, so Mark as seen, which writes up to that read, sees it (never new until a later read)
  const cap = ms(listAt);
  const whenOf_ = Number.isFinite(cap) ? (e) => Math.min(whenOf(e), cap) : whenOf;
  const byId = new Map();
  for (const e of list(events)) if (e && typeof e.id === 'string') byId.set(`${e.project} ${e.id}`, e);
  for (const e of list(events)) {
    if (!e || e.waits_on_owner === true) continue;
    const w = whenOf_(e);
    if (!(w > t)) continue;
    const id = typeof e.rolls_into === 'string' && e.rolls_into ? e.rolls_into : e.id;
    let m = out.get(e.project);
    if (!m) out.set(e.project, (m = new Map()));
    let s = m.get(id);
    if (!s) m.set(id, (s = { id, step: byId.get(`${e.project} ${id}`) || null, rolled: [], own: false, newest: -Infinity }));
    if (id !== e.id) s.rolled.push(e);
    else s.own = true;
    if (w > s.newest) s.newest = w;
  }
  for (const m of out.values()) for (const s of m.values()) s.at = s.own && s.step && Number.isFinite(whenOf_(s.step)) ? whenOf_(s.step) : s.newest;
  return out;
}

// S-025 AC5: a minute's redraw does not count again what it counted, nor scan a list again for its newest time: each is
// kept with the events list it was worked from (the page keeps its list as built across minutes) and the last look
const counted = new WeakMap();
function freshOf(events, look, listAt = null) {
  if (!Array.isArray(events)) return new Map();
  const hit = counted.get(events);
  if (hit && hit.look === look && hit.listAt === listAt) return hit.value;
  const value = newSteps(events, look, listAt);
  counted.set(events, { look, listAt, value });
  return value;
}
const idsCache = new WeakMap();
const idsOf = (steps) => { if (!idsCache.has(steps)) idsCache.set(steps, new Set(steps.keys())); return idsCache.get(steps); };
const newestCache = new WeakMap();
function newestOf(events) {
  if (!Array.isArray(events)) return null;
  if (newestCache.has(events)) return newestCache.get(events);
  let best = null;
  for (const e of events) { const w = whenOf(e); if (Number.isFinite(w) && (best == null || w > best)) best = w; }
  newestCache.set(events, best);
  return best;
}

/** The new steps, with each row a new failed check of main is folded into: `failed` counts them. */
function withFailed(steps, fails) {
  if (!fails.length) return steps;
  const out = new Map(steps);
  for (const f of fails) {
    const s = out.get(f.id) || { id: f.id, step: f.step, rolled: [], own: false, newest: f.at, at: f.at, failed: 0 };
    out.set(f.id, { ...s, failed: (s.failed || 0) + 1, at: s.failed ? Math.max(s.at, f.at) : s.at });
  }
  return out;
}

/** A project the bell counts once its page is opened: not one whose list is still loading, nor one that keeps none. */
const toOpen = (p) => p.lists && !p.loading;
/** "Still loading: Service-Desk", the projects with only the head of their list here (S-032 AC4), or null. */
const stillLoading = (uncounted) => { const xs = uncounted.filter((p) => p.loading); return xs.length ? `Still loading: ${xs.map((p) => p.name).join(', ')}` : null; };

/**
 * The bell's model: { first, cantKeep, dot, label, total, counts, fresh, groups, quiet, fresh0, uncounted, counted, looks,
 * now, tz, alerts }. `looks` are the device's last looks per project (readLook). `projects` are the connected projects in
 * home's order, each { project, name, events (null while the desk holds no list of it: not counted), loading (only its list's head is here), sessions (J16's, to know which
 * session items its list holds), newest, listAt (the
 * time the list was read), kept (a list kept from an earlier visit), halves (only the newer half of its list's records is here, S-038), lists (false where the project's page keeps no list
 * of events at all, the portfolio's: opening it counts nothing), small ({ at, since(time of the file held at the last look, or null) -> [{ id, step, at }],
 * the new red failed checks of main by the row each is folded into (S-036 AC5) }, or null) }; `alerts` the run counts J5's log keeps in the clear
 * ({ sent } or null: not read). The bell counts the projects the desk holds a list for and names the others as not
 * counted yet (L-0094); no read is made for them.
 */
export function bellModel({ now, tz = TZ, looks = {}, files = {}, cantKeep = false, projects = [], alerts = null }) {
  const lk = looks && typeof looks === 'object' ? looks : {};
  const first = !list(projects).some((p) => isMoment(lk[p.project]));
  const counts = {};
  const fresh = new Map();
  const groups = [];
  const quiet = [];
  // counted, but no last look for it yet on this device: nothing to compare there
  const fresh0 = [];
  const uncounted = [];
  const counted_ = [];
  // what Mark as seen writes for each project counted: up to its list's as-of time, kept or read this visit, never past
  // the tap (B2, R3-B1, L-0095)
  const seen = [];
  for (const p of list(projects)) {
    const name = p.name || repoName(p.project);
    const asOf = isMoment(p.listAt) ? p.listAt : null;
    const age = p.kept === true ? asOf : null;
    counts[p.project] = 0;
    if (!Array.isArray(p.events)) { uncounted.push({ project: p.project, name, lists: p.lists !== false, loading: p.loading === true }); continue; }
    counted_.push(p.project);
    seen.push({ project: p.project, upTo: asOf, ...(p.small ? { file: p.small.at } : {}) });
    if (first) continue;
    const look = lk[p.project];
    if (!isMoment(look)) { fresh0.push({ project: p.project, name }); continue; }
    // the events the project's list holds, by the list's own rule, so an entry's tap lands on its row (AC50)
    const steps = withFailed(freshOf(listedEvents(p.events, p.sessions), look, asOf).get(p.project) || new Map(), p.small ? p.small.since(files[p.project] || null) : []);
    counts[p.project] = steps.size;
    if (steps.size) fresh.set(p.project, idsOf(steps));
    if (!steps.size) {
      // a list read before the look holds nothing after it: nothing was compared there, so never "nothing since" (N-B);
      // it is named with those not compared yet
      if (asOf && ms(asOf) < ms(look)) { fresh0.push({ project: p.project, name, listAt: asOf, look }); continue; }
      const last = newestOf(listedEvents(p.events, p.sessions)) ?? (Number.isFinite(p.newest) ? p.newest : null);
      quiet.push({ project: p.project, name, last, age });
      continue;
    }
    const entries = [...steps.values()].map((x) => ({ ...x, project: p.project }))
      .sort((a, b) => (Number.isFinite(a.at) ? a.at : Infinity) - (Number.isFinite(b.at) ? b.at : Infinity));
    groups.push({ project: p.project, name, entries, look, age });
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  // L-0094: the projects a tap on their page would count, named with how; the ones whose page keeps no list, said plainly
  const yet = uncounted.filter(toOpen);
  const names = yet.map((p) => p.name).join(', ');
  const notYet = [stillLoading(uncounted), yet.length ? `Not counted yet: ${names}` : null, noListWords(uncounted.filter((p) => !p.lists))].filter(Boolean).join('. ') || null;
  // with nothing new: while a project is not counted, or one counted has nothing to compare yet, the words "Nothing new"
  // are never said (B4, L-0094 read strictly): the projects compared are named, then the others; a quiet project counted
  // from a kept list says how old that list is (N1)
  const nm = (xs) => xs.map((p) => p.name).join(', ');
  const ages = quiet.filter((q) => q.age).map((q) => `${q.name}: ${ageWords(q.age, { now, tz })}`);
  // the quiet projects named once, each with its kept list's age beside it (no project named twice, N-B)
  const quietNames = quiet.map((q) => (q.age ? `${q.name} (${ageWords(q.age, { now, tz })})` : q.name)).join(', ');
  let label;
  if (first) label = BELL_WORDS.firstLabel;
  else if (total) label = `New since you last looked: ${total}${notYet ? `. ${notYet}` : ''}`;
  else if (!notYet && !fresh0.length) label = [BELL_WORDS.nothingLabel, ...ages].join('. ');
  else {
    label = [counted_.length ? null : 'Since you last looked: nothing counted', quiet.length ? `Nothing since you looked in ${quietNames}` : null,
      fresh0.length ? `Nothing to compare yet in ${nm(fresh0)}` : null, notYet].filter(Boolean).join('. ');
  }
  // whether Mark as seen would change a stored look (N-A): it writes min(the list's time, the tap) where that is later than
  // the project's look; the tap is after `now`, so where the list is newer than `now`, or has no time, any look not after
  // `now` moves
  const at = ms(now);
  // S-038 AC4: nor is it offered while a list's newest steps alone are checked, its older records still to come
  const changes = !list(projects).some((p) => p.halves === true) && (groups.some((g) => g.entries.some((s) => s.failed)) || seen.some((s) => {
    const was = lk[s.project];
    if (!isMoment(was) || !Number.isFinite(at)) return true;
    const cap = s.upTo ? ms(s.upTo) : Infinity;
    return cap <= at ? cap > ms(was) : at >= ms(was);
  }));
  return { now, tz, first, cantKeep: cantKeep === true, dot: !first && total > 0, label, total, counts, fresh, groups, quiet, fresh0, uncounted,
    counted: counted_, seen, changes, looks: lk, alerts: alerts && Number.isInteger(alerts.sent) ? alerts : null };
}

/** The new count for a project ("7 new since you looked"), 0 on a first open. */
export const newCountOf = (b, project) => (b && !b.first ? b.counts[project] || 0 : 0);
/** Whether a step's row is new since the last look (NewMark's dot). */
export const isNew = (b, project, id) => Boolean(b && !b.first && b.fresh.get(project) && b.fresh.get(project).has(id));

// ---------- the drawing ----------
// Phosphor (MIT), as the library draws the bell: regular with nothing new, fill with its dot (TopCapsule, BellSheet).
const ICONS = {
  bell: 'M225.29,165.93C216.61,151,212,129.57,212,104a84,84,0,0,0-168,0c0,25.58-4.59,47-13.27,61.93A20.08,20.08,0,0,0,30.66,186,19.77,19.77,0,0,0,48,196H84.18a44,44,0,0,0,87.64,0H208a19.77,19.77,0,0,0,17.31-10A20.08,20.08,0,0,0,225.29,165.93ZM128,212a20,20,0,0,1-19.6-16h39.2A20,20,0,0,1,128,212ZM54.66,172C63.51,154,68,131.14,68,104a60,60,0,0,1,120,0c0,27.13,4.48,50,13.33,68Z',
  bellOn: 'M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216Z',
  close: 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z',
};
const icon = (name, cls = 'i') => n('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: ICONS[name] }));
// the entries' marks for their kinds, 16 by 16, stroked (v55 bell.js BLI): never a colour of their own
const MARK = {
  handover: [['path', { d: 'M2.5 8h7.5M7.5 4.8 10.7 8l-3.2 3.2M13.5 3v10' }]],
  'session start': [['path', { d: 'M5.5 3.6v8.8L12.4 8z', fill: 'currentColor', stroke: 'none' }]],
  review: [['circle', { cx: 8, cy: 8, r: 5.6 }], ['path', { d: 'M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4' }]],
  decision: [['path', { d: 'M3.2 8.4l3 3 6.6-6.8' }]],
  merge: [['circle', { cx: 4.5, cy: 3.8, r: 1.6 }], ['circle', { cx: 4.5, cy: 12.2, r: 1.6 }], ['circle', { cx: 11.5, cy: 8, r: 1.6 }], ['path', { d: 'M4.5 5.4v5.2M4.5 5.6c0 2.2 2.4 2.4 5.4 2.4' }]],
  event: [['circle', { cx: 8, cy: 8, r: 3.2, fill: 'currentColor', stroke: 'none' }]],
};
const MARK_OF = { handover: 'handover', 'session start': 'session start', review: 'review', decision: 'decision', answer: 'decision', ruling: 'decision', merge: 'merge' };
function markNode(kind) {
  const k = MARK[MARK_OF[kind]] ? MARK_OF[kind] : 'event';
  return n('svg', { class: 'ic', 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    MARK[k].map(([t, a]) => n(t, Object.fromEntries(Object.entries(a).map(([x, v]) => [x, String(v)])))));
}
const chev = () => n('svg', { class: 'cv', 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, n('path', { d: 'M6 3.5 10.5 8 6 12.5' }));

/** The bell (TopCapsule): its dot means new since you looked; its label says so with the count. A tap opens BellSheet. */
export function bellNode(b) {
  const dot = Boolean(b && b.dot);
  return n('a', { class: `tl-bell${dot ? ' on' : ''}`, href: '#/t/bell', 'aria-label': b ? b.label : BELL_WORDS.firstLabel, 'data-k': 'tl-bell' },
    icon(dot ? 'bellOn' : 'bell'), dot ? n('span', { class: 'tl-bdot', 'aria-hidden': 'true' }) : null);
}

/** NewMark's count on the phase heading, on a line of its own: "7 new since you looked"; nothing on a first open or with nothing new. */
export function newCountNode(b, project) {
  const k = newCountOf(b, project);
  return k ? n('span', { class: 'tl-newc', 'data-k': 'tl-new-count' }, `${k} new since you looked`) : null;
}

/** NewMark's dot before a new row's number. */
export const newDotNode = () => n('span', { class: 'tl-newdot', role: 'img', 'aria-label': 'New since you last looked' });

/** The words for a count from a list kept from an earlier visit: how old that list is (L-0094). */
export const ageWords = (age, b) => `counted from the list kept from an earlier visit, as read at ${clockWords(age, b.now, b.tz)}`;

/**
 * ProjectLine's count, on the right of the project's line in its group on home: "7 new since you looked" or "nothing new";
 * "not counted yet" for a project the desk holds no list of (L-0094), never "nothing new"; and how old a kept list is.
 */
export function projectLineNode(b, project) {
  const unp = b && b.uncounted.find((p) => p.project === project);
  if (!b || (b.first && !(unp && unp.loading))) return null;
  const k = newCountOf(b, project);
  const none = b.fresh0.some((p) => p.project === project);
  const g = b.groups.find((x) => x.project === project) || b.quiet.find((x) => x.project === project);
  const words = unp ? (unp.loading ? BELL_WORDS.loading : unp.lists ? BELL_WORDS.notCounted : BELL_WORDS.noList) : none ? BELL_WORDS.noCompare : k ? [n('i', { 'aria-hidden': 'true' }), `${k} new since you looked`] : BELL_WORDS.nothing;
  return n('p', { class: 'tl-pline', 'data-k': `tl-pline-${project}` },
    n('span', { class: 'new' }, words), g && g.age ? n('span', { class: 'age' }, ageWords(g.age, b)) : null);
}

/**
 * The can't-keep words: where no look can be read, each visit is a first look; where looks are held and only the write
 * was refused, the bell still counts from them (Design round 5).
 */
export function cantKeepWords(b) {
  return b && !b.first ? BELL_WORDS.cantSave : BELL_WORDS.cantKeep;
}

/** Home's one line of welcome on the first open (ProjectStates). */
export function welcomeNode(b) {
  if (!b || !b.first) return null;
  // where the device can't keep a look the sheet shows only its can't-keep words, counted or not: so does the welcome,
  // never a promise that a count starts (R4); with no project counted the sheet offers no Mark as seen: the welcome says
  // where the count starts instead
  const words = b.cantKeep ? `${BELL_WORDS.welcomeAll} ${cantKeepWords(b)}` : b.counted.length ? BELL_WORDS.welcome
    : [BELL_WORDS.welcomeAll, b.uncounted.some(toOpen) ? BELL_WORDS.welcomeStarts : null].filter(Boolean).join(' ');
  return n('p', { class: 'tl-welcome', 'data-k': 'tl-welcome' }, n('b', {}, 'Welcome.'), ' ', words);
}

/** An entry's second line: its time and codes, small in grey. */
function entryCodes(s, b) {
  const e = s.step;
  const t = Number.isFinite(s.at) ? clockWords(s.at, b.now, b.tz) : 'time not recorded';
  const rolled = s.rolled.length ? `${plural(s.rolled.length, 'commit', 'commits')} rolled up` : null;
  return [s.failed ? `${plural(s.failed, 'check', 'checks')} of main failed` : null, t, e ? kindWord(e) : null, e && e.number ? e.number : null, rolled].filter(Boolean).join(' · ');
}

/** The places the sheet draws (d2-README's "AC55's places"): each entry's title and outcome. */
export function bellPlaces(b) {
  const out = {};
  for (const g of b.groups) {
    for (const s of g.entries) {
      const e = s.step;
      out[`bell title ${s.id}`] = e ? titleOf(e) : NR;
      out[`bell outcome ${s.id}`] = e && typeof e.outcome === 'string' ? plainMarks(e.outcome) : NR;
    }
  }
  return out;
}

/** The alerts line: how many were sent from the run's counts (J5's log in the clear), "not recorded" for which steps. */
function alertsLine(b) {
  const sent = b.alerts ? String(b.alerts.sent) : NR;
  return n('p', { class: 'tl-blquiet', 'data-k': 'tl-bell-alerts' }, `Alerts sent to your phone in that time: ${sent}. Which steps they were for: ${NR}.`);
}

/**
 * The line naming the projects the bell has not counted, and how to count them (L-0094); where the device can't keep a
 * look, no count ever comes, so they are named without the call to open them (R5).
 */
function uncountedLine(b) {
  const yet = b.uncounted.filter(toOpen);
  const still = stillLoading(b.uncounted);
  const none = noListWords(b.uncounted.filter((p) => !p.lists));
  return b.uncounted.length ? n('p', { class: 'tl-blquiet', 'data-k': 'tl-bell-uncounted' },
    [still ? `${still}.` : null, yet.length ? `Not counted yet: ${yet.map((p) => p.name).join(', ')}.${b.counted.length && !b.cantKeep ? ` ${BELL_WORDS.howToCount}` : ''}` : null, none ? `${none}.` : null].filter(Boolean).join(' ')) : null;
}
/** Since when the sheet reads: the one last look, or each project's where they differ. */
// N5-2: times are told apart by the instant they name, never by how the string writes it ("…Z" and "…+00:00" are one look)
const byInstant = (ts) => [...new Map(ts.filter(Boolean).map((t) => [ms(t), t])).values()];
function sinceWords(b) {
  const ts = byInstant(b.groups.map((g) => g.look).concat(b.quiet.map((q) => b.looks[q.project])));
  const to = `to now, ${clockWords(b.now, b.now, b.tz)}. Oldest first, as the timeline reads.`;
  return ts.length === 1 ? `Since ${clockWords(ts[0], b.now, b.tz)}, when you last looked, ${to}` : `Since you last looked at each project, ${to}`;
}

/** When the owner last looked at the quiet projects: one time, or each project's own (N2, as sinceWords). */
function lookedWords(b) {
  const at = b.quiet.map((q) => [q.name, b.looks[q.project]]).filter(([, t]) => t);
  const ts = byInstant(at.map(([, t]) => t));
  if (ts.length <= 1) return ts.length ? `You looked at ${clockWords(ts[0], b.now, b.tz)}.` : '';
  return `You looked at each project at its own time: ${at.map(([nm_, t]) => `${nm_} at ${clockWords(t, b.now, b.tz)}`).join(', ')}.`;
}

/** BellSheet: a sheet of BottomSheet's shape over the frame; its close mark, the scrim and Escape close it. */
export function bellSheetNode(b, { closeHref = '#/t/' } = {}) {
  const needs = n('p', { class: 'tl-blnot' }, BELL_WORDS.needs, ' ', n('a', { class: 'tl-bllink', href: '#/t/needs', 'data-k': 'tl-bell-needs' }, BELL_WORDS.needsLink, chev()));
  const seenBtn = b.cantKeep ? n('p', { class: 'tl-blsince', 'data-k': 'tl-cant-keep' }, cantKeepWords(b))
    : n('div', { class: 'tl-blacts' }, n('button', { type: 'button', class: 'tl-blmain', 'data-seen': 'yes', 'data-k': 'tl-mark-seen' }, BELL_WORDS.seen));
  // with no project counted, Mark as seen would write nothing: it is not offered, and the sheet says where the count
  // starts (B3)
  const none = !b.counted.length;
  // where the device can't keep a look the count never starts: only the can't-keep words are said (R4)
  const startLine = none && !b.cantKeep && b.uncounted.some(toOpen) ? n('p', { class: 'tl-blsince', 'data-k': 'tl-bell-start' }, BELL_WORDS.starts) : null;
  // Mark as seen is offered only where it would change a stored look (N-A); the can't-keep words stand in its place
  const offer = b.cantKeep || b.changes ? seenBtn : null;
  const body = [];
  if (b.first) {
    body.push(n('h2', {}, BELL_WORDS.firstSheet),
      b.cantKeep || none ? null : n('p', { class: 'tl-blsince' }, BELL_WORDS.firstLine), startLine, uncountedLine(b), needs, offer);
  } else if (!b.total) {
    const quietOnly = !b.uncounted.length && !b.fresh0.length;
    // the heading is short and the line under it names the projects, once (Design, N-C)
    const head = quietOnly ? BELL_WORDS.nothingNew : b.quiet.length ? 'Nothing since you looked' : b.fresh0.length ? 'Nothing to compare yet' : 'Nothing counted';
    // every project quiet where the device can't keep a look: the can't-keep words stand in for the promise of a dot,
    // since Mark as seen is not offered here (Design round 5, N5-1)
    body.push(n('h2', {}, head),
      quietOnly ? n('p', { class: 'tl-blsince', 'data-k': b.cantKeep ? 'tl-cant-keep' : null },
        [lookedWords(b), b.cantKeep ? cantKeepWords(b) : 'Anything that happens from now shows here, with a dot on the bell.'].filter(Boolean).join(' ')) : null,
      quietLine(b, !quietOnly), noCompareLines(b), startLine, uncountedLine(b), needs, b.uncounted.length || b.fresh0.length ? offer : null);
  } else {
    body.push(n('h2', {}, `${plural(b.total, 'thing', 'things')} happened while you were away`), n('p', { class: 'tl-blsince' }, sinceWords(b)));
    for (const g of b.groups) {
      body.push(n('div', { class: 'tl-blgh' }, n('b', {}, g.name), n('span', {}, n('b', {}, String(g.entries.length)), ' new')),
        g.age ? n('p', { class: 'tl-blage' }, `${ageWords(g.age, b)[0].toUpperCase()}${ageWords(g.age, b).slice(1)}.`) : null,
        n('ul', { class: 'tl-blrows', 'data-k': `tl-bell-group-${g.project}` }, g.entries.map((s) => {
          const e = s.step;
          const oc = e && typeof e.outcome === 'string' && e.outcome !== NR ? plainMarks(e.outcome) : null;
          return n('li', {}, n('a', { href: addressOf(place('project', { project: g.project, event: s.id })), 'data-k': `tl-bell-entry-${s.id}` },
            markNode(e ? e.kind : null),
            n('span', { class: 't' }, n('b', {}, e ? titleOf(e) : NR, oc ? [' ', n('span', { class: 'oc' }, oc)] : null), n('small', {}, entryCodes(s, b))),
            chev()));
        })));
    }
    body.push(quietLine(b), noCompareLines(b), uncountedLine(b), needs, alertsLine(b), offer);
  }
  return [n('a', { class: 'tl-scrim', href: closeHref, 'aria-label': 'Close the sheet', tabindex: '-1', 'data-k': 'tl-scrim' }),
    n('section', { class: 'tl-sheet tl-blsheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': BELL_WORDS.kind, 'data-k': 'tl-bell-sheet' },
      n('i', { class: 'grab', 'aria-hidden': 'true' }),
      n('a', { class: 'tl-sheet-close', href: closeHref, 'aria-label': 'Close', 'data-k': 'tl-sheet-close' }, icon('close')),
      n('p', { class: 'kd' }, icon('bell'), BELL_WORDS.kind),
      body)];
}
/**
 * The projects with nothing new, on one line, each with its last event (and how old a kept list is). Under the quiet
 * sheet's heading "Nothing since you looked" (`underHead`) the line names them as compared, so the heading is not said again.
 */
function quietLine(b, underHead = false) {
  if (!b.quiet.length) return null;
  // "last event", so the time can't be read as the look's (R4)
  const one = b.quiet.map((p) => `${p.name} (last ${underHead ? 'event ' : ''}${p.last == null ? NR : clockWords(p.last, b.now, b.tz)}${p.age ? `; ${ageWords(p.age, b)}` : ''})`);
  const who = (and) => (one.length > 1 ? `${one.slice(0, -1).join(', ')} ${and} ${one[one.length - 1]}` : one[0]);
  if (underHead) return n('p', { class: 'tl-blquiet' }, `Compared with your last look: ${who('and')}.`);
  // while a project is not counted, or one counted is not compared yet, never the words "Nothing new" (B4), as the label
  return n('p', { class: 'tl-blquiet' }, `${b.uncounted.length || b.fresh0.length ? 'Nothing since you looked in' : 'Nothing new in'} ${who('or')}.`);
}
/**
 * Why a counted project is not compared yet: no look on this device (Mark as seen starts it), or its list was read
 * before the look, so it holds nothing after it (N-B). Each project named once.
 */
function noCompareLines(b) {
  const none = b.fresh0.filter((p) => !p.listAt);
  const old = b.fresh0.filter((p) => p.listAt);
  const out = [];
  if (none.length) {
    out.push(n('p', { class: 'tl-blquiet' }, `${none.map((p) => p.name).join(', ')} ${none.length > 1 ? 'have' : 'has'} no last look on this device yet${b.changes && !b.cantKeep ? ': Mark as seen starts the count there' : ''}.`));
  }
  // the projects sharing a list's time and a look named in one sentence (R4)
  const byTimes = new Map();
  for (const p of old) {
    const k = `${ms(p.listAt)} ${ms(p.look)}`;
    if (!byTimes.has(k)) byTimes.set(k, []);
    byTimes.get(k).push(p);
  }
  for (const ps of byTimes.values()) {
    const { listAt, look } = ps[0];
    const names = ps.map((p) => p.name);
    const times = `read at ${clockWords(listAt, b.now, b.tz)}, before you last looked, at ${clockWords(look, b.now, b.tz)}`;
    out.push(n('p', { class: 'tl-blquiet' }, ps.length > 1
      ? `The lists of ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} were ${times}: each is compared when the desk next reads it, or when you open its page.`
      : `${names[0]}’s list was ${times}: it is compared when the desk next reads it, or when you open its page.`));
  }
  return out.length ? out : null;
}

/** Whether a folded level row holds a new row (NewMark on the fold, so the heading's count and the dots agree, Design 5). */
const held = new WeakMap();
export function holdsNew(b, project, r) {
  const ids = b && !b.first ? b.fresh.get(project) : null;
  if (!ids || !r || !Array.isArray(r.children)) return false;
  // kept per level row and the set of new ids, so a minute's redraw walks no fold again (S-025 AC5)
  const hit = held.get(r);
  if (hit && hit.ids === ids) return hit.v;
  const v = r.children.some((c) => (c.children ? holdsNew(b, project, c) : Boolean(c.event && ids.has(c.event.id))));
  held.set(r, { ids, v });
  return v;
}

/** What home draws of the bell (handed to tl-home.js as nodes, so home needs no import of this module): the bell, the welcome, each project's line. */
export function homeBell(b) {
  return { capsule: bellNode(b), welcome: welcomeNode(b), line: (project) => projectLineNode(b, project),
    loading: (project) => Boolean(b) && b.uncounted.some((p) => p.project === project && p.loading) };
}
