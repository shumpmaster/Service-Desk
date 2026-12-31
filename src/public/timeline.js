// The timeline's screens on the page (S-020, M7): the shell for every place under `#/t/` (J13, AC48, AC10, AC17).
// The page's address parser (sandbox.js parseRoute) sends a first part `t` here before its fallback; every core
// address is the core screens' as before. This module draws the shell from src/lib/tl-shell.js's tree, opens the
// address against what the desk knows (src/lib/tl-address.js resolvePlace), and keeps the place on the device
// (src/lib/tl-place.js). From S-020's piece D it draws home (src/lib/tl-home.js) from what the desk has read, with J4's
// list as home needs it (src/lib/tl-waiting.js), and the Late banner on every page. From piece 10 it draws a project's
// page (src/lib/tl-page.js): its list, folded and in pages, Now, At work now and its sessions, and keeps the owner's folds
// and pages for this opening. From round 2 the page's events, sessions and runs at work come from the desk's own reads
// for it (the scheduler's `pageReads`: the main line, the branches, J15's runs), read once the page is shown. The other
// screens inside the frame come in M7's later pieces; until then they are empty.

import { resolvePlace, isTimelineAddress } from './lib/tl-address.js';
import { shellTree } from './lib/tl-shell.js';
import { keepAt, keptAt, readKept, rowKeptAt, keptFolds, changeFolds } from './lib/tl-place.js';
import { homeModel, homeNode, needsNode, showHref, bannerNodes, badgeOf, phaseOf, stripEvents, NR, TZ } from './lib/tl-home.js';
import { GATE_CASE_RE } from './lib/j11.js';
import { entriesOfModel, questionEntries, portfolioEntries, ranked, splitWaiting, heldOrder, heldProjects, knownSoFar, addedFileOf, needsMain, reachedMainOf } from './lib/tl-waiting.js';
import { pageModel, pageNode, mapCardNode, pageLabelPhase, hasStep, PAGE_SIZE, drawnRows, heldRow, heldEvent, timeOf, overlayOf, listParts, sessionName, readOnMap, foldBarNode, levelsReading, partId } from './lib/tl-page.js';
import { readTimeline } from './lib/eventreader.js';
import { newestTurn } from './lib/newest.js';
import { putRight, withNewer } from './lib/drawn.js';
import { wordsNode, headsThen, pageExtras } from './lib/tl-sheets.js';
import { formThen, knownThen, leftKey, leftUnread, pageForm, pullsOf, sameThen, sessionFiles } from './lib/pagerecords.js';
import { parseWorkflowRuns } from './lib/records.js';
import { carriersOf } from './lib/pullcommits.js';
import { endedInList, sessionState } from './lib/sessionevents.js';
import { openedFile, pageFileClass } from './lib/scheduler.js';
import { eventsAt } from './lib/ready.js';
// piece 13: the bell, its sheet and the last look, kept on this device only (J14, AC50)
import { isRunId, placeChecks } from './lib/tl-checks.js';
import { readLook, markSeen, bellModel, homeBell, bellSheetNode } from './lib/tl-bell.js';
import { createFloat, ownMove } from './tl-float.js'; // S-028: the bar and the panel
import { centreY, installMap, keepCentre, toPointer } from './lib/tl-map.js';
import { keptOrders, keepOrder } from './lib/tl-ahead.js';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * A project's runs at work for home's calm line (AC54), by their workflows' names, from what the desk has read already:
 * J15's list where the desk's newest poll brought it, else the runs on main's head that every poll reads (J1). A list
 * from an earlier poll is left out: its runs may have ended. A run held for approval (`waiting`) is left out too: it is
 * at a stop, not at work. Where main has moved past its commit, its approval still waits on the owner, and the desk does
 * not list it yet (M8); AC49's row still shows the run.
 */
const AT_WORK = new Set(['queued', 'in_progress']);
export function runsAtWork(snap, pr) {
  const fresh = pr && pr.activeNewest === true && Array.isArray(pr.active);
  const runs = fresh ? pr.active : parseWorkflowRuns(snap.checkPages || []).runs;
  const at = runs.filter((r) => r && AT_WORK.has(r.status));
  return [...new Map(at.map((r, i) => [r.id ?? `at ${i}`, r.name || 'a workflow with no name recorded'])).values()];
}

/**
 * What home's calm line says of a project's work (S-036 AC7), by its list `v` (null where none is held) and the poll's own word on
 * main's head and the open pull requests: { names, last, maybe }. A commit on a branch with no open pull request doesn't count.
 */
function workOf(v, repo, snap, nowMs) {
  const main = Date.parse(snap.headAt);
  const at = [main];
  const held = new Set();
  if (v) {
    const known = workHeld(v, repo);
    at.push(known.last);
    for (const x of known.heads) held.add(x);
  }
  const last = at.reduce((a, t) => (Number.isFinite(t) && !(a >= t) ? t : a), null);
  // an open pull request pushed to since the list was made: when is not on record here, only that it was no later than this
  const pulls = pullsOf(snap).filter((p) => p && p.head && !held.has(p.head.sha) && nowMs - Date.parse(p.updated_at) <= 24 * 3600_000);
  const sessions = v ? (v.sessions || v.sessionsSoFar || []).filter((s) => sessionState(s, nowMs).at_work) : [];
  return { names: sessions.map((s) => (told(s.name) ? s.name : told(s.doing) ? s.doing : sessionName(s, { tz: TZ }))), last, maybe: pulls.length > 0 };
}
const told = (x) => typeof x === 'string' && x !== '' && x !== NR;
const workKept = new WeakMap(); // a list's events -> { last, heads }
function workHeld(v, repo) {
  if (workKept.has(v.events)) return workKept.get(v.events);
  const open = new Set(v.events.filter((e) => e.kind === 'branch' && e.links.some((l) => /\/pull\/\d+$/.test(l))).map((e) => e.id));
  const heads = new Set();
  let last = null;
  for (const e of v.events) {
    if (e.project !== repo || (e.kind !== 'commit' && e.kind !== 'merge')) continue;
    heads.add(e.id.slice(e.id.lastIndexOf('/') + 1));
    if (String(e.rolls_into).startsWith(`${repo}/branch/`) && !open.has(e.rolls_into)) continue;
    const t = timeOf(e);
    if (t != null && !(last >= t)) last = t;
  }
  const out = { last, heads };
  workKept.set(v.events, out);
  return out;
}

/** The timeline's stylesheet, added once, the first time a timeline place is drawn (index.html stays as it is). */
export function ensureStyles() {
  try {
    if (document.querySelector('link[rel="stylesheet"][href="timeline.css"]')) return;
    const link = document.createElement('link');
    link.setAttribute('rel', 'stylesheet');
    link.setAttribute('href', 'timeline.css');
    document.head.append(link);
  } catch {
    // the shell still draws, on the page's own styles
  }
}

/**
 * A list's rows the next drawing no longer holds, taken out before the desk's redraw (sandbox.js's morph, which puts what
 * is left where it goes): with the oldest row still at the top it would move every other one down past it, and a moved
 * element loses the keyboard's focus. Only on the same list, one that shares a row with the next drawing.
 */
function dropGone(tree) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const old = [...document.querySelectorAll('.tl-list .tl-ev')];
  if (!old.length) return;
  const has = new Set();
  const walk = (x) => {
    if (!x || typeof x === 'string') return;
    if (x.attrs && x.attrs['data-row'] && x.attrs['data-k']) has.add(x.attrs['data-k']);
    for (const c of x.children || []) walk(c);
  };
  walk(tree);
  const gone = old.filter((x) => !has.has(x.getAttribute('data-k')));
  if (gone.length < old.length) for (const x of gone) x.parentNode.removeChild(x);
}

/** A shell tree's node as an element (svg in its own namespace); text as text. */
export function domOf(node, inSvg = false) {
  if (typeof node === 'string') return document.createTextNode(node);
  // piece 11 (S-025 AC5): a part that carries its markup (`keep`, the map card's frame), drawn under the same name
  // (`data-sig`) as one on the screen, is made as a stand-in only: the page's morph (sandbox.js) leaves the one on the
  // screen as it is, its markup (`_html`) the same; a redraw that replaces the place has the map moved into the stand-in
  // from the one it replaced (tl-map.js installMap). Either way a minute's redraw neither makes the map again nor walks it.
  const keep = node.keep;
  if (keep && typeof keep.html === 'string') {
    let shown = /^[\w-]+$/.test(String(keep.sig)) ? document.querySelector(`[data-sig="${keep.sig}"]`) : null;
    // a stand-in not yet filled (two redraws in one task) is never the source: back along `_from` to the drawn one
    while (shown && shown._from) shown = shown._from;
    const el = domOf({ ...node, keep: null, children: shown && keep.stand ? [keep.stand] : node.children }, inSvg);
    el._html = keep.html;
    if (shown && keep.stand) el._from = shown;
    return el;
  }
  const svg = inSvg || node.tag === 'svg';
  const el = svg ? document.createElementNS(SVG, node.tag) : document.createElement(node.tag);
  for (const [k, v] of Object.entries(node.attrs)) {
    if (v == null || v === false) continue;
    el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of node.children) el.append(domOf(c, svg));
  return el;
}

/**
 * S-039 AC2: a project's page newly drawn takes the pointer's mark from the row that has it on the screen, so the wash never
 * goes out between the drawing and the next scroll. It replaces the mark the drawing gives the step its address names, which
 * the owner may have scrolled away from; only while the page `lands` on that step does the drawing's own mark stand.
 */
function carryMark(node, lands) {
  const PAGE = '[data-k="tl-page"]';
  const [here, next] = [document, node].map((x) => (x.querySelector ? x.querySelector(PAGE) : null));
  if (!here || !next || here.getAttribute('data-project') !== next.getAttribute('data-project')) return;
  const own = next.querySelectorAll('.tl-list .is-centre');
  if (lands && own.length) return;
  const was = here.querySelector('.tl-list .is-centre');
  const by = was && ['data-ahk', 'data-event', 'data-row'].find((k) => was.hasAttribute(k));
  const row = by ? next.querySelector(`.tl-list [${by}="${CSS.escape(was.getAttribute(by))}"]`) : null;
  for (const el of own) if (el !== row) el.classList.remove('is-centre');
  if (row) row.classList.add('is-centre');
}

// The line saying what could not be found stays on the place it opened until the owner moves on (AC48), across a reload
// too (AC10): it is kept on the device with the address it was said on, and goes once the owner opens any other place,
// a core screen among them.
export const SAID_KEY = 'desk-tl-said-v1';
// AC10: the pages of events loaded, the folds and the long words as the owner left them, for a reload of the same opening
export const VIEW_KEY = 'desk-tl-view-v1';

/** A kept line, checked for shape: { words, code } with `words` a string and `code` a string or null; anything else is null (dropped, never drawn). */
export function saidLine(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.words !== 'string' || !v.words.trim()) return null;
  if (Object.keys(v).some((k) => k !== 'words' && k !== 'code')) return null;
  if (!(v.code === undefined || v.code === null || typeof v.code === 'string')) return null;
  return { words: v.words, code: typeof v.code === 'string' ? v.code : null };
}

/** Whether this opening of the page is a fresh open, not a reload or the browser's Back from another site (its navigation entry; unknown counts as fresh). */
export function freshOpen() {
  try {
    const nav = typeof performance !== 'undefined' && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    return !(nav && (nav.type === 'reload' || nav.type === 'back_forward'));
  } catch {
    return true;
  }
}

const isoOf = (t) => {
  const v = t instanceof Date ? t.getTime() : t;
  return v == null || !Number.isFinite(v) ? null : new Date(v).toISOString();
};

/** Each run's attempt, commit and start, as the page's run list gives it (J4's `deploy:<run id>/<run attempt>`, S-023 AC1's deploy rule). */
function runsOf(pages) {
  const out = [];
  for (const raw of Array.isArray(pages) ? pages : []) {
    try {
      const v = JSON.parse(raw);
      for (const r of (v && Array.isArray(v.workflow_runs) ? v.workflow_runs : [])) {
        if (r && Number.isInteger(r.id)) out.push({ id: r.id, run_attempt: r.run_attempt, head_sha: r.head_sha, run_started_at: r.run_started_at });
      }
    } catch {
      // a page that can't be parsed gives no attempts; its runs' ids read "not recorded" attempts
    }
  }
  return out;
}

const pullsKeys = new WeakMap();
/** What the list draws of the pull requests, as one short key: a body or a title edited has the list built again (S-025 AC5). */
function pullsKeyOf(pulls) {
  if (pullsKeys.has(pulls)) return pullsKeys.get(pulls);
  let h = 5381;
  const t = JSON.stringify(pulls.map((x) => [x.number, x.state, x.mergedAt || null, x.title, x.head, x.headSha || null, x.words || null]));
  for (let i = 0; i < t.length; i += 1) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0;
  pullsKeys.set(pulls, `${pulls.length}:${t.length}:${h}`);
  return pullsKeys.get(pulls);
}

/** Whether the device's first read of the pull requests is still to come (scheduler.js snapshot): what they say is not read, never "not recorded" (S-020:553). */
const pullsUnread = (snap) => Boolean(snap.pulls && snap.pulls.unread);

/** What a build keeps of the sessions: all of them once every file is read, or known to say no more (endedInList); until then those known so far, apart. */
const sessionsOf = (read, sessions) => (read ? { sessions } : { sessions: null, sessionsSoFar: sessions });

const timeMs = (c) => {
  const k = c && c.commit ? c.commit : {};
  const t = Date.parse((k.committer && k.committer.date) || (k.author && k.author.date) || '');
  return Number.isFinite(t) ? t : null;
};

/**
 * The open branches of a page read (Design B2): a branch is open only when its head is not on the main line the read
 * holds and is not a parent of any main-line commit the read holds (a merged branch's head is a merge's second parent).
 * A head with no commit or no time, or one older than the oldest main-line commit read while the line reaches further
 * back (it may have been merged before what the read holds), cannot be placed yet: counted in `unplaced`, never a row.
 */
export function openBranches(pr) {
  const line = pr && Array.isArray(pr.mainLine) ? pr.mainLine : [];
  const onMain = new Set(line.map((c) => c.sha));
  const parents = new Set(line.flatMap((c) => (Array.isArray(c.parents) ? c.parents : []).map((x) => x && x.sha)).filter(Boolean));
  const oldest = line.length ? timeMs(line[line.length - 1]) : null;
  const all = pr && pr.branches && Array.isArray(pr.branches.list) ? pr.branches.list : [];
  const branches = [];
  let unplaced = 0;
  for (const b of all) {
    if (!b || !b.name) continue;
    const c = b.commit && typeof b.commit.sha === 'string' ? b.commit : null;
    if (c && (onMain.has(c.sha) || parents.has(c.sha))) continue; // on the main line, or merged into it
    const t = timeMs(c);
    if (!c || t == null || (pr.more !== false && (oldest == null || t < oldest))) { unplaced += 1; continue; }
    branches.push(b);
  }
  return { branches, unplaced };
}

/**
 * Whether each status file history's oldest commit is on the main line's first-parent line as read (S-023 AC2;
 * Reviewer N4): `oldestMain` true only where the read shows it there. `pr` is the desk's page reads (its commits by sha
 * and the head it reads at).
 */
const lineCache = new WeakMap();
export function withOldestMain(history, pr) {
  if (!(history instanceof Map) || !pr || !(pr.commits instanceof Map) || !pr.head) return history;
  let line = lineCache.get(pr.commits);
  if (!line || line.head !== pr.head || line.n !== pr.commits.size) {
    const set = new Set();
    for (let c = pr.commits.get(pr.head); c && !set.has(c.sha); c = pr.commits.get(c.parents && c.parents[0] && c.parents[0].sha)) set.add(c.sha);
    line = { head: pr.head, n: pr.commits.size, set };
    lineCache.set(pr.commits, line);
  }
  const out = new Map();
  for (const [path, h] of history) out.set(path, h && h.oldestSha && line.set.has(h.oldestSha) ? { ...h, oldestMain: true } : h);
  return out;
}

// When each commit reached main, from the main line as read; worked out once for each read of it.
const reachedCache = new WeakMap();
/**
 * What the desk's further call read of the missing cards' status files (S-023 AC2, AC3), as entriesOfModel takes it: each
 * file's history up to main's head, its versions at the commits' first parents, and when a commit reached main, which
 * only the whole commit list can say. {} while no card is missing.
 */
function cardRecords(cards, pr) {
  if (!(cards instanceof Map) || !cards.size) return {};
  const filesAt = {};
  for (const [path, c] of cards) for (const [sha, text] of c.versions) filesAt[sha] = { ...filesAt[sha], [path]: text };
  let reached = null;
  if (pr && (pr.lineWhole || pr.placed) && pr.commits instanceof Map) {
    const hit = reachedCache.get(pr.commits);
    if (hit && hit.head === pr.head && hit.n === pr.commits.size) reached = hit.of;
    else { reached = reachedMainOf({ main: pr.head, commits: [...pr.commits.values()] }); reachedCache.set(pr.commits, { head: pr.head, n: pr.commits.size, of: reached }); }
  }
  // while the list is not read whole, only a commit it can place is given a time (S-027 AC6)
  const at = reached;
  if (at && !pr.lineWhole) reached = (c) => (pr.placed(c.sha) ? at(c) : null);
  return { filesAt, reachedMain: reached || (() => null),
    fileHistory: (path) => { const c = cards.get(path); return c && c.commits ? Object.assign([...c.commits], { more: c.more }) : null; } };
}

// The reader's answer for a page, kept per desk (S-025 AC5): the event reader runs once for each read that brings a
// change, never each minute; on a first open not until every part is read; on a later open never for the kept read,
// whose list was kept as built (AC4) and is drawn unchanged until the new read is whole, then replaced whole (AC6).
export { pageForm };
export const pageBuilds = { n: 0 };
// The kept list's form: a kept list of another form is built again from the kept reads. 2: a headless run's page among an
// event's links (AC13), and a pull request's own words; 3: a merged pull request's head commit; 4: sessions placed by the commits that
// added their records, and commits rolled into the merge that carried them; 5: which merges went into another branch (`offMain`);
// 6 (S-036): sessions by their last recorded work and all their sittings, words as they stood, every review round, library facts and a branch's commits.
export const BUILT_FORM = 6;
const pageReadCache = new WeakMap();

