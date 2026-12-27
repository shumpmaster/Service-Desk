// The timeline's home (S-020: AC9's home, AC14, AC15, AC16, AC18's rows and count, AC54; J4, J7). Pure: it gives what
// home draws as a tree of plain nodes ({ tag, attrs, children } or a string), as src/lib/tl-shell.js does, which the page
// turns into elements (src/public/timeline.js) and the checks' adapter reads as markup, words and controls. No DOM, no
// storage, no network, no clock: the moment is handed in.
//
// What it draws, from the frozen design (docs/design/library/components/: DeskHome, HomeHeader, PriorityList, WaitGroup,
// PhaseSeries, WaitTime, ProjectStates; docs/design/mockups/timeline-v56-craft.html): HomeHeader's band with the live
// label; the Late and Stopped banners (AC14, AC15) and the no-check line (AC15's fallback); home's sentence and the
// PriorityList of J4's list, in `rank`; ProjectStates' can't-read line of its own for each project that cannot be read
// (AC16); "Projects": a WaitGroup card for each project with something waiting (its name and count, the age of its newest
// record, PhaseSeries, its two-week strip with the wait as a stretch on it); and the quiet projects folded into one row,
// "Nothing waits on you in …", which opens them as project rows, each with its strip, with "Checking <project>…" under it
// for a project not yet read (AC14, AC54). With nothing waiting and every project read: the calm line (AC54).
//
// Needs you is drawn here too (`needsNode`: AC18, AC20, AC54, AC16; the library's NeedsTab), from the same model: its
// "Waiting on you" is home's own rows and count, never a list of its own. The rest of NeedsTab (what was sent, kicked
// back, with the AI team, answered, and how many were answered) is M8's, and nothing is drawn in its place.
//
// From M7's piece 13 (J14, AC50): the bell in HomeHeader's capsule, the welcome of a first open and ProjectLine's count of
// what is new in each WaitGroup, each drawn by src/lib/tl-bell.js and handed in as `bell` (homeBell's nodes).
// Not drawn here, each the work of a later piece: ProjectLine's half on who is at work (J15), ShortCard's outlook and the
// card's own lines on a row (DecodedCard, AC57). Nothing is drawn for them, rather than an example.

import { TL_HOME, addressOf, place, repoName } from './tl-address.js';

export const NR = 'not recorded';
/** The desk reads every 2 minutes; late after twice that (the owner's answer "4 minutes (Recommended)", AC14). */
export const READ_EVERY_MIN = 2;
export const LATE_AFTER_MS = 2 * READ_EVERY_MIN * 60_000;
/** The strip's window: the last two weeks (WaitGroup). */
export const STRIP_MS = 14 * 86_400_000;
export const TZ = 'America/Chicago';

export const HOME_WORDS = {
  title: 'Timeline',
  live: 'Live', late: 'Late', stopped: 'Stopped',
  noCheck: 'This view cannot tell a stopped feed from a quiet one',
  calm: 'Nothing needs you.',
  stripChecking: 'Checking…',
  heading: 'Your actions, most important first',
  needsPage: 'Open the Needs you page',
  closePanel: 'Close',
  projects: 'Projects',
  tryAgain: 'Try again',
  github: 'Open on GitHub',
  showOnTimeline: 'Show on timeline',
  decide: 'Decide what’s next',
  answer: 'Answer',
  cantUndo: 'Can’t be undone',
  unknown: 'Unknown while the desk can’t read it',
  cantShow: 'Can’t show this project',
  unknownShow: 'Unknown while the desk can’t show it',
  badgeUnknown: 'Needs you, not known yet',
  noPhases: 'No phases yet',
  ageUnknown: 'age unknown',
};

/** Needs you's own words (NeedsTab, v56): its title, its heading, and AC54's sentence with nothing waiting. */
export const NEEDS_WORDS = {
  title: 'Needs you',
  heading: 'Waiting on you',
  calm: 'Nothing waits on you.',
};

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
const ms = (t) => (typeof t === 'string' ? Date.parse(t.replace(/-00:00$/, 'Z')) : typeof t === 'number' ? t : NaN);
const list = (v) => (Array.isArray(v) ? v : []);
const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];

