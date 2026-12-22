// A project's page, piece 10's round 10 (S-025 AC3, AC11, as the owner read them in L-0093;
// docs/briefs/P-005-S-020-builder-page-10.md). The Builder's own tests. Every record here is MADE UP.
// B2: a later open whose kept read was made at the first opening. Until this opening has read the list whole, the
// page's time is the kept read's time: while the page's branches pages fail from this opening's minute 0, with or
// without a push on main since, "Can't read since <time>", "So nothing from <project> after <time> shows" and the Now
// row all name the kept read's time, however often the desk's own read finishes. Once this opening reads the list
// whole, the time is that read's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDesk, pageStoreName } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { deskWorld, pageOf } from '../../src/public/timeline.js';
import { homeModel } from '../../src/public/lib/tl-home.js';
import { pageNode } from '../../src/public/lib/tl-page.js';
import { textOf } from '../../src/public/lib/tl-shell.js';
import { resolvePlace } from '../../src/public/lib/tl-address.js';
import { CONFIG, fakeClock } from './helpers.mjs';

const SD = CONFIG.projects.find((p) => p.model === 'v3');
const T0 = Date.parse('2026-12-10T18:00:00Z');
// the later open: two hours after the first
const T1 = T0 + 2 * 3600_000;
const H = 'a'.repeat(40);
const H2 = 'd'.repeat(40);
const ROOT = 'c'.repeat(40);
const TREE = 'b'.repeat(40);
const TREE2 = 'f'.repeat(40);
const PLAN_PATH = 'docs/projects/P-001.md';
const PLAN_BLOB = 'e'.repeat(40);
const PLAN = '# P-001\n\n## 3. The plan\n- Build it (M2) · done when it is · phase: Build\n\n## 4. Next\n';
const TEXTS = { [PLAN_BLOB]: PLAN };
const C = (sha, date, parents = []) => ({ sha, parents: parents.map((s) => ({ sha: s })),
  commit: { message: 'A commit\n\nAgent-Session: session_X', author: { name: 'builder', date }, committer: { date } } });
const MAIN = [C(H, '2026-12-10T17:00:00Z', [ROOT]), C(ROOT, '2026-12-09T00:00:00Z')];
// the push: one commit on main after H, made at 18:07, between the two openings
const PUSH = C(H2, '2026-12-10T18:07:00Z', [H]);
const PUSH_AT = Date.parse(PUSH.commit.committer.date);
const M = (start, m) => start + m * 60_000;

/**
 * The desk function, mocked. The page's branches pages answer with an error while `branchesFail(now)`. With `push`,
 * main stands at H2 (one commit ahead of H) from PUSH_AT on, and a compare of H...H2 answers with it.
 */
