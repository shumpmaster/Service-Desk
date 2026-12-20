// A project's page, piece 10's round 9 (S-025 AC3, AC11, as the owner read them in L-0093;
// docs/briefs/P-005-S-020-builder-page-9.md). The Builder's own tests. Every record here is MADE UP.
// B1: on a first open whose commit list was never read whole, with no kept read, while only the page's own reads fail
// and the desk's own read finishes, there is no read the list is drawn from, so no time to give: the block says
// "Can't read" and "So nothing from <project> shows", and the Now row gives no list time.
// Q2: a later branches round keeps failing while a compare brings a push's events into the list: the held time moves to
// the read that brought them, so "nothing ... after <time> shows" stays true of the list drawn.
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
// the push: one commit on main after H, made at 18:07, read from minute 8 on
const PUSH = C(H2, '2026-12-10T18:07:00Z', [H]);
const M = (m) => T0 + m * 60_000;

/**
 * The desk function, mocked. From `branchesFailFrom` (ms) on, the page's branches pages answer with an error. From
 * `pushAt` (ms) on, main stands at H2, one commit ahead of H, and a compare of H...H2 answers with it.
 */
function makeCall(clock, { branchesFailFrom = Infinity, pushAt = Infinity }) {
  return async (path, body) => {
    const pushed = clock.now() >= pushAt;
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
      if (it.k === 'branches') return clock.now() >= branchesFailFrom ? { ok: false, status: 502 } : { ok: true, next: null, list: [{ name: 'main', commit: tip }] };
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

/** The page as drawn: its can't-read block's two lines (or null), its Now row's title, the list's events and the desk's last finished read. */
function draw(desk, clock) {
  const world = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const home = homeModel(world.home);
  const r = resolvePlace(`#/t/p/${encodeURIComponent(SD.repo)}`, world);
  const node = pageNode(pageOf(r.place, world, home, { open: new Set(), closed: new Set(), pages: 1, reach: null }), []);
  const cant = find(node, (x) => x.attrs && x.attrs['data-k'] === 'tl-page-cant');
  const text = textOf(node);
  const title = text.match(/Now(?: · [^\n]*?\d{1,2}:\d{2}(?:\s?[ap]m)?)?/i);
  const now = text.match(/Now · ([^\n]*?\d{1,2}:\d{2}(?:\s?[ap]m)?)/i);
  const lines = cant ? (cant.children || []).filter((c) => c && c.tag === 'p').map((c) => textOf(c)) : null;
  const events = (world.pages[SD.repo] && world.pages[SD.repo].events) || [];
  return { head: lines && lines[0], body: lines && lines[1], title: title ? title[0] : null, now: now ? now[1] : null,
    listAt: world.pages[SD.repo] && world.pages[SD.repo].listAt, events, deskRead: desk.states.get(SD.name).lastSuccessAt };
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

test('L-0093 B1 (S-025 AC3, AC11): a first open never read whole, no kept read, only the page\'s branches pages failing: "Can\'t read" gives no time, nor does the Now row', async () => {
  const views = await run({ branchesFailFrom: T0 }, 12);
  const cant = views.filter((v) => v.head);
  assert.ok(cant.length >= 5, `the page shows its can't-read state from the third failure on: ${views.map((v) => v.head).join(' | ')}`);
  const deskReads = new Set(cant.map((v) => v.deskRead));
  assert.ok(deskReads.size >= 5, 'the desk\'s own read keeps finishing all the while (so a moving time would show)');
  for (const v of cant) {
    assert.equal(v.listAt, null, `minute ${v.minute}: the list was never read whole`);
    assert.equal(v.head, 'Can’t read', `minute ${v.minute}: no read the list is drawn from, so no time: ${v.head}`);
    assert.ok(!/ after /.test(v.body), `minute ${v.minute}: the second line gives no time: ${v.body}`);
    assert.match(v.body, /^So nothing from \S+ shows, /, `minute ${v.minute}: ${v.body}`);
    assert.equal(v.now, null, `minute ${v.minute}: the Now row gives no list time: ${v.title}`);
  }
});

test('L-0093 Q2 (S-025 AC3, AC11): a later branches round keeps failing while a compare brings a push\'s events: "nothing after <time>" names the read that brought them', async () => {
  // the list is read whole at minute 0; the branches round of minute 5 and every later try fail; main moves at minute 8
  const views = await run({ branchesFailFrom: M(5), pushAt: M(8) }, 16);
  const pushTime = Date.parse(PUSH.commit.committer.date);
  // the push's commit comes into the list as an event of its own
  const shown = views.filter((v) => v.events.some((e) => JSON.stringify(e).includes(H2)));
  assert.ok(shown.length >= 3, `the push's events come into the list: ${views.map((v) => `${v.minute}:${v.events.length}`).join(' ')}`);
  const cant = shown.filter((v) => v.head);
  assert.ok(cant.length >= 3, `the page still shows its can't-read state while the branches fail: ${views.map((v) => v.head).join(' | ')}`);
  for (const v of cant) {
    assert.ok(Date.parse(v.listAt) >= pushTime, `minute ${v.minute}: the list's time (${v.listAt}) is before the events it shows`);
    const since = v.head.replace(/^Can’t read since /, '');
    assert.notEqual(since, v.head, `the block says when: ${v.head}`);
    assert.equal(v.now, since, `minute ${v.minute}: the Now row's time (${v.now}) and "Can't read since" (${since}) disagree`);
    assert.ok(v.body.includes(`after ${since} shows`), `minute ${v.minute}: ${v.body}`);
  }
  // held still again once nothing more is read
  assert.equal(new Set(cant.map((v) => v.head)).size, 1, `the time holds once the push is read: ${cant.map((v) => v.head).join(' | ')}`);
});
