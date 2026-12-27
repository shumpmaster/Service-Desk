// A project's page, piece 10's follow-up (S-025 AC4, AC7, AC2; docs/briefs/P-005-S-020-builder-page-7.md). The
// Builder's own test. Every record here is MADE UP.
// Once a shown page's list is whole and its first branches round has answered, the branches are still read on their own
// round, at most once each 5 minutes, for as long as the page is shown: a branch pushed after the first round shows
// within the next round, the list never greys again, and no round comes sooner than 5 minutes after the last.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDesk, BRANCH_ROUND_MS } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { deskWorld } from '../../src/public/timeline.js';
import { CONFIG, fakeClock } from './helpers.mjs';

const SD = CONFIG.projects.find((p) => p.model === 'v3');
const T0 = Date.parse('2026-12-10T18:00:00Z');
const H = 'a'.repeat(40);
const ROOT = 'c'.repeat(40);
const TREE = 'b'.repeat(40);
const TIP = 'd'.repeat(40);
const PLAN_PATH = 'docs/projects/P-001.md';
const PLAN_BLOB = 'e'.repeat(40);
const PLAN = '# P-001\n\n## 3. The plan\n- Build it (M2) · done when it is · phase: Build\n\n## 4. Next\n';
const TEXTS = { [PLAN_BLOB]: PLAN };
const C = (sha, date, parents = [], title = 'A commit') => ({ sha, parents: parents.map((s) => ({ sha: s })),
  commit: { message: `${title}\n\nAgent-Session: session_X`, author: { name: 'builder', date }, committer: { date } } });
const MAIN = [C(H, '2026-12-10T17:00:00Z', [ROOT]), C(ROOT, '2026-12-09T00:00:00Z')];
const PUSHED = { name: 'build/builder/y', commit: C(TIP, '2026-12-10T18:06:00Z', [H], 'A pushed branch') };

/** The desk function, mocked: main stands at H throughout; the branches list `PUSHED` from `pushAt` (ms) on. */
function makeCall(clock, pushAt) {
  const asked = { branches: [] };
  const call = async (path, body) => {
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(),
        head: body.head ? null : { sha: H, treeSha: TREE, committedAt: '2026-12-10T17:00:00Z' }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
        tree: body.head ? null : JSON.stringify({ sha: TREE, truncated: false, tree: [{ path: PLAN_PATH, mode: '100644', type: 'blob', sha: PLAN_BLOB, size: PLAN.length }] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => {
      if (it.k === 'list') return { ok: true, last: 1, commits: it.page === 1 ? MAIN : [] };
      if (it.k === 'branches') {
        asked.branches.push(clock.now());
        return { ok: true, next: null, list: [{ name: 'main', commit: MAIN[0] }, ...(clock.now() >= pushAt ? [PUSHED] : [])] };
      }
      if (it.k === 'history') return { ok: true, last: 1, oldest: MAIN[1], ...(it.path === 'docs/LEDGER.md' ? { shas: [] } : {}) };
      if (it.k === 'blob') return TEXTS[it.sha] ? { ok: true, text: TEXTS[it.sha] } : { ok: false, status: 404 };
      return { ok: false, status: 404 };
    };
    const blobs = Object.fromEntries((body.blobs || []).filter((s) => TEXTS[s]).map((s) => [s, TEXTS[s]]));
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs, history: {}, compare: {},
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
  return { call, asked };
}

const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };

function view(desk, clock) {
  const world = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const pg = world.pages[SD.repo];
  return { done: desk.pageReads(SD.name).done, unread: pg.unread,
    pushed: Array.isArray(pg.events) && pg.events.some((e) => e.kind === 'branch' && e.id.endsWith(`/branch/${PUSHED.name}`) && e.title === 'A pushed branch') };
}

test('S-025 AC4, AC7, AC2: a shown page whose list is whole reads its branches again each 5 minutes; a branch pushed after the first round shows within the next, and the list never greys again', async () => {
  const PUSH = 6; // minutes: after the first round (minute 0) and the second (minute 5)
  const MINUTES = 22;
  const clock = fakeClock(T0);
  const { call, asked } = makeCall(clock, T0 + PUSH * 60_000);
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), pageStore: memoryPageStore({}), isVisible: () => true, onChange: () => {}, j11: true });
  desk.wantPage(SD.name);
  desk.start();
  const views = [];
  for (let m = 0; m < MINUTES; m++) {
    await clock.runUntil(T0 + m * 60_000 + 1000);
    await settle();
    views.push({ minute: m, ...view(desk, clock) });
  }
  desk.stop();
  await settle();

  const firstDone = views.find((v) => v.done);
  assert.ok(firstDone, 'the first open reads every part');
  assert.equal(firstDone.pushed, false, 'the pushed branch is not drawn before it is pushed (so the check below can fail)');
  for (const v of views.filter((x) => x.minute >= firstDone.minute)) {
    assert.equal(v.done, true, `minute ${v.minute}: the list counts as unread again after a later branches round`);
    assert.deepEqual(v.unread, { plan: false, records: false, branches: false }, `minute ${v.minute}: the list greys again`);
  }

  // the rounds: more than the first, each at least 5 minutes after the one before it, and none missed by more than a cycle
  assert.ok(asked.branches.length >= 4, `the branches are read again while the page is shown: ${asked.branches.map((t) => (t - T0) / 60_000)}`);
  for (let i = 1; i < asked.branches.length; i++) {
    const gap = asked.branches[i] - asked.branches[i - 1];
    assert.ok(gap >= BRANCH_ROUND_MS, `round ${i} came ${gap / 1000}s after the one before it`);
    assert.ok(gap <= BRANCH_ROUND_MS + 60_000, `round ${i} came ${gap / 1000}s after the one before it: later than its 5-minute round`);
  }

  // the pushed branch: drawn once the first round after the push has answered, within 5 minutes and a cycle of the push
  const roundAfter = asked.branches.find((t) => t >= T0 + PUSH * 60_000);
  assert.ok(roundAfter != null && roundAfter - (T0 + PUSH * 60_000) <= BRANCH_ROUND_MS, 'a round comes within 5 minutes of the push');
  const shown = views.find((v) => v.pushed);
  assert.ok(shown, 'the branch pushed while the page is shown is drawn');
  assert.ok(T0 + shown.minute * 60_000 + 1000 >= roundAfter, 'it is drawn only once a round has read it');
  assert.ok(shown.minute - PUSH <= BRANCH_ROUND_MS / 60_000 + 1, `drawn at minute ${shown.minute}, more than one round after the push`);
  for (const v of views.filter((x) => x.minute >= shown.minute)) assert.equal(v.pushed, true, `minute ${v.minute}: the open branch is dropped`);
});

