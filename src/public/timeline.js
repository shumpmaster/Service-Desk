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
import { keepAt, keptAt, readKept } from './lib/tl-place.js';
import { homeModel, homeNode, needsNode, bannerNodes, badgeOf, phaseOf, stripEvents } from './lib/tl-home.js';
import { entriesOfModel, questionEntries, portfolioEntries, ranked, splitWaiting, reachedMainOf } from './lib/tl-waiting.js';
import { pageModel, pageNode, pageLabelPhase, PAGE_SIZE } from './lib/tl-page.js';
import { readTimeline } from './lib/eventreader.js';
import { wordsNode, pageExtras } from './lib/tl-sheets.js';
import { bodyOfWords, openList, PULLS_MAX } from './lib/pulls.js';
import { lineMerges, mergesOf, pullsOfMerges } from './lib/pullcommits.js';
import { openedFile } from './lib/scheduler.js';
// piece 13: the bell, its sheet and the last look, kept on this device only (J14, AC50)
import { readLook, markSeen, bellModel, homeBell, bellSheetNode } from './lib/tl-bell.js';
import { centreY, installMap } from './lib/tl-map.js';
import { keptOrders, keepOrder } from './lib/tl-ahead.js';

const SVG = 'http://www.w3.org/2000/svg';

/** The timeline's stylesheet, added once, the first time a timeline place is drawn (index.html stays as it is). */
export function ensureStyles() {
  try {
    if (document.querySelector('link[href="timeline.css"]')) return;
    const link = document.createElement('link');
    link.setAttribute('rel', 'stylesheet');
    link.setAttribute('href', 'timeline.css');
    document.head.append(link);
  } catch {
    // the shell still draws, on the page's own styles
  }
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

// The line saying what could not be found stays on the place it opened until the owner moves on (AC48), across a reload
// too (AC10): it is kept on the device with the address it was said on, and goes once the owner opens any other place,
// a core screen among them.
export const SAID_KEY = 'desk-tl-said-v1';

/** A kept line, checked for shape: { words, code } with `words` a string and `code` a string or null; anything else is null (dropped, never drawn). */
export function saidLine(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.words !== 'string' || !v.words.trim()) return null;
  if (Object.keys(v).some((k) => k !== 'words' && k !== 'code')) return null;
  if (!(v.code === undefined || v.code === null || typeof v.code === 'string')) return null;
  return { words: v.words, code: typeof v.code === 'string' ? v.code : null };
}