// ---------- words of time (Chicago time; a time before today carries its date, WaitGroup v34) ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtCache = new Map();
function zoned(t, tz) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
    fmtCache.set(tz, f);
  }
  const o = {};
  for (const p of f.formatToParts(new Date(t))) o[p.type] = p.value;
  return { y: Number(o.year), mo: Number(o.month), d: Number(o.day), h: Number(o.hour) % 24, mi: o.minute };
}
/** "11:25 am", or "4 Nov, 2:53 pm" when not on the day of `now`. */
export function clockWords(t, now, tz = TZ) {
  const a = ms(t);
  if (!Number.isFinite(a)) return NR;
  const z = zoned(a, tz);
  const clock = `${((z.h + 11) % 12) + 1}:${z.mi} ${z.h < 12 ? 'am' : 'pm'}`;
  const b = ms(now);
  if (Number.isFinite(b)) {
    const y = zoned(b, tz);
    if (y.y === z.y && y.mo === z.mo && y.d === z.d) return clock;
  }
  return `${z.d} ${MONTHS[z.mo - 1]}, ${clock}`;
}
/** A count as every badge, pill and heading draws it: "3", "3+" while there may be more (S-027 AC6), and "99+" from 100 on (S-028 J1). */
export const countWords = (count, more) => (count > 99 ? '99+' : `${count}${more ? '+' : ''}`);
/** Names in a sentence: "A", "A and B", "A, B and C". */
const namesWords = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
/** A span in words: "1 min", "1 h 43 min", "9 days". */
export function spanWords(span) {
  const m = Math.max(0, Math.floor(span / 60_000));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
  return plural(Math.floor(h / 24), 'day', 'days');
}
/** How long ago: "just now", "1 min ago", "2 h ago". */
export function agoWords(t, now) {
  const a = ms(t);
  const b = ms(now);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return HOME_WORDS.ageUnknown;
  if (b - a < 60_000) return 'just now';
  const m = Math.floor((b - a) / 60_000);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${plural(Math.floor(h / 24), 'day', 'days')} ago`;
}

// ---------- the read states (AC14, AC16) ----------
/**
 * A project's read: `checking` (no good read yet since the desk opened), `cant` (its reads are failing: `failing`, or a
 * failure later than its last good read) or `ok`; `error` when the desk read it but could not draw it ("Can't show this
 * project", `cantShow`), which is never quiet.
 */
export function readStateOf(read, cantShow = false) {
  const ok = read ? ms(read.ok) : NaN;
  const failed = read ? ms(read.failed) : NaN;
  if ((read && read.failing === true) || (Number.isFinite(failed) && (!Number.isFinite(ok) || failed > ok))) return 'cant';
  if (cantShow) return 'error';
  if (!Number.isFinite(ok)) return 'checking';
  return 'ok';
}

/**
 * What every page shows of the desk's own state: { asOf, newestOk, late, stopped, noCheck }. `asOf` is the oldest of the
 * projects' last good reads (what is shown is no newer than that); `late` is set once no project has been read for more
 * than 4 minutes (AC14); `stopped` once the outside check hands the feed as stopped (J7, AC15); `noCheck` while no
 * outside check is approved (J7's `unknown`, or none handed: AC15's fallback).
 */
export function deskStatus({ now, projects, feed, openedAt = null }) {
  const oks = list(projects).map((p) => ms(p.read && p.read.ok)).filter(Number.isFinite);
  const newestOk = oks.length ? Math.max(...oks) : null;
  const asOf = oks.length ? Math.min(...oks) : null;
  const nowMs = ms(now);
  // no project read successfully for more than 4 minutes: since the newest good read, or, with none in this opening,
  // since the desk opened (AC14)
  const from = newestOk != null ? newestOk : Number.isFinite(ms(openedAt)) ? ms(openedAt) : null;
  const late = from != null && Number.isFinite(nowMs) && nowMs - from > LATE_AFTER_MS
    ? { minutes: Math.floor((nowMs - from) / 60_000), at: newestOk } : null;
  const f = feed && typeof feed === 'object' ? feed : null;
  const stopped = f && f.state === 'stopped' && Number.isFinite(ms(f.since)) && Number.isFinite(nowMs)
    ? { since: ms(f.since), minutes: Math.floor((nowMs - ms(f.since)) / 60_000) } : null;
  const noCheck = !f || f.state === 'unknown';
  return { now, asOf, newestOk, late, stopped, noCheck };
}

/** The banners every page shows above what waits (AC14's Late, AC15's Stopped), as nodes. */
export function bannerNodes(status, tz = TZ) {
  const out = [];
  if (status.stopped) {
    out.push(n('div', { class: 'tl-banner stopped', role: 'alert', 'data-k': 'tl-stopped' },
      n('b', {}, `Stopped since ${clockWords(status.stopped.since, status.now, tz)}.`), ' ',
      n('span', {}, `The outside check has not heard from the desk for ${plural(status.stopped.minutes, 'minute', 'minutes')}. Nothing here is new, and waiting items may already be done.`)));
  }
  if (status.late && status.late.at != null) {
    out.push(n('div', { class: 'tl-banner late', role: 'status', 'data-k': 'tl-late' },
      n('b', {}, `Late: the last read was ${plural(status.late.minutes, 'minute', 'minutes')} ago.`), ' ',
      n('span', {}, `The desk reads every ${READ_EVERY_MIN} minutes, so this is from ${clockWords(status.late.at, status.now, tz)} and may have changed.`)));
  } else if (status.late) {
    // S-023 AC14a, the owner's "Add the words (Recommended)": the device holds no successful read of any project, kept
    // or made since the desk opened, and none has worked in the more than 4 minutes since it opened
    out.push(n('div', { class: 'tl-banner late', role: 'status', 'data-k': 'tl-late' },
      n('b', {}, `Late: no read has worked in the ${plural(status.late.minutes, 'minute', 'minutes')} since the desk opened.`), ' ',
      n('span', {}, `The desk reads every ${READ_EVERY_MIN} minutes, so nothing here is known yet.`)));
  }
  return out;
}

// ---------- the phases (PhaseSeries) ----------
const PHASE_GATES = ['dor', 'criteria', 'launch'];
/**
 * A project's phase from its records: its open project item (a status file with `kind = "project"` that is not done or
 * closed; the newest by its id where there are several) is in the phase after the last gate it passed in order (a ruling
 * decisions/<item>/<gate>-<n>.md of `proceed`); null where no project item is open ("No phases yet", ProjectStates).
 * `statusOf(path)` gives a status file's fields or null; `decisionOf(path)` a ruling's word or null.
 */
export function phaseOf(paths, statusOf, decisionOf) {
  const items = [];
  for (const path of paths) {
    const mm = /^status\/([A-Z]+-[0-9]+)\.toml$/.exec(path);
    if (!mm) continue;
    const f = statusOf(path);
    if (f && f.kind === 'project' && f.state !== 'done' && f.state !== 'closed') items.push(mm[1]);
  }
  if (!items.length) return null;
  const item = items.sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]))[items.length - 1];
  let passed = 0;
  for (const gate of PHASE_GATES) {
    const re = new RegExp(`^decisions/${item}/${gate}-[0-9]+\\.md$`);
    if (paths.some((x) => re.test(x) && /^proceed$/i.test(String(decisionOf(x) || '')))) passed += 1;
    else break;
  }
  return { item, current: PHASES[passed] };
}

/** `phaseOf` on J1's read form: the files' own text. */
export function phaseOfFiles(files) {
  const f = files && typeof files === 'object' ? files : {};
  const statusOf = (path) => {
    const t = f[path];
    if (typeof t !== 'string') return null;
    const kind = /^kind = "([^"]*)"/m.exec(t);
    const state = /^state = "([^"]*)"/m.exec(t);
    return { kind: kind ? kind[1] : null, state: state ? state[1] : null };
  };
  const decisionOf = (path) => {
    const t = f[path];
    const m = typeof t === 'string' ? /^Decision:\s*([A-Za-z-]+)/.exec(t) : null;
    return m ? m[1] : null;
  };
  return phaseOf(Object.keys(f), statusOf, decisionOf);
}

// ---------- the model ----------
const kindOfSheet = (e) => e.kind; // J13's sheet kinds name J4's kinds as they are

/** What a step holds up, in words (PriorityList: "Holds up the Discovery phase", "Holds up 3 milestones (M6, M7, M8)"). */
export function holdsUpWords(h) {
  if (!h || h === NR || typeof h !== 'object') return 'What it holds up: not recorded';
  if (h.phase) return `Holds up the ${h.phase} phase`;
  const ms_ = list(h.milestones);
  if (!ms_.length) return 'What it holds up: not recorded';
  return `Holds up ${plural(ms_.length, 'milestone', 'milestones')} (${ms_.join(', ')})`;
}

/** The newest record a project's events hold (AC14's "when it last moved"), or null. */
function newestOf(events) {
  let best = null;
  for (const e of events) {
    const t = Number.isFinite(ms(e.occurred_at)) ? ms(e.occurred_at) : ms(e.recorded_at);
    if (Number.isFinite(t) && (best == null || t > best)) best = t;
  }
  return best;
}

/**
 * Home's model from what the desk knows: `input` is { now, tz, projects: [{ project, read: { ok, failed }, events,
 * phase, url, soFar }], waiting: [J4 entries, as last read], feed }. A project not yet read holds no events. `soFar`
 * (S-027 AC6): a source of what waits there is not in yet, or the project can't be read, so its entries are those known
 * so far; where it is not given (a read handed in whole), a project being read holds no entries, and none has more.
 */
export function homeModel(input) {
  const now = input.now;
  const tz = input.tz || TZ;
  const status = deskStatus(input);
  const projects = list(input.projects).map((p) => {
    // a read that does not yet hold a record a due time needs is not finished: the project is still being read (S-023 AC3)
    const read = readStateOf(p.read, p.cantShow === true);
    // on a first open with no read ever worked and AC14a's banner up, every project keeps its being-read state (S-023 AC14a)
    const firstOpen = status.late && status.late.at == null && read === 'cant' && !Number.isFinite(ms(p.read && p.read.ok));
    const state = (read === 'ok' && p.unfinished === true) || firstOpen ? 'checking' : read;
    const events = state === 'checking' ? [] : list(p.events).filter((e) => e && e.project === p.project);
    return { project: p.project, name: repoName(p.project), state, ok: p.read ? p.read.ok : null, failed: p.read ? p.read.failed : null,
      keptAt: typeof p.keptAt === 'string' ? p.keptAt : null,
      events, strip: p.strip === undefined ? undefined : p.strip && { events: list(p.strip.events), at: ms(p.strip.at), grey: p.strip.grey === true }, stripChecking: p.stripChecking === true,
      // S-036 AC7: { names (its sessions at work), last (when work was last recorded there), maybe (work since then may not be read) }
      work: p.work || null, newest: newestOf(events) ?? (state !== 'checking' && Number.isFinite(p.newest) ? p.newest : null),
      soFar: p.soFar === true, partial: typeof p.soFar === 'boolean', runs: list(p.runs), phase: p.phase || null, url: p.url || `https://github.com/${p.project}` };
  });
  const byRepo = new Map(projects.map((p) => [p.project, p]));
  const rows = list(input.waiting).filter((e) => {
    const p = byRepo.get(e.project);
    return p && (p.state !== 'checking' || p.partial);
  }).map((e) => {
    const p = byRepo.get(e.project);
    // a row kept from an earlier read is as of that read: the kept read's own time where the page gives it, else the
    // last good read; on a project the desk can't show, the words say so (not that it can't read it)
    const asOf = p.state === 'cant' || p.state === 'error' ? (p.keptAt || p.ok || null) : null;
    return { ...e, as_of: asOf, as_of_why: p.state === 'error' ? 'show' : 'read', holds: holdsUpWords(e.holds_up) };
  }).sort((a, b) => (a.rank || 0) - (b.rank || 0));
  for (const p of projects) {
    p.waiting = rows.filter((r) => r.project === p.project);
    const dues = p.waiting.map((r) => ms(r.due_at)).filter(Number.isFinite);
    p.waitSince = dues.length ? Math.min(...dues) : null;
  }
  const read = projects.filter((p) => p.state === 'ok');
  const checking = projects.filter((p) => p.state === 'checking');
  const cant = projects.filter((p) => p.state === 'cant' || p.state === 'error');
  const waitingProjects = projects.filter((p) => p.waiting.length && p.state === 'ok')
    .sort((a, b) => (a.waitSince ?? Infinity) - (b.waitSince ?? Infinity));
  const quiet = read.filter((p) => !p.waiting.length && !p.soFar);
  const more = projects.some((p) => p.soFar);
  const calm = rows.length === 0 && !more && checking.length === 0 && cant.length === 0 && projects.length > 0;
  return { now, tz, status, projects, rows, read, checking, cant, waitingProjects, quiet, calm, bell: input.bell || null,
    // S-027 AC6: the one count, and whether there may be more; every place that draws it takes both from here
    count: rows.length, more, stillChecking: projects.filter((p) => p.soFar && p.state !== 'cant' && p.state !== 'error'), inProjects: new Set(rows.map((r) => r.project)).size };
}

