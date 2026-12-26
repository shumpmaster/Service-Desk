// The real desk (createDesk) behind the timeline's world (deskWorld), over a made-up GitHub that answers from the files a
// test hands it: what a test draws from `world()` went through the desk's own reads, as on the live desk.
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { deskWorld, pageOf } from '../../src/public/timeline.js';
import { homeModel } from '../../src/lib/tl-home.js';
import { overlayOf } from '../../src/lib/tl-page.js';
import { place } from '../../src/lib/tl-address.js';
import { CONFIG, PORTFOLIO, fakeClock } from './helpers.mjs';

const HEAD = 'a'.repeat(40);
const ROOT = 'c'.repeat(40);
const TREE = 'b'.repeat(40);
const shaOf = (k) => k.toString(16).padStart(40, '0');

/**
 * `now` the moment; `files` the project's main; `message` its head commit's message; `portfolio` the portfolio's files (none:
 * no portfolio); `clock` another desk's clock, where only its `call` is used; `name` the project (Service-Desk); `store` what the device keeps (nothing); `portfolioCall(path, body)` answers the portfolio's calls in this file's
 * place; `deploys` { runs(), deployments(sha), statuses(id) } the head's workflow runs, and the raw answers for a commit's
 * deployments and a deployment's statuses (null: that read fails); `history(path)` a file's raw history pages in place of the
 * one commit three hours before `now` (null: GitHub does not give it, which stops the call as the desk's function stops it:
 * six reads at once, none begun after); `unread()` the project's files whose text it does not give, stopping the call too. Returns { desk, clock, project, calls, world, open (the project's page shown and read
 * whole), sheet(kind, id), push(files, { merges }) (main moves to these files, by a merge of the commits `merges` where given) }.
 * `pulls()` the open pull requests as GitHub lists them, and `moves(n)` the desk function's answer for one's moves to ready (S-034 J2).
 * `added(sha)` the files a commit adds against its parent. `kept` what the device keeps of a project's page. `main` commits of main older than its first two, newest first.
 */
