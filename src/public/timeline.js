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
import { homeModel, homeNode, bannerNodes, badgeOf, phaseOf } from './lib/tl-home.js';
import { entriesOfModel, questionEntries, portfolioEntries, ranked, splitWaiting } from './lib/tl-waiting.js';
import { pageModel, pageNode, PAGE_SIZE } from './lib/tl-page.js';
import { readTimeline } from './lib/eventreader.js';
import { commitIndex } from './lib/eventbase.js';
import { wordsNode, pageExtras } from './lib/tl-sheets.js';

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
 * A project's page reads (Reviewer B2) as J1's read form for the event reader (src/lib/eventreader.js): the main line's
 * commits at the head as read so far (newest first, as far as the page shows), the open branches with each head commit
 * (its title and time from the same GraphQL query), the pull requests J12 keeps, the record files read for the page
 * (round 3: the plans, the specs' headers, the cards, rulings, logs and verdict files), and the session lines as read
 * (each parsed file keeps its lines as written). Returns { form, sessionsRead, branchesUnread } or null while the main
 * line's newest page is unread. `branchesUnread` is true while the branches are unread, or any branch's head is one the
 * read cannot yet place (older than the main line read, which reaches further back): an unread part, never a row.
 */
export function pageForm(repo, pr, snap) {
  if (!pr || !Array.isArray(pr.mainLine) || !pr.head) return null;
  const tree = snap.tree instanceof Map ? snap.tree : new Map();
  const records = snap.records instanceof Map ? snap.records : new Map();
  const files = { ...(pr.files && typeof pr.files === 'object' ? pr.files : {}) };
  let sessionsRead = true;
  for (const path of tree.keys()) {
    if (!SESSION_FILE.test(path)) continue;
    const r = records.get(path);
    if (r && Array.isArray(r.lines)) files[path] = `${r.lines.map((l) => l.raw).join('\n')}\n`;
    else sessionsRead = false;
  }
  const { branches, unplaced } = openBranches(pr);
  const kept = snap.pulls && Array.isArray(snap.pulls.list) ? snap.pulls.list : [];
  const pulls = kept.filter((x) => x && Number.isInteger(x.number)).map((x) => ({ number: x.number, title: x.title || '', body: '',
    state: typeof x.state === 'string' ? x.state.toLowerCase() : null, created_at: x.createdAt || null, merged_at: x.mergedAt || null,
    merge_commit_sha: x.mergeCommit || null, head: { ref: x.head || null }, html_url: `https://github.com/${repo}/pull/${x.number}` }));
  const branch_commits = Object.fromEntries(branches.map((b) => [b.name, [b.commit]]));
  return { form: { project: repo, main: pr.head, commits: pr.mainLine, branches, branch_commits, pulls, pull_commits: {}, files, runs: [] },
    sessionsRead, branchesUnread: !pr.branches || pr.branches.more === true || unplaced > 0 };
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
 * Reviewer N4): `oldestMain` true only where the read shows it there.
 */
export function withOldestMain(history, form) {
  if (!(history instanceof Map) || !form) return history;
  const line = new Set(commitIndex(form).mainLine.map((c) => c.sha));
  const out = new Map();
  for (const [path, h] of history) out.set(path, h && h.oldestSha && line.has(h.oldestSha) ? { ...h, oldestMain: true } : h);
  return out;
}

// The reader's answer for a page, kept per desk until its reads change (or the minute does: AC8's stalls read `now`), so
// a redraw (a tap, a scroll) does not read every record file again.
const pageReadCache = new WeakMap();
function readPage(desk, repo, pf_, pr, nowMs, unreadAny = false) {
  const sessionsKey = Object.keys(pf_.form.files).filter((k) => SESSION_FILE.test(k)).map((k) => pf_.form.files[k].length).join(',');
  const pullsKey = pf_.form.pulls.map((x) => `${x.number}:${x.state}:${x.merged_at}`).join(',');
  const key = [pr.version, pullsKey, pf_.sessionsRead, sessionsKey, Math.floor(nowMs / 60000)].join('|');
  let byRepo = desk && typeof desk === 'object' ? pageReadCache.get(desk) : null;
  if (!byRepo && desk && typeof desk === 'object') pageReadCache.set(desk, (byRepo = new Map()));
  const hit = byRepo && pr.version != null ? byRepo.get(repo) : null;
  if (hit && hit.key === key) return hit.value;
  // while a part is still being read the page says "Checking" for it, and its reads change at every call: the list is
  // read again at most every READ_AGAIN_MS of the page's own time then, so a long first read does not hold the page
  const wall = Date.now();
  if (hit && hit.reading && unreadAny && wall - hit.wall < READ_AGAIN_MS) return hit.value;
  const levels = [];
  const r = readTimeline({ now: isoOf(nowMs), projects: [pf_.form] }, { levels });
  const value = { events: r.events, sessions: r.sessions, levels };
  if (byRepo) byRepo.set(repo, { key, value, reading: unreadAny, wall });
  return value;
}
const READ_AGAIN_MS = 10_000;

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
    const pf_ = pageForm(repo, pr, snap);
    const history = withOldestMain(snap.history instanceof Map ? snap.history : new Map(), pf_ && pf_.form);
    const paths = [...tree.keys()];
    const statusOf = (path) => { const r = records.get(path); return r && r.ok ? r.fields : null; };
    const decisionOf = (path) => { const r = records.get(path); return r && typeof r.verdict === 'string' ? r.verdict : null; };
    const failing = Boolean(st.failure);
    const cantShow = Boolean(b.error) || !b.model;
    projects.push({ project: repo, url: `https://github.com/${repo}`,
      read: { ok: isoOf(st.lastSuccessAt), failed: failing ? isoOf(st.failure.since) : null, failing },
      cantShow: cantShow && (st.lastSuccessAt != null || failing),
      events: [], newest: Number.isFinite(Date.parse(snap.headAt)) ? Date.parse(snap.headAt) : null,
      phase: b.project.model === 'v3' && !cantShow ? phaseOf(paths, statusOf, decisionOf) : null });
    // round 3: the parts of the page still unread (Reviewer B3, Design B1, B2): the plans and spec headers, the record
    // files, the branches. Each leaves the page "Checking <project>…" for it, never "No phases" or "None…".
    const unread = { plan: !pr || pr.planUnread == null || pr.planUnread > 0, records: !pr || pr.filesUnread == null || pr.filesUnread > 0,
      branches: !pf_ || pf_.branchesUnread };
    pages[repo] = { events: null, levels: [], files: (pr && pr.files) || {}, sessions: null, unread,
      runsActive: pr && Array.isArray(pr.active) ? pr.active : null, runsFailed: Boolean(pr && pr.activeFailed),
      more: Boolean(pf_ && pr.more), ...pageExtras(repo, snap, pr) };
    if (pf_) {
      try {
        const r = readPage(desk, repo, pf_, pr, nowMs, unread.plan || unread.records || unread.branches);
        Object.assign(pages[repo], { events: r.events, levels: r.levels, sessions: pf_.sessionsRead ? r.sessions : null });
      } catch (err) {
        // the page stays being read for its events; the error is said, never swallowed
        if (typeof console !== 'undefined') console.error('timeline: a project page\'s events', err);
      }
    }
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
    const ctx = { records, history, tree, runs: runsOf(snap.checkPages), deployments: dp.deployments, deploymentStatuses: dp.deploymentStatuses, deploymentsMore: dp.more };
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
      events: [], newest: Number.isFinite(Date.parse(pf.headAt)) ? Date.parse(pf.headAt) : null, phase: null });
    pages[pf.repo] = { events: null, levels: [], files: {}, sessions: [], runsActive: null };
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
  return { projects: projects.map((p) => p.project), pages, earlier, shown,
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
    runsActive: pg.runsActive, runsFailed: pg.runsFailed === true, more: pg.more === true, unreadParts: pg.unread || null, read: { ok: hp.ok ?? null, failed: hp.failed ?? null, failing: hp.state === 'cant' },
    reader: pl.reader, runName: pg.runName, pullHead: pg.pullHead, pullChecks: pg.pullChecks, version: pg.version,
    opener: opener && opener.from ? { href: opener.from, label: opener.label } : null,
    unfinished: hp.state === 'checking', cantShow: hp.state === 'error', keptAt: hp.keptAt,
    waiting: home.rows.filter((e) => e.project === pl.project), status: home.status,
    projects: home.projects.map((p) => ({ project: p.project, name: p.name, count: p.waiting.length })),
    view, event: pl.event, sheet: pl.sheet });
}