/** Whether this opening of the page is a fresh open, not a reload (the browser's navigation entry; unknown counts as fresh). */
export function freshOpen() {
  try {
    const nav = typeof performance !== 'undefined' && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    return !(nav && nav.type === 'reload');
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

const SESSION_FILE = /^sessions\/chief-of-staff\/[^/]+\.jsonl$/;

/**
 * A project's page reads (S-025) as J1's read form for the event reader (src/lib/eventreader.js): the commits main holds
 * (each record file's adding commit naming the file it adds, AC1), the open branches with each head commit (its title
 * and time from the same GraphQL query), the record files read for the page and the ledger's versions (the desk's
 * `pageReads(name).form()`), the pull requests J12 keeps, and the session lines as read (each parsed file keeps its lines
 * as written). Returns { form, sessionsRead, branchesUnread } or null while the page holds no whole read to draw from.
 */
export function pageForm(repo, pr, snap) {
  if (!pr || !pr.drawable || typeof pr.form !== 'function') return null;
  const base = pr.form();
  const files = { ...base.files };
  const { read: sessionsRead } = sessionFiles(snap, files);
  const line = lineMerges(base.commits, base.main);
  const pulls = settleLeft(pullsOf(snap), base, line, leftUnread(pr, snap)).map((x) => ({ number: x.number, title: x.title || '', body: bodyOfWords(x.words),
    state: typeof x.state === 'string' ? x.state.toLowerCase() : null, created_at: x.createdAt || null, merged_at: x.mergedAt || null,
    merge_commit_sha: x.mergeCommit || null, head: { ref: x.head || null, ...(x.headSha ? { sha: x.headSha } : {}) }, html_url: `https://github.com/${repo}/pull/${x.number}`, ...(x.fromMerge ? { from_merge: x.fromMerge } : {}) }));
  const pullCommits = { ...base.pull_commits };
  pulls.push(...pullsOfMerges(line, pullsPast(snap), (n) => `https://github.com/${repo}/pull/${n}`));
  withMerges(line, pulls, pullCommits);
  // the files the list may name and does not read (a gate's case, a question's file): named here, read when opened (AC13)
  const known = [...(snap.tree instanceof Map ? snap.tree.keys() : [])].filter(openedFile);
  return { form: { ...base, files, known_paths: known, pulls, pull_commits: pullCommits }, sessionsRead, branchesUnread: false };
}

/**
 * What became of the pull requests that left GitHub's open list (`left`, pullsOf), by what the desk holds: merged, where
 * a commit of main names it; else closed, where main stood still as it left, whatever reached main since; else merged,
 * where a merge that names none was made at its head commit (mergesOf). A merged one rests on those commits, marked
 * reconstructed, and keeps the words read while it was open. While the read that says is still to come (`unread`) it stays as last read; once all is read and
 * nothing says, its state is no longer "open" but not recorded. One row each, never a second from the same merge commit.
 */
function settleLeft(pulls, base, line, unread) {
  if (!pulls.some((x) => x.left)) return pulls;
  const merged = mergesOf(base.commits, base.main, line, pulls);
  return pulls.map((x) => {
    if (!x.left) return x;
    const { named, byHead } = merged(x);
    const by = named.length || x.state === 'CLOSED' ? named : byHead;
    const last = by[by.length - 1];
    if (last) return { ...x, state: 'MERGED', mergedAt: last.commit.committer.date, mergeCommit: by.length === 1 ? last.sha : null, fromMerge: by.map((c) => c.sha) };
    return { ...x, state: x.state === 'CLOSED' ? x.state : unread || x.wait ? 'OPEN' : null };
  });
}
/** Whether a read that says what became of a pull request that left the open list is still to come: main's commits up to its head, and J12's at that head. */
const leftUnread = (pr, snap) => pr.head !== snap.head || !pr.lineWhole || Boolean(snap.pulls && snap.pulls.reach !== 'never' && !snap.pulls.current);

/**
 * S-020 AC1, AC2: a merged pull request's head commit and commits, from its merge commit's parents and the commits held
 * (pullcommits.js), so the event reader gives it who, session and head commit as from a read that holds them. No read.
 */
function withMerges(line, pulls, pullCommits) {
  const merges = new Map(line.map((m) => [m.merge.sha, m]));
  for (const x of pulls) {
    const m = x.merged_at ? merges.get(x.merge_commit_sha) : null;
    if (!m) continue;
    x.head = { ...x.head, sha: m.head.sha };
    pullCommits[x.number] = m.brought;
  }
}

/**
 * S-020 AC2: which merged pull requests no read gives, by number: all of them in a project whose pull requests the desk
 * never reads that way (S-001 J12: v3 projects only), and those before the oldest J12 keeps once its list is read to its
 * end and full (its newest 300). One J12 or GitHub's open list gives is never among them; while a read of them is still to
 * come, or failed before its end, none is (S-020:553: what is not read is never "not recorded").
 */
function pullsPast(snap) {
  const p = snap.pulls || {};
  const held = new Set(pullsOf(snap).map((x) => x.number));
  if (p.reach === 'never') return (n) => !held.has(n);
  const kept = Array.isArray(p.list) ? p.list : [];
  if (p.reach !== 'whole' || !kept.length || !(p.tooMany || kept.length >= PULLS_MAX)) return () => false;
  const oldest = kept.reduce((a, x) => Math.min(a, x.number), Infinity);
  return (n) => n < oldest && !held.has(n);
}

const openCache = new WeakMap();
const pullsCache = new WeakMap();
const pullsKeys = new WeakMap();
/**
 * The pull requests the timeline draws: those J12 keeps, and GitHub's open list as each poll reads it, from which an open
 * one's title and words come (S-001 J12: "An open pull request's body and title come from J1's open list on every poll"),
 * one opened since J12's last read among them. Only the parts of a body the event reader takes are held (pulls.js
 * bodyWords). Worked out once for each list read.
 */
function openPulls(pages) {
  if (!Array.isArray(pages)) return [];
  if (openCache.has(pages)) return openCache.get(pages);
  const out = openList(pages);
  openCache.set(pages, out);
  return out;
}
const leftKey = (left) => left.map((x) => `${x.number}${x.state}${x.wait ? '?' : ''}`).join(' ');
function pullsOf(snap) {
  const list = snap.pulls && Array.isArray(snap.pulls.list) ? snap.pulls.list : [];
  const hit = pullsCache.get(list);
  const left = (snap.pulls && snap.pulls.left) || [];
  if (hit && hit.pages === snap.pullPages && hit.left === leftKey(left)) return hit.out;
  const by = new Map(list.filter((x) => x && Number.isInteger(x.number)).map((x) => [x.number, x]));
  const open = new Set();
  for (const x of openPulls(snap.pullPages)) {
    open.add(x.number);
    const k = by.get(x.number);
    if (!k || !k.mergedAt) by.set(x.number, { ...k, ...x });
  }
  // one that left the open list stays, as last read, for settleLeft; what J12 reads of its end afterwards stands
  for (const x of left) {
    const k = by.get(x.number);
    if (!open.has(x.number) && (!k || (k.state === 'OPEN' && !k.mergedAt))) by.set(x.number, { ...k, ...x, left: true });
  }
  const out = [...by.values()];
  pullsCache.set(list, { pages: snap.pullPages, left: leftKey(left), out });
  return out;
}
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

/** The session lines the desk has read (J16), into `files`; `read` false while any is unread. */
function sessionFiles(snap, files = null) {
  const tree = snap.tree instanceof Map ? snap.tree : new Map();
  const records = snap.records instanceof Map ? snap.records : new Map();
  let read = true;
  const sizes = [];
  for (const path of tree.keys()) {
    if (!SESSION_FILE.test(path)) continue;
    const r = records.get(path);
    if (r && Array.isArray(r.lines)) {
      if (files) files[path] = `${r.lines.map((l) => l.raw).join('\n')}\n`;
      sizes.push(`${path}:${r.lines.length}`);
    } else read = false;
  }
  return { read, key: sizes.join(',') };
}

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
  if (pr && pr.lineWhole && pr.commits instanceof Map) {
    const hit = reachedCache.get(pr.commits);
    if (hit && hit.head === pr.head && hit.n === pr.commits.size) reached = hit.of;
    else { reached = reachedMainOf({ main: pr.head, commits: [...pr.commits.values()] }); reachedCache.set(pr.commits, { head: pr.head, n: pr.commits.size, of: reached }); }
  }
  return { filesAt, reachedMain: reached || (() => null),
    fileHistory: (path) => { const c = cards.get(path); return c && c.commits ? Object.assign([...c.commits], { more: c.more }) : null; } };
}

// The reader's answer for a page, kept per desk (S-025 AC5): the event reader runs once for each read that brings a
// change, never each minute; on a first open not until every part is read; on a later open never for the kept read,
// whose list was kept as built (AC4) and is drawn unchanged until the new read is whole, then replaced whole (AC6).
export const pageBuilds = { n: 0 };
// The kept list's form: a kept list of another form is built again from the kept reads. 2 from S-020-pull-words: a list
// of form 1 was built with no pull request's own words; 3: one of form 2 with no merged pull request's head commit.
export const BUILT_FORM = 3;
const pageReadCache = new WeakMap();

// S-025 AC5: in a browser the list is built off the main thread, in a worker (tl-build.js), so no build is one long task;
// where there is no worker (Node, or one that fails) it is built in place.
let builder;
function pageBuilder() {
  if (builder !== undefined) return builder;
  builder = null;
  try {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') return builder;
    const w = new Worker(new URL('./tl-build.js', import.meta.url), { type: 'module' });
    const jobs = new Map();
    let seq = 0;
    const fail = () => { builder = null; for (const j of jobs.values()) j.done(null); jobs.clear(); try { w.terminate(); } catch { /* gone */ } };
    w.onmessage = (e) => {
      const d = e.data || {};
      const j = jobs.get(d.id);
      if (!j) return;
      jobs.delete(d.id);
      j.done(d.ok ? d : null);
    };
    w.onerror = fail;
    w.onmessageerror = fail;
    builder = {
      build(input, done) {
        const id = ++seq;
        jobs.set(id, { done });
        try { w.postMessage({ id, input }); } catch { jobs.delete(id); fail(); done(null); }
      },
    };
  } catch {
    builder = null;
  }
  return builder;
}

/**
 * The page's list as read: { value: { events, sessions, levels, plans } or null, building (a newer read is being built,
 * the value drawn meanwhile is the earlier one) }.
 */
function readPage(desk, repo, pr, snap, nowMs) {
  if (!pr || !pr.drawable) return null;
  let byRepo = desk && typeof desk === 'object' ? pageReadCache.get(desk) : null;
  if (!byRepo && desk && typeof desk === 'object') pageReadCache.set(desk, (byRepo = new Map()));
  let hit = byRepo ? byRepo.get(repo) : null;
  // AC4: the list kept with the read is drawn as it was built
  if (!hit && pr.built && pr.built.form === BUILT_FORM && pr.built.value && typeof pr.built.key === 'string') {
    hit = { key: pr.built.key, value: pr.built.value };
    if (byRepo) byRepo.set(repo, hit);
  }
  const sessions = sessionFiles(snap);
  const key = [pr.head, pr.version, pullsKeyOf(pullsOf(snap)), (snap.pulls && snap.pulls.reach) || '', sessions.read, sessions.key,
    // a pull request that left the open list is told by the reads still to come (settleLeft)
    ...(pullsOf(snap).some((x) => x.left) ? [`left ${leftUnread(pr, snap)} ${leftKey(snap.pulls.left || [])}`] : [])].join('|');
  if (hit && (hit.key === key || !pr.done)) return { value: hit.value, building: false };
  if (hit && hit.pending === key) return { value: hit.value || null, building: true };
  // a first open, the pull requests not read yet: the list is built once they are
  if (!hit && pr.keptAt == null && pullsUnread(snap)) return null;
  const pf_ = pageForm(repo, pr, snap);
  if (!pf_) return hit ? { value: hit.value, building: false } : null;
  const plans = Object.fromEntries(Object.entries(pf_.form.files).filter(([p]) => /^docs\/projects\/[^/]+\.md$/.test(p)));
  const input = { now: isoOf(nowMs), projects: [pf_.form] };
  const keep = (value) => {
    if (byRepo) byRepo.set(repo, { key, value });
    try { if (typeof pr.setBuilt === 'function') pr.setBuilt({ form: BUILT_FORM, key, value }); } catch { /* kept for this opening only */ }
  };
  const b = hit && hit.inPlace === key ? null : pageBuilder();
  if (b && byRepo) {
    pageBuilds.n += 1;
    byRepo.set(repo, { key: hit ? hit.key : null, value: hit ? hit.value : null, pending: key });
    b.build(input, (d) => {
      const now_ = byRepo.get(repo);
      if (!now_ || now_.pending !== key) return;
      // the worker could not build it: built in place at the next drawing
      if (!d) { byRepo.set(repo, { key: now_.key, value: now_.value, inPlace: key }); if (desk && typeof desk.redraw === 'function') desk.redraw(); return; }
      keep({ events: d.events, levels: d.levels, sessions: pf_.sessionsRead ? d.sessions : null, plans });
      if (desk && typeof desk.redraw === 'function') desk.redraw();
    });
    return { value: hit ? hit.value : null, building: true };
  }
  const levels = [];
  pageBuilds.n += 1;
  const r = readTimeline(input, { levels });
  const value = { events: r.events, sessions: pf_.sessionsRead ? r.sessions : null, levels, plans };
  keep(value);
  return { value, building: false };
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
  const key = [pr.head, pr.version, pr.keptAt].join('|');
  const hit = byRepo ? byRepo.get(repo) : null;
  if (hit && hit.key === key && hit.plans === plans) return hit.files;
  const read = hit && hit.key === key ? hit.read : pr.form().files;
  const files = { ...(read && typeof read === 'object' ? read : {}), ...plans };
  if (byRepo) byRepo.set(repo, { key, plans, read, files });
  return files;
}

// a plain node, as the lib's modules build them (tl-shell.js), for what this file draws itself
const n_ = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });

