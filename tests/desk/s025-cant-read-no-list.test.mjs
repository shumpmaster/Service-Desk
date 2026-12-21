// A project's page, piece 10's round 11 (S-025 AC3, AC11, as the owner read them in L-0093;
// docs/briefs/P-005-S-020-builder-page-11.md). The Builder's own tests. Every record here is MADE UP.
// B3: where no list is drawn, the page names no time. The block says "Can't read" with no time and no "after <time>",
// and the Now row names none: a kept read that was never whole gives no time, and a kept read that can no longer be
// drawn (main rewritten since) names none either. The Reviewer's three cases, each over several minutes:
//  - nolistkept: the first opening never reads the list whole; the list fails at both opens;
//  - partialkept: page 2 of a two-page list fails at both opens;
//  - laterrewritelistfail: main is rewritten at the later open (the compare gives 404) and the new list read fails.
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
// main as rewritten at the later open: a commit GitHub's compare of H...H3 answers 404 for
const H3 = '9'.repeat(40);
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
// main as rewritten: H3 on ROOT, made between the two openings
const REWRITE = C(H3, '2026-12-10T19:30:00Z', [ROOT]);
const M = (start, m) => start + m * 60_000;
// the second page of a two-page list
const OLDER = [C('7'.repeat(40), '2026-12-08T00:00:00Z')];

/**
 * The desk function, mocked. A commit-list page `n` answers with an error while `listFail(now, n)`; with `twoPages`
 * the list has two pages. With `rewrite`, main stands at H3 from the later open on, and the compare of H...H3 is 404.
 */
function makeCall(clock, { listFail = () => false, twoPages = false, rewrite = false }) {
  return async (path, body) => {
    const moved = rewrite && clock.now() >= T1;
    if (path === '/api/poll') {
      const head = moved ? { sha: H3, treeSha: TREE2, committedAt: REWRITE.commit.committer.date } : { sha: H, treeSha: TREE, committedAt: '2026-12-10T17:00:00Z' };
      const known = body.head && body.head === head.sha;
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(),
        head: known ? null : head, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
        tree: known ? null : JSON.stringify({ sha: head.treeSha, truncated: false, tree: [{ path: PLAN_PATH, mode: '100644', type: 'blob', sha: PLAN_BLOB, size: PLAN.length }] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const tip = moved ? REWRITE : MAIN[0];
    const pageAnswer = (it) => {
      if (it.k === 'list') {
        if (listFail(clock.now(), it.page)) return { ok: false, status: 502 };
        const commits = moved ? [REWRITE, MAIN[1]] : MAIN;
        if (twoPages) return { ok: true, last: 2, commits: it.page === 1 ? commits : it.page === 2 ? OLDER : [] };
        return { ok: true, last: 1, commits: it.page === 1 ? commits : [] };
      }
      if (it.k === 'branches') return { ok: true, next: null, list: [{ name: 'main', commit: tip }] };
      if (it.k === 'compare') return { ok: false, status: 404 };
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

/**
 * B3's rule over an opening's minutes: once the page shows its can't-read block (from the third failure on, for at least
 * five minutes while the desk's own read keeps finishing), it says "Can't read" with no time and no "after <time>";
 * at no minute does the list or the Now row name a time.
 */
function assertNoTime(views, label) {
  const cant = views.filter((v) => v.head);
  assert.ok(cant.length >= 5, `${label}: the page shows its can't-read state from the third failure on: ${views.map((v) => v.head).join(' | ')}`);
  assert.ok(new Set(cant.map((v) => v.deskRead)).size >= 5, `${label}: the desk's own read keeps finishing all the while (so a time would show)`);
  for (const v of views) {
    assert.equal(v.listAt, null, `${label}, minute ${v.minute}: no list is drawn, so the list has no time, not ${v.listAt}`);
    assert.equal(v.now, null, `${label}, minute ${v.minute}: the Now row names no time, not ${v.now}`);
    assert.equal(v.events.length, 0, `${label}, minute ${v.minute}: no list is drawn`);
  }
  for (const v of cant) {
    assert.equal(v.head, 'Can’t read', `${label}, minute ${v.minute}: ${v.head}`);
    assert.ok(!/ after /.test(v.body), `${label}, minute ${v.minute}: the second line gives no "after <time>": ${v.body}`);
  }
}

/** Two openings on one device's store: the first at T0, the later at T1 on what the first kept. */
async function twoOpens(opts, minutes) {
  const store = memoryPageStore({});
  const firstViews = await open(T0, minutes, store, opts);
  const kept = JSON.parse(JSON.stringify(store.dump()));
  const views = await open(T1, minutes, memoryPageStore(kept), opts);
  return { firstViews, kept: kept[pageStoreName(SD.name)] || null, views };
}

test('L-0093 B3 nolistkept (S-025 AC3, AC11): the first opening never reads the list whole and the list fails at both opens: "Can\'t read" with no time at both, and the kept read gives no time', async () => {
  const { firstViews, kept, views } = await twoOpens({ listFail: () => true }, 14);
  assertNoTime(firstViews, 'the first opening');
  assertNoTime(views, 'the later open');
  assert.ok(!kept || kept.keptAt == null, `a kept read that was never whole gives no keptAt, not ${kept && kept.keptAt}`);
});

test('L-0093 B3 partialkept (S-025 AC3, AC11): page 2 of a two-page list fails at both opens: "Can\'t read" with no time at both, and the kept read gives no time', async () => {
  const { firstViews, kept, views } = await twoOpens({ listFail: (t, n) => n === 2, twoPages: true }, 14);
  assert.ok(kept && kept.list && kept.list.got.includes(1) && !kept.list.done, 'the first opening kept page 1 of the list, not the whole list');
  assertNoTime(firstViews, 'the first opening');
  assertNoTime(views, 'the later open');
  assert.ok(kept.keptAt == null, `a kept read that was never whole gives no keptAt, not ${kept.keptAt}`);
});

test('L-0093 B3 laterrewritelistfail (S-025 AC3, AC4, AC11): main rewritten at the later open (the compare gives 404) and the new list read failing: "Can\'t read" with no time', async () => {
  const { firstViews, kept, views } = await twoOpens({ listFail: (t) => t >= T1, rewrite: true }, 14);
  // the first opening reads everything, names its time and keeps it
  const last = firstViews[firstViews.length - 1];
  assert.equal(last.head, null, 'the first opening reads everything');
  assert.ok(last.now && last.listAt, `the first opening names its read's time: ${last.now}`);
  assert.equal(new Date(kept.keptAt).toISOString(), last.listAt, 'the kept read\'s time is the first opening\'s list time');
  // the later open: the kept list is drawn (at its own time) only until the rewrite drops it; from then on no list is
  // drawn and no time is named
  const dropped = views.findIndex((v) => v.events.length === 0);
  assert.ok(dropped >= 0 && dropped <= 2, `the rewrite drops the kept list early in the opening (minute ${dropped})`);
  for (const v of views.slice(0, dropped)) assert.equal(v.listAt, last.listAt, `minute ${v.minute}: the kept list drawn names its own time`);
  assertNoTime(views.slice(dropped), 'the later open, main rewritten');
});