/** Home's sentence (AC18), with what a project that cannot be read may hold (AC16), or null with nothing waiting. */
export function sentenceParts(m) {
  if (!m.count) return null;
  const lead = `${plural(m.count, 'thing needs you', 'things need you')}${m.more ? ' so far' : ''}`;
  const rest = m.more ? `.${stillWords(m)}` : `, in ${plural(m.inProjects, 'project', 'projects')}.`;
  return { lead, rest, cant: m.cant.map((p) => ` ${cantSentence(p)}`).join('') };
}

/** S-027 AC6: " Still checking Model-Lab.", naming each project whose sources are not all in; nothing where none is. */
const stillWords = (m) => (list(m.stillChecking).length ? ` Still checking ${namesWords(m.stillChecking.map((p) => p.name))}.` : '');

const cantSentence = (p) => (p.state === 'error' ? `${p.name} can’t be shown right now, so it may hold more.` : `${p.name} can’t be read right now, so it may hold more.`);

/**
 * The tab bar's count (the Needs-you badge, AC18, AC54; S-027 AC6): { count, more, label }, `more` its plus sign. No badge with nothing known to wait; its label
 * says "nothing waiting" only with every project read and quiet, and "not known yet" while a project is being read, can't
 * be read or can't be shown (the design draws no badge for an unknown).
 */