test('S-036 AC7, AC8: the portfolio is polled as a project only while its page is shown, and every 5 minutes once that is read whole', async () => {
  const clock = fakeClock(T0);
  const { call } = makeCall(clock, Infinity);
  const polls = [];
  const pf = { ...SD, name: 'portfolio', repo: 'shumpmaster/portfolio', model: 'none' };
  const desk = createDesk({ config: { ...CONFIG, projects: [SD, pf] }, clock, store: createStore(null), pageStore: memoryPageStore({}), isVisible: () => true, onChange: () => {}, j11: true, call: (path, body) => { if (path === '/api/poll') polls.push(body.project); return call(path, body); } });
  const own = () => polls.filter((p) => p === 'portfolio').length;
  const minutes = async (n) => { for (let i = 0; i < n * 2; i++) { await clock.runUntil(clock.now() + 30_000); await settle(); } };
  desk.start();
  await minutes(10);
  assert.equal(own(), 0, 'its page was never opened');
  desk.wantPage('portfolio');
  await minutes(10);
  const first = own();
  assert.ok(first >= 1 && first <= 6 && desk.pageReads('portfolio').done, `${first} polls, and it is read whole`);
  const others = polls.length - first;
  await minutes(60);
  assert.equal(own() - first, 12, 'an hour of it');
  assert.equal(polls.length - own() - others, 60, 'the others each minute, as before');
  desk.leavePage('portfolio');
  await minutes(6);
  const left = own();
  await minutes(60);
  assert.equal(own(), left, 'none once it is left');
});

test('S-036 AC8: a portfolio page whose reads fail is checked every 5 minutes too, not each minute', async () => {
  const clock = fakeClock(T0);
  const { call } = makeCall(clock, Infinity);
  let polls = 0;
  let down = true;
  const pf = { ...SD, name: 'portfolio', repo: 'shumpmaster/portfolio', model: 'none' };
  const desk = createDesk({ config: { ...CONFIG, projects: [pf] }, clock, store: createStore(null), pageStore: memoryPageStore({}), isVisible: () => true, onChange: () => {}, j11: true,
    call: async (path, body) => { if (path === '/api/poll') polls += 1; return down ? { ok: false, status: 502, reason: 'cloudflare' } : call(path, body); } });
  const minutes = async (n) => { for (let i = 0; i < n * 2; i++) { await clock.runUntil(clock.now() + 30_000); await settle(); } };
  desk.start();
  desk.wantPage('portfolio');
  await minutes(60);
  assert.ok(polls <= 13, `${polls} in an hour of a first opening that fails`);
  down = false;
  await minutes(12);
  assert.ok(desk.pageReads('portfolio').done, 'it is read once GitHub answers');
  down = true;
  polls = 0;
  await minutes(60);
  assert.ok(polls <= 13, `${polls} in an hour of a page read whole that fails`);
});