// S-025 AC5: in a browser the list is built off the main thread, in a worker (tl-build.js), so no build is one long task;
// where there is no worker (Node, or one that fails) it is built in place.
// S-027 AC4: a phone short of memory may end the worker and tell the page nothing. One that has work and says nothing for
// SILENT ms is ended, and a fresh one gets the same jobs. That one silent too, or one that fails, the page builds the list
// first in line itself, and what comes after goes to a worker again: a build in the page holds it up for its whole length.
// After such a list the next has one worker to wait for, not two, till one has answered.
const SILENT = 20_000;
const LONG = 60_000; // till its code has come, which a poor network can hold up; and for the second, whose build may be slow
const LATE = 5_000; // a timer this late was held up (the phone asleep): what it waited for had no time either
let builder;
function pageBuilder() {
  if (builder !== undefined) return builder;
  builder = null;
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return builder;
  const jobs = new Map(); // in line, by project: { id, input, done }, its newest list until the answer. A newer one keeps the place of the one before it
  let seq = 0;
  let w = null;
  let loaded = false; // its code has come: it has said so
  let last = false; // none has answered since one was silent or failed: this one silent too, the page builds
  let timer = null;
  const stop = () => {
    clearTimeout(timer);
    timer = null;
    if (w) try { w.terminate(); } catch { /* gone */ }
    w = null;
    loaded = false;
  };
  // the wait for its next word, from now: only while there is work, and the page is seen (timers fire late when it is not)
  const wait = () => {
    clearTimeout(timer);
    timer = null;
    if (!w || !jobs.size || document.visibilityState === 'hidden') return;
    const from = Date.now();
    const most = loaded && !last ? SILENT : LONG;
    timer = setTimeout(() => {
      timer = null;
      if (Date.now() - from > most + LATE) wait();
      else if (last) toPage();
      else { stop(); last = true; start(); }
    }, most);
  };
  // told once the drawing that may have asked for it has ended: the one it leads to is then the last
  const refuse = (j) => { queueMicrotask(() => j.done(null)); };
  const start = () => {
    try {
      const mine = new Worker(new URL('./tl-build.js', import.meta.url), { type: 'module' });
      w = mine;
      if (window.deskEarly && window.deskEarly.worker) window.deskEarly.worker(true); // its file is asked for with that, and early.js asks no more (S-053 AC1)
      // nothing an ended one still says is heard
      mine.onmessage = (e) => {
        if (w !== mine) return;
        const d = e.data || {};
        loaded = true;
        if (d.id != null) last = false;
        const [of, j] = [...jobs].find((x) => x[1].id === d.id) || [];
        jobs.delete(of);
        wait();
        if (j) j.done(d.ok ? d : null);
      };
      mine.onerror = mine.onmessageerror = () => { if (w === mine) toPage(); };
      for (const j of jobs.values()) mine.postMessage({ id: j.id, input: j.input });
      wait();
    } catch { // none can be had: the page builds what waits
      stop();
      last = true;
      const all = [...jobs.values()];
      jobs.clear();
      for (const j of all) refuse(j);
    }
  };
  // the first in line is the page's own, the rest a new worker's
  const toPage = () => {
    stop();
    last = true;
    const [first] = jobs;
    if (first) jobs.delete(first[0]);
    if (jobs.size) start();
    if (first) refuse(first[1]);
  };
  start();
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', wait);
  builder = {
    get busy() { return jobs.size > 0; },
    build(of, input, done) {
      const j = { id: ++seq, input, done };
      jobs.set(of, j);
      if (!w) { start(); return; }
      try { w.postMessage({ id: j.id, input }); } catch { jobs.delete(of); refuse(j); return; }
      if (timer == null) wait();
    },
  };
  return builder;
}

const setsHere = new Map(); // without a worker, the sets whose newest steps are being confirmed in the page
/**
 * S-038: one set's newest steps, confirmed off the main thread as a list is built (lib/newest.js newestTurn). `start`: { list,
 * part }. Returns { turn(q): a promise of what that turn says, over() }. A worker that was ended has lost the set: it is handed
 * in again, with every answer so far; where one is silent or fails, the page does it itself, as it does a list. Of those answers, the
 * branches read before main's head moved are let go of, as the check lets go of its own (newest.js `at`).
 */
let boxes = 0;
export function newestOf(repo, start) {
  // its own place in the worker's line, and one more for its end: put in a turn's place, the end would leave that turn without an answer for good
  const mine = `newest ${repo} ${boxes += 1}`;
  let begun = false;
  let busy = false; // a turn is out
  let ended = false; // nothing more is handed in: a turn that was out ends as it is
  let here = false; // no worker does it: the page does, as it builds a list
  let all = [];
  let head;
  const once = (q, as = mine) => new Promise((done) => {
    const b = here ? null : pageBuilder();
    if (b) b.build(as, { newest: { repo, ...q } }, (d) => done(d ? d.turn : null));
    else done(newestTurn(setsHere, { repo, ...q }));
  });
  return {
    async turn(q) {
      if (head !== undefined && head !== q.head) all = all.filter(([it]) => it.k !== 'branches');
      head = q.head;
      all.push(...q.answers);
      const again = { ...q, start, answers: all, tree: q.whole };
      busy = true;
      let r = await once(begun ? q : again);
      if (r && r.lost && !ended) r = await once(again);
      if (!r && !ended) { here = true; r = await once(again); }
      begun = true;
      busy = false;
      return r || {};
    },
    over() { ended = true; if (begun || busy) once({ over: true }, `${mine} over`); },
  };
}

/** The worker is made ready while a ready-made list is compared with main: what is newer is built the sooner. */
let warmed = false;
function warmBuilder() {
  if (warmed || typeof window === 'undefined' || typeof setTimeout !== 'function') return;
  warmed = true;
  setTimeout(pageBuilder, 0);
}

/**
 * A list as it stands now: a ready-made one's states that change with time alone ("Running" to "Stalled"), worked out from
 * the times it holds (S-027 AC2). The same value until one of them turns, so what is drawn from it is not made again.
 */
function valueAt(hit, nowMs) {
  if (!hit.turns || !hit.value) return hit.value || null;
  const n = hit.turns.filter((t) => nowMs > Date.parse(t.after)).length;
  if (!hit.turned || hit.turned.n !== n) hit.turned = { n, value: n ? { ...hit.value, events: eventsAt(hit.value.events, hit.turns, nowMs) } : hit.value };
  return hit.turned.value;
}

/** Whether two read forms (the desk's `pageReads(name).form()`) say the same, in the same order. What neither read touched is one object in both, and is not walked. */
function sameForm(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && sameForm(a[k], b[k]));
}

/**
 * The page's list as read: { value: { events, sessions, levels, offMain, plans } or null, building (a newer read is being built,
 * the value drawn meanwhile is the earlier one), quiet (S-039 AC1: and main, its branches
 * and its pull requests give it nothing new: it is built for a session file, or for main's own tip among the branches, at a commit read before) }.
 */
function readPage(desk, repo, pr, snap, nowMs) {
  if (!pr || !pr.drawable) return null;
  let byRepo = desk && typeof desk === 'object' ? pageReadCache.get(desk) : null;
  if (!byRepo && desk && typeof desk === 'object') pageReadCache.set(desk, (byRepo = new Map()));
  let hit = byRepo ? byRepo.get(repo) : null;
  // S-027 AC5: a list taken away, or another ready-made one in its place: nothing of the last one is drawn
  const gen = pr.gen || 0;
  if (hit && (hit.gen || 0) !== gen) hit = null;
  // AC4: the list kept with the read is drawn as it was built
  if (!hit && pr.built && pr.built.form === BUILT_FORM && pr.built.value && typeof pr.built.key === 'string') {
    hit = { key: pr.built.key, value: pr.built.value, turns: pr.built.turns || null, gen };
    if (byRepo) byRepo.set(repo, hit);
  }
  const sessions = sessionFiles(snap);
  const sessionsRead = sessions.unread.every((path) => endedInList(hit && hit.value, pr.setSessions, snap.tree, path));
  const pulls = [pullsKeyOf(pullsOf(snap)), (snap.pulls && snap.pulls.reach) || ''];
  // a pull request that left the open list is told by the reads still to come (settleLeft)
  const left = pullsOf(snap).some((x) => x.left) ? [`left ${leftUnread(pr, snap)} ${leftKey(snap.pulls.left || [])}`] : [];
  const key = [pr.head, pr.version, ...pulls, sessionsRead, sessions.key, ...left].join('|');
  // S-039 AC1: what a list is of but its session files: `line` with `version`, which counts every read of the page's that
  // brought a change, so `base`, what those reads held, tells whether it changed the list
  const of = { line: [pr.head, ...pulls, ...left].join('|'), version: pr.version };
  // a list kept from an earlier opening is of the reads as they stand under its own key: taken once they are confirmed
  if (hit && hit.key === key && !(hit.of && hit.of.base)) hit.of = pr.done ? { ...of, base: pr.form() } : of;
  if (hit && (hit.key === key || !pr.done)) return { value: valueAt(hit, nowMs), building: false, behind: hit.key !== key };
  if (hit && hit.pending === key) return { value: valueAt(hit, nowMs), building: true, quiet: hit.quiet };
  // L-0157: nor is a first list ever built from a read whose records are only part in
  if (!hit && pr.whole === false) return null;
  // a first open, the pull requests not read yet: the list is built once they are
  if (!hit && pr.keptAt == null && pullsUnread(snap)) return null;
  // S-027: nor is a list that holds them built again without them. Refused, it is: main's new steps show, and the page says why
  // some may be missing (AC16)
  if (hit && pullsUnread(snap)) return { value: valueAt(hit, nowMs), building: true };
  const pf_ = pageForm(repo, pr, snap, hit && hit.value);
  if (!pf_) return hit ? { value: valueAt(hit, nowMs), building: false } : null;
  const plans = Object.fromEntries(Object.entries(pf_.form.files).filter(([p]) => /^docs\/projects\/[^/]+\.md$/.test(p)));
  const input = { now: isoOf(nowMs), projects: [pf_.form] };
  const keep = (value) => {
    if (byRepo) byRepo.set(repo, { key, value, gen, of: { ...of, base: pf_.base } });
    try { if (typeof pr.setBuilt === 'function') pr.setBuilt({ form: BUILT_FORM, key, value }); } catch { /* kept for this opening only */ }
  };
  const b = hit && hit.inPlace === key ? null : pageBuilder();
  if (b && byRepo) {
    pageBuilds.n += 1;
    const was = hit && hit.of;
    const quiet = Boolean(was) && was.line === of.line && (was.version === of.version || (Boolean(was.base) && sameForm(was.base, pf_.base)));
    byRepo.set(repo, { ...(hit || { key: null, value: null, gen }), pending: key, quiet });
    b.build(repo, input, (d) => {
      const now_ = byRepo.get(repo);
      if (!now_ || now_.pending !== key || (now_.gen || 0) !== gen) return;
      // the worker could not build it: built in place at the next drawing
      if (!d) { byRepo.set(repo, { ...now_, pending: null, inPlace: key }); if (desk && typeof desk.redraw === 'function') desk.redraw(); return; }
      keep({ events: d.events, levels: d.levels, offMain: d.offMain, ...sessionsOf(sessionsRead, d.sessions), plans });
      if (desk && typeof desk.redraw === 'function') desk.redraw();
    });
    return { value: hit ? valueAt(hit, nowMs) : null, building: true, quiet };
  }
  const levels = [];
  const offMain = [];
  pageBuilds.n += 1;
  const r = readTimeline(input, { levels, offMain });
  const value = { events: r.events, ...sessionsOf(sessionsRead, r.sessions), levels, offMain, plans };
  keep(value);
  return { value, building: false };
}

const THEN_MS = 60_000; // a second reading that takes longer is given up: what it was to say stays open
/**
 * S-038: a list built again as it stood at an earlier moment, for its content alone: { events, sessions, levels, offMain }, or null
 * where it can't be had. It waits while any list is being built, and has a worker of its own, which ends with it: it holds up no
 * list and takes the place of none. Without workers it is built here, as the lists are.
 */
function builtThen(input) {
  return new Promise((done) => {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') {
      setTimeout(() => { try { const levels = []; const offMain = []; const r = readTimeline(input, { levels, offMain }); done({ events: r.events, sessions: r.sessions, levels, offMain }); } catch { done(null); } }, 0);
      return;
    }
    const go = () => {
      const lists = pageBuilder();
      if (lists && lists.busy) { setTimeout(go, 500); return; }
      let w = null; let timer = null;
      const end = (d) => { clearTimeout(timer); try { w.terminate(); } catch { /* gone */ } done(d); };
      try {
        w = new Worker(new URL('./tl-build.js', import.meta.url), { type: 'module' });
        timer = setTimeout(() => end(null), THEN_MS);
        w.onmessage = (e) => { const d = e.data || {}; if (d.id === 1) end(d.ok ? d : null); };
        w.onerror = w.onmessageerror = () => end(null);
        w.postMessage({ id: 1, input });
      } catch { end(null); }
    };
    go();
  });
}
/** A list's value at a later moment: the states time alone changes (`turns`, ready.js eventsAt) as they are then. */
const laterValue = (value, turns, nowMs) => ({ ...value, events: eventsAt(value.events, turns, nowMs) });
/**
 * S-038 AC4: the full check has confirmed steps otherwise, and something newer was read since they were confirmed: `open`, [{ e (what
 * was drawn at the last check that confirmed them), ids }]. Only the whole reading of what was known at that check says which were
 * wrong and which the newer thing changed. The steps stand right already; the line and the log follow. Where it can't be made out
 * they stay open in the log.
 */
function tellApart(desk, repo, pr, snap, mark, open) {
  const all = open.map(({ e, ids }) => ({ e, ids, knew: e.early.knew })); // now: the desk lets go of the last one's once this draw is told
  setTimeout(async () => { // in a task of its own, after the draw
    for (const { e, ids, knew } of all) {
      let right = null; let unsaid = [];
      try {
        const form = knew && formThen(repo, pr, { ...knew, files: e.early.files }, e.from, snap);
        const d = form && await builtThen({ now: isoOf(knew.now), projects: [form] });
        if (d) {
          const plans = Object.fromEntries(Object.entries(form.files).filter(([p]) => /^docs\/projects\/[^/]+\.md$/.test(p)));
          const then = laterValue({ events: d.events, levels: d.levels, offMain: d.offMain, ...sessionsOf(true, d.sessions), plans }, e.turns, e.at);
          right = putRight(new Set(ids), laterValue(e.value, e.turns, e.at), then, [e.early.commit], knew.head);
          unsaid = beyond(pr, knew, right, e.value, then);
        }
      } catch (err) { if (typeof console !== 'undefined') console.error('timeline: a confirmed step', err); }
      const at = earlyOf(desk).get(repo);
      if (!at || at.mark !== mark) return;
      if (!right) continue;
      const said = right.filter((id) => !unsaid.includes(id));
      earlyOf(desk).set(repo, { ...at, right: new Set([...at.right, ...said]) });
      pr.toldApart(ids.filter((id) => !unsaid.includes(id)), said);
      if (said.length && typeof desk.redraw === 'function') desk.redraw();
    }
  }, 0);
}
/**
 * Of the steps `ids`, those of which nothing can be said against `full`, the reading they are held against. Those that name, there or as they
 * were drawn (`was`), a pull request the page didn't know at their confirmation. And where the page read for itself, all but main's own
 * commits: it has no more of a branch than its head, and not the day a spec was frozen, so that a right step looks otherwise there too.
 */