export function badgeOf(m) {
  if (m.count) return m.more ? { count: m.count, more: true, label: `Needs you, ${m.count} so far, may be more` } : { count: m.count, label: `Needs you, ${m.count} waiting` };
  if (m.calm) return { count: 0, label: 'Needs you, nothing waiting' };
  if (m.checking.length || m.cant.length || m.more) return { count: 0, label: HOME_WORDS.badgeUnknown };
  return { count: 0, label: 'Needs you' };
}

// ---------- the drawing ----------
const ICONS = {
  again: 'M244,56v48a12,12,0,0,1-12,12H184a12,12,0,1,1,0-24H201.1l-19-17.38c-.13-.12-.26-.24-.38-.37A76,76,0,1,0,127,204h1a75.53,75.53,0,0,0,52.15-20.72,12,12,0,0,1,16.49,17.45A99.45,99.45,0,0,1,128,228h-1.37A100,100,0,1,1,198.51,57.06L220,76.72V56a12,12,0,0,1,24,0Z',
  ext: 'M228,104a12,12,0,0,1-24,0V69l-59.51,59.51a12,12,0,0,1-17-17L187,52H152a12,12,0,0,1,0-24h64a12,12,0,0,1,12,12Zm-44,24a12,12,0,0,0-12,12v64H52V84h64a12,12,0,0,0,0-24H48A20,20,0,0,0,28,80V208a20,20,0,0,0,20,20H176a20,20,0,0,0,20-20V140A12,12,0,0,0,184,128Z',
  chev: 'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z',
  wait: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z',
};
ICONS.tray = 'M208,28H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28Zm-4,24v92H179.31a19.86,19.86,0,0,0-14.14,5.86L147,168H109L90.83,149.86A19.86,19.86,0,0,0,76.69,144H52V52ZM52,204V168H75l18.14,18.14A19.86,19.86,0,0,0,107.31,192h41.38a19.86,19.86,0,0,0,14.14-5.86L181,168h23v36Z';
ICONS.close = 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z';
const icon = (name, cls = 'i') => n('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: ICONS[name] }));

const projectHref = (p) => addressOf(place('project', { project: p }));
/** Where a waiting step's Show on timeline and Go to it lead (S-027 J1): its own event on its project's page, or the page where it has none. */
export const showHref = (e) => addressOf(place('project', { project: e.project, event: e.event || null }));
const sheetHref = (e) => addressOf(place('project', { project: e.project, sheet: { kind: kindOfSheet(e), id: e.id } }));

/** The live label: Live, Late or Stopped, and when what is shown was read. */
function labelNode(m) {
  const s = m.status;
  const word = s.stopped ? HOME_WORDS.stopped : s.late ? HOME_WORDS.late : HOME_WORDS.live;
  const asOf = s.asOf != null ? clockWords(s.asOf, m.now, m.tz) : null;
  // green only once a read has worked: before it, nothing is known to be live
  return n('p', { class: `lab${asOf ? '' : ' unread'}` }, n('i', { 'aria-hidden': 'true' }), asOf ? `${word} · as of ${asOf}` : `${word} · not read yet`);
}

/** AC15's no-check line, beside the live label. */
const noCheckNode = (m) => (m.status.noCheck ? n('p', { class: 'tl-nocheck' }, n('span', { class: 'tl-ktag' }, HOME_WORDS.noCheck)) : null);

/** HomeHeader: the band, the live label (and AC15's no-check line beside it), the title and its mark. */
function headerNode(m) {
  const s = m.status;
  return n('header', { class: `tl-hh${s.stopped || s.late ? ' off' : ''}`, 'data-k': 'tl-home-header' },
    // the label's row, with home's capsule at its end: the ? opens the Words sheet (AC53; v56 .pw-qbtn, first in the
    // capsule), in the row's own room, so it never covers the line under it
    n('div', { class: 'tl-hh-top' },
      labelNode(m),
      n('a', { class: 'tl-qbtn', href: '#/t/words', 'aria-label': 'What the words mean', 'data-k': 'tl-words-open' }, n('span', { 'aria-hidden': 'true' }, '?')),
      m.bell ? m.bell.capsule : null),
    noCheckNode(m),
    n('h1', {}, HOME_WORDS.title),
    n('i', { class: 'mk', 'aria-hidden': 'true' }));
}

/** WaitTime: how long a step has waited, in the waiting tag's colour while it waits; nothing where no time is on record (S-028 AC1). */
function waitNode(e, now) {
  const t = ms(e.due_at);
  if (!Number.isFinite(t)) return null;
  return n('p', { class: 'tl-wait live' }, icon('wait'), `waiting ${spanWords(ms(now) - t)}`);
}

/** What a step holds up, where that is recorded: a card leaves off a line whose only value is "not recorded" (S-028 AC1, L-0133). */
const holdsKnown = (h) => Boolean(h && h !== NR && typeof h === 'object' && (h.phase || list(h.milestones).length));

/**
 * One waiting step's card (S-028 AC1), the same in the panel and on the Needs you tab: its number, project and kind on
 * the top line; what is asked; under a thin line what it holds up and how long it has waited, then "Can't be undone" and
 * the step's code; and its two buttons, each face drawn inside a taller touch area. What the answer brings is not on
 * record until the batch 1 record for T23 exists (S-020 AC55), so no line says so.
 */
export function waitRowNode(e, i, m) {
  const can = e.kind === 'gate' || e.name === 'Stop card';
  const button = (main, href, words, step) => n('a', { class: `tl-wbtn${main ? ' main' : ''}`, href, 'data-step': step }, n('span', {}, words));
  return n('li', { class: 'tl-prl-row', 'data-k': `tl-wait-${e.project}|${e.id}`, 'data-wait': e.id },
    n('div', { class: 'top' },
      n('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)),
      n('span', { class: 'chip' }, repoName(e.project)),
      n('span', { class: 'ev' }, e.name)),
    n('h3', { class: 'q' }, e.title || e.name),
    n('div', { class: 'b' },
      holdsKnown(e.holds_up) ? n('p', { class: 'why' }, e.holds) : null,
      waitNode(e, m.now),
      e.as_of ? n('p', { class: 'tl-asof' }, `As last read, at ${clockWords(e.as_of, m.now, m.tz)}: the desk can’t ${e.as_of_why === 'show' ? 'show' : 'read'} ${repoName(e.project)} now`) : null,
      can ? n('p', { class: 'tl-irr' }, HOME_WORDS.cantUndo) : null,
      n('p', { class: 'code' }, e.id)),
    n('div', { class: 'acts' },
      button(true, sheetHref(e), e.kind === 'question' ? HOME_WORDS.answer : HOME_WORDS.decide),
      button(false, showHref(e), HOME_WORDS.showOnTimeline, e.id)));
}

/** PriorityList: J4's rows in `rank`, on home and in Needs you alike (AC18: "the same rows, in the same order and only those"). */
const priorityNode = (m) => n('ol', { class: 'tl-prl', 'data-k': 'tl-priority' }, m.rows.map((e, i) => waitRowNode(e, i, m)));

/** PhaseSeries: the four phases, the current one named with its state; "No phases yet" for a project with no plan on record. */
function phaseNode(p) {
  const ph = p.phase;
  const i = ph ? PHASES.indexOf(ph.current) : -1;
  if (i < 0) {
    return n('span', { class: 'tl-ps none' },
      n('span', { class: 'bar', role: 'img', 'aria-label': 'No phases yet for this project' }, PHASES.map((_, k) => [k ? n('b', { class: 'g' }) : null, n('i', { class: 's' })])),
      n('span', { class: 'l' }, HOME_WORDS.noPhases));
  }
  const stop = p.waiting.some((e) => e.name === 'Stop card');
  const st = stop ? 'bad' : p.waiting.length ? 'wait' : 'ok';
  const words = stop ? 'stopped, your call' : p.waiting.length ? 'waiting on you' : 'moving';
  return n('span', { class: 'tl-ps' },
    n('span', { class: 'bar', role: 'img', 'aria-label': `Phase ${i + 1} of 4, ${PHASES[i]}, ${words}` }, PHASES.map((_, k) => [
      k ? n('b', { class: `g${k <= i ? ' ok' : ''}` }) : null,
      n('i', { class: `s${k < i ? ' ok' : k === i ? ` ${st} cur` : ''}` })])),
    n('span', { class: 'l' }, n('b', {}, PHASES[i]), ` · ${words}`));
}

const stripKept = new WeakMap();
/** The events a strip can draw, of a page's list: its merges and what waits on the owner, picked out once for each list. */
export function stripEvents(events) {
  if (!Array.isArray(events)) return null;
  if (!stripKept.has(events)) stripKept.set(events, events.filter((e) => e && (e.kind === 'merge' || e.waits_on_owner)));
  return stripKept.get(events);
}

/**
 * The strip (WaitGroup, PhaseSeries): the last two weeks to now, stretched toward now; merges and waits as dots, the wait
 * as a stretch. Its dots are the project's page list's (`p.strip`, { events, at }: the list the device holds and when it
 * was read), and its line ends where that read ends, so days not read never look like days when nothing happened. A
 * project whose list the device does not hold (`p.strip` null: its page not opened here) has no line and no dots, only
 * the wait known of it, and with no wait no strip.
 */
function stripNode(p, m) {
  const waits = p.stripChecking ? n('span', { class: 'tl-strip-wait' }, HOME_WORDS.stripChecking) : null;
  return [stripOf(p, m), waits];
}
function stripOf(p, m) {
  const nowMs = ms(m.now);
  if (!Number.isFinite(nowMs)) return null;
  const unheld = p.strip === null;
  if (unheld && p.waitSince == null) return null;
  const from = nowMs - STRIP_MS;
  const W = 260;
  const x = (t) => 4 + (W - 12) * (1 - Math.sqrt(1 - Math.min(1, Math.max(0, (t - from) / STRIP_MS))));
  const dots = [];
  for (const e of p.strip ? p.strip.events : p.events) {
    const t = Number.isFinite(ms(e.occurred_at)) ? ms(e.occurred_at) : ms(e.recorded_at);
    if (!Number.isFinite(t) || t < from || t > nowMs) continue;
    if (e.kind === 'merge') dots.push(n('circle', { class: 'ev merge', cx: x(t).toFixed(1), cy: '14', r: '3' }));
    else if (e.waits_on_owner) dots.push(n('circle', { class: 'ev wait', cx: x(t).toFixed(1), cy: '14', r: '4.5' }));
  }
  // a read within the last minutes reaches now; an older one leaves the line short of it
  const end = p.strip && Number.isFinite(p.strip.at) && x(p.strip.at) < W - 8 - 6 ? x(p.strip.at) : W - 8;
  const parts = unheld || end <= 4 ? [] : [n('line', { class: 'ln', x1: '4', x2: end === W - 8 ? String(end) : end.toFixed(1), y1: '14', y2: '14' })];
  if (p.waitSince != null) {
    const a = x(Math.max(from, p.waitSince));
    parts.push(n('line', { class: 'w', x1: a.toFixed(1), x2: String(W - 8), y1: '14', y2: '14' }));
    const txt = `waiting ${spanWords(nowMs - p.waitSince)}`;
    // centred on the stretch where it clears the axis words, else ending 30 before now (v56's rule)
    const w = txt.length * 5.9;
    const mid = (a + W - 8) / 2;
    const fits = mid - w / 2 >= 48 && mid + w / 2 <= W - 8 - 30;
    parts.push(n('text', { class: 'wt', x: (fits ? mid : W - 8 - 30).toFixed(1), y: '4', 'text-anchor': fits ? 'middle' : 'end' }, txt));
  }
  parts.push(...dots, n('circle', { class: 'now', cx: String(W - 8), cy: '14', r: '3' }),
    n('text', { class: 'ax', x: '4', y: '4' }, clockWords(from, m.now, m.tz).replace(/, .*$/, '')),
    n('text', { class: 'ax', x: String(W - 8), y: '4', 'text-anchor': 'end' }, 'now'));
  const label = p.waitSince != null
    ? { role: 'img', 'aria-label': `From ${clockWords(from, m.now, m.tz).replace(/, .*$/, '')} to now; waiting ${spanWords(nowMs - p.waitSince)} since ${clockWords(p.waitSince, m.now, m.tz)}` }
    : { 'aria-hidden': 'true' };
  return n('span', { class: `tl-strip${p.strip && p.strip.grey ? ' grey' : ''}`, ...label }, n('svg', { 'aria-hidden': 'true', viewBox: `0 0 ${W} 20`, width: String(W), height: '20' }, parts));
}

/** A project's row (WaitGroup's head, or a quiet row): name, its waiting count, the age of its newest record, PhaseSeries, its strip. */
function projectRowNode(p, m, quiet) {
  const age = p.newest != null ? agoWords(p.newest, m.now) : HOME_WORDS.ageUnknown;
  return n('a', { class: `tl-prow${quiet ? ' quiet' : ''}`, href: projectHref(p.project), 'data-k': `tl-project-${p.project}`,
    'aria-label': `Open ${p.name}${p.waiting.length ? `, ${plural(p.waiting.length, 'thing waits', 'things wait')} on you${p.soFar ? ' so far, may be more' : ''}` : ''}, last moved ${age}` },
    n('span', { class: 'tx' },
      n('span', { class: 'l1' }, n('span', { class: 'nm' }, p.name), p.waiting.length ? n('span', { class: 'tl-badge' }, countWords(p.waiting.length, p.soFar)) : null,
        n('span', { class: 'tm' }, age)),
      phaseNode(p),
      stripNode(p, m)),
    icon('chev', 'rc'));
}

/**
 * ProjectStates' can't-read line of its own on home (AC16): the bad dot, "Can't read since <time>" (its last good read,
 * or, with none in this opening, when its reads began to fail), what that means, Try again and Open on GitHub; the whole
 * head row opens the project. A project the desk read but could not draw: "Can't show this project", the same way.
 */
function cantNode(p, m) {
  const shown = p.state === 'error';
  // where rows are kept from an earlier read (a project first not shown, then not read), the block names that read's
  // time, as the rows do, so the two agree
  const at = (!shown && p.keptAt) || p.ok || p.failed;
  const since = at ? clockWords(at, m.now, m.tz) : null;
  const label = shown ? HOME_WORDS.cantShow : since ? `Can’t read since ${since}` : 'Can’t read';
  const keptAt = shown ? p.keptAt : null;
  const keptWords = keptAt ? clockWords(keptAt, m.now, m.tz) : null;
  const words = shown ? (keptWords ? `So nothing from ${p.name} after ${keptWords} shows, even something that waits on you. What waits on you there: ${HOME_WORDS.unknownShow}.`
    : `So nothing from ${p.name} shows, even something that waits on you. What waits on you there: ${HOME_WORDS.unknownShow}.`)
    : p.keptAt || p.ok ? `So nothing from ${p.name} after ${since} shows, even something that waits on you. What waits on you there: ${HOME_WORDS.unknown}.`
      : `So nothing from ${p.name} shows yet, even something that waits on you. What waits on you there: ${HOME_WORDS.unknown}.`;
  return n('section', { class: 'tl-npcant home', 'aria-label': `${p.name}: ${shown ? 'can’t show' : 'can’t read'}`, 'data-k': `tl-cant-${p.project}` },
    n('a', { class: 'hr', href: projectHref(p.project) }, n('b', {}, p.name),
      n('span', { class: 'l' }, n('i', { class: 'd', 'aria-hidden': 'true' }), label)),
    n('p', { class: 's' }, words),
    n('div', { class: 'tl-npacts' },
      n('button', { type: 'button', class: 'tl-npbtn main', 'data-k': `tl-again-${p.project}`, 'data-again': p.project }, icon('again'), HOME_WORDS.tryAgain),
      n('a', { class: 'tl-npbtn', href: p.url, target: '_blank', rel: 'noopener' }, icon('ext'), HOME_WORDS.github)));
}

/** When the desk last read, in the calm line's words, or nothing where no read is held. */
const readWords = (m) => (m.status.asOf != null ? ` Read ${agoWords(m.status.asOf, m.now)}, as of ${clockWords(m.status.asOf, m.now, m.tz)}.` : '');

const QUIET_MS = 24 * 3600_000;
/** How long ago, in whole words: "40 minutes ago", "3 hours ago", "2 days ago". */
function longAgo(t, now) {
  const min = Math.max(0, Math.floor((ms(now) - t) / 60_000));
  if (min < 1) return 'just now';
  const [k, unit] = min < 60 ? [min, 'minute'] : min < 48 * 60 ? [Math.floor(min / 60), 'hour'] : [Math.floor(min / 1440), 'day'];
  return `${plural(k, unit, `${unit}s`)} ago`;
}
/**
 * The calm line (AC54, S-036 AC7): nothing needs you; what is at work, each session by its name or what it set out to do
 * and the runs on GitHub that the desk has read; with no session at work, where work was last recorded; how many projects
 * recorded none for 24 hours (one whose newest work may not be read is not counted); and when the desk last read.
 */
function calmNode(m) {
  const now = ms(m.now);
  const known = m.projects.filter((p) => p.work);
  const names = [...new Set(known.flatMap((p) => p.work.names))];
  const last = known.filter((p) => Number.isFinite(p.work.last)).sort((a, b) => b.work.last - a.work.last)[0];
  const at_ = names.length ? ` ${namesWords(names)} ${names.length === 1 ? 'is' : 'are'} at work.` : last ? ` Last work recorded in ${last.name}, ${longAgo(last.work.last, m.now)}.` : '';
  const still = known.filter((p) => !p.work.names.length && !p.work.maybe && Number.isFinite(p.work.last) && now - p.work.last > QUIET_MS).length;
  const quiet = still ? ` ${plural(still, 'project is', 'projects are')} quiet.` : '';
  const at = m.projects.filter((p) => p.runs.length).map((p) => `in ${p.name}: ${p.runs.length === 1 ? p.runs[0] : `${p.runs.length} runs`}`);
  const pipe = at.length ? ` The pipeline is at work ${at.join('; ')}.` : '';
  const read = readWords(m);
  return n('div', { class: 'tl-npcalm', role: 'status', 'data-k': 'tl-calm' }, n('i', { class: 'd', 'aria-hidden': 'true' }),
    n('div', {}, n('p', { class: 'a' }, HOME_WORDS.calm), n('p', { class: 'b' }, `${at_}${pipe}${quiet}${read}`.trim())));
}

/** "Nothing waits on you in …", naming the projects read and quiet (AC54). */
const quietWords = (m) => `Nothing waits on you in ${m.quiet.map((p) => p.name).join(', ')}.`;

/** "Checking <project>…" for each project not yet read (AC14, AC54). */
const checkingNodes = (m) => m.checking.map((p) => n('span', { class: 'tl-checking', 'data-k': `tl-checking-${p.project}` }, n('i', { class: 'd', 'aria-hidden': 'true' }), `Checking ${p.name}…`));

/** The quiet group: "Nothing waits on you in …" folded, opening the quiet projects as rows; "Checking <project>…" under it (AC14, AC54). */
function quietNode(m) {
  const checking = checkingNodes(m);
  if (!m.quiet.length) return checking.length ? n('div', { class: 'tl-npquiet' }, checking) : null;
  return n('details', { class: 'tl-quiet', 'data-k': 'tl-quiet' },
    n('summary', { class: 'tl-npquiet' }, n('b', {}, quietWords(m)), checking),
    n('div', { class: 'tl-quiet-list' }, m.quiet.map((p) => [projectRowNode(p, m, true), m.bell && m.bell.loading(p.project) ? m.bell.line(p.project) : null])));
}

/**
 * The bar at the screen's right edge (S-028 AC2, AC3, AC5): a button named and numbered as the Needs-you badge is, from
 * the same model (J1); null where nothing waits and every project is read. `st` is how it stands: `open` (the panel is),
 * `back` (drawn back to a line), `news` (how many steps newly wait, while it says so) and `away` (gone for now, under the
 * sheet of a step's choices or the phone's keyboard). The page moves it (src/public/tl-float.js).
 */
export function barNode(m, st = {}) {
  if (m.calm) return null;
  return n('button', { type: 'button', class: `tl-nbar${st.back ? ' back' : ''}`, 'aria-label': badgeOf(m).label, 'aria-haspopup': 'dialog', 'aria-expanded': st.open ? 'true' : 'false', hidden: st.away === true, 'data-k': 'tl-nbar' },
    st.news ? n('span', { class: 'new', 'aria-hidden': 'true', 'data-k': 'tl-nbar-new' }, `${st.news} new`) : null,
    n('span', { class: 'b', 'aria-hidden': 'true', 'data-k': 'tl-nbar-b' }, n('i', { class: 'tl-g' }),
      n('span', { class: 'in' }, icon('tray'), m.count ? n('strong', {}, countWords(m.count, m.more)) : null)));
}

/**
 * What the panel holds (S-028 AC4, J1), from home's one model: the count, the banners, every waiting step's card in
 * `rank`, each project that can't be read or is being read, and the way to the Needs you page. "Nothing needs you." only
 * with every project read (S-020 AC54).
 */
export function panelNodes(m) {
  const checking = checkingNodes(m);
  const still = m.stillChecking.filter((p) => p.state !== 'checking');
  return [n('i', { class: 'tl-g', 'aria-hidden': 'true', 'data-k': 'tl-np-g' }),
    n('div', { class: 'hd', 'data-k': 'tl-np-hd' },
      n('h2', { id: 'tl-np-h', tabindex: '-1', 'data-k': 'tl-np-h' }, NEEDS_WORDS.title, m.count ? n('span', {}, ` ${countWords(m.count, m.more)}`) : null),
      m.count ? n('p', {}, HOME_WORDS.heading) : null,
      n('button', { type: 'button', class: 'x', 'aria-label': HOME_WORDS.closePanel, 'data-k': 'tl-np-x' }, n('i', {}, icon('close')))),
    n('div', { class: 'tl-nlist', 'data-k': 'tl-np-list' },
      bannerNodes(m.status, m.tz),
      m.calm ? n('p', { class: 'none', role: 'status', 'data-k': 'tl-np-none' }, HOME_WORDS.calm) : null,
      m.count ? priorityNode(m) : null,
      m.cant.map((p) => cantNode(p, m)),
      checking.length || still.length ? n('div', { class: 'tl-npquiet', 'data-k': 'tl-np-checking' }, checking,
        still.map((p) => n('span', { class: 'tl-checking', 'data-k': `tl-checking-${p.project}` }, n('i', { class: 'd', 'aria-hidden': 'true' }), `Checking ${p.name}…`))) : null,
      n('a', { class: 'tl-npall', href: addressOf(place('needs')), 'data-k': 'tl-np-all' }, HOME_WORDS.needsPage, icon('chev')))];
}

/** DeskHome: the whole of home inside the shell's frame. `banners` are the shell's (every page's), drawn under the band. */
export function homeNode(m, banners = []) {
  const s = sentenceParts(m);
  const body = [m.bell ? m.bell.welcome : null];
  if (m.calm) body.push(calmNode(m));
  else if (s) {
    // S-028 AC6: one line, which opens the panel; no waiting card stands on home
    body.push(n('p', { class: 'tl-prl-sum', 'data-k': 'tl-sentence' }, n('button', { type: 'button', 'aria-haspopup': 'dialog', 'data-needs-open': true, 'data-k': 'tl-needs-open' }, n('span', {}, n('b', {}, s.lead), s.rest), icon('chev')), s.cant));
  } else if (m.cant.length) {
    body.push(n('p', { class: 'tl-prl-sum', 'data-k': 'tl-sentence' }, m.cant.map(cantSentence).join(' ')));
  }
  body.push(m.cant.map((p) => cantNode(p, m)));
  body.push(n('h2', { class: 'tl-prl-h' }, HOME_WORDS.projects));
  for (const p of m.waitingProjects) body.push(n('section', { class: 'tl-wgroup', 'data-k': `tl-group-${p.project}` }, projectRowNode(p, m, false), m.bell ? m.bell.line(p.project) : null));
  body.push(quietNode(m));
  return n('div', { class: 'tl-home', 'data-k': 'tl-home' }, headerNode(m), banners, n('div', { class: 'tl-hb' }, body));
}

/**
 * Needs you (NeedsTab, v56): the large title, one sentence, and "Waiting on you" with home's own count and rows (`m`,
 * home's model: the one waiting list, J4). With nothing waiting and every project read (AC54): "Nothing waits on you.",
 * the heading's 0 and one line saying so. While a project is not yet read or can't be read, never that and never a 0: the
 * heading carries only a count of rows drawn, with "Checking <project>…" or the project's can't-read block under it (AC16).
 */
export function needsNode(m, banners = []) {
  const s = m.status;
  const cant = m.cant.map(cantSentence).join(' ');
  const lead = m.calm ? NEEDS_WORDS.calm : m.count ? `${plural(m.count, 'thing waits', 'things wait')} on you${m.more ? ' so far' : ''}.` : null;
  const checking = checkingNodes(m);
  return n('div', { class: 'tl-ny', 'data-k': 'tl-needs' },
    n('header', { class: `tl-hh flat${s.stopped || s.late ? ' off' : ''}`, 'data-k': 'tl-needs-header' },
      labelNode(m), noCheckNode(m), n('h1', {}, NEEDS_WORDS.title), n('i', { class: 'mk', 'aria-hidden': 'true' })),
    banners,
    n('div', { class: 'tl-hb' },
      lead || cant ? n('p', { class: 'tl-prl-sum', 'data-k': 'tl-sentence' }, lead ? n('b', {}, lead) : null, lead && m.count && m.more ? stillWords(m) : null, lead && cant ? ' ' : null, cant) : null,
      n('h2', { class: 'tl-prl-h' }, NEEDS_WORDS.heading, m.count || m.calm ? n('small', {}, countWords(m.count, m.more)) : null),
      m.count ? priorityNode(m) : null,
      m.calm ? n('p', { class: 'tl-npquiet', 'data-k': 'tl-needs-calm' }, `${quietWords(m)}${readWords(m)}`) : null,
      m.cant.map((p) => cantNode(p, m)),
      checking.length ? n('div', { class: 'tl-npquiet' }, checking) : null));
}

export { TL_HOME };
