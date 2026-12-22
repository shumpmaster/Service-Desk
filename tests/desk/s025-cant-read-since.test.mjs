// A project's page, piece 10's follow-up (S-025 AC3, AC11, as the owner read them in L-0093;
// docs/briefs/P-005-S-020-builder-page-8.md). The Builder's own tests. Every record here is MADE UP.
// When only the page's own reads fail (here its branches pages) and the desk's own read of the project still finishes,
// "Can't read since <time>" and "So nothing from <project> after <time> shows" give the time the list was last read
// whole, held while the failure lasts, and the Now row names the same time. Where the desk's own read fails, the page
// reads as built: the time of the desk's last finished read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { deskWorld, pageOf } from '../../src/public/timeline.js';
import { homeModel } from '../../src/public/lib/tl-home.js';
import { pageNode } from '../../src/public/lib/tl-page.js';
import { textOf } from '../../src/public/lib/tl-shell.js';
import { resolvePlace } from '../../src/public/lib/tl-address.js';
import { CONFIG, fakeClock } from './helpers.mjs';

const SD = CONFIG.projects.find((p) => p.model === 'v3');
const T0 = Date.parse('2026-12-10T18:00:00Z');
const H = 'a'.repeat(40);
const ROOT = 'c'.repeat(40);
const TREE = 'b'.repeat(40);
const PLAN_PATH = 'docs/projects/P-001.md';
const PLAN_BLOB = 'e'.repeat(40);
const PLAN = '# P-001\n\n## 3. The plan\n- Build it (M2) · done when it is · phase: Build\n\n## 4. Next\n';
const TEXTS = { [PLAN_BLOB]: PLAN };
const C = (sha, date, parents = []) => ({ sha, parents: parents.map((s) => ({ sha: s })),
  commit: { message: 'A commit\n\nAgent-Session: session_X', author: { name: 'builder', date }, committer: { date } } });
const MAIN = [C(H, '2026-12-10T17:00:00Z', [ROOT]), C(ROOT, '2026-12-09T00:00:00Z')];
const M = (m) => T0 + m * 60_000;

/**
 * The desk function, mocked: main stands at H throughout. From `branchesFailFrom` (ms) on, the page's branches pages
 * answer with an error; from `pollFailFrom` (ms) on, the desk's own poll fails.
 */