export function liveDesk({ now, files, message = 'A commit', portfolio = null, name = 'Service-Desk', fail = () => false, deploys = null, pulls = null, moves = null, history = null, unread = () => [], main = [], portfolioCall = null, clock: clock_ = null, store = createStore(null), kept = new Map(), added = () => [] }) {
  const start = Date.parse(now);
  const clock = clock_ || fakeClock(start);
  const project = CONFIG.projects.find((p) => p.name === name);
  const at = (h) => new Date(start - h * 3600e3).toISOString();
  const commit = (sha, date, parents, text) => ({ sha, html_url: `https://github.com/${project.repo}/commit/${sha}`, parents: parents.map((p) => ({ sha: p })),
    commit: { message: text, author: { name: 'orchestrator', email: 'orchestrator@agents.invalid', date }, committer: { name: 'orchestrator', email: 'orchestrator@agents.invalid', date } } });
  const line = [commit(HEAD, at(1), [ROOT], message), commit(ROOT, at(3), main.length ? [main[0].sha] : [], 'The records'), ...main];
  const treeOf = (fs, base) => Object.keys(fs).map((path, i) => ({ path, type: 'blob', mode: '100644', sha: shaOf(base + i), size: fs[path].length }));
  let head_ = HEAD;
  let tree = treeOf(files, 1000);
  const pfTree = portfolio ? treeOf(portfolio, 900000) : [];
  const text = new Map([...tree.map((e) => [e.sha, files[e.path]]), ...pfTree.map((e) => [e.sha, portfolio[e.path]])]);
  let blocked = () => false;
  const calls = [];
  const deployAnswers = (body) => (!deploys ? {} : { deployments: Object.fromEntries((body.deployments || []).map((s) => [s, deploys.deployments(s)])),
    deploymentStatuses: Object.fromEntries((body.deploymentStatuses || []).map((s) => [s, deploys.statuses(s)])) });
  const head = (body) => (body.head === (body.target ? HEAD : head_) ? null : { sha: body.target ? HEAD : head_, treeSha: TREE, committedAt: at(1) });
  const raw = (t) => JSON.stringify({ sha: TREE, truncated: false, tree: t });
  const call = async (path, body) => {
    calls.push({ path, body });
    if (fail()) return { ok: false, status: 0, reason: 'network' };
    const ok = (json) => ({ ok: true, status: 200, json: { state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(), ...json } });
    const blobs = Object.fromEntries((body.blobs || []).map((s) => [s, text.has(s) ? text.get(s) : null]));
    if (body.target === 'portfolio' && portfolioCall) return portfolioCall(path, body);
    if (body.target === 'portfolio') return path === '/api/poll' ? ok({ target: 'portfolio', head: head(body), etags: {}, tree: body.head ? null : raw(pfTree) }) : ok({ target: 'portfolio', blobs, ...(body.history ? { history: Object.fromEntries(body.history.map((p) => [p, [JSON.stringify([line[1]])]])) } : {}) });
    if (path === '/api/poll') {
      const none = '{"workflow_runs":[]}';
      return ok({ project: body.project, head: head(body), etags: {}, pulls: pulls ? [JSON.stringify(pulls())] : [], pullUrls: pulls ? ['pulls'] : [], pullNext: pulls ? [null] : [], checks: deploys ? [JSON.stringify({ workflow_runs: deploys.runs() })] : [], checkUrls: deploys ? ['runs'] : [], checkNext: deploys ? [false] : [], checksState: 'ok',
        tree: body.head === head_ ? null : raw(tree), ...(body.active ? { active: { runs: { queued: none, in_progress: none, waiting: none }, etags: {} } } : {}) });
    }
    const item = (it) => (blocked(it) ? { ok: false, status: 502 } : it.k === 'list' ? { ok: true, last: Math.ceil(line.length / 100), commits: line.slice((it.page - 1) * 100, it.page * 100) } : it.k === 'branches' ? { ok: true, next: null, list: [] }
      : it.k === 'compare' ? { ok: true, status: 'ahead', last: 1, commits: line.slice(0, line.findIndex((c) => c.sha === it.base)), files: added(it.head).map((filename) => ({ filename, status: 'added', sha: null })) }
      : it.k === 'tree' ? { ok: true, truncated: false, blobs: tree.map((e) => [e.path, e.sha]) } : it.k === 'history' ? { ok: true, last: 1, oldest: line[1] }
        : it.k === 'blob' && text.has(it.sha) ? { ok: true, text: text.get(it.sha) } : { ok: false, status: 404 });
    const pages = (body.history || []).map((p) => (history ? history(p) : undefined));
    const none = new Set(unread().map((p) => (tree.find((e) => e.path === p) || {}).sha));
    if ((body.blobs || []).some((s) => none.has(s))) return ok({ project: body.project, state: 'cant-read', reason: 'github', blobs: Object.fromEntries(body.blobs.map((s) => [s, none.has(s) ? null : blobs[s]])), history: Object.fromEntries((body.history || []).map((p) => [p, null])), compare: {} });
    const stop = pages.indexOf(null);
    const histories = Object.fromEntries((body.history || []).map((p, i) => [p, stop >= 0 && i > stop + 5 ? null : pages[i] === undefined ? [JSON.stringify([line[1]])] : pages[i]]));
    return ok({ project: body.project, ...(stop >= 0 ? { state: 'cant-read', reason: 'github' } : {}), history: histories, compare: {}, blobs, ...deployAnswers(body),
      ...(moves && body.moves ? { moves: Object.fromEntries(body.moves.map((n) => [n, moves(n)])) } : {}),
      ...(Array.isArray(body.page) ? { page: body.page.map(item) } : {}) });
  };
  const pageStore = { load: async (k) => (kept.has(k) ? JSON.parse(kept.get(k)) : null), save: async (k, v) => { kept.set(k, JSON.stringify(v)); } };
  const desk = createDesk({ config: { ...CONFIG, projects: [project], ...(portfolio ? { portfolio: PORTFOLIO } : {}) }, call, clock, store, pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  const world = () => deskWorld([{ project, model: desk.model(project.name), snap: desk.snapshot(project.name) }], desk, clock.now());
  const sheet = (kind, id, repo = project.repo, w = world()) => {
    const ov = overlayOf(pageOf(place('project', { project: repo, sheet: { kind, id } }), w, homeModel(w.home), null));
    return ov ? ov.node : null;
  };
  const reader = (path, repo = project.repo, w = world()) => overlayOf(pageOf(place('project', { project: repo, reader: path }), w, homeModel(w.home), null)).node;
  /** The desk opened, its waiting list read; the project's page not opened. */
  const begin = async () => {
    desk.start();
    for (let k = 0; k < 20 && !(world().home.projects[0].read.ok && !world().home.projects[0].unfinished); k += 1) await clock.runUntil(clock.now() + 5000);
  };
  /** The project's page opened, and read whole. */
  const open = async () => {
    world().shown(project.repo);
    for (let k = 0; k < 40 && !desk.pageReads(project.name).done; k += 1) await clock.runUntil(clock.now() + 60_000);
    if (!desk.pageReads(project.name).done) throw new Error('the page was not read whole');
  };
  /** Page items the function can't read, by a test on each. */
  const block = (f) => { blocked = f; };
  let pushes = 0;
  const push = (next, { merges = [] } = {}) => {
    pushes += 1;
    const was = head_;
    head_ = pushes.toString(16).padStart(40, 'e');
    tree = treeOf(next, 1000 * (pushes + 1));
    for (const e of tree) text.set(e.sha, next[e.path]);
    line.unshift(commit(head_, new Date(clock.now()).toISOString(), [was, ...merges.slice(0, 1).map((c) => c.sha)], 'A push'), ...merges);
  };
  return { desk, clock, project, calls, call, world, sheet, reader, begin, open, push, block };
}
