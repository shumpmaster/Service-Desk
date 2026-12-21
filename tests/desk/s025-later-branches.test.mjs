// A project's page, piece 10's follow-up (S-025 AC6; docs/briefs/P-005-S-020-builder-page-6.md). The Builder's own test.
// Every record here is MADE UP.
// On a later open, the desk's own head read confirms the kept head at once; the page's own first branches read (J12's
// query, made among the page's reads) answers only later. The branches are a part of the list (S-025's Words, J1's
// `unread.branches`), so until that answer the kept list stays greyed, every part unread, and draws neither
// "Not begun" nor "No events yet"; once it answers, the list is read and drawn whole.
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
const H = 'a'.repeat(40);
const ROOT = 'c'.repeat(40);
const TREE = 'b'.repeat(40);
const PLAN_PATH = 'docs/projects/P-001.md';
const PLAN_BLOB = 'e'.repeat(40);
const PLAN = '# P-001\n\n## 3. The plan\n- Build it (M2) · done when it is · phase: Build\n- Ship it (M3) · done when it is · phase: Build\n\n## 4. Next\n';
const SPEC_PATH = 'specs/S-001.md';
const SPEC_BLOB = 'f'.repeat(40);
const SPEC = '# S-001 — Build it\n\nmilestones: M2\nstatus: draft\n\n## Acceptance criteria\n- AC1 — it works\n';
const TEXTS = { [PLAN_BLOB]: PLAN, [SPEC_BLOB]: SPEC };
const WORDS = ['Not begun', 'No events yet'];
const C = (sha, date, parents = []) => ({ sha, parents: parents.map((s) => ({ sha: s })),
  commit: { message: 'A commit\n\nAgent-Session: session_X', author: { name: 'builder', date }, committer: { date } } });
const MAIN = [C(H, '2026-12-10T17:00:00Z', [ROOT]), C(ROOT, '2026-12-09T00:00:00Z')];

/**
 * The desk function, mocked: main stands at H throughout. The page's branches query answers from `branchesFrom` (ms) on,
 * and is left unanswered before it (the call made none of it, so it is asked again at the next read cycle).
 */
function makeCall(clock, branchesFrom) {
  const asked = { branches: [] };
  const call = async (path, body) => {
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(),
        head: body.head ? null : { sha: H, treeSha: TREE, committedAt: '2026-12-10T17:00:00Z' }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
        tree: body.head ? null : JSON.stringify({ sha: TREE, truncated: false, tree: [{ path: PLAN_PATH, mode: '100644', type: 'blob', sha: PLAN_BLOB, size: PLAN.length },
          { path: SPEC_PATH, mode: '100644', type: 'blob', sha: SPEC_BLOB, size: SPEC.length }] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => {
      if (it.k === 'list') return { ok: true, last: 1, commits: it.page === 1 ? MAIN : [] };
      if (it.k === 'branches') {
        asked.branches.push(clock.now());
        return clock.now() >= branchesFrom ? { ok: true, next: null, list: [{ name: 'main', commit: MAIN[0] }] } : null;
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

/** The project's page as the timeline draws it: its text, and whether every part of its list is unread. */
function draw(desk, clock) {
  const world = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const home = homeModel(world.home);
  const r = resolvePlace(`#/t/p/${encodeURIComponent(SD.repo)}`, world);
  const page = pageOf(r.place, world, home, { open: new Set(), closed: new Set(), pages: 1, reach: null });
  return { text: textOf(pageNode(page, [])), unread: world.pages[SD.repo].unread, done: desk.pageReads(SD.name).done };
}

async function open({ store, branchesFrom, minutes }) {
  const clock = fakeClock(T0);
  const { call, asked } = makeCall(clock, branchesFrom);
  const pageStore = memoryPageStore(store);
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  desk.wantPage(SD.name);
  desk.start();
  const views = [];
  for (let m = 0; m < minutes; m++) {
    await clock.runUntil(T0 + m * 60_000 + 1000);
    await settle();
    views.push({ minute: m, ...draw(desk, clock), checked: desk.states.get(SD.name).page.checked });
  }
  desk.keepPages();
  desk.stop();
  await settle();
  return { views, asked, store: pageStore.dump() };
}

test('S-025 AC6: a later open whose branches answer after the head is confirmed stays greyed, with neither "Not begun" nor "No events yet", until that answer', async () => {
  // the first open: everything read, the list drawn whole and kept on the device
  const first = await open({ store: {}, branchesFrom: T0, minutes: 4 });
  const last = first.views[first.views.length - 1];
  assert.equal(last.done, true, 'the first open reads every part');
  assert.ok(WORDS.some((w) => last.text.includes(w)), `the list once read draws an unread milestone's words (so the check below can fail): ${last.text}`);
  assert.ok(first.store[pageStoreName(SD.name)], 'the read is kept on the device');

  // the later open: the page's first branches answer comes at minute 3
  const ANSWER = 3;
  const later = await open({ store: first.store, branchesFrom: T0 + ANSWER * 60_000, minutes: 6 });
  const before = later.views.filter((v) => v.minute < ANSWER);
  assert.ok(before.some((v) => v.checked), 'the desk\'s own head read confirms the kept head before the branches answer');
  for (const v of before) {
    assert.equal(v.done, false, `minute ${v.minute}: the list counts as read before the page's branches answer`);
    assert.deepEqual(v.unread, { plan: true, records: true, branches: true }, `minute ${v.minute}: the kept list is not greyed`);
    for (const w of WORDS) assert.ok(!v.text.includes(w), `minute ${v.minute}: "${w}" drawn before the page's branches answer`);
    assert.match(v.text, /Build it|M2/, `minute ${v.minute}: the kept list is drawn`);
  }
  assert.ok(later.asked.branches.some((t) => t < T0 + ANSWER * 60_000), 'the page asks its branches before they answer');
  const after = later.views.find((v) => v.minute === ANSWER);
  assert.equal(after.done, true, 'the list is read once the branches answer');
  assert.deepEqual(after.unread, { plan: false, records: false, branches: false });
  assert.ok(WORDS.some((w) => after.text.includes(w)), 'the list once read draws its words');
});