function makeCall(clock, { branchesFail = () => false, push = false }) {
  return async (path, body) => {
    const pushed = push && clock.now() >= PUSH_AT;
    if (path === '/api/poll') {
      const head = pushed ? { sha: H2, treeSha: TREE2, committedAt: PUSH.commit.committer.date } : { sha: H, treeSha: TREE, committedAt: '2026-12-10T17:00:00Z' };
      const known = body.head && body.head === head.sha;
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(),
        head: known ? null : head, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
        tree: known ? null : JSON.stringify({ sha: head.treeSha, truncated: false, tree: [{ path: PLAN_PATH, mode: '100644', type: 'blob', sha: PLAN_BLOB, size: PLAN.length }] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const tip = pushed ? PUSH : MAIN[0];
    const pageAnswer = (it) => {
      if (it.k === 'list') return { ok: true, last: 1, commits: it.page === 1 ? MAIN : [] };
      if (it.k === 'branches') return branchesFail(clock.now()) ? { ok: false, status: 502 } : { ok: true, next: null, list: [{ name: 'main', commit: tip }] };
      if (it.k === 'compare') return it.base === H && it.head === H2 ? { ok: true, status: 'ahead', last: 1, commits: [PUSH] } : { ok: false, status: 404 };
      if (it.k === 'history') return { ok: true, last: 1, oldest: MAIN[1], ...(it.path === 'docs/LEDGER.md' ? { shas: [] } : {}) };
      if (it.k === 'blob') return TEXTS[it.sha] ? { ok: true, text: TEXTS[it.sha] } : { ok: false, status: 404 };
      return { ok: false, status: 404 };
    };
    const blobs = Object.fromEntries((body.blobs || []).filter((s) => TEXTS[s]).map((s) => [s, TEXTS[s]]));
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs, history: {}, compare: {},
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
}

const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
const find = (node, pred) => {
  if (!node || typeof node !== 'object') return null;
  if (pred(node)) return node;
  for (const c of node.children || []) { const f = find(c, pred); if (f) return f; }
  return null;
};

/** The page as drawn: its can't-read block's two lines (or null), its Now row's time, the list's time and events, and the desk's last finished read. */
function draw(desk, clock) {
  const world = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const home = homeModel(world.home);
  const r = resolvePlace(`#/t/p/${encodeURIComponent(SD.repo)}`, world);
  const node = pageNode(pageOf(r.place, world, home, { open: new Set(), closed: new Set(), pages: 1, reach: null }), []);
  const cant = find(node, (x) => x.attrs && x.attrs['data-k'] === 'tl-page-cant');
  const text = textOf(node);
  const now = text.match(/Now · ([^\n]*?\d{1,2}:\d{2}(?:\s?[ap]m)?)/i);
  const lines = cant ? (cant.children || []).filter((c) => c && c.tag === 'p').map((c) => textOf(c)) : null;
  const events = (world.pages[SD.repo] && world.pages[SD.repo].events) || [];
  return { head: lines && lines[0], body: lines && lines[1], now: now ? now[1] : null,
    listAt: world.pages[SD.repo] && world.pages[SD.repo].listAt, events, deskRead: desk.states.get(SD.name).lastSuccessAt };
}

/** One opening from `start`, `minutes` long, on `pageStore`; the page is kept on the device as it closes. */
async function open(start, minutes, pageStore, opts) {
  const clock = fakeClock(start);
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call: makeCall(clock, opts), clock, store: createStore(null),
    pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  desk.wantPage(SD.name);
  desk.start();
  const views = [];
  for (let m = 0; m < minutes; m++) {
    await clock.runUntil(M(start, m) + 1000);
    await settle();
    views.push({ minute: m, ...draw(desk, clock) });
  }
  desk.keepPages();
  desk.stop();
  await settle();
  return views;
}

/** The first opening reads everything and keeps it; the page is then opened again at T1 on what it kept. */
async function laterOpen(opts, minutes) {
  const first = memoryPageStore({});
  const firstViews = await open(T0, 4, first, {});
  const last = firstViews[firstViews.length - 1];
  assert.equal(last.head, null, 'the first opening reads everything');
  assert.ok(last.now && last.listAt, `the first opening names its read's time: ${last.now}`);
  const kept = JSON.parse(JSON.stringify(first.dump()));
  assert.equal(new Date(kept[pageStoreName(SD.name)].keptAt).toISOString(), last.listAt, 'the kept read\'s time is the first opening\'s list time');
  const views = await open(T1, minutes, memoryPageStore(kept), opts);
  return { kept: { now: last.now, listAt: last.listAt }, views };
}

function assertHeldAtKept(kept, views) {
  const cant = views.filter((v) => v.head);
  assert.ok(cant.length >= 5, `the page shows its can't-read state from the third failure on: ${views.map((v) => v.head).join(' | ')}`);
  assert.ok(new Set(cant.map((v) => v.deskRead)).size >= 5, 'the desk\'s own read keeps finishing all the while (so a moving time would show)');
  for (const v of views) {
    assert.equal(v.listAt, kept.listAt, `minute ${v.minute}: the list's time is the kept read's (${kept.listAt}), not ${v.listAt}`);
    assert.equal(v.now, kept.now, `minute ${v.minute}: the Now row names the kept read's time (${kept.now}), not ${v.now}`);
  }
  for (const v of cant) {
    assert.equal(v.head, `Can’t read since ${kept.now}`, `minute ${v.minute}: ${v.head}`);
    assert.ok(v.body.includes(`after ${kept.now} shows`), `minute ${v.minute}: the second line gives the kept read's time: ${v.body}`);
  }
}

test('L-0093 B2 (S-025 AC3, AC11): a later open, the branches pages failing from minute 0, main not moved: the block, its second line and the Now row hold the kept read\'s time', async () => {
  const { kept, views } = await laterOpen({ branchesFail: (t) => t >= T1 }, 14);
  assertHeldAtKept(kept, views);
});

test('L-0093 B2 (S-025 AC3, AC11): a later open, the branches pages failing from minute 0, a push on main since: the block, its second line and the Now row hold the kept read\'s time', async () => {
  const { kept, views } = await laterOpen({ branchesFail: (t) => t >= T1, push: true }, 14);
  // the push is not in the drawn list: this opening has not read the list whole
  for (const v of views) assert.ok(!v.events.some((e) => JSON.stringify(e).includes(H2)), `minute ${v.minute}: the push is not drawn`);
  assertHeldAtKept(kept, views);
});

for (const push of [false, true]) {
  test(`L-0093 B2 (S-025 AC11): a later open recovering${push ? ', with a push on main since' : ''}: once this opening reads the list whole, the time is that read's`, async () => {
    // the branches pages fail for this opening's first 8 minutes, then answer
    const { kept, views } = await laterOpen({ branchesFail: (t) => t >= T1 && t < M(T1, 8), push }, 16);
    const failing = views.filter((v) => v.minute < 8);
    assert.ok(failing.some((v) => v.head), 'the page shows its can\'t-read state while the branches fail');
    for (const v of failing) {
      assert.equal(v.listAt, kept.listAt, `minute ${v.minute}: the list's time is the kept read's`);
      assert.equal(v.now, kept.now, `minute ${v.minute}: the Now row names the kept read's time`);
    }
    const after = views.filter((v) => v.minute >= 10);
    for (const v of after) {
      assert.equal(v.head, null, `minute ${v.minute}: the list is read whole again: ${v.head}`);
      assert.ok(Date.parse(v.listAt) >= M(T1, 8), `minute ${v.minute}: the list's time (${v.listAt}) is this opening's read`);
      assert.notEqual(v.now, kept.now, `minute ${v.minute}: the Now row moves to this opening's read`);
      assert.equal(new Date(v.listAt).getTime(), v.deskRead, `minute ${v.minute}: the time is this opening's last finished read`);
      if (push) assert.ok(v.events.some((e) => JSON.stringify(e).includes(H2)), `minute ${v.minute}: the push is drawn`);
    }
  });
}
