// The real desk (createDesk) over a made-up GitHub, and what the timeline draws from it (deskWorld, pageOf, pageNode,
// homeNode): the live path, never the checks' adapter. A made-up repository is a list of commits, a tree and what
// GitHub answers about them; every request the desk makes of it is noted, one line each, as GitHub counts them.
import { createHash } from 'node:crypto';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { pageNode } from '../../src/lib/tl-page.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { deskWorld, pageOf } from '../../src/public/timeline.js';
import { answerOf } from './j12-fixture.mjs';
import { CONFIG, fakeClock, treeJson } from './helpers.mjs';

export const shaOf = (t) => createHash('sha1').update(String(t)).digest('hex');
export const projectOf = (name) => CONFIG.projects.find((p) => p.name === name);

/** A made-up commit: `name` gives its sha; `parents` are names; `by` its author's name, `at` its time. */
export const commit = (name, parents, { message = name, by = 'builder', at = '2026-12-01T10:00:00Z' } = {}) => ({ sha: shaOf(name), parents: parents.map((x) => ({ sha: shaOf(x) })),
  commit: { message, author: { name: by, date: at }, committer: { date: at } } });

/** A pull request as J12's query gives it. */
export const pullNode = (n, { title = `Pull request ${n}`, body = '', merge = null, created = '2026-12-01T09:00:00Z', merged = merge ? '2026-12-01T12:00:00Z' : null, head = `build/builder/p${n}` } = {}) => ({ number: n, title, body,
  state: merged ? 'MERGED' : 'OPEN', createdAt: created, mergedAt: merged, closedAt: merged, headRefName: head,
  mergeCommit: merge ? { oid: shaOf(merge), message: title, author: { name: 'shumpmaster' } } : null, changedFiles: 1, files: { nodes: [] }, commits: { nodes: [] } });

/**
 * A desk on `repos`: { <project name>: { commits (newest first), files: { path: text }, histories: { path: [commits,
 * newest first] }, pulls: (after) => J12 nodes (or 'fails'), open: () => [], fails: (item) => bool, down: () => bool } }.
 */