/** Whether the page shows a timeline place for this address. */
export const isTimeline = isTimelineAddress;

/**
 * The timeline on one opening of the page, over the device's store (src/lib/store.js): what it holds lasts as long as
 * the page, so each opening starts from what the device kept. Returns { view, forgetSaid, keepPlace, restorePlace,
 * leftPlace }.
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
  const redrawHere = (anchorKey) => {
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
    } catch (err) {
      // the next drawing of the page shows it; the failure is said, never swallowed
      if (typeof console !== 'undefined') console.error('timeline: redrawing the place', err);
    } finally {
      loadingEarlier = false;
    }
  };
  const projectShown = () => {
    const el = typeof document !== 'undefined' ? document.querySelector('[data-k="tl-page"]') : null;
    return el ? el.getAttribute('data-project') : null;
  };
  const loadEarlier = () => {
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
    if (hiddenNow || !lastWorld || typeof lastWorld.earlier !== 'function') {
      redrawHere(anchor);
      return;
    }
    Promise.resolve(lastWorld.earlier(repo)).catch((err) => {
      if (typeof console !== 'undefined') console.error('timeline: reading earlier events', err);
    }).finally(() => redrawHere(anchor));
  };
  /** FixedCentre: the smallest row the centre line crosses takes the light wash. */
  const markCentre = () => {
    const list = document.querySelector('.tl-list');
    if (!list) return;
    const y = window.innerHeight / 2;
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
  try {
    // Try again on a project the desk can't read (AC16): the page opens again, so every project is read now.
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('click', (e) => {
        const o = e.target && e.target.closest ? ['a[data-words-entry]', 'a.tl-qbtn', 'a[data-from]'].map((q) => e.target.closest(q)).find(Boolean) : null;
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
        if (e.target && e.target.closest && e.target.closest('[data-earlier]')) loadEarlier();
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
    }
  } catch {
    // no page: nothing to listen to
  }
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
      ready = home.projects.length > 0 && home.checking.length === 0;
      lastWorld = world;
      const desk = { banners: bannerNodes(home.status), badge: badgeOf(home) };
      const opened = came && came.to === r.address ? came : null;
      const page = r.place.screen === 'project' ? pageOf(r.place, world, home, pageView(r.place.project), opened) : null;
      if (page && world && typeof world.shown === 'function') world.shown(r.place.project);
      const tree = shellTree({ place: r.place, notFound, desk }, { home: (pl, banners) => homeNode(home, banners),
        project: page ? (pl, banners) => pageNode(page, banners) : undefined,
        // the Words sheet (Glossary, AC53), over the frame: it returns where it was opened from (home, where its ? is,
        // when opened by its address), with the dotted word it was opened on lit and scrolled to, once
        words: (pl, banners) => [banners, wordsNode({ closeHref: opened && opened.from !== r.address ? opened.from : '#/t/', entry: opened ? opened.entry : null })] });
      if (opened && opened.entry && !opened.lit && typeof requestAnimationFrame === 'function') {
        opened.lit = true;
        requestAnimationFrame(() => { const h = document.querySelector('[data-k="tl-words-hit"]'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'center' }); });
      }
      return { ...r, notFound, home, page, node: domOf(tree) };
    },
    /** Keep where the owner is on this place (its scroll), on this device only (AC10). */
    keepPlace(address) {
      try {
        keepAt(store, address, { y: typeof window !== 'undefined' ? window.scrollY || 0 : 0 });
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
  };
  return api;
}