function beyond(pr, knew, ids, was, full) {
  const known = knownThen(pr, knew); if (!known) return [];
  return ids.filter((id) => {
    const [a, b] = [was, full].map((v) => v.events.find((e) => e.id === id));
    if (!pr.setCommit && !(b && b.kind === 'commit' && pr.commits.has(id.slice(id.lastIndexOf('/') + 1)))) return true;
    return [a, b].some((e) => e && [...JSON.stringify(e).matchAll(/(?:\/pull\/|#)(\d+)/g)].some((m) => !known.has(Number(m[1]))));
  });
}
/**
 * Every step confirmed so far in what was drawn (`e0`), by what was drawn as it was last confirmed: [{ e, ok }]. Those of a list that
 * another one, or today's reading, has taken the place of are kept apart (`before`): that one's word on the same step doesn't undo them.
 */
function confirmed(e0) {
  const by = new Map(e0.shown ? [[e0, new Set(e0.early.ok)]] : []);
  for (const [id, e] of e0.held) { if (!by.has(e)) by.set(e, new Set()); by.get(e).add(id); }
  return [...e0.before, ...[...by].map(([e, ok]) => ({ e, ok }))];
}
/** The steps a check that was drawn (`e0`) confirmed and the next one (`early`) doesn't: each keeps the last that confirmed it, so that none is forgotten: id -> what was drawn. */
function heldFrom(e0, early) {
  const held = new Map(e0 && e0.held); if (e0 && e0.shown) for (const id of e0.early.ok) held.set(id, e0);
  for (const id of early.ok) held.delete(id);
  return held;
}

const carriedCache = new WeakMap();
/**
 * S-030 AC2: which pull request carried each merge into another branch to main (sha -> number), from the commits of main
 * the page holds: worked out once for each list drawn, when its map is first drawn, and again after a read only while they
 * do not reach the first commit yet. No read of its own.
 */
function carriers(events, pr, repo) {
  const hit = carriedCache.get(events);
  if (hit && (hit.whole || hit.version === pr.version)) return hit.of;
  const numbers = new Map();
  for (const e of events) {
    if (e.kind !== 'merge' || e.project !== repo) continue;
    const m = (e.links || []).map((l) => /\/pull\/(\d+)$/.exec(l)).find(Boolean);
    if (m) numbers.set(e.id.slice(e.id.lastIndexOf('/') + 1), Number(m[1]));
  }
  const v = { ...carriersOf([...(pr.commits instanceof Map ? pr.commits.values() : [])], pr.head, (sha) => numbers.get(sha)), version: pr.version };
  carriedCache.set(events, v);
  return v.of;
}

// S-038: what was drawn of a cut set's newest steps before the rest of its records were in, per desk, by project: { gen, early
// (scheduler.js earlySaid), from (the list as built), value (that list with the newer steps) }, and once all is read those
// of them the full check put right in this opening ({ gen, right })
const earlyDrawn = new WeakMap();
function earlyOf(desk) {
  if (!earlyDrawn.has(desk)) earlyDrawn.set(desk, new Map());
  return earlyDrawn.get(desk);
}

const lastWholeOf = new WeakMap();
/** Per desk, by project: { gen, files, waiting (J4's entries, ranked) } of the last read of its page that was whole. */
function lastWhole(desk) {
  if (!desk || typeof desk !== 'object') return new Map();
  if (!lastWholeOf.has(desk)) lastWholeOf.set(desk, new Map());
  return lastWholeOf.get(desk);
}

// The record files the page's sheets and reader read (piece 12): every record file the desk's page reads hold, as read
// or as kept (`pageReads(name).form()`'s files), the plans of the list drawn over them. Made once for each read that
// brings a change and kept per desk, so the page's model, which keeps its work while its files are the same, is not
// made again each minute; they stay on the main thread, never sent to the worker that builds the list.
const pageFilesCache = new WeakMap();
function pageFiles(desk, repo, pr, plans) {
  if (!pr || !pr.drawable || typeof pr.form !== 'function') return plans;
  let byRepo = desk && typeof desk === 'object' ? pageFilesCache.get(desk) : null;
  if (!byRepo && desk && typeof desk === 'object') pageFilesCache.set(desk, (byRepo = new Map()));
  const key = [pr.head, pr.version, pr.keptAt, pr.gen || 0].join('|');
  const hit = byRepo ? byRepo.get(repo) : null;
  if (hit && hit.key === key && hit.plans === plans) return hit.files;
  const read = hit && hit.key === key ? hit.read : pr.form().files;
  const files = { ...(read && typeof read === 'object' ? read : {}), ...plans };
  if (byRepo) byRepo.set(repo, { key, plans, read, files });
  return files;
}

/**
 * The texts of the cards, questions and gate cases as the desk itself read them for its waiting list, by path (model.js
 * and portfolio.js keep each record's text): what a waiting step's sheet takes its choices (AC21) and plain words (AC57)
 * from, whether or not the page's own read holds the file; a gate case on main (`paths`) not read yet is null. No read
 * of its own.
 */
function heldTexts(records, paths = []) {
  const out = {};
  for (const path of paths) if (GATE_CASE_RE.test(path)) out[path] = null;
  for (const [path, r] of records instanceof Map ? records : []) if ((/^(?:queue|questions)\//.test(path) || GATE_CASE_RE.test(path)) && r && typeof r.text === 'string') out[path] = r.text;
  return out;
}

/** S-036 AC5: what the bell tells of a project's small file (bellModel's `small`), wherever its list is counted: null on a list still grey. */
function failuresOf(project, pg) {
  const s = pg.small;
  if (!s || !s.value || !Array.isArray(pg.events) || pg.facts || pg.asOf) return null;
  return { at: s.value.made_at, since: (file) => {
    const from = Date.parse(file || s.first || s.value.made_at);
    const news = s.value.main.filter((x) => x.word === 'failed' && x.ended * 1000 > from);
    if (!news.length) return [];
    const { rows } = listParts(pg, project);
    const { by } = placeChecks({ ...s.value, pulls: [], main: news, deploys: [] }, { project, rows: rows.map((x) => x.row) });
    return rows.flatMap(({ row }) => (by.get(row.event.id) || []).map((l) => ({ id: row.event.id, step: row.event, at: l.at })));
  } };
}

/** A project's small file of checks and deploys as the page draws it: { value, first, state, tipOf } (smallask.js), or null where it has none. */
function smallOf(desk, name, tipOf) {
  const s = desk && typeof desk.smallOf === 'function' ? desk.smallOf(name) : null;
  return s ? { ...s, tipOf } : null;
}

// a plain node, as the lib's modules build them (tl-shell.js), for what this file draws itself
const n_ = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });

// The waiting entries of each project's last good read, per desk: a read that fails keeps them, as last read (AC16:
// "a failed read never empties the waiting list"), and a project the page could not draw keeps them too.
const lastGood = new WeakMap();
// The projects whose every source of what waits has been in once in this opening, per desk (S-027 AC6).
const wholeSeen = new WeakMap();
const wholeOnce = (desk) => {
  if (!desk || typeof desk !== 'object') return new Set();
  if (!wholeSeen.has(desk)) wholeSeen.set(desk, new Set());
  return wholeSeen.get(desk);
};

/**
 * What the timeline needs of the desk's reads, at `nowMs`: { projects (the desk's own names, resolvePlace's), home
 * (tl-home.js homeModel's input) }. `built` is the page's per-project drawing (each { project, model, snap }, or
 * { project, error } where its drawing failed), `desk` the desk (its read states, its opening, and the portfolio as last
 * read). A project read successfully in this opening has its time; one whose reads fail has the time they began to fail
 * (the scheduler's `failure.since`, AC16); one not read yet is being read (AC14); one the page could not draw is
 * "Can't show this project" and keeps its last good read's entries.
 */
export function deskWorld(built, desk, nowMs) {
  const list_ = (v) => (Array.isArray(v) ? v : []);
  // the list of what waits is a read's own while the desk still holds the files, pull requests and checks it was made from
  const same_ = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const sameRead = (a, b) => Boolean(a) && a.head === b.head && (a.head !== null || a.tree === b.tree) && same_(a.pulls, b.pulls) && same_(a.checks, b.checks);
  const projects = [];
  const waiting = [];
  const wholeNow = []; // the projects whose page is read whole at this drawing
  const stateOf = (name) => (desk && desk.states && desk.states.get ? desk.states.get(name) : null);
  let kept = desk && typeof desk === 'object' ? lastGood.get(desk) : null;
  if (!kept && desk && typeof desk === 'object') lastGood.set(desk, (kept = new Map()));
  kept = kept || new Map();
  // What a project's page needs of each read (tl-page.js pageModel): its events from the main line, the branches and
  // the session lines as read (J1, J16), and J15's runs at work. A part not read yet is null: the page says "Checking
  // <project>…" for it, never quiet or "No AI session at work" (S-020:553, AC14).
  const pages = {};
  // S-027 AC6: whether what waits in a project is known only so far: a source of it not in yet in this opening, or the
  // project not to be read or drawn. Once all are in, later reads change the plain count.
  const wholeOf = wholeOnce(desk);
  const soFar = (repo, p, isIn) => {
    if (isIn) wholeOf.add(repo);
    p.soFar = !wholeOf.has(repo) || p.read.failing === true || p.cantShow === true;
  };
  /** Fills `pages[repo]` from the reads the desk has made for that project's page, and home's strip and phase from its list. `home_`: the project as home has it. */
  const fillPage = ({ repo, name, st, snap, pr, paths, records, failing, keptAt, cantShow, home_ }) => {
    // S-025 AC6: every part of the page's read is unread until the read is whole and its list built (a kept list drawn
    // meanwhile); AC11: Now names the as-of time of the read the list is drawn from
    const unread = { plan: true, records: true, branches: true };
    // `listHeld`: whether the list of what waits is known for the files read (`paths`): false while the newest read's list
    // is not whole, and while reads fail with a list kept that was made from other files (AC16, AC24: a poll brings the
    // new file list before the records it names are read, and moves no read time until all are)
    pages[repo] = { events: null, levels: [], files: {}, paths, listHeld: false, sessions: null, unread, checks: null, listAt: pr ? isoOf(pr.at) : null, lists: true,
      // what the page can say of a record's file with no text here: 'coming' where its reads take it, 'failed' once they gave it
      // up or while the project's own reads fail, in a first opening too, null for a file it reads none of or main does not
      // hold; one read only when opened says so itself (`opened`)
      fileState: (path) => {
        const none = paths.length ? !paths.includes(path) || pageFileClass(path) == null : pageFileClass(path) == null && !openedFile(path);
        const gone = (pr && pr.gaveUp && pr.gaveUp(path)) || (Boolean(st.failure) && !(pr && pr.net === 'offline'));
        return none ? null : gone ? 'failed' : 'coming';
      },
      // whether a session's own lines are on main and not read here yet, in a project whose sessions the desk reads
      sessionDue: (sid) => st.project.model === 'v3' && sessionFiles(snap).unread.some((path) => path.endsWith(`/${sid}.jsonl`)),
      runsActive: pr && Array.isArray(pr.active) ? pr.active : null, runsFailed: Boolean(pr && pr.activeFailed), more: false,
      held: heldTexts(records, paths), heldAt: snap.head || null, ...pageExtras(repo, snap, pr, pullsOf(snap)) };
    // S-027 AC2, AC3, AC5: a ready-made list not confirmed yet, the connection, and today's reading of every record
    if (pr) Object.assign(pages[repo], { asOf: pr.asOf ? { at: isoOf(pr.asOf.at), cant: pr.asOf.cant } : null, net: pr.net || null, readsAll: pr.readsAll === true, halves: Boolean(pr.asOf) && pr.halves === true });
    if (pr && pr.asOf) warmBuilder();
    // S-025 AC3: a commit-list page, branches page or compare that keeps failing shows AC16's can't-read state, once the
    // device holds a read of the project (AC9)
    if (pr && Number.isFinite(pr.failing) && (st.lastSuccessAt != null || keptAt != null)) pages[repo].failing = isoOf(pr.failing);
    try {
      const r = readPage(desk, repo, pr, snap, nowMs);
      let v = r && r.value;
      // S-038: the newest steps of a cut set, checked while its older ones are still to come: their rows lose the grey, and those
      // newer than its list join it
      const early = v && pr.asOf && !pr.asOf.cant && !(pr.done && !r.building) ? pr.early || null : null;
      const drawnEarly = desk && typeof desk === 'object' ? earlyOf(desk) : new Map();
      const e0 = drawnEarly.get(repo);
      if (early) {
        const mine = e0 && e0.early && e0.early.commit === early.commit ? e0 : null; // the head of a list, and then the list, are one set
        // a check already overtaken as it ends is drawn only where none was before it: nothing of it was ever shown checked
        if (!mine || (mine.early === early ? mine.from !== v : !pr.earlyUnread || !mine.shown)) drawnEarly.set(repo, { gen: pr.gen || 0, early, from: v, value: v.facts ? v : withNewer(v, early.newer), at: nowMs, turns: [...((pr.built && pr.built.turns) || []), ...(early.turns || [])], before: mine ? mine.before : e0 && e0.early ? confirmed(e0) : [],
          held: mine && mine.early === early ? mine.held : heldFrom(mine, early), shown: Boolean(mine && mine.early === early && mine.shown) });
        if (!pr.earlyUnread) drawnEarly.get(repo).shown = true;
        v = drawnEarly.get(repo).value;
        // something newer is known and not read: its rows stay where they are, all of them grey
        if (!pr.earlyUnread) pages[repo].early = { ok: early.ok, from: early.from };
        pages[repo].earlyHeads = headsThen(early.knew);
      }
      if (v) Object.assign(pages[repo], { events: v.events, levels: v.levels, offMain: v.offMain, sessions: v.sessions || v.sessionsSoFar || null,
        // S-032: only the head of a ready-made list is here, with what it says of the whole
        facts: v.facts || null,
        // who is at work is never told on a ready-made list's word: only from one this phone has built with the files it read
        sessionsUnread: !v.sessions || Boolean(v.facts) || Boolean(pr.asOf && (r.behind || r.building)), files: pageFiles(desk, repo, pr, v.plans) });
      if (early) {
        const [d, read] = [drawnEarly.get(repo), pages[repo].files];
        if (d.read !== read) Object.assign(d, { read, files: { ...read, ...early.files, ...v.plans } });
        pages[repo].files = d.files;
      }
      // AC16: the pull requests can't be read: the list is drawn all the same, and the page says so in one line
      if (v && snap.pulls && snap.pulls.failure) pages[repo].pullsFailed = isoOf(snap.pulls.failedAt) || true;
      // AC9: home's strip takes the dots of the list the device holds, as of its read; none from a head (S-032 AC4)
      if (v && !v.facts) Object.assign(home_, { strip: { events: stripEvents(r.value.events), at: pages[repo].listAt, grey: Boolean(pages[repo].asOf) }, work: workOf(r.value, repo, snap, nowMs) });
      const whole = Boolean(pr && pr.done && v && !r.building && !pullsUnread(snap));
      // a ready-made list once confirmed is the desk's own from then on, whatever of the desk's other reads is still to come
      const sure = Boolean(pr && pr.asOf && whole) || Boolean(pr && pr.sure);
      if (whole) pages[repo].asOf = null;
      pages[repo].sure = sure;
      // a ready-made list's merges move to their lanes in the one draw that ends its grey, never before it (S-030 AC2)
      if (v && !pages[repo].asOf) pages[repo].carriers = () => carriers(v.events, pr, repo);
      // S-039 AC1: but main, its branches and its pull requests not read to the newest, or the list built again for them, are
      // unread all the same; a session file is not, nor is a list built again that they give nothing new (`quiet`)
      const current = whole || (sure && pr.done && Boolean(v) && !pullsUnread(snap) && (!r.building || r.quiet));
      Object.assign(unread, { plan: !current, records: !current, branches: !current });
      // S-027 AC2: the records the list was last read whole with in this opening, and what waited on the owner then: Ahead
      // keeps their plan, greyed, while what is newer is read. A list taken away or replaced (`gen`) takes them with it
      const last = lastWhole(desk);
      if (whole) { last.set(repo, { gen: pr.gen || 0, files: pages[repo].files, waiting: [] }); wholeNow.push(repo); }
      const was = last.get(repo);
      pages[repo].lastWhole = v && was && was.gen === (pr.gen || 0) ? was : null;
      // what the full check has otherwise is put right in the draw that ends the grey, and said (S-038 AC4): at once where nothing newer
      // was read since it was last confirmed on the screen, else once it is known that this isn't the reason (tellApart)
      let right = null; const open = [];
      if (whole && e0 && e0.early) {
        right = []; const untold = [];
        for (const { e, ok } of confirmed(e0)) {
          const ids = putRight(ok, laterValue(e.value, e.turns, nowMs), v, [e.early.commit, e.early.head], pr.head);
          if (!ids.length) continue;
          if (!e.early.knew || !sameThen(pr, snap, e.early.knew)) { open.push({ e, ids }); continue; }
          const unsaid = beyond(pr, e.early.knew, ids, e.value, v);
          right.push(...ids.filter((id) => !unsaid.includes(id)));
          // the page's own reading may lack what the list had of them: the second one is given that
          if (unsaid.length) (pr.setCommit ? untold : open).push({ e, ids: unsaid });
        }
        const mark = {}; drawnEarly.set(repo, { gen: pr.gen || 0, right: new Set(right), mark });
        if (open.length) tellApart(desk, repo, pr, snap, mark, [...open]);
        open.push(...untold);
      }
      pages[repo].putRight = whole && (drawnEarly.get(repo) || {}).gen === (pr.gen || 0) ? (drawnEarly.get(repo).right || []).size || 0 : 0;
      if (v && typeof pr.drew === 'function') pr.drew(whole, right, open.flatMap((x) => x.ids));
      // S-036 AC5: the checks and deploys, once the grey has gone here, and on through each later read; never on a grey list
      const small = pages[repo].small = smallOf(desk, name, pages[repo].openHeads);
      if (v && !v.facts && (!pages[repo].asOf || pages[repo].early) && (pages[repo].early || sure || pages[repo].lastWhole || failing)) pages[repo].checks = small;
      // L-0097: once the page's list is read whole, home's PhaseSeries takes the phase the page's own label names, so the
      // two never disagree; until then home keeps its reading of the project's status file
      const label = whole ? pageLabelPhase({ project: repo, events: v.events, levels: v.levels, files: pages[repo].files, sessions: pages[repo].sessions }) : null;
      if (whole && !cantShow) home_.phase = label;
    } catch (err) {
      // the page stays being read for its events; the error is said, never swallowed
      if (typeof console !== 'undefined') console.error('timeline: a project page\'s events', err);
    }
    // L-0093 (B3): the list's time names only a read the drawn list holds: with no list drawn, there is none
    if (!pages[repo].events) pages[repo].listAt = null;
  };
  // A project (the last one listed) read but for a record that dates a step: "Can't read since" its last whole read, with
  // that read's entries kept; with none in this opening, the entries this read does date.
  const cantDate = (repo, entries, at, failedAt) => {
    const p = projects[projects.length - 1];
    if (!kept.has(repo)) kept.set(repo, { entries, at });
    const k = kept.get(repo);
    p.read = { ...p.read, failing: true, failed: isoOf(failedAt) };
    p.keptAt = isoOf(k.at);
    waiting.push(...k.entries);
  };
  // With every record still needed asked for and not had (a waiting deploy's, a file's history or text), since when; null while one
  // of them is only not read yet ("Checking").
  const notHad = (needs, failed, texts = null, deploysAt = null, mainAt = null) => {
    const since = needs.flatMap((x) => (x.kind === 'deploy' ? [deploysAt] : x.needs.map((n) => { if (needsMain(n)) return mainAt; const path = addedFileOf(n); const from = path ? failed : texts; return from instanceof Map ? from.get(path || n) : null; })));
    return since.length && since.every((t) => t != null) ? Math.min(...since) : null;
  };
  for (const b of built || []) {
    const repo = b.project.repo;
    const st = stateOf(b.project.name) || {};
    const snap = b.snap || {};
    const tree = snap.tree instanceof Map ? snap.tree : new Map();
    const records = snap.records instanceof Map ? snap.records : new Map();
    const pr = desk && typeof desk.pageReads === 'function' ? desk.pageReads(b.project.name) : null;
    // S-023 AC1: a waiting file's place on main, where the desk has read it; till then its step needs it, never a branch's time
    const history = new Map([...withOldestMain(snap.history instanceof Map ? snap.history : new Map(), pr)].map(([path, h]) => [path, h && h.oldestSha && !h.main ? { ...h, main: null } : h]));
    const paths = [...tree.keys()];
    const statusOf = (path) => { const r = records.get(path); return r && r.ok ? r.fields : null; };
    const decisionOf = (path) => { const r = records.get(path); return r && typeof r.verdict === 'string' ? r.verdict : null; };
    // S-025 AC9, AC11: a project whose reads fail is "Can't read" only once the device holds a read of it (this opening's,
    // or one kept from an earlier open, with its time); one never read is still being read
    const keptAt = pr && Number.isFinite(pr.keptAt) ? pr.keptAt : null;
    // S-023 AC3: so is one whose missing card's history can't be read: what waits there can't be told, never "Checking" for good
    const cardsFailed = Math.min(...[...(snap.cards instanceof Map ? snap.cards.values() : [])].map((c) => (c.failed == null ? Infinity : c.failed)));
    const failing = (Boolean(st.failure) || Number.isFinite(cardsFailed)) && (st.lastSuccessAt != null || keptAt != null);
    const failedAt = failing ? isoOf(st.failure ? st.failure.since : cardsFailed) : null;
    const cantShow = Boolean(b.error) || !b.model;
    projects.push({ project: repo, url: `https://github.com/${repo}`,
      read: { ok: isoOf(st.lastSuccessAt), failed: failedAt, failing, tried: st.lastSuccessAt != null || Boolean(st.failure) },
      cantShow: cantShow && (st.lastSuccessAt != null || failing),
      events: [], strip: null, work: workOf(null, repo, snap, nowMs), runs: runsAtWork(snap, pr), newest: Number.isFinite(Date.parse(snap.headAt)) ? Date.parse(snap.headAt) : null,
      phase: b.model && b.project.model === 'v3' && !cantShow ? phaseOf(paths, statusOf, decisionOf) : null });
    if (failing && st.lastSuccessAt == null && keptAt != null) projects[projects.length - 1].keptAt = isoOf(keptAt);
    else if (failing && !st.failure) projects[projects.length - 1].keptAt = failedAt; // the time that read began to fail, unless entries are kept from before it
    fillPage({ repo, name: b.project.name, st, snap, pr, paths, records, failing, keptAt, cantShow, home_: projects[projects.length - 1] });
    const made = { head: snap.head ?? null, tree: snap.tree, pulls: list_(snap.pullPages), checks: list_(snap.checkPages) };
    const p_ = projects[projects.length - 1];
    // S-036 AC7: where its page's own list is older, or there is none, what home asked for; greyed, since nothing checked it
    const hl = desk && typeof desk.homeList === 'function' ? desk.homeList(b.project.name) : null;
    if (hl && hl.list && !(p_.strip && Date.parse(p_.strip.at) >= Date.parse(hl.list.at))) {
      const v = hl.list.value.built.value;
      Object.assign(p_, { strip: { events: stripEvents(v.events), at: hl.list.at, grey: true }, work: workOf(v, repo, snap, nowMs) });
    }
    p_.stripChecking = Boolean(hl && hl.checking && !p_.strip);
    soFar(repo, p_, false);
    if (failing || (cantShow && st.lastSuccessAt != null)) {
      const k = kept.get(repo);
      // the kept entries are as of the read they came from, not the newest read (which may be the one not drawn)
      if (k) { waiting.push(...k.entries); projects[projects.length - 1].keptAt = isoOf(k.at); }
      pages[repo].listHeld = Boolean(k) && sameRead(k.made, made);
      continue;
    }
    // S-023: every due time from a record the page holds (the deployments the page has read among them); an entry
    // whose record is not read yet leaves its project being read (AC3), and the entries kept stay those of the last
    // read that dated them all. S-027 AC6: on this opening's first read the entries known so far show meanwhile
    if (cantShow || !(snap.tree instanceof Map)) continue;
    const dp = desk && typeof desk.deploymentsOf === 'function' ? desk.deploymentsOf(b.project.name) : snap;
    const pullEvents = desk && typeof desk.movesOf === 'function' ? desk.movesOf(b.project.name) : {};
    const ctx = { records, history, tree, pullEvents, runs: runsOf(snap.checkPages), deployments: dp.deployments, deploymentStatuses: dp.deploymentStatuses, deploymentsMore: dp.more, ...cardRecords(snap.cards, pr) };
    const { dated, needs } = splitWaiting([...entriesOfModel(repo, b.model, { ...ctx, deploys: true }), ...questionEntries(repo, paths, ctx)]);
    const countIn = desk && typeof desk.countIn === 'function' ? desk.countIn(b.project.name) : st.lastSuccessAt != null;
    soFar(repo, p_, countIn && !needs.length);
    if (st.lastSuccessAt == null) {
      waiting.push(...knownSoFar(dated, { tree, records, whole: desk && typeof desk.recordsIn === 'function' && desk.recordsIn(b.project.name) }));
      continue;
    }
    if (needs.length) {
      // S-023 AC3, S-020 :553: a record asked for and not had is AC16's can't-read state, never "Checking" for as long as
      // it lasts
      const since = notHad(needs, snap.historyFailed, snap.textFailed, dp.failedAt, pr && Number.isFinite(pr.mainFailing) ? pr.mainFailing : null);
      if (since != null) cantDate(repo, dated, st.lastSuccessAt, since);
      else {
        projects[projects.length - 1].unfinished = true;
        // the plain number stands at the last whole read's until this one is whole too
        waiting.push(...(wholeOf.has(repo) && kept.has(repo) ? kept.get(repo).entries : dated));
      }
      if (since != null) soFar(repo, p_, false);
      continue;
    }
    kept.set(repo, { entries: dated, at: st.lastSuccessAt, made });
    pages[repo].listHeld = true;
    waiting.push(...dated);
  }
  const pf = desk && typeof desk.portfolio === 'function' ? desk.portfolio() : null;
  if (pf && pf.repo) {
    // a read that never answered counts as failed (S-001 J23), as on the core screens
    const pfFailing = Boolean(pf.failure);
    projects.push({ project: pf.repo, url: `https://github.com/${pf.repo}`,
      read: { ok: isoOf(pf.lastSuccessAt), failed: pfFailing ? isoOf(pf.failure.since) : null, failing: pfFailing },
      events: [], strip: null, work: workOf(null, pf.repo, { headAt: pf.headAt }, nowMs), newest: Number.isFinite(Date.parse(pf.headAt)) ? Date.parse(pf.headAt) : null, phase: null });
    // the portfolio's page keeps no list of events: the bell says so plainly, by this flag (lists: false), never by a
    // missing list time
    const p_ = projects[projects.length - 1];
    soFar(pf.repo, p_, false);
    const paths = pf.tree instanceof Map ? [...pf.tree.keys()] : Array.isArray(pf.tree) ? pf.tree.map((x) => (x && x.path) || x) : [];
    const made = { head: pf.head ?? null, tree: pf.tree, pulls: [], checks: [] };
    // S-036 AC7: its page's own steps, branches and map, once it is connected as a project and its page was opened here
    const own = desk && desk.states ? [...desk.states.values()].find((x) => x && x.project && x.project.repo === pf.repo) : null;
    if (own && own.page) {
      const snap = desk.snapshot(own.project.name);
      fillPage({ repo: pf.repo, name: own.project.name, st: own, snap, pr: desk.pageReads(own.project.name), paths: snap.tree instanceof Map ? [...snap.tree.keys()] : [],
        records: snap.records, failing: Boolean(own.failure) && own.lastSuccessAt != null, keptAt: null, cantShow: false, home_: p_ });
      Object.assign(p_, { work: workOf(pages[pf.repo].events && pages[pf.repo], pf.repo, { headAt: pf.headAt, pulls: snap.pulls }, nowMs) });
    } else pages[pf.repo] = { events: null, levels: [], files: {}, paths, listHeld: false, sessions: [], runsActive: null, lists: Boolean(own), readsAll: Boolean(own) };
    pages[pf.repo].direct = Boolean(own);
    if (pfFailing) {
      const k = kept.get(pf.repo);
      if (k) { waiting.push(...k.entries); projects[projects.length - 1].keptAt = isoOf(k.at); }
      pages[pf.repo].listHeld = Boolean(k) && sameRead(k.made, made);
    } else if (pf.lastSuccessAt != null || pf.tree) {
      const pfHistory = pf.history instanceof Map ? pf.history : new Map();
      const ctx = { history: pfHistory, records: pf.records instanceof Map ? pf.records : new Map() };
      const { dated, needs } = splitWaiting([...portfolioEntries(pf.repo, paths, ctx), ...questionEntries(pf.repo, paths, ctx)]);
      const since = notHad(needs, pf.historyFailed);
      soFar(pf.repo, p_, pf.lastSuccessAt != null && !needs.length && !pf.checking);
      if (since != null) { cantDate(pf.repo, dated, pf.lastSuccessAt, since); soFar(pf.repo, p_, false); } else if (needs.length || pf.checking || pf.lastSuccessAt == null) {
        projects[projects.length - 1].unfinished = true;
        waiting.push(...(wholeOf.has(pf.repo) && kept.has(pf.repo) ? kept.get(pf.repo).entries
          : knownSoFar(dated, { tree: pf.tree instanceof Map ? pf.tree : null, records: ctx.records })));
      } else {
        kept.set(pf.repo, { entries: dated, at: pf.lastSuccessAt, made });
        pages[pf.repo].listHeld = true;
        waiting.push(...dated);
      }
    }
    Object.assign(pages[pf.repo], { held: { ...pages[pf.repo].held, ...heldTexts(pf.records) }, heldAt: pf.head || null });
  }
  const inOrder = ranked(waiting); // J4's order, for home and for the rows a whole read keeps alike
  for (const repo of wholeNow) lastWhole(desk).get(repo).waiting = inOrder.filter((e) => e.project === repo);
  // AC11: the owner asked for earlier events than the main line read holds: the desk reads its next page (by repo)
  const names = new Map([...(built || []).map((b) => b.project), ...(desk && desk.states ? [...desk.states.values()].map((x) => x && x.project).filter(Boolean) : [])].map((p) => [p.repo, p.name]));
  const earlier = (repo) => (desk && typeof desk.wantEarlier === 'function' && names.has(repo) ? desk.wantEarlier(names.get(repo)) : null);
  // a project's page shown: the desk reads its parts from now on (the main line, the branches, the runs at work)
  const shown = (repo) => { if (desk && typeof desk.wantPage === 'function' && names.has(repo)) desk.wantPage(names.get(repo)); };
  // a project's page left: no longer wanted (piece 15), the reads it began finishing
  const left = (repo) => { if (desk && typeof desk.leavePage === 'function' && names.has(repo)) desk.leavePage(names.get(repo)); };
  // the record open in a project's reader, or none: one the list names and does not read is read now (AC13)
  const opened = (repo, path) => {
    const o = desk && typeof desk.openRecord === 'function' && names.has(repo) ? desk.openRecord(names.get(repo), path) : null;
    if (pages[repo]) pages[repo].opened = o && path ? { path, state: o.state, text: o.text } : null;
  };
  // J13, AC24, AC48: whether the records read hold a waiting step an address names: true while it waits, or where a record
  // of it is read (its sheet then says it is done); false says it can't be found; null while the desk can't tell yet
  // AC48: whether the list holds an event an address names; null until the project's list is read whole
  const hasEvent = (repo, id) => {
    const pg = pages[repo];
    if (!pg) return null;
    if (pg.lists === false) return false; // the portfolio's page keeps no list of events
    if (!pg.events) return null;
    if (heldEvent(pg.events, id)) return true;
    return pg.more || !pg.unread || pg.unread.plan || pg.unread.records || pg.unread.branches ? null : false;
  };
  const hasSheet = (repo, kind, id) => {
    if (kind === 'event') return isRunId(id) && !(pages[repo] && pages[repo].events && heldEvent(pages[repo].events, id)) ? true : hasEvent(repo, id);
    const p = projects.find((x) => x.project === repo);
    const pg = pages[repo];
    if (!p || !pg || waiting.some((e) => e.project === repo && e.id === id)) return p && pg ? true : null;
    if (!p.read.ok || p.cantShow || !pg.paths.length) return null;
    const read = pg.events && !(pg.unread && (pg.unread.plan || pg.unread.records || pg.unread.branches));
    return hasStep(kind, id, { project: repo, paths: new Set(pg.paths), files: pg.files, events: read ? pg.events : null });
  };
  // S-027 AC10: the waiting step whose event an address names (J4's entry), or null
  const stepAt = (repo, id) => waiting.find((e) => e.project === repo && e.event === id) || null;
  return { homeShown: (is) => { if (desk && typeof desk.homeShown === 'function') desk.homeShown(is); }, projects: projects.map((p) => p.project), hasEvent, stepAt, hasSheet, pages, earlier, shown, left, opened,
    home: { now: isoOf(nowMs), openedAt: isoOf(desk && desk.openedAt), projects, waiting: inOrder, feed: null } };
}

/**
 * A project's page model (tl-page.js) from what the desk knows: the page's reads (`world.pages`), home's read state and
 * J4's rows for the project, and the owner's folds and pages in this opening.
 */
export function pageOf(pl, world, home, view, opener = null) {
  const hp = home.projects.find((p) => p.project === pl.project) || {};
  const pg = (world && world.pages && world.pages[pl.project]) || { events: null, runsActive: null };
  return pageModel({ now: home.now, project: pl.project, url: hp.url, events: pg.events, direct: pg.direct === true, levels: pg.levels, offMain: pg.offMain, carriers: pg.carriers ? pg.carriers() : null, files: pg.files, lastWhole: pg.lastWhole || null, paths: pg.paths, listHeld: pg.listHeld, sessions: pg.sessions, sessionsUnread: pg.sessionsUnread === true,
    runsActive: pg.runsActive, runsFailed: pg.runsFailed === true, more: pg.more === true, unreadParts: pg.unread || null, facts: pg.facts || null,
    // S-025 AC3: the page's own reads failing past their third try: AC16's can't-read state, as of the read it shows (AC11;
    // L-0093: the list's read, never the desk's, so `page` marks it)
    read: pg.failing && hp.state !== 'cant' ? { ok: hp.ok ?? null, failed: pg.failing, failing: true, page: true } : { ok: hp.ok ?? null, failed: hp.failed ?? null, failing: hp.state === 'cant' },
    listAt: pg.listAt || null, pullsFailed: pg.pullsFailed || null,
    asOf: pg.asOf || null, early: pg.early || null, putRight: pg.putRight || 0, net: pg.net || null, readsAll: pg.readsAll === true,
    // a page that keeps no list (the portfolio): what home's read holds of it, its last move (M7 audit B2)
    lists: pg.lists !== false, lastMoved: pg.lists === false && hp.newest != null ? hp.newest : null,
    held: pg.held, heldAt: pg.heldAt,
    reader: pl.reader, fileState: pg.fileState, opened: pg.opened || null, runName: pg.runName, pullHead: pg.pullHead, earlyHeads: pg.earlyHeads || null, sessionDue: pg.sessionDue, drafts: pg.drafts, pullChecks: pg.pullChecks, checks: pg.checks || null, holdPage: pg.holdPage, version: pg.version,
    opener: opener && opener.from ? { href: opener.from, label: opener.label } : null,
    unfinished: hp.state === 'checking' && pg.sure !== true, cantShow: hp.state === 'error', keptAt: hp.keptAt || (pg.failing ? pg.listAt : undefined),
    waiting: home.rows.filter((e) => e.project === pl.project), status: home.status,
    soFar: hp.soFar === true, projects: home.projects.map((p) => ({ project: p.project, name: p.name, count: p.waiting.length, more: p.soFar })),
    view, event: pl.event, sheet: pl.sheet });
}

/** Whether the page shows a timeline place for this address. */
export const isTimeline = isTimelineAddress;

/**
 * The timeline on one opening of the page, over the device's store (src/lib/store.js): what it holds lasts as long as
 * the page, so each opening starts from what the device kept. Returns { view, forgetSaid, keepPlace, restorePlace,
 * leftPlace, leftTimeline }.
 */
export function createTimeline(store, { fresh = freshOpen() } = {}) {
  const said = { address: null, line: null };
  try {
    const v = store ? store.getJSON(SAID_KEY, null) : null;
    const line = v && typeof v.address === 'string' ? saidLine(v.line) : null;
    // A fresh open of the desk (not a reload) is moving on (AC48): the kept line is dropped, and its record with it.
    if (line && !fresh) Object.assign(said, { address: v.address, line });
    else if (v != null && store) store.remove(SAID_KEY);
  } catch {
    // nothing kept: no line
  }
  const saveSaid = () => {
    try {
      if (!store) return;
      if (said.address) store.setJSON(SAID_KEY, { address: said.address, line: said.line });
      else store.remove(SAID_KEY);
    } catch {
      // the line stays for this opening only
    }
  };
  // AC48: a page opened for an address that can't be found keeps its scroll under a name of its own while its line shows,
  // so the place kept on the page itself is there for the next ordinary visit
  const placeKey = (address) => (said.address === address ? `${address} (not found)` : address);
  const restored = new Map(); // address -> tries, while its place is being put back; true once it is
  let ready = false; // every project has been read once (home's content is drawn as tall as it gets)
  // A project's page as the owner left it in this opening (AC11): the folds opened, the pages of earlier events loaded,
  // in the list and in each opened fold. A reload keeps it (AC10); a new opening starts at the newest page. The folds are
  // kept for each opening (S-049 AC7).
  const pageViews = new Map();
  const pageView = (repo) => {
    if (!pageViews.has(repo)) {
      const k = isObject(keptViews[repo]) ? keptViews[repo] : {};
      const set = (v) => new Set((Array.isArray(v) ? v : []).filter((x) => typeof x === 'string'));
      const count = (v) => (Number.isInteger(v) && v > 0 ? v : 0);
      const folds = new Map(Object.entries(keptFolds(store)[repo] || {}));
      // S-049 AC7: the owner's own folds, as this phone keeps them, by each part's name or id; `late`: those opened at an earlier
      // opening, whose rows outside the window come once the list is in (AC10); `over`: the ones the page opened itself since
      pageViews.set(repo, { folds, late: new Set([...folds.keys()].filter((x) => folds.get(x))), over: set(k.over), shut: set(k.shut), long: set(k.long), pages: count(k.pages) || 1,
        // RolledUp: the rows whose rolled steps the owner showed (the pages of them) or hid (0)
        rolls: new Map((Array.isArray(k.rolls) ? k.rolls : []).filter((x) => Array.isArray(x) && typeof x[0] === 'string' && (x[1] === 0 || count(x[1])))),
        foldPages: new Map((Array.isArray(k.foldPages) ? k.foldPages : []).filter((x) => Array.isArray(x) && typeof x[0] === 'string' && count(x[1]))),
        around: isObject(k.around) && typeof k.around.id === 'string' ? { id: k.around.id, earlier: count(k.around.earlier), later: count(k.around.later) } : null });
    }
    return pageViews.get(repo);
  };
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  let keptViews = {}; // the pages as a reload left them: { [repo]: the lists of pageView's sets }, and `under` below
  let panelWas = false; // S-028 AC4: whether the panel was open as the page was left
  let under = null; // { repo, address }: the event's page a sheet was opened over, where the sheet closes to
  try {
    const v = store ? store.getJSON(VIEW_KEY, null) : null;
    if (isObject(v) && !fresh) {
      keptViews = isObject(v.pages) ? v.pages : {};
      panelWas = v.panel === true;
      if (isObject(v.under) && typeof v.under.repo === 'string' && typeof v.under.address === 'string') under = { repo: v.under.repo, address: v.under.address };
    } else if (v != null && store) store.remove(VIEW_KEY);
  } catch {
    // nothing kept: the newest page
  }
  let savedView = null;
  const saveView = () => {
    try {
      const pages = { ...keptViews };
      for (const [repo, v] of pageViews) {
        pages[repo] = { over: [...v.over], shut: [...v.shut], long: [...v.long], rolls: [...v.rolls], pages: v.pages, foldPages: [...v.foldPages], around: v.around };
      }
      const now = { pages, under, panel: float.open };
      const s = JSON.stringify(now);
      if (s === savedView || !store) return;
      store.setJSON(VIEW_KEY, now);
      savedView = s;
    } catch {
      // the device can't keep it: a reload starts at the newest page
    }
  };
  /** S-049 AC7: a fold this page knew whose part the whole list, read and confirmed, no longer has is forgotten; one another tab kept since stays. */
  const forgetGone = (page) => {
    const here = page.levels.map(partId);
    const { folds } = pageView(page.project);
    if (here.length) for (const k of folds.keys()) if (!here.includes(k) && folds.delete(k)) changeFolds(store, page.project, (own) => delete own[k]);
  };
  /** S-049 AC10: the rows of the parts kept open since an earlier opening, drawn once everything is in, or the owner has moved. */
  let filling = false;
  const fillLate = () => {
    const page = shownPlace?.page;
    if (filling || !page?.late || page.head || !page.parts.main) return;
    filling = true;
    requestAnimationFrame(() => setTimeout(() => {
      filling = false;
      if (landing && shownPlace && shownPlace.page && shownPlace.page.line) return;
      pageView(page.project).late.clear();
      redrawHere();
      land();
    }, 0));
  };
  let map = null; // the map card's own hold on the page (tl-map.js installMap)
  let lastWorld = null;
  let lastHome = null;
  let loadingEarlier = false;
  /** Draws the place shown again at once (a fold opened, a page loaded), keeping `anchor` where it was on the screen. */
  const redrawHere = (anchorKey, refocus, come) => {
    try {
      if (!lastWorld || typeof document === 'undefined') return;
      const old = document.querySelector('section.tl');
      if (!old) return;
      const find = (k) => (k ? document.querySelector(`[data-row="${CSS.escape(k)}"]`) : null);
      const before = find(anchorKey);
      const top = before ? before.getBoundingClientRect().top : null;
      if (before) keepCentre(null); // the owner's own tap: the pointer goes back to the middle
      const onBar = Boolean(document.activeElement && document.activeElement.closest && document.activeElement.closest('.tl-nbar'));
      // the control of a row that has the focus, by its place in the row: a drawing no tap asked for keeps it (S-049 AC9)
      const stops = (row) => (row ? [...row.querySelectorAll('a, button, summary')] : []);
      const row = !refocus && !onBar && document.activeElement && document.activeElement.closest ? document.activeElement.closest('.tl-list [data-row]') : null;
      const at = stops(row).indexOf(document.activeElement);
      // view's node is already an element (Design 1): it replaces the place as it is
      noteTaps();
      old.replaceWith(api.view(location.hash, lastWorld).node);
      startPush(); // a slide still running goes on in the place just drawn
      markLong();
      const after = find(anchorKey);
      if (after && come) comeTo(after);
      else if (after && top != null) window.scrollBy(0, after.getBoundingClientRect().top - top);
      else hold(heldRowNow);
      heldRowNow = null;
      if (onBar && !refocus) refocus = '.tl-nbar';
      // the control the owner pressed is drawn anew: focus goes back to it, else to the row it kept in place, never
      // to the page's body (keyboard and screen-reader users keep their place)
      if (refocus) {
        const to = document.querySelector(refocus) || after;
        if (to && typeof to.focus === 'function') {
          if (!/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(String(to.tagName).toUpperCase()) && !to.hasAttribute('tabindex')) to.setAttribute('tabindex', '-1');
          to.focus({ preventScroll: true });
        }
      }
      const kept = at < 0 ? null : stops(find(row.getAttribute('data-row')))[at];
      if (kept) kept.focus({ preventScroll: true });
      noteDrawn();
      seeRow();
    } catch (err) {
      // the next drawing of the page shows it; the failure is said, never swallowed
      if (typeof console !== 'undefined') console.error('timeline: redrawing the place', err);
    }
  };
  /** S-049 AC6: a folded line comes to the pointer by the shortest move, or as near as the page's top and end allow. */
  const comeTo = (el) => {
    // moving the page moves the floating band, and with it the pointer, which then stands 8 px inside the line or more
    for (let i = 0; i < 6; i++) {
      const [r, y] = [boxOf(el), centreY(window, document)];
      const by = Math.round(Math.min(0, r.bottom - y - 8) + Math.max(0, r.top - y + 8));
      if (!by) break;
      moveBy(by);
    }
    landedY = deskY = movedY = window.scrollY;
  };
  /** The map card's own parts for the phase the pointer came to (TopPills), put in place: the rest of the page stays. */
  const drawMap = (repo, look) => {
    const page = shownPlace && shownPlace.page;
    const card = document.querySelector('[data-k="tl-map"]');
    const v = page && page.view.map;
    const filtered = Boolean(v && ((v.cut && v.cut !== 'all') || (v.off instanceof Set && v.off.size)));
    const node = page && page.project === repo && card ? mapCardNode(page, look) : null;
    if (!node) return;
    const fresh = domOf(node);
    if (!node.children.some((c) => c.attrs['data-sig'] || /tl-mfold/.test(c.attrs.class))) {
      // it can't be drawn: its place says so, and a filter that went with it is off in the list too, at once (S-031 AC8)
      card.replaceWith(fresh);
      if (filtered && v.dropped) redrawHere(null);
      return;
    }
    const inCard = () => { const a = document.activeElement; return Boolean(a && a.closest && a.closest('[data-k="tl-map"]')); };
    const focused = inCard();
    for (const sel of ['.tl-bm-vp', '.tl-mfold', '.tl-fpanel', '.tl-mchip']) {
      const [was, now] = [card.querySelector(sel), fresh.querySelector(sel)];
      if (was && now) was.replaceWith(now);
      else if (was) was.parentNode.removeChild(was);
      else if (now) card.insertBefore(now, (sel === '.tl-mchip' && card.querySelector('.tl-mrow')) || card.querySelector('.tl-mhd'));
    }
    // a control of the parts drawn anew had the focus: it goes to the filter's button, never to the page's body
    const btn = focused && !inCard() ? card.querySelector('.tl-fbtn') : null;
    if (btn) btn.focus({ preventScroll: true });
  };
  const projectShown = () => {
    const el = typeof document !== 'undefined' ? document.querySelector('[data-k="tl-page"]') : null;
    return el ? el.getAttribute('data-project') : null;
  };
  /** J13, AC11: on a list drawn around an event an address names, one more page on that side; false on any other list. */
  const grow = (side) => {
    const btn = document.querySelector('[data-earlier]');
    const id = drawnAround || (btn && btn.getAttribute('data-around'));
    if (!id) return false;
    const v = pageView(projectShown());
    if (!v.around || v.around.id !== id) v.around = { id, earlier: 0, later: 0 };
    v.around[side] += 1;
    return true;
  };
  const loadLater = (pressed = false) => {
    if (loadingEarlier || !grow('later')) return;
    const rows = [...document.querySelectorAll('.tl-list [data-event]')];
    const first = rows.find((x) => x.getBoundingClientRect().bottom > 0) || rows[0];
    redrawHere(first ? first.closest('[data-row]').getAttribute('data-row') : null, pressed ? '[data-later]' : null);
  };
  const centreRow = () => document.querySelector('.tl-list .is-centre'); // the row or heading at the pointer
  let atEarlier = null; // the project whose earlier steps came in since the owner last came to the button for them
  const loadEarlier = (pressed = false) => {
    const repo = projectShown();
    if (!repo || loadingEarlier) return;
    loadingEarlier = true;
    atEarlier = repo;
    // the row being read stays where it is (S-049 J2): earlier steps come in under a heading as well as above a step
    markCentre(); // the mark is the last scroll's until it is
    const anchor = centreRow()?.getAttribute('data-row');
    const v = pageView(repo);
    const around = grow('earlier');
    // the rows hidden before the window are drawn first; once none is, the desk reads the main line's next page. Each
    // tap shows more rows than the page shows now (Design B3): the window grows past the rows drawn
    const btn = document.querySelector('[data-earlier]');
    const hiddenNow = Boolean(btn && btn.getAttribute('data-hidden') === 'yes');
    const shown = btn ? Number(btn.getAttribute('data-shown')) : NaN;
    if (!around) v.pages = Math.max(v.pages + 1, Number.isFinite(shown) ? Math.floor(shown / PAGE_SIZE) + 1 : 0);
    const refocus = pressed || (btn && typeof btn.contains === 'function' && btn.contains(document.activeElement)) ? '[data-earlier]' : null;
    const drawEarlier = () => {
      loadingEarlier = false;
      redrawHere(anchor, refocus);
    };
    // only this read clears its own flag: another redraw (a fold opened while it reads) does not start a second read
    if (hiddenNow || !lastWorld || typeof lastWorld.earlier !== 'function') {
      drawEarlier();
      return;
    }
    Promise.resolve(lastWorld.earlier(repo)).catch((err) => {
      if (typeof console !== 'undefined') console.error('timeline: reading earlier events', err);
    }).finally(drawEarlier);
  };
  // ---------- landing (S-027 AC10, AC11; S-020 AC48) ----------
  // One step brings a row to the pointer: an event an address names; else Now, on a page opened afresh and at each tap of
  // the round button, whether or not anything waits on the owner there.
  let drawnAround = null; // the event the list is drawn around, or null
  let shownPlace = null; // the place last drawn: { address, place, page }
  let tapped = null; // the address a link was tapped to open
  let landing = null; // { address, round, kept, waits, y }: a landing not yet settled: the rows are still coming in; `waits` while the row it is for is not drawn; `y` the pointer's line, once the list is whole
  // S-027 AC10: the waiting step a Show on timeline or a Go to it was tapped for: { address (where it leads), project, id,
  // entry (J4's, as last read), sheet (null until its page is drawn, then whether its own sheet stands open over the page) }
  let jump = null;
  /**
   * S-032 AC4: the record file of the step an address names, where only the list's head is here and does not hold the step:
   * its card opens at once, over the page. Null for a step with no file on main, or none known yet.
   */
  const cardOf = (r, world) => {
    if (r.notFoundParts || r.place.screen !== 'project' || !r.place.event) return null;
    if (jump && jump.address === r.address) return jump.sheet && jump.path ? jump.path : null;
    const pg = (world && world.pages && world.pages[r.place.project]) || {};
    if (!pg.facts || heldEvent(pg.events, r.place.event) || restored.get(r.address) === true || !r.place.event.startsWith(`${r.place.project}/`)) return null;
    const path = r.place.event.slice(r.place.project.length + 1).split('/').slice(1).join('/');
    if (!path || !(pg.paths || []).includes(path)) return null;
    jump = { address: r.address, project: r.place.project, id: r.place.event, entry: null, sheet: true, path };
    return path;
  };
  let unfiltered = null; // the address whose landing took the map's filter off, while its row says so
  const drawnHere = new Set(); // the addresses drawn since the desk was opened
  let landedY = null; // the scroll a landing made itself: never taken as the owner's
  // S-027 AC10: whose a scroll is. A scroll says nothing of what moved the page, and a tap on the phone's status bar, a
  // dragged scrollbar or a screen reader sends nothing else. The desk's own are known by where they left the page (`landedY`,
  // `deskY`); the browser's own, as a drawing makes the page longer or shorter, by the page's height having changed.
  let deskY = null; // where the desk's last drawing left the page, or where it stood as its height was last noted
  let movedY = null; // where the desk itself last drew or moved it: never the owner's scroll to the bar (tl-float.js ownMove)
  let ownerAt = -Infinity; // when the owner's scroll last moved the page
  let seenHeight = null; // the page's height and the window's, as last seen
  const heightNow = () => `${document.documentElement.scrollHeight} ${window.innerHeight}`;
  const noteHeight = () => { seenHeight = heightNow(); deskY = window.scrollY; };
  const watchesHeight = typeof ResizeObserver === 'function';
  // S-041 AC2: the icons' line ends the page, and one drawn shorter would slide all in sight down at the page's very end. It
  // keeps the height it had while its project's page is open, on the same width and text size. The line on the screen gets it
  // too: a redraw patches that one by its attributes, and the page's own rules (CSP) let none of them set a style.
  let noteRoom = null; // { of (its project), at (its width and text size), px }
  const noteOf = (el) => el.closest('[data-project]').getAttribute('data-project');
  const seeNote = () => {
    const el = typeof document !== 'undefined' && document.querySelector ? document.querySelector('[data-k="tl-key-note"]') : null;
    const r = el && el.getBoundingClientRect();
    if (!r || !r.height) return;
    const at = `${r.width} ${typeof getComputedStyle === 'function' ? getComputedStyle(el).fontSize : ''}`;
    if (noteRoom && noteRoom.at !== at && el.style) el.style.minHeight = '';
    noteRoom = { of: noteOf(el), at, px: el.getBoundingClientRect().height };
    if (el.style) el.style.minHeight = `${noteRoom.px}px`;
  };
  /** The desk drew: where that left the page. Its new height is noted by the observer, after the scroll it may cause is told. */
  const noteDrawn = () => { drawnAt = typeof performance === 'undefined' ? 0 : performance.now(); pressed = false; if (watchesHeight) deskY = window.scrollY; else noteHeight(); movedY = window.scrollY; };
  const scrolledByOwner = (y) => {
    const h = heightNow();
    const same = seenHeight === null || h === seenHeight;
    seenHeight = h;
    return same && y !== landedY && y !== deskY;
  };
  /** The pointer's own mark at the pointer, with the drawing that moved it: tl-map.js places it again a frame later, and a busy phone can be long in giving one. */
  const placeMark = () => {
    const c = typeof document.querySelector === 'function' ? document.querySelector('.tl-centre') : null;
    if (c && c.style) c.style.top = `${Math.round(centreY(window, document))}px`;
  };
  const bring = (find, alive, y = null) => {
    keepCentre(y);
    let frames = 3;
    const step = () => {
      const el = alive() ? find() : null;
      if (!el) return;
      toPointer(el, window, document);
      landedY = window.scrollY;
      placeMark();
      frames -= 1;
      if (frames > 0 && typeof requestAnimationFrame === 'function') requestAnimationFrame(step);
    };
    step();
  };
  // the row at the pointer, by its event where it is one (its number can move), and where its top stands from the pointer
  const keyOf = (el) => (el.getAttribute('data-event') ? `event ${el.getAttribute('data-event')}` : `row ${el.getAttribute('data-row')}`);
  const rowAtPointer = () => {
    const y = centreY(window, document);
    const evs = [...document.querySelectorAll('.tl-list [data-row]')];
    const it = crossed(evs, y);
    if (!it) return {};
    // between two rows, the one below: a row above the line would be put back on it (putBack)
    const el = boxOf(it.el).bottom >= y ? it.el : evs.slice(evs.indexOf(it.el) + 1).find((x) => boxOf(x).height) || it.el;
    const best = { row: keyOf(el), off: el.getBoundingClientRect().top - y };
    // its time finds its nearest neighbour once the list no longer holds it; a heading's is the first event's under it
    const at = evs.findIndex((x) => keyOf(x) === best.row);
    const near = evs.slice(Math.max(0, at)).find((x) => x.getAttribute('data-event')) || evs.slice(0, Math.max(0, at)).reverse().find((x) => x.getAttribute('data-event'));
    const e = near && shownPlace.page.events.find((x) => x.id === near.getAttribute('data-event'));
    const t = e ? timeOf(e) : null;
    return { row: best.row, off: best.off, ...(t == null ? {} : { t }) };
  };
  const heldOf = (page, kept) => heldRow(page, { id: kept.row.startsWith('event ') ? kept.row.slice(6) : null, t: kept.t });
  /** Puts a kept row back where it stood; false where the list does not draw it. A row now shorter than that keeps to the pointer, but the plan, which the page's end lies under (S-041). */
  const putBack = ({ row, off }) => {
    const el = [...document.querySelectorAll('.tl-list [data-row]')].find((x) => keyOf(x) === row);
    if (!el) return false;
    for (let i = 0; i < 6; i++) {
      const r = el.getBoundingClientRect();
      const by = Math.round(r.top - centreY(window, document) - (row === 'row ahead' ? off : Math.max(off, 1 - r.height)));
      const was = window.scrollY;
      if (by) window.scrollBy(0, by);
      if (!by || window.scrollY === was) break;
    }
    landedY = window.scrollY;
    return true;
  };
  const nowLine = () => document.querySelector('[data-row="now"], [data-row="checking"]');
  // ---------- the row being read (S-027 AC2) ----------
  // Once a page is the owner's (no landing left), the row at the pointer stays there through every drawing, whatever joins
  // above it. The desk measures where the row stood before the drawing and after it, and moves the page by the difference
  // alone: none where the browser's own scroll anchoring has already made it up (Chrome; Safari from 27, September 2026,
  // on iPhones as on Macs; no earlier Safari has it).
  const listRows = () => (document.querySelectorAll ? [...document.querySelectorAll('.tl-list [data-row]')] : []);
  /** What of a row is measured: a level's heading stands for it, since the rows inside it come and go. */
  const boxOf = (el) => ([...(el.children || [])].find((c) => c.classList && c.classList.contains('hd')) || el).getBoundingClientRect();
  /** Where a "still loading" line is at the pointer, the nearest step below it, toward Now, as its place among the rows (S-032 AC4); else -1. */
  const belowStill = (els, y) => {
    const still = [...document.querySelectorAll('.tl-list .tl-still')].find((x) => { const r = x.getBoundingClientRect(); return r.height && r.top <= y && r.bottom >= y; });
    return still ? els.findIndex((x) => x.getAttribute('data-event') && (still.compareDocumentPosition(x) & 4) && x.getBoundingClientRect().height) : -1;
  };
  // The plan is one row of the list, and its own rows come and go inside it (S-041 AC2): each in sight or not, the nearest to the line `y` first
  const planRows = (y) => [...document.querySelectorAll('.tl-ahead [data-ahk]')].map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.height > 0)
    .map(({ el, r }) => ({ el, key: el.getAttribute('data-ahk'), off: r.top - y, far: Math.max(r.top - y, y - r.bottom, 0), h: r.height })).sort((a, b) => a.far - b.far || a.h - b.h);
  /** The row at the pointer, or the nearest in sight where it stands between two: { row, off, y, t } (`y` the pointer's line), in the plan with its own rows ({ key, off }, the nearest first), or null with none in sight. */
  const rowRead = () => {
    const y = centreY(window, document);
    const els = listRows();
    let best = null;
    const only = belowStill(els, y);
    els.forEach((el, i) => {
      const r = boxOf(el);
      if (!r.height || (only >= 0 && i !== only)) return;
      const far = r.top > y ? r.top - y : r.bottom < y ? y - r.bottom : 0;
      if (!best || far < best.far || (far === best.far && r.height < best.height)) best = { i, far, height: r.height, off: r.top - y, y, row: keyOf(el) };
    });
    if (!best || best.far > window.innerHeight / 2) return null;
    // its time finds its nearest neighbour once the list no longer holds it; a heading's is the first event's under it
    const id = (x) => x.getAttribute('data-event');
    const near = els.slice(best.i).find(id) || els.slice(0, best.i).reverse().find(id);
    const e = near && shownPlace.page.events.find((x) => x.id === id(near));
    const t = e ? timeOf(e) : null;
    return { row: best.row, off: best.off, y: best.y, ...(best.row === 'row ahead' ? { plan: planRows(y).map(({ key, off }) => ({ key, off })) } : {}), ...(t == null ? {} : { t }) };
  };
  // Home or Needs you while it, or a sheet opened from it, is on the screen (L-0217): the times its cards were first shown with; and, through a drawing,
  // the card a finger is on, or on a page scrolled down the first in sight, which stays where it is
  let held = null; // { on: 'home' or 'needs', order, card: { el, y } or null }
  const AWAY = 5 * 60 * 1000; // hidden this long, the desk shown again is opened anew: the cards take today's order
  let fingerOn = null;
  const cardRead = () => {
    const cards = [...document.querySelectorAll('.tl-ny [data-wait], .tl-home .tl-prow')];
    const el = cards.find((x) => x === fingerOn) || (window.scrollY > 0 && cards.find((x) => x.getBoundingClientRect().bottom > 0));
    return el ? { el, y: el.getBoundingClientRect().top } : null;
  };
  let moving = false; // the owner's scroll is still running: a finger on the page, or the glide after it
  let finger = false;
  let read = null; // the row being read, as last seen: { address, row, off, t, scrolled: where the page was scrolled to then }
  let lost = null; // the row being read, where a drawing could show neither it nor its nearest: held for the drawing that can, unless the owner moves first
  let drawnAt = -Infinity; // when the page was last drawn, and whether the owner has tapped or typed since
  let pressed = false;
  const padded = () => document.querySelector('[data-k="tl-page"]');
  const padOf = (el) => parseFloat((el && el.style && el.style.marginTop) || '') || 0;
  /**
   * Moves the page under the reader by `by`. A scroll set by a script stops one still running on a phone, so while the
   * owner's runs the page itself is shifted instead, and the shift is turned into scroll once theirs has stopped.
   */
  const moveBy = (by) => {
    const el = padded();
    if (moving && el && el.style) { el.style.marginTop = `${padOf(el) - by}px`; return; }
    const was = window.scrollY;
    window.scrollBy(0, by);
    float.shifted(window.scrollY - was);
  };
  /** Holds the row being read, and the pointer on it, where they stood on the screen (S-030 AC4: a taller map moves neither); false where the page draws neither it nor its nearest. */
  const hold = (was) => {
    const page = shownPlace && shownPlace.page;
    if (!was || !page) return false;
    const find = (k) => listRows().find((x) => keyOf(x) === k);
    const to = () => heldOf(page, was);
    const el = find(was.row) || (/^row (now|checking)$/.test(was.row) ? nowLine() : (to() && find(`event ${to().id}`)) || null);
    if (!el) return false;
    // in the plan, the row at the pointer; where that is gone, the nearest that still stands
    const now = was.plan ? new Map(planRows(0).map((x) => [x.key, x.el])) : new Map();
    const own = (was.plan || []).find((x) => now.has(x.key));
    const top = () => (own ? now.get(own.key).getBoundingClientRect() : boxOf(el)).top;
    const off = own ? own.off : was.off;
    if (was.y !== null && Math.abs(was.y - centreY(window, document)) >= 1) { keepCentre(was.y); placeMark(); }
    // moving the page moves the floating band, and with it the pointer: measured again until the two agree
    for (let i = 0; i < 6; i++) {
      const from = top();
      const by = Math.round(from - centreY(window, document) - off);
      if (!by) break;
      moveBy(by);
      if (Math.round(top() - from) === 0) break; // the page's end stops it
    }
    if (!moving) landedY = deskY = movedY = window.scrollY;
    return true;
  };
  const seeRow = () => {
    const at = shownPlace;
    const row = at && at.page && !landing && !lost && restored.get(at.address) === true ? rowRead() : null;
    read = row ? { address: at.address, ...row, scrolled: window.scrollY } : null;
  };
  /** The owner's scroll has stopped: a shift made under it becomes the page's own scroll, and nothing moves in sight. */
  const rest = () => {
    moving = false;
    atEarlier = null; // the next scroll up brings the next earlier steps
    const el = padded();
    if (!padOf(el)) return;
    const was = rowRead();
    el.style.marginTop = '';
    hold(was);
    noteDrawn();
    seeRow();
  };
  const STILL = 6; // frames with no scroll before it has stopped: a tenth of a second
  let watching = false;
  const watchMoving = () => {
    if (watching || typeof requestAnimationFrame !== 'function') return;
    watching = moving = true;
    let [y, still] = [window.scrollY, 0];
    const step = () => {
      still = finger || window.scrollY !== y ? 0 : still + 1;
      y = window.scrollY;
      if (still < STILL) { requestAnimationFrame(step); return; }
      watching = false;
      rest();
    };
    requestAnimationFrame(step);
  };
  /**
   * What fills in after a drawing (the map card's phase, a font) changes the page's height too: the row is held through it
   * the same way, unless the owner tapped or typed since, whose own doing it may be.
   */
  const heldLate = () => {
    if (pressed || landing || !read || !shownPlace || shownPlace.address !== read.address) return;
    if (!(shownPlace.page.state === 'checking' || shownPlace.page.asOf || performance.now() - drawnAt < 2000)) return;
    // a scroll not told yet, a running one's or a new one's first, has moved the row, not the height: held against, it would be undone
    if (window.scrollY === read.scrolled) hold(read);
    seeRow();
  };
  /**
   * A fold that stands otherwise than the page drew it is the owner's tap: noted, its number returned. Null where it stands
   * as drawn: the browser says "toggle" of every fold drawn open, one the page opened itself among them (AC11, Design B3).
   * One the page opened itself, closed by the owner, stays closed.
   */
  const foldTapped = (d) => {
    if ((d.getAttribute('data-drawn') === 'open') === d.open) return null;
    if (map) map.tapped(d);
    noteFold(d, d.open);
    return d.getAttribute('data-row');
  };
  /** The owner folded or opened a part: kept on this phone by its own name or id (S-049 AC7), and for this page's own address. */
  const noteFold = (el, open) => {
    const repo = projectShown();
    const v = pageView(repo);
    const [num, part] = [el.getAttribute('data-row'), el.getAttribute('data-part')];
    v.folds.set(part, open);
    if (part[0] !== '#') changeFolds(store, repo, (own) => { own[part] = open; }); // one with no name of its own: this opening alone
    v.late.delete(part);
    v.over.delete(num);
    if (open) v.shut.delete(num);
    else if (shownPlace && shownPlace.place.event && shownPlace.page && shownPlace.page.target) v.shut.add(num);
  };
  /** Whether the step read stands inside a part; at the part's own heading it does not. */
  const readIn = (el) => { const c = centreRow(); return Boolean(c && c !== el && el.contains(c)); };
  let folding = false; // a drawing that the owner's own fold brings
  /** Draws the page with a part folded or opened: its folded line at the pointer where the step read was `inside` it, else its heading where it was (S-049 AC6). */
  const drawFold = (el, inside, focus) => {
    ownerMoved({ type: 'pointerdown', target: el }); // a tap, however it was made (a screen reader sends no other word of it)
    const num = el.getAttribute('data-row');
    const at = `.tl-lv[data-row="${CSS.escape(num)}"] >`;
    const own = document.activeElement?.closest?.('.hd');
    folding = true;
    redrawHere(num, focus || (own && own.parentNode === el) ? `${at} summary, ${at} .hd > button` : null, inside);
    folding = false;
    markCentre();
  };
  /**
   * The browser tells of a tapped fold a moment after the tap. A drawing of the whole desk leaves the fold where it is, as
   * the owner has it, and hears of it then (sandbox.js); redrawHere puts another in its place, and the word is lost with
   * it: so the taps not heard of yet are noted first.
   */
  const noteTaps = () => {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    for (const d of document.querySelectorAll('.tl-list details[data-fold]')) foldTapped(d);
  };
  /** The page as it stands before a drawing: the row being read, and what the list was showing around it (tl-page.js `view.hold`). */
  const beforeDrawing = (address) => {
    const at = shownPlace;
    if (landing || !at || at.address !== address || !at.page || at.page.noList || restored.get(address) !== true || typeof document === 'undefined' || !document.querySelectorAll) return null;
    if (lost) return lost.address === address ? lost : null;
    const row = rowRead();
    if (!row) return null;
    // at Now, or past it, the newest page is the one to show: nothing older is kept for it
    const inList = row.row.startsWith('event ') || /^row \d/.test(row.row);
    const { first, to } = at.page.window;
    return { ...row, list: inList && first !== null ? { from: first, to, ids: new Set([...document.querySelectorAll('.tl-list [data-event]')].map((x) => x.getAttribute('data-event'))),
      // those the page drew open and the owner has not shut. One only just opened is not among them: it was drawn open with
      // nothing in it, in the place of the one tapped, whose word was then lost (S-032)
      folds: [...document.querySelectorAll('.tl-list details[data-fold]')].filter((d) => d.open && d.getAttribute('data-drawn') === 'open').map((d) => d.getAttribute('data-fold').split(' ').pop()) } : null };
  };
  let heldRowNow = null; // { address, row, off, t }: what the drawing being made has to hold
  const landOn = (at) => {
    const { place, page } = shownPlace;
    if (place.event && !at.round) {
      // a step rolled into another is at the pointer itself while its row is drawn, else the row holding it
      const row = (id) => (id ? document.querySelector(`.tl-list [data-event="${CSS.escape(id)}"]`) : null);
      return page.target ? row(page.pointer) || row(page.target) : null;
    }
    return nowLine();
  };
  /** How a project's page now opened lands: afresh, or { kept }, the row it was left at; null where only a scroll, or nothing, says. */
  const landingFor = (address, pl) => {
    // with a line of what can't be found over it, the page lands at the top, not here
    if (pl.sheet || pl.reader || placeKey(address) !== address) return null;
    const kept = readKept(store);
    // a fresh opening of the desk opens each project's page afresh too (AC19): only Back, a tab or a reload puts it back
    if (tapped === address || !kept.at[address] || (fresh && !drawnHere.has(address))) return { address };
    const row = rowKeptAt(kept, address);
    return row ? { address, kept: { ...row, y: keptAt(kept, address).y } } : null;
  };
  /** Whether the page draws the kept row itself: an event's own row, a heading by its number, or one of the lines it always has. */
  const drawsKept = (page, { row }) => {
    if (row.startsWith('event ')) { const to = heldOf(page, { row }); return Boolean(to && to.drawn); }
    const num = row.slice(4);
    return !/^\d/.test(num) || drawnRows(page).some((x) => x.number === num);
  };
  /** Lands the place shown, again at each drawing until its rows are all in; then the place is the owner's. */
  const land = () => {
    const at = landing;
    if (!at || !shownPlace || shownPlace.address !== at.address) return;
    const { place, page } = shownPlace;
    const settled = page.parts.events && page.state !== 'checking';
    if (at.kept) {
      // a place kept: its row, held where it stood until the read is all in; else the row that holds it now, or its nearest
      // in time (heldRow); its scroll only where no row is known (kept by an earlier desk, or a list with no row)
      if (!putBack(at.kept)) {
        const to = heldOf(page, at.kept);
        const el = to ? document.querySelector(`.tl-list [data-event="${CSS.escape(to.id)}"]`) : /^row (now|checking)$/.test(at.kept.row) ? nowLine() : null;
        if (el) toPointer(el, window, document);
        else if (!short(at.address)) window.scrollTo(0, at.kept.y);
        landedY = window.scrollY;
      }
    } else {
      // a step whose row the list does not hold yet: at Now until it does, and then at its row
      at.waits = !landOn(at);
      bring(() => landOn(at) || nowLine(), () => shownPlace.address === at.address && (landing === at || (landing === null && at.settled && !at.over)), at.y);
      // once its list is whole, a later drawing that makes the map taller moves neither the row nor the pointer (S-030 AC4)
      at.y = (page.parts.events || at.y) && !at.waits ? centreY(window, document) : null;
    }
    if (settled) { at.settled = true; landing = null; restored.set(at.address, true); }
    float.landed();
  };
  /** A project's page whose list is not read yet: a few lines, no place of the owner's to keep or to be put back at. */
  const short = (address) => Boolean(shownPlace && shownPlace.address === address && shownPlace.page && !shownPlace.page.parts.main && !shownPlace.page.noList);
  /**
   * The owner scrolls, taps or types: a landing not yet settled leaves the page where they have it. What they do in a
   * sheet over the page moves nothing on it; and while the row a landing is for is not drawn yet, only a scroll does; a
   * tap too, where only the head of the list is here (S-032 AC4), and the row then takes nothing when it comes.
   */
  const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
  const ownerMoved = (e) => {
    if (e && ((e.target && e.target.closest && e.target.closest('.tl-sheet, .tl-scrim, .tl-nbar, .tl-float')) || (e.key === 'Escape' && jump && jump.sheet))) return;
    if (!landing) {
      // nor does the desk go on to a row it could not show, or to a place kept on a page still too short for it
      lost = null;
      if (shownPlace && typeof restored.get(shownPlace.address) === 'number') restored.set(shownPlace.address, true);
      return;
    }
    const head = Boolean(shownPlace && shownPlace.page && shownPlace.page.head);
    if (landing.waits && !head && e && (e.type === 'pointerdown' || (e.key !== undefined && !SCROLL_KEYS.has(e.key)))) return;
    landing.over = true;
    if (landing.waits && head && shownPlace.address === landing.address && shownPlace.place.event) pageView(shownPlace.place.project).passed = shownPlace.place.event;
    restored.set(landing.address, true);
    landing = null;
  };
  /** Closes the step's own sheet a jump opened over its page: the page is under it already, at its own address. */
  const closeJump = () => {
    jump.sheet = false;
    redrawHere(null, '[data-tonow]');
    land();
  };
  /**
   * A tap on a link to a project's page or to an event on it, from another place: that page is opened afresh. A tap that
   * asks for a waiting step (`data-step`) lands on it from anywhere, its own page included.
   */
  const noteFresh = (e) => {
    const t = e.target;
    const a = t && t.closest ? t.closest('a[href]') : null;
    const step = a ? a.getAttribute('data-step') : null;
    if (step) {
      const address = a.getAttribute('href');
      const rows = (lastWorld && lastWorld.home && lastWorld.home.waiting) || [];
      const entry = rows.find((x) => x.id === step && showHref(x) === address) || null;
      jump = { address, project: entry && entry.project, id: step, entry, sheet: null };
      tapped = address;
      if (address !== String(location.hash || '') || !shownPlace) return;
      // the address the page is at already: nothing opens it, so it lands here
      e.preventDefault();
      pageView(shownPlace.place.project).shut.clear();
      restored.delete(address);
      landing = { address };
      redrawHere(null);
      land();
      return;
    }
    if (!a || a.closest('.tl-sheet-close, .tl-scrim, .tl-tabbar')) return;
    const to = a.getAttribute('href');
    const m = /^#\/t\/p\/([^/]+)(\/e\/.+)?$/.exec(to);
    const here = String(location.hash || '');
    if (!m || to === here || (!m[2] && here.startsWith(`#/t/p/${m[1]}/`))) return;
    tapped = to;
  };
  /** Checklist 16: the long words that run past three lines show their fade and their button. */
  const markLong = () => { cutLong(); markDash(); };
  const cutLong = () => {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    // S-035: a lone row's pull request number takes the line under the kind where it doesn't fit before the time; where the
    // time doesn't fit on the first line either, the two stand together under the kind (`both`), the time last
    const firsts = [...document.querySelectorAll('.tl-ev .prn')].map((x) => x.parentNode);
    const low = ({ children: c }) => c[c.length - 1].offsetTop > c[0].offsetTop + 12;
    for (const x of firsts) x.classList.remove('two', 'both');
    const lows = firsts.filter(low);
    for (const x of lows) x.classList.add('two');
    const lone = lows.filter(low);
    for (const x of lone) x.classList.remove('two');
    const apart = ({ children: c }) => c[c.length - 1].offsetTop > c[c.length - 2].offsetTop + 12;
    for (const x of lone.filter(apart)) x.classList.add('both');
    const words = [];
    for (const b of document.querySelectorAll('[data-long]')) {
      if (b.classList.contains('on')) continue;
      b.classList.remove('whole');
      words.push(b);
    }
    // read all, then write all: a long list is laid out once. In a list row the words stay whole where the fade and its
    // button would take as much room as the words do; a sheet's heading always keeps to three lines
    // a step's button stands at the end of its who line, where it takes no room, so those words are always cut (S-035 AC3)
    const buttonOf = (b) => b.parentNode.querySelector(`[data-whole="${CSS.escape(b.getAttribute('data-long'))}"]`);
    const over = words.map((b) => [b, b.scrollHeight, b.clientHeight, buttonOf(b)]).filter(([b, all, shown, button]) => {
      const cut = all > shown + 1;
      b.classList[cut ? 'add' : 'remove']('cut');
      if (button) button.hidden = !cut;
      return cut && button && b.closest('.tl-ev') && !button.closest('.who');
    });
    if (!over.length) return;
    const room = over[0][3].offsetHeight;
    for (const [b, all, shown, button] of over) {
      if (all > shown + room) continue;
      b.classList.add('whole');
      b.classList.remove('cut');
      button.hidden = true;
    }
  };
  /**
   * S-055 AC1: where each dashed circle stands, found on its row as it is drawn: left of the time, or of the pull request's number just
   * before it, where 18 px are free on that line; else under the row's icon. It is no part of any line, so nothing moves for it.
   */
  const DASH = 14; // px across
  let dashSeen = null;
  const markDash = () => {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const all = [...document.querySelectorAll('.tl-list .tl-dash')];
    if (!all.length) return;
    if (dashSeen) dashSeen.observe(all[0].closest('.tl-list')); // the list as it stands: the text's size alone can change with neither a draw nor a change of the window
    let gap = null;
    // read all, then write all
    const places = all.map((c) => {
      const r = c.parentNode.getBoundingClientRect();
      if (!r.height) return null;
      const [icon, tx] = [c.parentNode.querySelector('.tl-ki'), c.parentNode.querySelector('.tx')];
      const line = tx.querySelector('.ln1');
      const tm = line && line.querySelector('.tm');
      if (tm) {
        if (gap == null) gap = (typeof getComputedStyle === 'function' && parseFloat(getComputedStyle(line).columnGap)) || 6; // .ln1's own, 6 px
        const t = tm.getBoundingClientRect();
        const on = [...line.children].filter((e) => e !== tm).map((e) => ({ num: e.classList.contains('prn'), b: e.getBoundingClientRect() }))
          .filter(({ b }) => b.width && Math.min(b.bottom, t.bottom) - Math.max(b.top, t.top) > 0.4 * Math.min(b.height, t.height));
        const num = on.find(({ num: is, b }) => is && b.right <= t.right && t.left - b.right <= gap + 1);
        const at = num ? num.b : t;
        const free = at.left - Math.max(tx.getBoundingClientRect().left, ...on.filter((x) => x !== num && x.b.left < at.left).map((x) => x.b.right));
        if (free >= DASH + 4 && !on.some(({ b }) => b.left >= t.right - 1)) return [at.left - r.left - DASH - Math.min(4, (free - DASH) / 2), (at.top + at.bottom - DASH) / 2 - r.top];
      }
      const i = icon.getBoundingClientRect();
      const foot = Math.max(i.bottom, ...[...icon.querySelectorAll('.mk')].map((e) => e.getBoundingClientRect().bottom));
      return [(i.left + i.right - DASH) / 2 - r.left, foot + 1 - r.top];
    });
    all.forEach((c, k) => { const p = places[k]; if (p) { c.style.left = `${p[0]}px`; c.style.top = `${p[1]}px`; } });
  };
  /**
   * The smallest of `els` the line at `y` crosses. On a card's heading or a gap between rows, in a level or in none, the
   * nearest row (S-035); null above the first or below the last, save that the plan keeps it to the page's end, beside
   * the key under it, which is no row (S-041 AC3).
   */
  const crossed = (els, y) => {
    let best = null;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.height && r.top <= y && r.bottom >= y && (!best || r.height < best.h)) best = { el, h: r.height };
    }
    if (best && (!best.el.classList.contains('tl-lv') || boxOf(best.el).bottom >= y)) return best;
    let near = null;
    let over = !!best;
    let under = !!best;
    for (const el of els) {
      const r = boxOf(el);
      const off = Math.max(r.top - y, y - r.bottom);
      if (!r.height) continue;
      if (!near || off < near.off) near = { el, off, h: r.height };
      const head = el.previousElementSibling;
      over ||= r.bottom < y || (r.top > y && !!head && head.classList.contains('tl-chd') && head.getBoundingClientRect().top <= y);
      under ||= r.top > y;
    }
    return over && (under || near.el.classList.contains('tl-ahead')) ? near : null;
  };
  /** FixedCentre: the smallest row the centre line crosses takes the light wash; in Ahead, its own rows do (v53), the nearest between two. */
  const markCentre = () => {
    const list = typeof document === 'undefined' ? null : document.querySelector('.tl-list');
    if (!list) return;
    const y = centreY(window, document); // between the floating band and the tab bar (FixedCentre; piece 11)
    const els = [...list.querySelectorAll('[data-row]')];
    const under = belowStill(els, y);
    let best = under >= 0 ? { el: els[under], h: 0 } : crossed(els, y);
    if (best && best.el.classList.contains('tl-ahead')) {
      let near = null;
      for (const el of best.el.querySelectorAll('[data-ahk]')) {
        const r = el.getBoundingClientRect();
        if (r.height > 0) {
          const off = r.top <= y && r.bottom >= y ? 0 : Math.min(Math.abs(r.top - y), Math.abs(r.bottom - y));
          if (!near || off < near.off || (off === near.off && r.height < near.h)) near = { el, off, h: r.height };
        }
      }
      best = near;
    }
    for (const el of list.querySelectorAll('.is-centre')) if (!best || el !== best.el) el.classList.remove('is-centre');
    if (best) best.el.classList.add('is-centre');
    seeBar(best && best.el, y);
  };
  // ---------- the bar under the map (S-049 AC4, AC8) ----------
  let bar = null; // the open milestone round the step read whose heading has gone up under the map
  const barNow = () => document.querySelector('[data-k="tl-fold-bar"]');
  /** The bar for the row at the pointer (`el`, at `y`): it lies over the list and moves nothing, so what it names is all that changes. */
  const seeBar = (el, y) => {
    let node = barNow();
    if (!node || !shownPlace || !shownPlace.page) return;
    const m = el && el.closest('[data-event]') ? el.closest('details.milestone') : null;
    const foot = boxOf(node).top;
    const num = m && m.open && boxOf(m).bottom <= foot + 1 ? m.getAttribute('data-row') : null;
    if (num && num !== bar) {
      const had = node.contains(document.activeElement);
      const next = domOf(foldBarNode(shownPlace.page, num));
      node.replaceWith(next);
      node = next;
      if (had) node.querySelector('button').focus({ preventScroll: true });
    }
    // less than 40 px between it and the pointer, on a small phone or with large text: it stays away
    const off = !num || y - boxOf(node).bottom < 40;
    if (node.classList.contains('off') !== off) node.classList.toggle('off');
    bar = num;
  };
  // what the owner opened a place from: a dotted word or home's ? (the Words sheet, its word lit), or a record row (the
  // reader); the place returns there when closed (AC53, RecordReader's ‹ back)
  let came = null;
  // J14: the last look this device holds for each project (never sent, committed or logged); Mark as seen writes, for
  // each project the bell counted, the earlier of the moment it is pressed and the as-of time of the list it was counted
  // from, never earlier than the project's previous look (tl-bell.js markSeen); and where the device's storage refuses it, or is known on load
  // not to keep it, the sheet says so in cantKeepWords' words: with no look held, each visit is a first look; with looks
  // held and only the write refused, the bell still counts from the last saved look (Design round 5)
  let look = readLook(store);
  look = { ...look, cantKeep: !look.writable };
  let lastBell = null;
  try {
    // Try again on a project the desk can't read (AC16): the page opens again, so every project is read now.
    if (typeof document !== 'undefined' && document.addEventListener) {
      // piece 14 (AC21, AheadSheets): Ahead's sheets open from their buttons and close by their close mark, the scrim or
      // Escape, focus going back to the button; Change the order moves its rows, and Record the order and File the
      // question say they can't be recorded yet. What the owner does in them is the page's view state (pageView's
      // `ahead`: the sheet open, the rows as moved, the words typed, what was said), which the model draws, so a redraw
      // (sandbox.js's morph, or a redraw here) keeps it (Design B3). The order recorded is kept on this phone only, in
      // the device's own storage (pageView's `order`; tl-ahead.js keepOrder), and Ahead is drawn in it once the sheet closes.
      // the orders kept on this device from earlier openings (AC21: kept on the phone only, never sent or committed)
      for (const [repo, ids] of Object.entries(keptOrders(store))) pageView(repo).order = ids;
      const ahView = () => {
        const repo = projectShown();
        if (!repo) return null;
        const v = pageView(repo);
        if (!v.ahead) v.ahead = { open: null, ids: null, text: {}, said: {} };
        return v.ahead;
      };
      // the words said are the sheet's own (tl-ahead.js askSheets: `data-ahcant`, and the order's `data-ahkept`)
      const ahSaid = (sh, kept) => {
        const p = sh && sh.querySelector('[data-ahsaid]');
        if (p) p.textContent = [p.getAttribute('data-ahcant'), kept ? p.getAttribute('data-ahkept') : null].filter(Boolean).join(' ');
        const u = ahView();
        if (u && sh) u.said[sh.getAttribute('data-ahsheet')] = kept ? 'kept' : 'cant';
      };
      // a sheet opened or closed: the page is drawn again at once from its view state, so the sheet's rows, words and
      // what it said are the model's, never what a closed sheet left behind (Reviewer B1); then focus goes to `sel`
      const ahShow = (sel) => {
        redrawHere('ahead');
        const f = document.querySelector(sel);
        if (f && f.focus) f.focus();
      };
      const ahClose = () => {
        const open = [...document.querySelectorAll('[data-ahsheet]')].find((x) => !x.hasAttribute('hidden'));
        if (!open) return false;
        const key = open.getAttribute('data-ahsheet');
        open.setAttribute('hidden', '');
        const scrim = document.querySelector('.tl-ah-scrim');
        if (scrim) scrim.setAttribute('hidden', '');
        // closed, a sheet forgets its moves not recorded, its words and what it said (Reviewer N-a: Ask opens empty)
        const u = ahView();
        if (u) Object.assign(u, { open: null, ids: null, text: {}, said: {} });
        // focus back on the button it opened from, Record the order's included (Design 7)
        ahShow(`[data-ahopen="${key}"]`);
        return true;
      };
      const aheadTap = (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return false;
        const op = t.closest('[data-ahopen]');
        if (op) {
          const key = op.getAttribute('data-ahopen');
          const sh = document.querySelector(`[data-ahsheet="${key}"]`);
          const scrim = document.querySelector('.tl-ah-scrim');
          if (!sh) return true;
          const u = ahView();
          if (u) Object.assign(u, { open: key, ids: null, text: {}, said: {} });
          sh.removeAttribute('hidden');
          if (scrim) scrim.removeAttribute('hidden');
          ahShow(`[data-ahsheet="${key}"] [data-ahclose]`);
          return true;
        }
        if (t.closest('[data-ahclose]')) return ahClose() || true;
        const mv = t.closest('[data-ahmove]');
        if (mv) {
          const li = mv.closest('li');
          const to = li && (mv.getAttribute('data-ahmove') === 'up' ? li.previousElementSibling : li.nextElementSibling);
          if (to) { if (mv.getAttribute('data-ahmove') === 'up') to.before(li); else to.after(li); mv.focus(); }
          const u = ahView();
          const ol = li && li.parentNode;
          if (u && ol && ol.querySelectorAll) u.ids = [...ol.querySelectorAll('[data-ahid]')].map((x) => x.getAttribute('data-ahid'));
          return true;
        }
        const rec = t.closest('[data-ahrecord]');
        if (rec) {
          const sh = rec.closest('[data-ahsheet]');
          const repo = rec.getAttribute('data-ahrecord');
          pageView(repo).order = [...sh.querySelectorAll('[data-ahid]')].map((li) => li.getAttribute('data-ahid'));
          keepOrder(store, repo, pageView(repo).order);
          const u = ahView();
          if (u) u.ids = null;
          ahSaid(sh, true);
          return true;
        }
        const fl = t.closest('[data-ahfile]');
        if (fl) { ahSaid(fl.closest('[data-ahsheet]'), false); return true; }
        return false;
      };
      // the words typed in Ask, kept as the owner types them
      document.addEventListener('input', (e) => {
        const ta = e.target && e.target.closest ? e.target.closest('[data-ahtext]') : null;
        const u = ta ? ahView() : null;
        if (u) u.text[ta.getAttribute('data-ahtext')] = String(ta.value || '');
      });
      document.addEventListener('click', (e) => { aheadTap(e); });
      for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown']) document.addEventListener(type, ownerMoved, { passive: true, capture: true });
      document.addEventListener('click', (e) => { noteFresh(e); });
      document.addEventListener('click', (e) => {
        if (!jump || !jump.sheet || jump.address !== String(location.hash || '') || !e.target || !e.target.closest || !e.target.closest('.tl-sheet-close, a.tl-scrim')) return;
        e.preventDefault();
        closeJump();
      });
      document.addEventListener('click', (e) => {
        const seen = e.target && e.target.closest ? e.target.closest('[data-seen]') : null;
        if (seen) {
          const r = markSeen(store, new Date().toISOString(), lastBell ? lastBell.seen : [], look.looks, look.files);
          look = { looks: r.looks, files: r.files, writable: r.kept, cantKeep: !r.kept };
          redrawHere(null);
          const x = document.querySelector('.tl-blsheet .tl-sheet-close');
          if (x && x.focus) x.focus({ preventScroll: true });
        }
        const o = e.target && e.target.closest ? ['a[data-words-entry]', 'a.tl-qbtn', 'a.tl-keylink', 'a.tl-bell', 'a[data-from]'].map((q) => e.target.closest(q)).find(Boolean) : null;
        if (o && typeof location !== 'undefined') {
          came = { to: o.getAttribute('href'), from: `#${String(location.hash || '/t/').replace(/^#/, '')}`, entry: o.getAttribute('data-words-entry'), label: o.getAttribute('data-from'), lit: false };
        }
        const b = e.target && e.target.closest ? e.target.closest('[data-again]') : null;
        if (b && typeof location !== 'undefined') location.reload();
        // AC21: a choice's Copy, and its answer link where the link can't carry the answer, copies the answer's text as
        // Needs you's does (sandbox.js copyButton, answerLink); should the copy fail, the text shows, to select by hand
        const cp = e.target && e.target.closest ? e.target.closest('[data-copy]') : null;
        if (cp) {
          const isBtn = cp.tagName === 'BUTTON';
          const said = (w) => { if (isBtn) cp.textContent = w; };
          const failed = () => {
            said('Copy failed: select the text above');
            // the choice's row, or the box of a question's one Answer button (tl-sheets.js waitSheet)
            const box = cp.closest('li, .tl-one');
            const pre = box && box.querySelector('.tl-cptext');
            if (pre) pre.hidden = false;
          };
          try {
            navigator.clipboard.writeText(cp.getAttribute('data-copy')).then(() => said('Copied'), failed);
          } catch {
            failed();
          }
        }
        // AC11: the row that loads the page of earlier events before the ones shown
        if (e.target && e.target.closest && e.target.closest('[data-earlier]')) loadEarlier(true);
        if (e.target && e.target.closest && e.target.closest('[data-later]')) loadLater(true);
        // and the one inside a fold the owner opened, for that fold's own rows; the row under it stays where it is
        const inFold = e.target && e.target.closest ? e.target.closest('[data-fold-earlier]') : null;
        if (inFold) {
          const num = inFold.getAttribute('data-fold-earlier');
          const v = pageView(projectShown());
          v.foldPages.set(num, (v.foldPages.get(num) || 1) + 1);
          const row = inFold.parentNode.querySelector('[data-event]');
          redrawHere(row ? row.getAttribute('data-row') : num, `[data-fold-earlier="${CSS.escape(num)}"]`);
        }
        const more = e.target && e.target.closest ? e.target.closest('[data-whole]') : null;
        if (more) {
          const key = more.getAttribute('data-whole');
          const { long } = pageView(shownPlace && shownPlace.place.project);
          if (!long.delete(key)) long.add(key);
          const row = more.closest('[data-row]');
          redrawHere(row ? row.getAttribute('data-row') : null, `[data-whole="${CSS.escape(key)}"]`);
        }
        // RolledUp: Show brings the steps rolled into a row back in place, a page of them at a time, and Hide folds them
        const roll = e.target && e.target.closest ? e.target.closest('[data-roll], [data-roll-more]') : null;
        if (roll) {
          const more = roll.getAttribute('data-roll-more');
          const id = more || roll.getAttribute('data-roll');
          const { rolls } = pageView(projectShown());
          if (more) rolls.set(id, (rolls.get(id) || 1) + 1);
          else rolls.set(id, roll.getAttribute('aria-expanded') === 'true' ? 0 : 1);
          const next = more ? roll.nextElementSibling : roll.closest('[data-row]');
          redrawHere(next ? next.getAttribute('data-row') : null, `[${more ? 'data-roll-more' : 'data-roll'}="${CSS.escape(id)}"]`);
        }
        // RoundButton (S-027 AC11): its tap brings the list's Now line to the centre (or the line it ends with while it is read)
        if (e.target && e.target.closest && e.target.closest('[data-tonow]')) {
          landing = shownPlace && shownPlace.page ? { address: shownPlace.address, round: true } : null;
          if (landing && pageView(projectShown()).near) redrawHere(null, '[data-tonow]'); // the newest page again
          land();
        }
        // TopPills: the phase pill's menu goes to a phase's row, at the centre (FixedCentre)
        const g = e.target && e.target.closest ? e.target.closest('[data-goto]') : null;
        const to = g ? document.getElementById(g.getAttribute('data-goto')) : null;
        if (to) {
          const menu = g.closest('details');
          if (menu) menu.open = false;
          toPointer(to, window, document);
          landedY = window.scrollY;
          float.landed();
        }
      });
      // SessionList: Escape closes the sheet, as its close mark does (Design 2)
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || typeof document.querySelector !== 'function') return;
        // piece 14: an open sheet of Ahead's closes first (AheadSheets)
        if (ahClose()) { e.preventDefault(); return; }
        const close = document.querySelector('.tl-sheet .tl-sheet-close');
        if (!close) return;
        e.preventDefault();
        if (jump && jump.sheet && jump.address === String(location.hash || '')) { closeJump(); return; }
        const href = close.getAttribute('href');
        if (href && typeof location !== 'undefined') location.hash = href.replace(/^#/, '');
      });
      // S-049 AC4: a part folds and opens by its heading or, a phase, by its button; and the milestone the bar names by the bar's.
      // The page does it itself, at the tap: the browser tells of a fold it made only later (S-032 J2)
      document.addEventListener('click', (e) => {
        const b = e.target && e.target.closest ? e.target.closest('[data-fold-phase], [data-fold-bar], .tl-lv > summary') : null;
        const num = b && b.getAttribute('data-fold-bar');
        const el = num ? document.querySelector(`.tl-list .tl-lv[data-row="${CSS.escape(num)}"]`) : b && b.closest('.tl-lv');
        if (!el || e.defaultPrevented) return;
        e.preventDefault();
        const open = el.classList.contains('fd');
        const inside = !open && readIn(el);
        if (el.tagName === 'DETAILS') {
          el.open = open;
          foldTapped(el);
        } else noteFold(el, open);
        drawFold(el, inside, num);
      });
      // S-049 AC9: a row in the keyboard's focus is never left under the card, or under the bar that may come with it
      document.addEventListener('focusin', (e) => {
        const el = e.target;
        const over = el && el.closest && el.closest('.tl-list') && el.matches(':focus-visible') ? barNow() : null;
        if (over) window.scrollBy(0, Math.min(0, boxOf(el).top - boxOf(over).bottom - 8));
      });
      // AC11: opening a fold draws its newest page of rows; closing it folds them
      document.addEventListener('toggle', (e) => {
        const d = e.target;
        if (d && d.getAttribute && d.getAttribute('data-fold') && foldTapped(d) !== null) drawFold(d, !d.open && readIn(d));
      }, true);
      // AC11: scrolling up past the earliest event shown loads the page before it; FixedCentre marks the row at the centre
      let lastY = window.scrollY || 0;
      const lifted = (e) => { finger = Boolean(e.touches && e.touches.length); if (!finger) fingerOn = null; };
      document.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches.length || (e.target && e.target.closest && e.target.closest('.tl-float'))) return; // the panel's scroll is not the page's
        finger = true;
        fingerOn = e.target && e.target.closest ? e.target.closest('[data-wait], .tl-prow') : null;
        // a drawing may take the touched element off the page, and its end is then told to that element alone
        if (e.target && e.target !== document) for (const k of ['touchend', 'touchcancel']) e.target.addEventListener(k, lifted, { once: true, passive: true });
        if (shownPlace && shownPlace.page) watchMoving();
      }, { passive: true });
      for (const k of ['touchend', 'touchcancel']) document.addEventListener(k, lifted, { passive: true });
      for (const k of ['click', 'keydown', 'toggle']) document.addEventListener(k, () => { pressed = true; }, true);
      let hiddenAt = document.visibilityState === 'hidden' ? Date.now() : null;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
        const away = hiddenAt !== null && Date.now() - hiddenAt >= AWAY;
        hiddenAt = null;
        if (!away) return;
        float.again();
        const list = held && !(shownPlace && shownPlace.page);
        fingerOn = held = null;
        if (!list) return;
        // the card, or the button in it, that has the keyboard's focus keeps it at its new place
        const el = document.activeElement;
        const card = el && el.closest ? el.closest('[data-k]') : null;
        const inside = card && card !== el ? ` [href=${JSON.stringify(el.getAttribute('href') || '')}]` : '';
        redrawHere(null, card ? `section.tl [data-k=${JSON.stringify(card.getAttribute('data-k'))}]${inside}` : null);
      });
      window.addEventListener('scroll', () => {
        const y = window.scrollY || 0;
        const [up, down] = [y < lastY, y > lastY];
        lastY = lastScroll = y;
        const own = Boolean(landing) || ownMove(y, { moved: [landedY, movedY], noted: deskY, grew: seenHeight !== null && heightNow() !== seenHeight, finger, since: performance.now() - ownerAt });
        if (!own) { ownerAt = performance.now(); keepCentre(null); }
        if ((landing || lost || (shownPlace && typeof restored.get(shownPlace.address) === 'number')) && scrolledByOwner(y)) ownerMoved();
        float.scrolled(y, own);
        if (y === landedY) { seeRow(); markCentre(); return; } // the desk's own landing loads no page
        landedY = null;
        if (y !== deskY && shownPlace && shownPlace.page) watchMoving();
        seeRow();
        const btn = document.querySelector('[data-earlier]');
        // once each time the owner comes to it: under a heading held there it stays in view
        const box = btn && btn.getBoundingClientRect();
        if (!box || box.bottom <= 0 || box.top >= window.innerHeight / 3) atEarlier = null;
        else if (up && atEarlier !== projectShown()) loadEarlier();
        const next = document.querySelector('[data-later]');
        if (down && next && next.getBoundingClientRect().top < window.innerHeight && next.getBoundingClientRect().bottom > window.innerHeight * 2 / 3) loadLater();
        markCentre();
      }, { passive: true });
      // the window's own change puts the pointer in the middle: what is held through it keeps its row, not its old line
      window.addEventListener('resize', () => { keepCentre(null); for (const x of [read, lost]) if (x) x.y = null; markLong(); seeNote(); }, { passive: true });
      window.addEventListener('resize', noteHeight, { passive: true });
      if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', markDash); // the words are another width in the page's own letters
      if (watchesHeight) {
        dashSeen = new ResizeObserver(markDash);
        const seen = new ResizeObserver(() => { seeNote(); heldLate(); noteHeight(); });
        for (const el of [document.documentElement, document.body]) if (el) seen.observe(el);
      }
      // piece 11: the map card's window, pan, arrow and taps (src/lib/tl-map.js), kept in this opening's page view
      map = installMap({ doc: document, win: window, viewOf: pageView, redraw: redrawHere, mark: markCentre, drawMap,
        readAt: (id, look) => (shownPlace && shownPlace.page ? readOnMap(shownPlace.page, id, look) : null) });
    }
  } catch {
    // no page: nothing to listen to
  }
  // ---------- the bar and the panel (S-028; tl-float.js), after the page's own taps, which note what a link asks for ----------
  let overProject = null; // the project whose waiting step's sheet is open over the panel, read as a page shown is
  const float = createFloat({
    domOf, keep: () => saveView(), wasOpen: panelWas,
    sheetOf: (href) => {
      const { place, notFoundParts } = resolvePlace(href, lastWorld);
      if (notFoundParts || place.screen !== 'project' || !place.sheet) return null;
      if (overProject !== place.project) {
        overProject = place.project;
        if (typeof lastWorld.shown === 'function') lastWorld.shown(overProject);
      }
      const over = overlayOf(pageOf(place, lastWorld, lastHome, pageView(place.project), null));
      return over ? over.node : null;
    },
    sheetOff: () => {
      if (overProject && overProject !== wanted && typeof lastWorld.left === 'function') lastWorld.left(overProject);
      overProject = null;
    },
  });
  // ---------- the push (Motion M4, v34; AC9): opening a project from home or Needs you is one movement from the right, both
  // layers together on the spring; Back to home reverses it, at once if it is still running. The place is drawn first and
  // whole, on the screen's edge, and only then moves: nothing waits for the movement. None with reduced motion on.
  const PUSH_MS = 420;
  const spring = (t) => Math.exp(-15 * t) * (Math.cos(8.66 * t) + (15 / 8.66) * Math.sin(8.66 * t)); // what is left at `t` s (300, 30, 1)
  let cameFrom = null; // the timeline's place last drawn, null once a core screen was opened
  let lastScroll = 0; // the page's last scroll, for the layer that leaves
  let push = null; // the movement running or about to: { back, from, layer, anims, started }
  const pushLeft = () => {
    const t = push && push.started && push.anims[0] ? Number(push.anims[0].currentTime) : NaN;
    return Number.isFinite(t) && t < PUSH_MS ? Math.max(0, spring(t / 1000) * push.from) : 0;
  };
  const endPush = () => {
    if (!push) return;
    const p = push;
    push = null;
    clearTimeout(p.timer);
    for (const a of p.anims) { a.onfinish = null; a.cancel(); }
    p.layer.remove();
    document.documentElement.classList.remove('tl-pushing');
  };
  /** The place about to be drawn over the one shown: where that is a push or its reverse, the one shown is set aside as the layer that leaves. */
  const readyPush = (was, now) => {
    try {
      const bare = now.screen === 'home' || (now.screen === 'project' && !now.sheet && !now.reader); // a sheet is fixed to the screen: it is not moved
      if (push && !bare) endPush(); // nor opened off the screen by a movement still running
      if (push && !push.started) return; // the same opening, its address written anew: its layer is already aside
      const back = Boolean(was) && was.screen === 'project' && now.screen === 'home';
      const into = Boolean(was) && ['home', 'needs'].includes(was.screen) && now.screen === 'project';
      const same = was && was.screen === now.screen && was.project === now.project;
      let from = 1;
      if (push && !same) {
        if (back !== push.back) from = 1 - pushLeft(); // reversed from where it stands
        endPush();
      }
      if (!bare || !(back || into) || typeof document === 'undefined' || typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const old = document.querySelector('section.tl');
      const frame = old && old.querySelector('.tl-frame');
      if (!frame || typeof frame.animate !== 'function' || [...frame.querySelectorAll('.tl-sheet')].some((x) => !x.hasAttribute('hidden'))) return;
      const at = old.getBoundingClientRect();
      const layer = document.createElement('div');
      layer.className = 'tl tl-leaving';
      layer.setAttribute('aria-hidden', 'true');
      layer.setAttribute('inert', '');
      layer.style.left = `${at.left}px`;
      layer.style.width = `${at.width}px`;
      const inner = document.createElement('div');
      inner.className = 'tl-leaving-in';
      inner.style.top = `${-lastScroll}px`;
      const head = old.querySelector('.tl-top');
      inner.append(...[head, frame].filter(Boolean));
      // a picture of the place left, no longer a place: nothing on the page finds its rows or its parts by name
      for (const el of inner.querySelectorAll('[data-k], [data-row], [data-event], [data-sig], [data-wait], [id]')) for (const k of ['data-k', 'data-row', 'data-event', 'data-sig', 'data-wait', 'id']) el.removeAttribute(k);
      layer.append(inner);
      document.body.append(layer);
      document.documentElement.classList.add('tl-pushing');
      push = { back, from, layer, anims: [], started: false, timer: 0 };
    } catch (err) {
      // the place still opens, without the movement; the failure is said, never swallowed
      endPush();
      if (typeof console !== 'undefined') console.error('timeline: the push', err);
    }
  };
  /** Moves the place just drawn; a redraw while it moves joins the movement where it stands, or ends it under an open sheet. */
  const startPush = () => {
    if (!push) return;
    try {
      const els = [...document.querySelectorAll('section.tl > .tl-top, section.tl > .tl-frame')];
      const t = push.started ? Number(push.anims[0].currentTime) || 0 : 0;
      if (push.started) {
        if (els.some((el) => [...el.querySelectorAll('.tl-sheet')].some((x) => !x.hasAttribute('hidden')))) { endPush(); return; }
        if (els.length === push.els.length && els.every((el, i) => el === push.els[i])) return; // the same elements, still moving
        for (const a of push.anims) { a.onfinish = null; a.cancel(); }
      }
      const { back, from, layer } = push;
      const at = Array.from({ length: 22 }, (_, i) => (i < 21 ? Math.max(0, spring((PUSH_MS / 1000) * (i / 21))) * from : 0));
      const move = (el, x) => el.animate(at.map((left) => ({ transform: `translateX(${x(left) * 100}%)` })), { duration: PUSH_MS, fill: 'backwards' });
      const p = push;
      p.anims = [...els.map((el) => move(el, (l) => (back ? -l : l))), move(layer.children[0], (l) => (back ? 1 - l : l - 1))];
      p.els = els;
      if (p.started) { for (const a of p.anims) a.currentTime = t; } else p.timer = setTimeout(() => { if (push === p) endPush(); }, PUSH_MS + 300); // a page put away mid-movement
      p.started = true;
      p.anims[0].onfinish = () => { if (push === p) endPush(); };
    } catch (err) {
      endPush();
      if (typeof console !== 'undefined') console.error('timeline: the push', err);
    }
  };
  // the project whose page was last shown, until the owner leaves it (piece 15)
  let wanted = null;
  // What BellSheet is drawn over: the project's page it was opened from, else home (piece 15: never an empty frame).
  const behindBell = (opened, r, world, home, bell, banners) => {
    const from = opened && opened.from ? resolvePlace(opened.from, world) : null;
    if (from && from.place && from.place.screen === 'project' && !from.place.sheet && !from.place.reader) {
      const pg = pageOf({ ...from.place, event: null }, world, home, pageView(from.place.project), null);
      pg.bell = bell;
      return n_('div', { class: 'tl-behind', 'aria-hidden': 'true', inert: '' }, pageNode(pg, banners));
    }
    return n_('div', { class: 'tl-behind', 'aria-hidden': 'true', inert: '' }, homeNode(home, banners));
  };
  const api = {
    /** The owner moved on (to any other place, or to a core screen): the line goes. */
    forgetSaid() {
      if (!said.address) return;
      Object.assign(said, { address: null, line: null });
      saveSaid();
    },
    /**
     * The timeline's place for an address, as the page draws it: { address, place, notFound, node }. `world` is what the
     * desk knows (resolvePlace's): the connected projects, and whether an event or a step is in the records read.
     */
    view(hash, world) {
      seeNote();
      const r = resolvePlace(hash, world);
      if (r.notFoundParts) {
        Object.assign(said, { address: r.address, line: r.notFoundParts });
        saveSaid();
        // AC48: the page opens at its top, its line in view, even where it was already shown further down
        restored.delete(r.address);
        landing = tapped = null;
        try { keepAt(store, placeKey(r.address), { y: 0 }); } catch { /* not kept: it opens at the top all the same */ }
      } else if (said.address !== r.address) api.forgetSaid();
      if (r.step) {
        // a waiting step whose event the whole list does not hold: the page at Now, saying it has no row (S-027 AC10)
        // the one tapped, where one commit filed several
        const step = jump && jump.entry && jump.entry.project === r.step.project && jump.entry.event === r.step.event ? jump.entry : r.step;
        jump = { address: r.address, project: step.project, id: step.id, entry: step, sheet: false };
        tapped = r.address;
      }
      const notFound = said.address === r.address ? said.line : null;
      ensureStyles();
      const home = homeModel(world && world.home ? world.home : { now: null, projects: [], waiting: [] });
      // every project's read has finished once, read or refused (S-025 AC9 keeps a never-read project "Checking" while its
      // reads fail, so the screen is as tall as it gets once each read has answered)
      const wp = world && world.home && Array.isArray(world.home.projects) ? world.home.projects : [];
      ready = home.projects.length > 0 && (home.checking.length === 0 || (wp.length > 0 && wp.every((p) => p && p.read && (p.read.ok || p.read.tried))));
      lastWorld = world;
      lastHome = home;
      const desk = { banners: bannerNodes(home.status), badge: badgeOf(home) };
      const opened = came && came.to === r.address ? came : null;
      // the bell (AC50, J14, L-0094): what is new since each project's last look, in each project whose list the desk holds
      // (its page's reads, kept on the device from an earlier open, with that list's age, or read this opening); the others
      // are named as not counted yet, and nothing is read for them; a page that keeps no list at all (the portfolio's, marked
      // lists: false where deskWorld builds it) is said to be so, since opening it counts nothing
      const pg = (p) => (world && world.pages && world.pages[p.project]) || {};
      const opens = Date.parse((world && world.home && world.home.openedAt) || '');
      const bell = lastBell = bellModel({ now: home.now, looks: look.looks, files: look.files, cantKeep: look.cantKeep, projects: home.projects.map((p) => ({ project: p.project, newest: p.newest, small: failuresOf(p.project, pg(p)),
        events: Array.isArray(pg(p).events) && !pg(p).facts ? pg(p).events : null, loading: Boolean(pg(p).facts), sessions: pg(p).sessions, listAt: pg(p).listAt || null, halves: pg(p).halves === true, lists: pg(p).lists !== false, kept: Boolean(pg(p).listAt) && Date.parse(pg(p).listAt) < opens })) });
      home.bell = homeBell(bell);
      // S-036 AC7: home asks for the lists it draws from once what waits on the owner is in
      if (world && world.homeShown) world.homeShown(r.place.screen === 'home' && !home.checking.length && !home.stillChecking.length);
      // BellSheet's entries cut at two lines with a fade, where they run longer (the library's BellSheet)
      if (r.place.screen === 'bell' && typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => { for (const b of document.querySelectorAll('.tl-blrows .t b')) b.classList.toggle('cut', b.scrollHeight > b.clientHeight + 1); });
      }
      // AC48: a sheet opened over an event's own page closes back to it
      if (r.place.screen !== 'project' || !(r.place.sheet || r.place.reader)) under = null;
      else if (shownPlace && shownPlace.place.event && shownPlace.place.project === r.place.project && shownPlace.address !== r.address) under = { repo: r.place.project, address: shownPlace.address };
      if (r.place.event && shownPlace && shownPlace.address !== r.address) pageView(r.place.project).shut.clear(); // opened afresh: its folds are open
      if (r.place.screen === 'project' && world && typeof world.opened === 'function') world.opened(r.place.project, r.place.reader || cardOf(r, world));
      // S-027 AC2: the row being read, and the rows shown around it, stay through the drawing
      const reader = r.place.screen === 'project' && !r.notFoundParts ? beforeDrawing(r.address) : null;
      const on = { home: 'home', bell: 'home', needs: 'needs' }[r.place.screen]; // the bell's sheet is over home, or over a page
      // a sheet opened from the list is no other place: the order holds for the way back; the page itself is one
      if (!on) held = r.place.sheet || r.place.reader || r.place.screen === 'words' ? held : null;
      else held = held && held.on === on ? { ...held, card: on === r.place.screen && restored.get(r.address) === true && typeof window !== 'undefined' ? cardRead() : null } : { on, order: new Map(), card: null };
      const homeHeld = held && on === 'home' ? { ...home, waitingProjects: heldProjects(home, held.order) } : home;
      // the owner's own fold or opening: the list reaches as far as it does by itself, and to the row being read
      if (folding && reader && reader.list) reader.list.from = Infinity;
      if (r.place.screen === 'project') pageView(r.place.project).hold = reader ? reader.list : null;
      let page = r.place.screen === 'project' ? pageOf(r.place, world, home, pageView(r.place.project), opened) : null;
      if (reader && reader.list && page.parts.main && !drawsKept(page, reader)) {
        // the row itself is gone, or stands under another now: what holds it, or its nearest, is drawn
        const to = heldOf(page, reader);
        const v = pageView(r.place.project);
        if (to && !to.drawn) {
          reader.list.folds.push(...to.holders.filter((h) => !page.closed.has(h) && !v.shut.has(h)));
          const x = page.lpRows.find((y) => y.row.event.id === to.id);
          if (x.row.time != null) Object.assign(reader.list, { from: Math.min(reader.list.from, x.row.time), to: Math.max(reader.list.to, x.row.time) });
          page = pageOf(r.place, world, home, v, opened);
        }
      }
      const next = !page ? null : landing && landing.address === r.address ? landing : restored.get(r.address) === true ? null : landingFor(r.address, r.place);
      if (next && !next.kept) {
        const v = pageView(r.place.project);
        if (v.passed && !next.round) { v.passed = null; page = pageOf(r.place, world, home, v, opened); } // opened afresh, it lands again
        if (pageView(r.place.project).near) { pageView(r.place.project).near = null; page = pageOf(r.place, world, home, pageView(r.place.project), opened); }
      } else if (next && !r.place.event && page.parts.main && !drawsKept(page, next.kept)) {
        // the row the owner was left at is older than the newest page: the list is drawn around it, as around an event an
        // address names (J13, AC11), until they ask for Now or open the page afresh
        const to = heldOf(page, next.kept);
        if (to && !to.drawn) {
          const v = pageView(r.place.project);
          v.near = to.id;
          for (const h of to.holders) v.over.add(h);
          page = pageOf(r.place, world, home, v, opened);
        }
      }
      const landed = r.place.event && page && page.target ? heldRow(page, { id: page.target }) : null;
      if (landed) for (const h of landed.holders) if (page.isOpen(h)) pageView(r.place.project).over.add(h); // open for this visit (S-049 AC7)
      // an address typed, followed or set by a script lands the same way as a tap; Back and a reload keep the filter
      const lands = tapped === r.address || (landing && landing.address === r.address && !landing.kept) || Boolean(next && !next.kept);
      if (unfiltered !== null && unfiltered !== r.address && !(r.place.sheet || r.place.reader)) unfiltered = null;
      if (page && page.target && lands
        && page.mm && page.mm.filtering && !page.mm.keep(page.events.find((e) => e.id === page.target))) {
        // the map's filter leaves the step's row out: it is taken off, so the row asked for is drawn
        Object.assign(pageView(r.place.project).map, { cut: 'all', off: new Set() });
        unfiltered = r.address;
        page = pageOf(r.place, world, home, pageView(r.place.project), opened);
      }
      if (page) Object.assign(page, { bell, foldBar: bar });
      if (page && unfiltered === r.address) {
        // the row says its filter was taken off, until the owner puts one on again
        if (page.mm && page.mm.filtering) unfiltered = null;
        page.unfiltered = unfiltered === r.address;
      }
      if (page && jump && jump.address === r.address) {
        page.tappedStep = jump.id;
        jump.entry = home.rows.find((x) => x.project === r.place.project && x.id === jump.id) || jump.entry;
        // no list yet, or a step newer than it: the step's own sheet opens at once over the page (S-027 AC10)
        if (jump.sheet === null) jump.sheet = Boolean(r.place.event && jump.entry && !page.target);
        if (jump.path) { if (jump.sheet) Object.assign(page, { reader: jump.path, opener: null, jumped: true }); } else if (!r.place.event) page.noRow = jump.entry;
        else if (jump.sheet) Object.assign(page, { sheet: { kind: 'wait', id: jump.id }, jumped: true });
      }
      if (page && page.head) {
        // S-032 AC4: the step an address names is not in the list's head: a line says so, beside Now
        const { event, sheet } = r.place;
        const id = event || (sheet && ['event', 'handover'].includes(sheet.kind) ? sheet.id : null);
        if (id && id.startsWith(`${page.project}/`) && !heldEvent(page.events, id)) page.stepLoading = id;
      }
      shownPlace = { address: r.address, place: r.place, page };
      drawnAround = page ? page.around : null;
      if (page && !page.head && !page.more && !page.noList && !levelsReading(page)) forgetGone(page);
      if (page) {
        page.closeTo = page.jumped ? r.address : under && under.repo === r.place.project ? under.address : null;
        saveView();
      }
      if (tapped !== r.address) tapped = null;
      // a jump is over once another place is opened; what opens over its page (a record, a word) comes back to it
      if (jump && jump.address !== r.address && !(page && (r.place.sheet || r.place.reader)) && !['words', 'bell'].includes(r.place.screen)) jump = null;
      if (landing && landing.address !== r.address) landing = null;
      if (page && page.noList) desk.noList = true;
      if (page && world && typeof world.shown === 'function') world.shown(r.place.project);
      // piece 15: the page the owner left (home, Needs you, More or another project; the bell and the Words sheet are
      // drawn over it, so they leave nothing) is no longer wanted; a core screen leaves it too (leftTimeline)
      const leaving = wanted && (page ? wanted !== r.place.project : ['home', 'needs', 'more'].includes(r.place.screen));
      if (leaving && world && typeof world.left === 'function') world.left(wanted);
      if (page) wanted = r.place.project;
      else if (leaving) wanted = null;
      // opened afresh, the line is as tall as its words; an address drawn a second time, written right, still finds the last page's on the screen
      if (noteRoom && (page ? noteRoom.of !== page.project : ['home', 'needs', 'more'].includes(r.place.screen))) noteRoom = null;
      readyPush(cameFrom, page && page.jumped ? { ...r.place, sheet: page.sheet, reader: page.reader } : r.place);
      cameFrom = r.place;
      desk.bar = float.drawn(home, { address: r.address, place: page && page.jumped && page.reader ? { ...r.place, reader: page.reader } : r.place, sheet: (page && page.sheet) || r.place.sheet || null });
      const tree = shellTree({ place: r.place, notFound, desk }, { home: (pl, banners) => homeNode(homeHeld, banners),
        // Needs you (AC18, AC20, AC54): the rows and count of home's own model, never a second list
        needs: (pl, banners) => needsNode({ ...home, rows: heldOrder(home.rows, held.order) }, banners),
        project: page ? (pl, banners) => pageNode(page, banners) : undefined,
        // the Words sheet (Glossary, AC53), over the frame: it returns where it was opened from (home, where its ? is,
        // when opened by its address), with the dotted word it was opened on lit and scrolled to, once
        words: (pl, banners) => [banners, wordsNode({ closeHref: opened && opened.from !== r.address ? opened.from : '#/t/', entry: opened ? opened.entry : null })],
        // BellSheet over the place it was opened from (home or a project's page), never over an empty frame: opened by
        // its address alone it is drawn over home, where its close mark returns (piece 15)
        bell: (pl, banners) => [behindBell(opened, r, world, homeHeld, bell, banners), bellSheetNode(bell, { closeHref: opened && opened.from !== r.address ? opened.from : '#/t/' })] });
      if (opened && opened.entry && !opened.lit && typeof requestAnimationFrame === 'function') {
        opened.lit = true;
        requestAnimationFrame(() => { const h = document.querySelector('[data-k="tl-words-hit"]'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'center' }); });
      }
      if (page) dropGone(tree);
      heldRowNow = page && reader ? { address: r.address, ...reader } : null;
      const node = domOf(tree);
      const note = noteRoom && node.querySelector('[data-k="tl-key-note"]');
      if (note && note.style && noteOf(note) === noteRoom.of) note.style.minHeight = `${noteRoom.px}px`;
      carryMark(node, Boolean(next));
      return { ...r, notFound, home, page, node };
    },
    /** Keep where the owner was on this place (its scroll, `y`), on this device only (AC10). */
    keepPlace(address, y) {
      try {
        // while the place is being put back on a page not yet as long as it was, the scroll is the page's end, not the
        // owner's: keeping it would lose the place before the page is long enough to hold it
        if ((landing && landing.address === address) || (lost && lost.address === address) || short(address)) return; // nor while the page is still landing
        const end = document.documentElement.scrollHeight - window.innerHeight;
        if (typeof restored.get(address) === 'number' && y >= end - 1) return;
        const here = shownPlace && shownPlace.address === address && shownPlace.page && window.scrollY === y;
        keepAt(store, placeKey(address), { y, ...(here ? rowAtPointer() : {}) });
      } catch {
        // the device's storage can't be written: the place is still the address
      }
    },
    /**
     * Put the owner back where they were on an address opened (the scroll kept on this device). It tries again at each
     * drawing until the place is there, or a few drawings after every project was first read (the screen is then as tall
     * as it gets; a shorter one keeps the browser's nearest place), as the core's restoreScroll does.
     */
    restorePlace(address) {
      startPush();
      if (shownPlace && shownPlace.page) { markLong(); placeMark(); } // the place is drawn: its rows are as tall as they get
      if (typeof document !== 'undefined' && document.documentElement && typeof window !== 'undefined') noteDrawn();
      const was = heldRowNow;
      heldRowNow = null;
      lost = null;
      if (!was || was.address !== address) keepCentre(null); // another place, or one that still lands: the pointer is in the middle
      fillLate();
      if (landing && landing.address === address) { land(); return; }
      if (was && was.address === address) {
        try {
          if (!hold(was)) lost = was;
          noteDrawn();
          seeRow();
        } catch (err) {
          if (typeof console !== 'undefined') console.error('timeline: keeping the row in place', err);
        }
        return;
      }
      const tries = restored.get(address);
      if (tries === true) {
        const { el, y } = (held && held.card) || {};
        const by = el && el.isConnected ? Math.round(el.getBoundingClientRect().top - y) : 0;
        if (by) { moveBy(by); landedY = deskY = movedY = window.scrollY; noteDrawn(); }
        return;
      }
      try {
        // a project's page, or an event on it, with no sheet over it: opened afresh, or by an address this device keeps no
        // place for, it lands; Back, the tabs and a reload bring back the place kept
        const on = shownPlace && shownPlace.address === address && shownPlace.page && !shownPlace.place.sheet && !shownPlace.place.reader;
        const key = placeKey(address);
        if (on && key === address && typeof window !== 'undefined' && typeof window.scrollBy === 'function') {
          if (!landing) landing = landingFor(address, shownPlace.place);
          tapped = null;
          drawnHere.add(address);
          if (landing) { land(); return; }
        }
        const k = keptAt(readKept(store), key);
        if (!k.y && key !== address && typeof window !== 'undefined' && typeof window.scrollTo === 'function') { window.scrollTo(0, 0); deskY = movedY = window.scrollY; }
        if (!k.y || typeof window === 'undefined' || typeof window.scrollTo !== 'function') {
          restored.set(address, true);
          return;
        }
        window.scrollTo(0, k.y);
        deskY = movedY = window.scrollY;
        float.landed();
        // a page whose list is not read yet is still a few lines: a drawing of it is no try, and no place put back
        if (short(address)) { restored.set(address, tries || 0); return; }
        const n = (tries || 0) + (ready ? 1 : 0);
        restored.set(address, Math.abs((window.scrollY || 0) - k.y) <= 1 || n > 5 ? true : n);
      } catch {
        restored.set(address, true); // nothing kept, or storage unreadable: the place opens at its top
      }
    },
    /** Forget which addresses were put back, so an address opened again restores its place again. */
    leftPlace(address) {
      restored.delete(address);
    },
    /**
     * Piece 15, round 2 (L-0070): the owner left the timeline for a core screen. Any place that is not the page leaves
     * it, so the page last shown is no longer wanted (`world.left`), as going home does: its later reads stop.
     */
    leftTimeline(world = lastWorld) {
      endPush();
      float.left();
      held = null;
      cameFrom = null;
      if (wanted && world && typeof world.left === 'function') world.left(wanted);
      wanted = noteRoom = null;
    },
  };
  return api;
}