// The waiting entries of each project's last good read, per desk: a read that fails keeps them, as last read (AC16:
// "a failed read never empties the waiting list"), and a project the page could not draw keeps them too.
const lastGood = new WeakMap();

/**
 * What the timeline needs of the desk's reads, at `nowMs`: { projects (the desk's own names, resolvePlace's), home
 * (tl-home.js homeModel's input) }. `built` is the page's per-project drawing (each { project, model, snap }, or
 * { project, error } where its drawing failed), `desk` the desk (its read states, its opening, and the portfolio as last
 * read). A project read successfully in this opening has its time; one whose reads fail has the time they began to fail
 * (the scheduler's `failure.since`, AC16); one not read yet is being read (AC14); one the page could not draw is
 * "Can't show this project" and keeps its last good read's entries.
 */
export function deskWorld(built, desk, nowMs) {
  const projects = [];
  const waiting = [];
  const stateOf = (name) => (desk && desk.states && desk.states.get ? desk.states.get(name) : null);
  let kept = desk && typeof desk === 'object' ? lastGood.get(desk) : null;
  if (!kept && desk && typeof desk === 'object') lastGood.set(desk, (kept = new Map()));
  kept = kept || new Map();
  // What a project's page needs of each read (tl-page.js pageModel): its events from the main line, the branches and
  // the session lines as read (J1, J16), and J15's runs at work. A part not read yet is null: the page says "Checking
  // <project>…" for it, never quiet or "no AI session here" (S-020:553, AC14).
  const pages = {};
  for (const b of built || []) {
    const repo = b.project.repo;
    const st = stateOf(b.project.name) || {};
    const snap = b.snap || {};
    const tree = snap.tree instanceof Map ? snap.tree : new Map();
    const records = snap.records instanceof Map ? snap.records : new Map();
    const pr = desk && typeof desk.pageReads === 'function' ? desk.pageReads(b.project.name) : null;
    const history = withOldestMain(snap.history instanceof Map ? snap.history : new Map(), pr);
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
      events: [], strip: null, newest: Number.isFinite(Date.parse(snap.headAt)) ? Date.parse(snap.headAt) : null,
      phase: b.model && b.project.model === 'v3' && !cantShow ? phaseOf(paths, statusOf, decisionOf) : null });
    if (failing && st.lastSuccessAt == null && keptAt != null) projects[projects.length - 1].keptAt = isoOf(keptAt);
    else if (failing && !st.failure) projects[projects.length - 1].keptAt = failedAt; // the time that read began to fail, unless entries are kept from before it
    // S-025 AC6: every part of the page's read is unread until the read is whole and its list built (a kept list drawn
    // meanwhile); AC11: Now names the as-of time of the read the list is drawn from
    const unread = { plan: true, records: true, branches: true };
    pages[repo] = { events: null, levels: [], files: {}, sessions: null, unread, listAt: pr ? isoOf(pr.at) : null, lists: true,
      runsActive: pr && Array.isArray(pr.active) ? pr.active : null, runsFailed: Boolean(pr && pr.activeFailed), more: false,
      ...pageExtras(repo, snap, pr, pullsOf(snap)) };
    // S-025 AC3: a commit-list page, branches page or compare that keeps failing shows AC16's can't-read state, once the
    // device holds a read of the project (AC9)
    if (pr && Number.isFinite(pr.failing) && (st.lastSuccessAt != null || keptAt != null)) pages[repo].failing = isoOf(pr.failing);
    try {
      const r = readPage(desk, repo, pr, snap, nowMs);
      const v = r && r.value;
      if (v) Object.assign(pages[repo], { events: v.events, levels: v.levels, sessions: v.sessions, files: pageFiles(desk, repo, pr, v.plans) });
      // AC16: the pull requests can't be read: the list is drawn all the same, and the page says so in one line
      if (v && snap.pulls && snap.pulls.failure) pages[repo].pullsFailed = isoOf(snap.pulls.failedAt) || true;
      // AC9: home's strip takes the dots of the list the device holds, as of its read
      if (v) projects[projects.length - 1].strip = { events: stripEvents(v.events), at: pages[repo].listAt };
      const whole = Boolean(pr && pr.done && v && !r.building && !pullsUnread(snap));
      Object.assign(unread, { plan: !whole, records: !whole, branches: !whole });
      // L-0097: once the page's list is read whole, home's PhaseSeries takes the phase the page's own label names, so the
      // two never disagree; until then home keeps its reading of the project's status file
      const label = whole ? pageLabelPhase({ project: repo, events: v.events, levels: v.levels, files: pages[repo].files, sessions: v.sessions }) : null;
      if (whole && !cantShow) projects[projects.length - 1].phase = label;
    } catch (err) {
      // the page stays being read for its events; the error is said, never swallowed
      if (typeof console !== 'undefined') console.error('timeline: a project page\'s events', err);
    }
    // L-0093 (B3): the list's time names only a read the drawn list holds: with no list drawn, there is none
    if (!pages[repo].events) pages[repo].listAt = null;
    if (st.lastSuccessAt == null && !failing) continue;
    if (failing || cantShow) {
      const k = kept.get(repo);
      // the kept entries are as of the read they came from, not the newest read (which may be the one not drawn)
      if (k) { waiting.push(...k.entries); projects[projects.length - 1].keptAt = isoOf(k.at); }
      continue;
    }
    // S-023: every due time from a record the page holds (the deployments the page has read among them); an entry
    // whose record is not read yet leaves its project being read (AC3), and the entries kept stay those of the last
    // read that dated them all
    const dp = desk && typeof desk.deploymentsOf === 'function' ? desk.deploymentsOf(b.project.name) : snap;
    const ctx = { records, history, tree, runs: runsOf(snap.checkPages), deployments: dp.deployments, deploymentStatuses: dp.deploymentStatuses, deploymentsMore: dp.more, ...cardRecords(snap.cards, pr) };
    const { dated, needs } = splitWaiting([...entriesOfModel(repo, b.model, { ...ctx, deploys: true }), ...questionEntries(repo, paths, ctx)]);
    if (needs.length) { projects[projects.length - 1].unfinished = true; continue; }
    kept.set(repo, { entries: dated, at: st.lastSuccessAt });
    waiting.push(...dated);
  }
  const pf = desk && typeof desk.portfolio === 'function' ? desk.portfolio() : null;
  if (pf && pf.repo) {
    const pfFailing = Boolean(pf.failure && pf.failure.reason !== 'pending');
    projects.push({ project: pf.repo, url: `https://github.com/${pf.repo}`,
      read: { ok: isoOf(pf.lastSuccessAt), failed: pfFailing ? isoOf(pf.failure.since) : null, failing: pfFailing },
      events: [], strip: null, newest: Number.isFinite(Date.parse(pf.headAt)) ? Date.parse(pf.headAt) : null, phase: null });
    // the portfolio's page keeps no list of events: the bell says so plainly, by this flag (lists: false), never by a
    // missing list time
    pages[pf.repo] = { events: null, levels: [], files: {}, sessions: [], runsActive: null, lists: false };
    const paths = pf.tree instanceof Map ? [...pf.tree.keys()] : Array.isArray(pf.tree) ? pf.tree.map((x) => (x && x.path) || x) : [];
    if (pfFailing) {
      const k = kept.get(pf.repo);
      if (k) { waiting.push(...k.entries); projects[projects.length - 1].keptAt = isoOf(k.at); }
    } else if (pf.lastSuccessAt != null) {
      const pfHistory = pf.history instanceof Map ? pf.history : new Map();
      const { dated, needs } = splitWaiting([...portfolioEntries(pf.repo, paths, { history: pfHistory }), ...questionEntries(pf.repo, paths, { history: pfHistory })]);
      if (needs.length) projects[projects.length - 1].unfinished = true;
      else {
        kept.set(pf.repo, { entries: dated, at: pf.lastSuccessAt });
        waiting.push(...dated);
      }
    }
  }
  // AC11: the owner asked for earlier events than the main line read holds: the desk reads its next page (by repo)
  const names = new Map((built || []).map((b) => [b.project.repo, b.project.name]));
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
  return { projects: projects.map((p) => p.project), pages, earlier, shown, left, opened,
    home: { now: isoOf(nowMs), openedAt: isoOf(desk && desk.openedAt), projects, waiting: ranked(waiting), feed: null } };
}