export function liveDesk(repos, { start = '2026-12-10T18:00:00Z', local = new Map(), pageStore = memoryPageStore({}), small = null } = {}) {
  const clock = fakeClock(Date.parse(start));
  const asked = []; // one line a request, as "<project> <kind> <what>"
  const texts = new Map();
  const treeOf = (r) => Object.fromEntries(Object.entries(r.files || {}).map(([p, t]) => { const s = shaOf(`blob ${t}`); texts.set(s, t); return [p, { sha: s, size: t.length }]; }));
  const historyOf = (r, path, sha) => {
    const own = (r.histories || {})[path];
    if (!own) return r.commits.slice(-1);
    // from `sha` back: what that commit reaches
    const by = new Map(r.commits.map((c) => [c.sha, c]));
    const seen = new Set();
    const stack = [sha || r.commits[0].sha];
    while (stack.length) { const x = stack.pop(); if (seen.has(x) || !by.has(x)) continue; seen.add(x); for (const y of by.get(x).parents) stack.push(y.sha); }
    return own.filter((c) => seen.has(c.sha));
  };
  const call = async (path, body) => {
    const r = repos[body.project];
    const note = (k, what = '') => asked.push(`${body.project} ${k} ${what}`.trim());
    const ok = (json) => ({ ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(), ...json } });
    if (r.down && r.down()) return { ok: false, status: 502, reason: 'cloudflare' };
    const HEAD = r.commits[0];
    const tree = treeOf(r);
    if (path === '/api/poll') {
      note('poll');
      const none = '{"workflow_runs":[]}';
      const same = body.head && body.head === HEAD.sha;
      return ok({ head: same ? null : { sha: HEAD.sha, treeSha: shaOf(JSON.stringify(tree)), committedAt: HEAD.commit.committer.date }, etags: {}, pulls: [JSON.stringify(r.open ? r.open() : [])], pullUrls: ['u'], pullNext: [false],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: same ? null : treeJson(tree), ...(body.active ? { active: { runs: { queued: none, in_progress: none, waiting: none }, etags: {} } } : {}) });
    }
    const out = { history: {}, compare: {}, blobs: {} };
    for (const s of body.blobs || []) { note('blob', s); out.blobs[s] = texts.has(s) && !(r.fails && r.fails({ k: 'deskBlob', sha: s })) ? texts.get(s) : null; }
    for (const p of body.history || []) { note('history', p); out.history[p] = [JSON.stringify(historyOf(r, p))]; }
    if (body.pulls) {
      note('pulls', body.pulls.after || 'first');
      const list = r.pulls ? r.pulls(body.pulls.after) : [];
      out.pulls = list === 'fails' ? null : answerOf(list, { hasNext: list.hasNext === true });
    }
    const item = (it) => {
      note(`page-${it.k}`, it.path || it.sha || it.ref || it.after || '');
      if (r.fails && r.fails(it)) return { ok: false, status: 502 };
      if (it.k === 'list') return { ok: true, last: 1, commits: r.commits };
      if (it.k === 'branches') return { ok: true, next: null, list: r.branches || [] };
      if (it.k === 'compare') {
        const i = r.commits.findIndex((c) => c.sha === it.base);
        return { ok: true, status: 'ahead', last: 1, commits: i < 0 ? r.commits : r.commits.slice(0, i).reverse(), files: [] };
      }
      if (it.k === 'blob') return texts.has(it.sha) ? { ok: true, text: texts.get(it.sha) } : { ok: false, status: 404 };
      if (it.k === 'history') { const h = historyOf(r, it.path, it.sha); return { ok: true, last: 1, oldest: h[h.length - 1] || null, shas: h.map((c) => c.sha), ...(/^status\//.test(it.path) ? { commits: h } : {}) }; }
      if (it.k === 'fileAt') { const t = ((r.at || {})[it.ref] || {})[it.path]; return typeof t === 'string' ? { ok: true, text: t } : { ok: false, status: 404 }; }
      return { ok: false, status: 404 };
    };
    if (Array.isArray(body.page)) out.page = body.page.map(item);
    return ok(out);
  };
  const storage = { getItem: (k) => (local.has(k) ? local.get(k) : null), setItem: (k, v) => local.set(k, String(v)), removeItem: (k) => local.delete(k) };
  const store = createStore(storage);
  const projects = Object.keys(repos).map(projectOf);
  const desk = createDesk({ config: { ...CONFIG, projects }, call, clock, store, pullsStore: store, pageStore, isVisible: () => true, onChange: () => {}, j11: true, ...(small ? { small } : {}) });
  const world = () => deskWorld(projects.map((p) => ({ project: p, model: desk.states.get(p.name).tree ? desk.model(p.name) : null, snap: desk.snapshot(p.name) })), desk, clock.now());
  // as createTimeline draws a record's address: the world is told which record is open, then the page is made
  const reader = (name, path, w = world()) => { w.opened(projectOf(name).repo, path); return path && textOf(pageNode(pageOf(place('project', { project: projectOf(name).repo, reader: path }), w, homeModel(w.home), { open: 'all', closed: new Set(), pages: 9, reach: null }))); };
  const page = (name, sheet = null, w = world()) => pageOf(place('project', { project: projectOf(name).repo, ...(sheet ? { sheet } : {}) }), w, homeModel(w.home), { open: 'all', closed: new Set(), pages: 9, reach: null });
  const minutes = (m) => clock.runUntil(clock.now() + m * 60_000);
  return { desk, clock, world, page, reader, minutes, asked, local, pageStore, store,
    drawn: (name, sheet, w) => textOf(pageNode(page(name, sheet, w))),
    html: (name, sheet, w) => toHtml(pageNode(page(name, sheet, w))),
    home: (w = world()) => homeNode(homeModel(w.home)),
    events: (name, w = world()) => w.pages[projectOf(name).repo].events || [],
    open: async (name, m = 3) => { if (!desk.running) desk.start(); if (name) desk.wantPage(name); await minutes(m); },
    stop: () => { desk.keepPages(); desk.stop(); } };
}

export const eventOf = (events, kind, id) => (events || []).find((e) => e.kind === kind && e.id.endsWith(`/${id}`));