function makeCall(clock, { branchesFailFrom = Infinity, pollFailFrom = Infinity }) {
  const call = async (path, body) => {
    if (path === '/api/poll') {
      if (clock.now() >= pollFailFrom) return { ok: true, status: 200, json: { project: body.project, state: 'cant-read', reason: 'github', retryAfter: null } };
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(),
        head: body.head ? null : { sha: H, treeSha: TREE, committedAt: '2026-12-10T17:00:00Z' }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
        tree: body.head ? null : JSON.stringify({ sha: TREE, truncated: false, tree: [{ path: PLAN_PATH, mode: '100644', type: 'blob', sha: PLAN_BLOB, size: PLAN.length }] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => {
      if (it.k === 'list') return { ok: true, last: 1, commits: it.page === 1 ? MAIN : [] };
      if (it.k === 'branches') return clock.now() >= branchesFailFrom ? { ok: false, status: 502 } : { ok: true, next: null, list: [{ name: 'main', commit: MAIN[0] }] };
      if (it.k === 'history') return { ok: true, last: 1, oldest: MAIN[1], ...(it.path === 'docs/LEDGER.md' ? { shas: [] } : {}) };
      if (it.k === 'blob') return TEXTS[it.sha] ? { ok: true, text: TEXTS[it.sha] } : { ok: false, status: 404 };
      return { ok: false, status: 404 };
    };
    const blobs = Object.fromEntries((body.blobs || []).filter((s) => TEXTS[s]).map((s) => [s, TEXTS[s]]));
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs, history: {}, compare: {},
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
  return call;
}

const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
const find = (node, pred) => {
  if (!node || typeof node !== 'object') return null;
  if (pred(node)) return node;
  for (const c of node.children || []) { const f = find(c, pred); if (f) return f; }
  return null;
};

/** The page as drawn: its can't-read block's two lines (or null), its Now row's title, and the desk's last finished read. */
function draw(desk, clock) {
  const world = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const home = homeModel(world.home);
  const r = resolvePlace(`#/t/p/${encodeURIComponent(SD.repo)}`, world);
  const node = pageNode(pageOf(r.place, world, home, { open: new Set(), closed: new Set(), pages: 1, reach: null }), []);
  const cant = find(node, (x) => x.attrs && x.attrs['data-k'] === 'tl-page-cant');
  const text = textOf(node);
  const now = text.match(/Now · ([^\n]*?\d{1,2}:\d{2}(?:\s?[ap]m)?)/i);
  const lines = cant ? (cant.children || []).filter((c) => c && c.tag === 'p').map((c) => textOf(c)) : null;
  return { head: lines && lines[0], body: lines && lines[1], now: now ? now[1] : null, deskRead: desk.states.get(SD.name).lastSuccessAt };
}

async function run(opts, minutes) {
  const clock = fakeClock(T0);
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call: makeCall(clock, opts), clock, store: createStore(null),
    pageStore: memoryPageStore({}), isVisible: () => true, onChange: () => {}, j11: true });
  desk.wantPage(SD.name);
  desk.start();
  const views = [];
  for (let m = 0; m < minutes; m++) {
    await clock.runUntil(M(m) + 1000);
    await settle();
    views.push({ minute: m, ...draw(desk, clock) });
  }
  desk.stop();
  await settle();
  return views;
}

test('L-0093 (S-025 AC3, AC11): only the page\'s branches pages failing, the desk\'s read still finishing: "Can\'t read since" holds the time the list was last read whole, the same as the Now row\'s', async () => {
  // the list is read whole at minute 0; the next branches round (minute 5) and every later try fail
  const views = await run({ branchesFailFrom: M(5) }, 16);
  const before = views.find((v) => v.minute === 4);
  assert.equal(before.head, null, 'no can\'t-read block before the failure');
  assert.ok(before.now, 'the Now row names its read\'s time');
  const cant = views.filter((v) => v.head);
  assert.ok(cant.length >= 5, `the page shows its can't-read state from the third failure on: ${views.map((v) => v.head).join(' | ')}`);
  const deskReads = new Set(cant.map((v) => v.deskRead));
  assert.ok(deskReads.size >= 5, 'the desk\'s own read keeps finishing all the while (so a moving time would show)');
  const heads = new Set(cant.map((v) => v.head));
  assert.equal(heads.size, 1, `"Can't read since" holds still while the failure lasts: ${[...heads].join(' | ')}`);
  const [head] = heads;
  const since = head.replace(/^Can’t read since /, '');
  assert.notEqual(since, head, `the block says when: ${head}`);
  for (const v of cant) {
    assert.equal(v.now, since, `minute ${v.minute}: the Now row's time (${v.now}) and "Can't read since" (${since}) disagree`);
    assert.ok(v.body.includes(`after ${since} shows`), `minute ${v.minute}: the block's second line gives the same time: ${v.body}`);
  }
  assert.equal(before.now, since, 'the time held is the last read at which the list was whole, before the failure began');
});

test('L-0093: where the desk\'s own read fails, "Can\'t read since" gives the desk\'s last finished read, as built', async () => {
  const views = await run({ pollFailFrom: M(5) }, 12);
  const cant = views.filter((v) => v.head);
  assert.ok(cant.length >= 1, `the desk's read failing shows the can't-read state: ${views.map((v) => v.head).join(' | ')}`);
  const last = views.find((v) => v.minute === 4);
  for (const v of cant) {
    assert.equal(v.deskRead, last.deskRead, 'no desk read finishes after the failure');
    assert.match(v.head, /^Can’t read since /);
    assert.ok(v.head.endsWith(last.now), `minute ${v.minute}: "${v.head}" is not the desk's last finished read (${last.now})`);
  }
});
