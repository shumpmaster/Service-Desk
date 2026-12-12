// The timeline's screens on the page (S-020, M7): the shell for every place under `#/t/` (J13, AC48, AC10, AC17).
// The page's address parser (sandbox.js parseRoute) sends a first part `t` here before its fallback; every core
// address is the core screens' as before. This module draws the shell from src/lib/tl-shell.js's tree, opens the
// address against what the desk knows (src/lib/tl-address.js resolvePlace), and keeps the place on the device
// (src/lib/tl-place.js). From S-020's piece D it draws home (src/lib/tl-home.js) from what the desk has read, with J4's
// list as home needs it (src/lib/tl-waiting.js), and the Late banner on every page. The other screens inside the frame
// come in M7's later pieces; until then their frames are empty.

import { resolvePlace, isTimelineAddress } from './lib/tl-address.js';
import { shellTree } from './lib/tl-shell.js';
import { keepAt, keptAt, readKept } from './lib/tl-place.js';
import { homeModel, homeNode, bannerNodes, badgeOf, phaseOf } from './lib/tl-home.js';
import { entriesOfModel, questionEntries, portfolioEntries, ranked, splitWaiting } from './lib/tl-waiting.js';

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
  for (const b of built || []) {
    const repo = b.project.repo;
    const st = stateOf(b.project.name) || {};
    const snap = b.snap || {};
    const tree = snap.tree instanceof Map ? snap.tree : new Map();
    const records = snap.records instanceof Map ? snap.records : new Map();
    const history = snap.history instanceof Map ? snap.history : new Map();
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
    const ctx = { records, history, tree, runs: runsOf(snap.checkPages), deployments: snap.deployments, deploymentStatuses: snap.deploymentStatuses };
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
  return { projects: projects.map((p) => p.project),
    home: { now: isoOf(nowMs), openedAt: isoOf(desk && desk.openedAt), projects, waiting: ranked(waiting), feed: null } };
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
  try {
    // Try again on a project the desk can't read (AC16): the page opens again, so every project is read now.
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('click', (e) => {
        const b = e.target && e.target.closest ? e.target.closest('[data-again]') : null;
        if (b && typeof location !== 'undefined') location.reload();
      });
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
      const desk = { banners: bannerNodes(home.status), badge: badgeOf(home) };
      const tree = shellTree({ place: r.place, notFound, desk }, { home: (pl, banners) => homeNode(home, banners) });
      return { ...r, notFound, home, node: domOf(tree) };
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