/**
 * A project's page model (tl-page.js) from what the desk knows: the page's reads (`world.pages`), home's read state and
 * J4's rows for the project, and the owner's folds and pages in this opening.
 */
export function pageOf(pl, world, home, view, opener = null) {
  const hp = home.projects.find((p) => p.project === pl.project) || {};
  const pg = (world && world.pages && world.pages[pl.project]) || { events: null, runsActive: null };
  return pageModel({ now: home.now, project: pl.project, url: hp.url, events: pg.events, levels: pg.levels, files: pg.files, sessions: pg.sessions,
    runsActive: pg.runsActive, runsFailed: pg.runsFailed === true, more: pg.more === true, unreadParts: pg.unread || null,
    // S-025 AC3: the page's own reads failing past their third try: AC16's can't-read state, as of the read it shows (AC11;
    // L-0093: the list's read, never the desk's, so `page` marks it)
    read: pg.failing && hp.state !== 'cant' ? { ok: hp.ok ?? null, failed: pg.failing, failing: true, page: true } : { ok: hp.ok ?? null, failed: hp.failed ?? null, failing: hp.state === 'cant' },
    listAt: pg.listAt || null, pullsFailed: pg.pullsFailed || null,
    // a page that keeps no list (the portfolio): what home's read holds of it, its last move (M7 audit B2)
    lists: pg.lists !== false, lastMoved: pg.lists === false && hp.newest != null ? hp.newest : null,
    reader: pl.reader, opened: pg.opened || null, runName: pg.runName, pullHead: pg.pullHead, pullChecks: pg.pullChecks, version: pg.version,
    opener: opener && opener.from ? { href: opener.from, label: opener.label } : null,
    unfinished: hp.state === 'checking', cantShow: hp.state === 'error', keptAt: hp.keptAt || (pg.failing ? pg.listAt : undefined),
    waiting: home.rows.filter((e) => e.project === pl.project), status: home.status,
    projects: home.projects.map((p) => ({ project: p.project, name: p.name, count: p.waiting.length })),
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
  const restored = new Map(); // address -> tries, while its place is being put back; true once it is
  let ready = false; // every project has been read once (home's content is drawn as tall as it gets)
  // A project's page as the owner left it in this opening (AC11): the folds opened, the pages of earlier events loaded,
  // and how far back an opened fold needs the list to reach. Not kept on the device: a new opening starts at the newest page.
  const pageViews = new Map();
  const pageView = (repo) => {
    if (!pageViews.has(repo)) pageViews.set(repo, { open: new Set(), closed: new Set(), pages: 1, reach: null });
    return pageViews.get(repo);
  };
  let lastWorld = null;
  let loadingEarlier = false;
  /** Draws the place shown again at once (a fold opened, a page loaded), keeping `anchor` where it was on the screen. */
  const redrawHere = (anchorKey, refocus) => {
    try {
      if (!lastWorld || typeof document === 'undefined') return;
      const old = document.querySelector('section.tl');
      if (!old) return;
      const find = (k) => (k ? document.querySelector(`[data-row="${CSS.escape(k)}"]`) : null);
      const before = find(anchorKey);
      const top = before ? before.getBoundingClientRect().top : null;
      // view's node is already an element (Design 1): it replaces the place as it is
      old.replaceWith(api.view(location.hash, lastWorld).node);
      const after = find(anchorKey);
      if (after && top != null) window.scrollBy(0, after.getBoundingClientRect().top - top);
      // the control the owner pressed is drawn anew: focus goes back to it, else to the row it kept in place, never
      // to the page's body (keyboard and screen-reader users keep their place)
      if (refocus) {
        const to = document.querySelector(refocus) || after;
        if (to && typeof to.focus === 'function') {
          if (!/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(String(to.tagName).toUpperCase()) && !to.hasAttribute('tabindex')) to.setAttribute('tabindex', '-1');
          to.focus({ preventScroll: true });
        }
      }
    } catch (err) {
      // the next drawing of the page shows it; the failure is said, never swallowed
      if (typeof console !== 'undefined') console.error('timeline: redrawing the place', err);
    }
  };
  const projectShown = () => {
    const el = typeof document !== 'undefined' ? document.querySelector('[data-k="tl-page"]') : null;
    return el ? el.getAttribute('data-project') : null;
  };
  const loadEarlier = (pressed = false) => {
    const repo = projectShown();
    if (!repo || loadingEarlier) return;
    loadingEarlier = true;
    const first = document.querySelector('.tl-list [data-event]');
    const anchor = first ? first.getAttribute('data-row') : null;
    const v = pageView(repo);
    // the rows hidden before the window are drawn first; once none is, the desk reads the main line's next page. Each
    // tap shows more rows than the page shows now (Design B3): the window grows past the rows drawn, whatever an open
    // fold's reach had already drawn.
    const btn = document.querySelector('[data-earlier]');
    const hiddenNow = Boolean(btn && btn.getAttribute('data-hidden') === 'yes');
    const shown = btn ? Number(btn.getAttribute('data-shown')) : NaN;
    v.pages = Math.max(v.pages + 1, Number.isFinite(shown) ? Math.floor(shown / PAGE_SIZE) + 1 : 0);
    const refocus = pressed || (btn && typeof btn.contains === 'function' && btn.contains(document.activeElement)) ? '[data-earlier]' : null;
    // only this read clears its own flag: another redraw (a fold opened while it reads) does not start a second read
    if (hiddenNow || !lastWorld || typeof lastWorld.earlier !== 'function') {
      loadingEarlier = false;
      redrawHere(anchor, refocus);
      return;
    }
    Promise.resolve(lastWorld.earlier(repo)).catch((err) => {
      if (typeof console !== 'undefined') console.error('timeline: reading earlier events', err);
    }).finally(() => {
      loadingEarlier = false;
      redrawHere(anchor, refocus);
    });
  };
  /** FixedCentre: the smallest row the centre line crosses takes the light wash. */
  const markCentre = () => {
    const list = document.querySelector('.tl-list');
    if (!list) return;
    const y = centreY(window, document); // between the floating band and the tab bar (FixedCentre; piece 11)
    let best = null;
    for (const el of list.querySelectorAll('[data-row]')) {
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom >= y && (!best || r.height < best.h)) best = { el, h: r.height };
    }
    for (const el of list.querySelectorAll('.is-centre')) if (!best || el !== best.el) el.classList.remove('is-centre');
    if (best) best.el.classList.add('is-centre');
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
      document.addEventListener('click', (e) => {
        const seen = e.target && e.target.closest ? e.target.closest('[data-seen]') : null;
        if (seen) {
          const r = markSeen(store, new Date().toISOString(), lastBell ? lastBell.seen : [], look.looks);
          look = { looks: r.looks, writable: r.kept, cantKeep: !r.kept };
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
        // RoundButton: Now brings the list's Now line (or the line it ends with while it is read) to the centre (FixedCentre)
        const now = e.target && e.target.closest && e.target.closest('[data-tonow]') ? document.querySelector('[data-row="now"], [data-row="checking"]') : null;
        if (now) window.scrollBy(0, now.getBoundingClientRect().top - centreY(window, document));
        // TopPills: the phase pill's menu goes to a phase's row, at the centre (FixedCentre)
        const g = e.target && e.target.closest ? e.target.closest('[data-goto]') : null;
        const to = g ? document.getElementById(g.getAttribute('data-goto')) : null;
        if (to) {
          const menu = g.closest('details');
          if (menu) menu.open = false;
          window.scrollBy(0, to.getBoundingClientRect().top - window.innerHeight / 2);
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
        const href = close.getAttribute('href');
        if (href && typeof location !== 'undefined') location.hash = href.replace(/^#/, '');
      });
      // AC11: opening a fold draws its rows, and loads the earlier page its newest events need; closing it folds them
      document.addEventListener('toggle', (e) => {
        const d = e.target;
        const key = d && d.getAttribute ? d.getAttribute('data-fold') : null;
        if (!key) return;
        const [repo, num] = [key.slice(0, key.lastIndexOf(' ')), key.slice(key.lastIndexOf(' ') + 1)];
        const v = pageView(repo);
        // a fold the page opened itself (the newest event's): drawn open, it is not the owner's tap, and it sets no
        // reach (Design B3); closed by the owner, it stays closed
        const auto = d.getAttribute('data-auto') === 'yes';
        const was = auto ? !v.closed.has(num) : v.open.has(num);
        if (was === d.open) return;
        if (auto) {
          if (d.open) v.closed.delete(num);
          else v.closed.add(num);
        } else if (d.open) v.open.add(num);
        else v.open.delete(num);
        const reach = Number(d.getAttribute('data-reach'));
        if (!auto && d.open && Number.isFinite(reach) && (v.reach == null || reach < v.reach)) v.reach = reach;
        redrawHere(num);
      }, true);
      // AC11: scrolling up past the earliest event shown loads the page before it; FixedCentre marks the row at the centre
      let lastY = window.scrollY || 0;
      window.addEventListener('scroll', () => {
        const y = window.scrollY || 0;
        const up = y < lastY;
        lastY = y;
        const btn = document.querySelector('[data-earlier]');
        if (up && btn && btn.getBoundingClientRect().bottom > 0 && btn.getBoundingClientRect().top < window.innerHeight / 3) loadEarlier();
        markCentre();
      }, { passive: true });
      // piece 11: the map card's window, pan, arrow and taps (src/lib/tl-map.js), kept in this opening's page view
      installMap({ doc: document, win: window, viewOf: pageView, redraw: redrawHere });
    }
  } catch {
    // no page: nothing to listen to
  }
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
      const r = resolvePlace(hash, world);
      if (r.notFoundParts) {
        Object.assign(said, { address: r.address, line: r.notFoundParts });
        saveSaid();
      } else if (said.address !== r.address) api.forgetSaid();
      const notFound = said.address === r.address ? said.line : null;
      ensureStyles();
      const home = homeModel(world && world.home ? world.home : { now: null, projects: [], waiting: [] });
      // every project's read has finished once, read or refused (S-025 AC9 keeps a never-read project "Checking" while its
      // reads fail, so the screen is as tall as it gets once each read has answered)
      const wp = world && world.home && Array.isArray(world.home.projects) ? world.home.projects : [];
      ready = home.projects.length > 0 && (home.checking.length === 0 || (wp.length > 0 && wp.every((p) => p && p.read && (p.read.ok || p.read.tried))));
      lastWorld = world;
      const desk = { banners: bannerNodes(home.status), badge: badgeOf(home) };
      const opened = came && came.to === r.address ? came : null;
      // the bell (AC50, J14, L-0094): what is new since each project's last look, in each project whose list the desk holds
      // (its page's reads, kept on the device from an earlier open, with that list's age, or read this opening); the others
      // are named as not counted yet, and nothing is read for them; a page that keeps no list at all (the portfolio's, marked
      // lists: false where deskWorld builds it) is said to be so, since opening it counts nothing
      const pg = (p) => (world && world.pages && world.pages[p.project]) || {};
      const opens = Date.parse((world && world.home && world.home.openedAt) || '');
      const bell = lastBell = bellModel({ now: home.now, looks: look.looks, cantKeep: look.cantKeep, projects: home.projects.map((p) => ({ project: p.project, newest: p.newest,
        events: Array.isArray(pg(p).events) ? pg(p).events : null, listAt: pg(p).listAt || null, lists: pg(p).lists !== false, kept: Boolean(pg(p).listAt) && Date.parse(pg(p).listAt) < opens })) });
      home.bell = homeBell(bell);
      // BellSheet's entries cut at two lines with a fade, where they run longer (the library's BellSheet)
      if (r.place.screen === 'bell' && typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => { for (const b of document.querySelectorAll('.tl-blrows .t b')) b.classList.toggle('cut', b.scrollHeight > b.clientHeight + 1); });
      }
      if (r.place.screen === 'project' && world && typeof world.opened === 'function') world.opened(r.place.project, r.place.reader || null);
      const page = r.place.screen === 'project' ? pageOf(r.place, world, home, pageView(r.place.project), opened) : null;
      if (page) page.bell = bell;
      if (page && page.noList) desk.noList = true;
      if (page && world && typeof world.shown === 'function') world.shown(r.place.project);
      // piece 15: the page the owner left (home, Needs you, More or another project; the bell and the Words sheet are
      // drawn over it, so they leave nothing) is no longer wanted; a core screen leaves it too (leftTimeline)
      const leaving = wanted && (page ? wanted !== r.place.project : ['home', 'needs', 'more'].includes(r.place.screen));
      if (leaving && world && typeof world.left === 'function') world.left(wanted);
      if (page) wanted = r.place.project;
      else if (leaving) wanted = null;
      const tree = shellTree({ place: r.place, notFound, desk }, { home: (pl, banners) => homeNode(home, banners),
        // Needs you (AC18, AC20, AC54): the rows and count of home's own model, never a second list
        needs: (pl, banners) => needsNode(home, banners),
        project: page ? (pl, banners) => pageNode(page, banners) : undefined,
        // the Words sheet (Glossary, AC53), over the frame: it returns where it was opened from (home, where its ? is,
        // when opened by its address), with the dotted word it was opened on lit and scrolled to, once
        words: (pl, banners) => [banners, wordsNode({ closeHref: opened && opened.from !== r.address ? opened.from : '#/t/', entry: opened ? opened.entry : null })],
        // BellSheet over the place it was opened from (home or a project's page), never over an empty frame: opened by
        // its address alone it is drawn over home, where its close mark returns (piece 15)
        bell: (pl, banners) => [behindBell(opened, r, world, home, bell, banners), bellSheetNode(bell, { closeHref: opened && opened.from !== r.address ? opened.from : '#/t/' })] });
      if (opened && opened.entry && !opened.lit && typeof requestAnimationFrame === 'function') {
        opened.lit = true;
        requestAnimationFrame(() => { const h = document.querySelector('[data-k="tl-words-hit"]'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'center' }); });
      }
      return { ...r, notFound, home, page, node: domOf(tree) };
    },
    /** Keep where the owner was on this place (its scroll, `y`), on this device only (AC10). */
    keepPlace(address, y) {
      try {
        // while the place is being put back on a page not yet as long as it was, the scroll is the page's end, not the
        // owner's: keeping it would lose the place before the page is long enough to hold it
        const end = document.documentElement.scrollHeight - window.innerHeight;
        if (typeof restored.get(address) === 'number' && y >= end - 1) return;
        keepAt(store, address, { y });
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
      const tries = restored.get(address);
      if (tries === true) return;
      try {
        const k = keptAt(readKept(store), address);
        if (!k.y || typeof window === 'undefined' || typeof window.scrollTo !== 'function') {
          restored.set(address, true);
          return;
        }
        window.scrollTo(0, k.y);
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
      if (wanted && world && typeof world.left === 'function') world.left(wanted);
      wanted = null;
    },
  };
  return api;
}
