// The Reviewer's round 1 on the main-line fix (docs/briefs/P-005-S-020-builder-mainline-3.md): a spec's history on main
// (`changes`, S-020:510 and :120) as the page keeps it on the device. Finding 1: the kept read's form changed, so it
// moves to a new store name and the old one is deleted (S-025 AC4). Finding 2: a two-page history interrupted between
// its pages finishes with its changes. Finding 4: a push that changes a frozen spec keeps its frozen event at the same
// commit, on a kept device and a fresh one alike (S-020 AC47), with no history read (S-025 AC4). Every record is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { createDesk, createPageReader, pageFileClass, pageStoreName, PAGE_STORE_VERSION } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { CONFIG, fakeClock } from './helpers.mjs';

const REPO = 'o/Service-Desk';
const NOW = '2026-12-20T00:00:00Z';
const PATH = 'specs/S-040.md';
const C = (s, date, parents) => ({ sha: s, parents: parents.map((x) => ({ sha: x })),
  commit: { message: 'x', author: { name: 'definer', date }, committer: { date } } });
const SPEC = (at, body = 'It works.') => `# Spec S-040 — x\n\nstatus: frozen${at ? `   frozen_at: ${at}` : ''}   workstream: P-001\nwork-type: fix   design_id: P-001\n\n${body}\n`;
const frozenOf = (form) => readTimeline({ now: NOW, projects: [form] }).events
  .filter((e) => e.kind === 'other' && e.kind_name === 'A spec is frozen').map((e) => e.source);
const reader = () => createPageReader({ classOf: pageFileClass, now: () => Date.parse(NOW) });

const H = 'a'.repeat(40);
const B = 'b'.repeat(40);
const H2 = 'c'.repeat(40);
const S1 = '1'.repeat(40);
const S2 = '2'.repeat(40);
const cB = C(B, '2026-11-13T00:00:00Z', []);
const cH = C(H, '2026-11-14T00:00:00Z', [B]);
const cH2 = C(H2, '2026-11-15T00:00:00Z', [H]);

/** A whole first read at `head`: its commit list, the spec's history (`shas`, one page) and its text. */
function readAt(r, head, commits, shas, text, blob) {
  r.head(head);
  const ctx = { cycle: 1, head, tree: new Map([[PATH, { sha: blob }]]), deskHistory: () => null, deskBlob: () => null };
  const first = r.plan(25, ctx);
  r.apply(first, first.map((it) => (it.k === 'list' ? { ok: true, last: 1, commits } : { ok: true, next: null, list: [] })), 1);
  const next = r.plan(25, { ...ctx, cycle: 2 });
  r.apply(next, next.map((it) => (it.k === 'history' ? { ok: true, last: 1, oldest: commits[commits.length - 1], shas } : { ok: true, text })), 2);
  assert.ok(r.done(), 'the read is whole');
}

/** A kept device: the read at H restored, then a push to H2 that changes the spec (read as ahead), and its new text. */
function keptThenPush(text1, shas1, text2) {
  const r = reader();
  readAt(r, H, [cH, cB], shas1, text1, S1);
  const kept = reader();
  assert.ok(kept.restore(JSON.parse(JSON.stringify(r.keep()))));
  kept.head(H2);
  const ctx = { cycle: 3, head: H2, tree: new Map([[PATH, { sha: S2 }]]), deskHistory: () => null, deskBlob: () => null };
  const cmp = kept.plan(25, ctx);
  kept.apply(cmp, cmp.map((it) => (it.k === 'compare' ? { ok: true, status: 'ahead', last: 1, commits: [cH2] } : { ok: true, next: null, list: [] })), 3);
  const after = kept.plan(25, { ...ctx, cycle: 4 });
  assert.deepEqual(after.map((it) => it.k), ['blob'], 'no history read for a file whose adding commit is kept (S-025 AC4)');
  kept.apply(after, [{ ok: true, text: text2 }], 4);
  assert.ok(kept.done());
  return kept;
}
/** A fresh device at H2: the spec's whole history read there. */
function fresh(shas, text) {
  const r = reader();
  readAt(r, H2, [cH2, cH, cB], shas, text, S2);
  return r;
}

test('finding 4 (S-020 AC47): a push changing a frozen spec\'s body keeps its frozen event at the same commit, on a kept device and a fresh one alike', () => {
  // frozen_at a day: the last main-line change on or before it, H; the push's commit is a day later
  const kept = keptThenPush(SPEC('2026-11-14'), [H, B], SPEC('2026-11-14', 'It works, said better.'));
  const k = frozenOf(kept.form(REPO));
  assert.deepEqual(k, [`${PATH}@${H}`], 'the kept device keeps the frozen event at H');
  assert.deepEqual(frozenOf(fresh([H2, H, B], SPEC('2026-11-14', 'It works, said better.')).form(REPO)), k, 'a fresh device gives the same');
  // frozen_at a named commit
  const named = keptThenPush(SPEC(B.slice(0, 12)), [H, B], SPEC(B.slice(0, 12), 'Changed.'));
  const n = frozenOf(named.form(REPO));
  assert.deepEqual(n, [`${PATH}@${B}`]);
  assert.deepEqual(frozenOf(fresh([H2, H, B], SPEC(B.slice(0, 12), 'Changed.')).form(REPO)), n);
});

test('finding 4: where the later change could move the answer, the kept device gives what a fresh one gives or no event, never a guess (AC1)', () => {
  // no frozen_at, one change held: a whole history now holds two, and gives none; so does the kept device
  const one = keptThenPush(SPEC(null), [B], SPEC(null, 'Changed.'));
  assert.deepEqual(frozenOf(one.form(REPO)), []);
  assert.deepEqual(frozenOf(fresh([H2, B], SPEC(null, 'Changed.')).form(REPO)), []);
  // frozen_at a day the push's commit falls on: the push may have changed it, which no read held can tell
  const sameDay = keptThenPush(SPEC('2026-11-15'), [H, B], SPEC('2026-11-15', 'Changed.'));
  assert.deepEqual(frozenOf(sameDay.form(REPO)), [], 'no event rather than a guess');
  // before the new text is read the event waits for it
  const r = reader();
  readAt(r, H, [cH, cB], [H, B], SPEC('2026-11-14'), S1);
  r.head(H2);
  const ctx = { cycle: 3, head: H2, tree: new Map([[PATH, { sha: S2 }]]), deskHistory: () => null, deskBlob: () => null };
  const cmp = r.plan(25, ctx);
  r.apply(cmp, cmp.map((it) => (it.k === 'compare' ? { ok: true, status: 'ahead', last: 1, commits: [cH2] } : { ok: true, next: null, list: [] })), 3);
  r.plan(25, { ...ctx, cycle: 4 });
  assert.deepEqual(frozenOf(r.form(REPO)), []);
  // a rewritten main drops the held history (S-025 AC4)
  const k = keptThenPush(SPEC('2026-11-14'), [H, B], SPEC('2026-11-14', 'x'));
  const D = 'd'.repeat(40);
  k.head(D);
  const c2 = k.plan(25, { cycle: 5, head: D, tree: new Map([[PATH, { sha: S2 }]]), deskHistory: () => null, deskBlob: () => null });
  k.apply(c2, c2.map((it) => (it.k === 'compare' ? { ok: true, status: 'diverged', last: 1, commits: [] } : { ok: true, next: null, list: [] })), 5);
  assert.equal(k.state.changes.size + k.state.grown.size, 0);
});

test('finding 2: a two-page spec history interrupted between its pages finishes, at the next open, with its changes and its frozen event', () => {
  const r = reader();
  r.head(H);
  const ctx = { cycle: 1, head: H, tree: new Map([[PATH, { sha: S1 }]]), deskHistory: () => null, deskBlob: () => null };
  const first = r.plan(25, ctx);
  r.apply(first, first.map((it) => (it.k === 'list' ? { ok: true, last: 1, commits: [cH, cB] } : { ok: true, next: null, list: [] })), 1);
  const p1 = r.plan(25, { ...ctx, cycle: 2 });
  r.apply(p1, p1.map((it) => (it.k === 'history' ? { ok: true, last: 2, shas: [H] } : { ok: true, text: SPEC('2026-11-14') })), 2);
  assert.ok(!r.done(), 'page 2 is not read: the device closes here');
  const again = reader();
  assert.ok(again.restore(JSON.parse(JSON.stringify(r.keep()))));
  const p2 = again.plan(25, { ...ctx, cycle: 3 });
  assert.deepEqual(p2.filter((it) => it.k !== 'branches').map((it) => [it.k, it.page]), [['history', 2]], 'the last page only (and a new opening\'s branches round)');
  again.apply(p2, p2.map((it) => (it.k === 'history' ? { ok: true, last: 2, oldest: cB, shas: [B] } : { ok: true, next: null, list: [] })), 3);
  assert.ok(again.done());
  assert.deepEqual(frozenOf(again.form(REPO)), [`${PATH}@${H}`]);
  assert.deepEqual(frozenOf(fresh([H2, H, B], SPEC('2026-11-14')).form(REPO)).length, 1);
});

// ---------- finding 1, on the desk ----------
const SD = CONFIG.projects.find((p) => p.model === 'v3');
const T0 = Date.parse('2026-12-10T18:00:00Z');
const ROOT = 'e'.repeat(40);
const TREE = '9'.repeat(40);
const MAIN = [C(H, '2026-12-10T17:00:00Z', [ROOT]), C(ROOT, '2026-12-09T00:00:00Z', [])];
const DSPEC = '# Spec S-001 — Build it\n\nstatus: frozen   frozen_at: 2026-12-10   workstream: P-001\nmilestones: M2\n';
const DPATH = 'specs/S-001.md';

function makeCall(clock) {
  return async (path, body) => {
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(),
        head: body.head ? null : { sha: H, treeSha: TREE, committedAt: '2026-12-10T17:00:00Z' }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
        tree: body.head ? null : JSON.stringify({ sha: TREE, truncated: false, tree: [{ path: DPATH, mode: '100644', type: 'blob', sha: S1, size: DSPEC.length }] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => {
      if (it.k === 'list') return { ok: true, last: 1, commits: it.page === 1 ? MAIN : [] };
      if (it.k === 'branches') return { ok: true, next: null, list: [{ name: 'main', commit: MAIN[0] }] };
      if (it.k === 'history') return { ok: true, last: 1, oldest: MAIN[1], shas: it.path === DPATH ? [H, ROOT] : [] };
      if (it.k === 'blob') return it.sha === S1 ? { ok: true, text: DSPEC } : { ok: false, status: 404 };
      return { ok: false, status: 404 };
    };
    const blobs = (body.blobs || []).includes(S1) ? { [S1]: DSPEC } : {};
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs, history: {}, compare: {},
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
}
const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
async function open(store, minutes) {
  const clock = fakeClock(T0);
  const pageStore = memoryPageStore(store);
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call: makeCall(clock), clock, store: createStore(null), pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  desk.wantPage(SD.name);
  desk.start();
  for (let m = 0; m < minutes; m++) { await clock.runUntil(T0 + m * 60_000 + 1000); await settle(); }
  const page = desk.states.get(SD.name).page;
  const out = { restored: page.restored, done: page.done(), frozen: frozenOf(page.form(SD.repo)) };
  desk.keepPages();
  desk.stop();
  await settle();
  return { ...out, store: pageStore.dump() };
}

test('finding 1 (S-025 AC4): a kept read of an older form is not restored, its store name is deleted, and the frozen events appear on the next read', async () => {
  assert.equal(PAGE_STORE_VERSION, 4);
  assert.equal(pageStoreName(SD.name), `${SD.name}#page-v4`);
  const now = await open({}, 4);
  assert.ok(now.done);
  assert.deepEqual(now.frozen, [`${DPATH}@${H}`]);
  const v4 = now.store[pageStoreName(SD.name)];
  assert.equal(v4.v, 4, 'kept under the new form\'s store name');
  // the read as the oldest form kept it: no spec histories, v1, under the project's bare name
  const { changes, histFirst, grown, ...rest } = JSON.parse(JSON.stringify(v4));
  const v1 = { ...rest, v: 1 };
  const later = await open({ [SD.name]: v1 }, 4);
  assert.equal(later.restored, false, 'the older form is not restored');
  assert.ok(!(SD.name in later.store), 'its store name is deleted');
  assert.equal(later.store[pageStoreName(SD.name)].v, 4);
  assert.ok(later.done);
  assert.deepEqual(later.frozen, [`${DPATH}@${H}`], 'the frozen event, read afresh');
  // rounds 9 and 14: a v2 or v3 read, kept by this item's earlier builds under `#page-v2` or `#page-v3`, is not restored
  // and its name is deleted
  for (const v of [2, 3]) {
    const name = `${SD.name}#page-v${v}`;
    const from = await open({ [name]: { ...JSON.parse(JSON.stringify(v4)), v } }, 4);
    assert.equal(from.restored, false, `a v${v} read is not restored`);
    assert.ok(!(name in from.store), 'its store name is deleted');
    assert.equal(from.store[pageStoreName(SD.name)].v, 4);
    assert.deepEqual(from.frozen, [`${DPATH}@${H}`], 'the frozen event, read afresh');
  }
});

// ---------- round 4: the freezing push on a kept device (the Reviewer's round 2, finding 4's remaining case) ----------
const H3 = 'f'.repeat(40);
const cH3 = C(H3, '2026-11-16T00:00:00Z', [H2]);
const DRAFT = (body = 'It works.') => `# Spec S-040 — x\n\nstatus: drafted   workstream: P-001\nwork-type: fix   design_id: P-001\n\n${body}\n`;

/** A push read as ahead on a held read: the compare's commits, then the new blob where the spec changed. */
function pushTo(r, head, commits, blob, text, cycle) {
  r.head(head);
  const ctx = { cycle, head, tree: new Map([[PATH, { sha: blob }]]), deskHistory: () => null, deskBlob: () => null };
  const cmp = r.plan(25, ctx);
  r.apply(cmp, cmp.map((it) => (it.k === 'compare' ? { ok: true, status: 'ahead', last: 1, commits } : { ok: true, next: null, list: [] })), cycle);
  const after = r.plan(25, { ...ctx, cycle: cycle + 1 });
  assert.ok(after.every((it) => it.k === 'blob'), 'no history read (S-025 AC4)');
  r.apply(after, after.map(() => ({ ok: true, text })), cycle + 1);
  assert.ok(r.done());
  return r;
}
const keptFrom = (r) => { const k = reader(); assert.ok(k.restore(JSON.parse(JSON.stringify(r.keep())))); return k; };

test('round 4 (S-020 AC47): a spec drafted on main and frozen by a one-commit push shows "A spec is frozen" at that push on a kept device, as on a fresh one', () => {
  const S3 = '3'.repeat(40);
  // drafted at H; the device keeps its read there
  const r = reader();
  readAt(r, H, [cH, cB], [H], DRAFT(), S1);
  assert.deepEqual(frozenOf(r.form(REPO)), []);
  // push H2 freezes it (frozen_at H2's day); the kept device reads it as ahead
  const kept = pushTo(keptFrom(r), H2, [cH2], S2, SPEC('2026-11-15'), 3);
  assert.deepEqual(frozenOf(kept.form(REPO)), [`${PATH}@${H2}`], 'the kept device dates it at the freezing push');
  // it holds across the next keep and a later push H3 that leaves the spec alone
  const later = pushTo(keptFrom(kept), H3, [cH3], S2, SPEC('2026-11-15'), 5);
  assert.deepEqual(frozenOf(later.form(REPO)), [`${PATH}@${H2}`], 'still at H2 after H3');
  // a fresh device at H3 reads the spec's whole history there and gives the same
  const f = reader();
  readAt(f, H3, [cH3, cH2, cH, cB], [H2, H], SPEC('2026-11-15'), S2);
  assert.deepEqual(frozenOf(f.form(REPO)), [`${PATH}@${H2}`]);
  // frozen_at naming the push's commit, and none at all, give the same on both
  for (const text of [SPEC(H2.slice(0, 10)), SPEC(null)]) {
    const k = pushTo(keptFrom(r), H2, [cH2], S2, text, 3);
    const g = reader();
    readAt(g, H2, [cH2, cH, cB], [H2, H], text, S2);
    assert.deepEqual(frozenOf(k.form(REPO)), frozenOf(g.form(REPO)));
    assert.equal(frozenOf(k.form(REPO)).length, text === SPEC(null) ? 0 : 1);
  }
  // a later push changing the frozen spec's body keeps the event where a fresh device has it: H3, one single-parent
  // commit on H2 that leaves the spec's blob unchanged, provably did not touch it, so H2 still folds (round 7)
  const E = 'e'.repeat(40);
  const cE = C(E, '2026-11-17T00:00:00Z', [H3]);
  const body = pushTo(keptFrom(later), E, [cE], S3, SPEC('2026-11-15', 'Said better.'), 7);
  assert.deepEqual(freshAt(E, [cE, cH3, cH2, cH, cB], [E, H2, H], SPEC('2026-11-15', 'Said better.'), S3), [`${PATH}@${H2}`]);
  assert.deepEqual(frozenOf(body.form(REPO)), [`${PATH}@${H2}`]);
});

test('round 4: a push of two first-parent commits that freezes a spec gives no event on the kept device, never a guess (AC1; a known limit)', () => {
  const r = reader();
  readAt(r, H, [cH, cB], [H], DRAFT(), S1);
  const kept = pushTo(keptFrom(r), H3, [cH2, cH3], S2, SPEC('2026-11-15'), 3);
  assert.deepEqual(frozenOf(kept.form(REPO)), [], 'which of the two froze it is not read');
  // a spec drafted and left drafted by a one-commit push gives none either
  const still = pushTo(keptFrom(r), H2, [cH2], S2, DRAFT('Changed.'), 3);
  assert.deepEqual(frozenOf(still.form(REPO)), []);
});

// ---------- round 5: a settled push folds into the held history on the spec's next change (the Reviewer's round 3, finding 1) ----------
const S3 = '3'.repeat(40);
const S4 = '6'.repeat(40);
const H4 = '5'.repeat(40);
const cH4 = C(H4, '2026-11-17T00:00:00Z', [H3]);
/** A push read as ahead whose new text is not read before the next push comes. */
function pushUnread(r, head, commits, blob, cycle) {
  r.head(head);
  const ctx = { cycle, head, tree: new Map([[PATH, { sha: blob }]]), deskHistory: () => null, deskBlob: () => null };
  const cmp = r.plan(25, ctx);
  r.apply(cmp, cmp.map((it) => (it.k === 'compare' ? { ok: true, status: 'ahead', last: 1, commits } : { ok: true, next: null, list: [] })), cycle);
  const after = r.plan(25, { ...ctx, cycle: cycle + 1 });
  assert.ok(after.every((it) => it.k === 'blob'), 'no history read (S-025 AC4)');
  return r;
}
const freshAt = (head, commits, shas, text, blob) => { const f = reader(); readAt(f, head, commits, shas, text, blob); return frozenOf(f.form(REPO)); };
const drafted = () => { const r = reader(); readAt(r, H, [cH, cB], [H], DRAFT(), S1); return r; };

test('round 5 (S-020 AC47): edited while drafted by one push, frozen by the next, a kept device dates the freeze as a fresh device does, in one session and across keep/restore', () => {
  for (const text of [SPEC('2026-11-16'), SPEC(H3.slice(0, 10)), SPEC(null)]) {
    const want = freshAt(H3, [cH3, cH2, cH, cB], [H3, H2, H], text, S3);
    assert.deepEqual(want, text === SPEC(null) ? [] : [`${PATH}@${H3}`], 'a fresh device at H3');
    // one session: no keep between the pushes
    const one = pushTo(pushTo(drafted(), H2, [cH2], S2, DRAFT('Changed.'), 3), H3, [cH3], S3, text, 5);
    assert.deepEqual(frozenOf(one.form(REPO)), want, 'one session');
    // kept and restored before each push, and after the freeze
    const k2 = pushTo(keptFrom(drafted()), H2, [cH2], S2, DRAFT('Changed.'), 3);
    const k3 = pushTo(keptFrom(k2), H3, [cH3], S3, text, 5);
    assert.deepEqual(frozenOf(k3.form(REPO)), want, 'across keep/restore');
    assert.deepEqual(frozenOf(keptFrom(k3).form(REPO)), want, 'restored again at H3');
    assert.deepEqual(k3.state.changes.get(PATH), [H2, H], 'the edit push is folded; the history is whole to H2');
  }
});

test('round 5: edit, edit, freeze, each a one-commit push, gives the fresh device\'s frozen event on a kept device', () => {
  const text = SPEC('2026-11-17');
  const want = freshAt(H4, [cH4, cH3, cH2, cH, cB], [H4, H3, H2, H], text, S4);
  assert.deepEqual(want, [`${PATH}@${H4}`]);
  const k2 = pushTo(keptFrom(drafted()), H2, [cH2], S2, DRAFT('Edit one.'), 3);
  const k3 = pushTo(keptFrom(k2), H3, [cH3], S3, DRAFT('Edit two.'), 5);
  assert.deepEqual(frozenOf(k3.form(REPO)), []);
  const k4 = pushTo(keptFrom(k3), H4, [cH4], S4, text, 7);
  assert.deepEqual(frozenOf(k4.form(REPO)), want);
  assert.deepEqual(frozenOf(keptFrom(k4).form(REPO)), want);
});

test('round 5: removed limit, a second push before the freezing text is read: the freeze keeps its fresh date', () => {
  // push H2 freezes the spec; push H3 edits its body before H2's text is read
  for (const at of ['2026-11-15', H2.slice(0, 10)]) {
    const t3 = SPEC(at, 'Said better.');
    const want = freshAt(H3, [cH3, cH2, cH, cB], [H3, H2, H], t3, S3);
    assert.deepEqual(want, [`${PATH}@${H2}`]);
    const k = pushUnread(keptFrom(drafted()), H2, [cH2], S2, 3);
    const k3 = pushTo(keptFrom(k), H3, [cH3], S3, t3, 5);
    assert.ok(!k3.state.texts.has(S2), 'the freezing text was never read');
    assert.deepEqual(frozenOf(k3.form(REPO)), want);
    assert.deepEqual(frozenOf(keptFrom(k3).form(REPO)), want);
  }
});

test('round 5: removed limit, an old text not held: an earlier push whose text was never read still folds, so a later freeze is dated', () => {
  // H2 edits (its text never read), H3 edits again (read), H4 freezes
  const text = SPEC('2026-11-17');
  const want = freshAt(H4, [cH4, cH3, cH2, cH, cB], [H4, H3, H2, H], text, S4);
  const k2 = pushUnread(keptFrom(drafted()), H2, [cH2], S2, 3);
  const k3 = pushTo(keptFrom(k2), H3, [cH3], S3, DRAFT('Edit two.'), 5);
  assert.ok(!k3.state.texts.has(S2));
  const k4 = pushTo(keptFrom(k3), H4, [cH4], S4, text, 7);
  assert.deepEqual(frozenOf(k4.form(REPO)), want);
  assert.deepEqual(want, [`${PATH}@${H4}`]);
});

test('round 5: still a limit, the freezing push\'s own old text not held gives no event, never a guess (AC1); a multi-commit push folds nothing', () => {
  // H2 edits (its text never read), H3 freezes: whether H3 froze it is not read on the kept device
  const k = pushTo(keptFrom(pushUnread(keptFrom(drafted()), H2, [cH2], S2, 3)), H3, [cH3], S3, SPEC('2026-11-16'), 5);
  assert.deepEqual(frozenOf(k.form(REPO)), []);
  assert.deepEqual(k.state.changes.get(PATH), [H2, H], 'H2 is folded all the same');
  // a two-commit edit push is not folded; the later freezing push then gives no event
  const m = pushTo(keptFrom(drafted()), H3, [cH2, cH3], S2, DRAFT('Changed.'), 3);
  assert.equal(m.state.pushed.size, 0);
  const m4 = pushTo(keptFrom(m), H4, [cH4], S4, SPEC('2026-11-17'), 5);
  assert.deepEqual(m4.state.changes.get(PATH), [H], 'nothing folded after a multi-commit push');
  assert.deepEqual(frozenOf(m4.form(REPO)), []);
});

// ---------- round 6: a hidden change-and-restore between pushes (the Reviewer's round 4, finding 1) ----------
// A push of several commits that changes the spec and then restores its exact text leaves the tree unchanged, so the
// kept device never sees those commits. A recorded push folds only where the new push is one first-parent commit whose
// parent is the recorded push's own commit; otherwise the kept device gives no event rather than a guess (AC1).
const P1 = '7'.repeat(40);
const R1 = '8'.repeat(40);
const R2 = '4'.repeat(40);
const Z = '0'.repeat(40);
const hidden = (p1Day, rDay) => {
  const cP1 = C(P1, `2026-11-${p1Day}T00:00:00Z`, [H]);
  const cR1 = C(R1, `2026-11-${rDay}T00:00:00Z`, [P1]);
  const cR2 = C(R2, `2026-11-${rDay}T12:00:00Z`, [R1]);
  const cZ = C(Z, '2026-11-17T00:00:00Z', [R2]);
  return { cP1, cR1, cR2, cZ };
};

test('round 6, a known limit since round 12 (L-0112, L-0113): an edit push, then one push that freezes and restores the edit, then a freezing push: the kept device gives P1, where a fresh device gives R2', () => {
  // Rounds 6 to 11 gave no event here. Since round 12 a move whose two ends hold the same blob for the spec is taken as
  // not touching it (L-0113), so P1, folded at the move, is the last change the kept device holds before frozen_at's day
  const { cP1, cR1, cR2, cZ } = hidden('15', '16');
  const p1Text = DRAFT('Edited.');
  const zText = SPEC('2026-11-16');
  const want = freshAt(Z, [cZ, cR2, cR1, cP1, cH, cB], [Z, R2, R1, P1, H], zText, S4);
  assert.deepEqual(want, [`${PATH}@${R2}`], 'a fresh device dates it at R2');
  // across keep/restore before each push
  const k1 = pushTo(keptFrom(drafted()), P1, [cP1], S2, p1Text, 3);
  const k2 = pushTo(keptFrom(k1), R2, [cR1, cR2], S2, p1Text, 5);
  assert.equal(k2.state.pushed.size, 0, 'the two-commit push drops the recorded push though the spec\'s blob is unchanged');
  const k3 = pushTo(keptFrom(k2), Z, [cZ], S4, zText, 7);
  assert.deepEqual(frozenOf(k3.form(REPO)), [`${PATH}@${P1}`], 'known limit: P1, where a fresh device gives R2');
  assert.deepEqual(frozenOf(keptFrom(k3).form(REPO)), [`${PATH}@${P1}`]);
  assert.deepEqual(k3.state.changes.get(PATH), [P1, H], 'since round 11 P1, current at the two-commit push, is folded there; the history is whole only to P1');
  // one session
  const one = pushTo(pushTo(pushTo(drafted(), P1, [cP1], S2, p1Text, 3), R2, [cR1, cR2], S2, p1Text, 5), Z, [cZ], S4, zText, 7);
  assert.deepEqual(frozenOf(one.form(REPO)), [`${PATH}@${P1}`]);
});

test('round 6, a known limit since round 12 (L-0112, L-0113): a freezing push, then one push that edits and restores the body, then a body edit: the kept device gives P1, where a fresh device gives R2', () => {
  // Rounds 6 to 11 gave no event after P1 here; since round 12 the two-commit move that leaves the blob as it was is taken
  // as not touching the spec (L-0113)
  const { cP1, cR1, cR2, cZ } = hidden('15', '15');
  const p1Text = SPEC('2026-11-15');
  const zText = SPEC('2026-11-15', 'Said better.');
  const want = freshAt(Z, [cZ, cR2, cR1, cP1, cH, cB], [Z, R2, R1, P1, H], zText, S4);
  assert.deepEqual(want, [`${PATH}@${R2}`], 'a fresh device dates it at R2');
  const k1 = pushTo(keptFrom(drafted()), P1, [cP1], S2, p1Text, 3);
  assert.deepEqual(frozenOf(k1.form(REPO)), [`${PATH}@${P1}`], 'at P1 the kept device dates it there, as a fresh device does');
  const k2 = pushTo(keptFrom(k1), R2, [cR1, cR2], S2, p1Text, 5);
  assert.deepEqual(freshAt(R2, [cR2, cR1, cP1, cH, cB], [R2, R1, P1, H], p1Text, S2), [`${PATH}@${R2}`]);
  assert.deepEqual(frozenOf(k2.form(REPO)), [`${PATH}@${P1}`], 'known limit: P1 at R2, where a fresh device gives R2');
  const k3 = pushTo(keptFrom(k2), Z, [cZ], S4, zText, 7);
  assert.deepEqual(frozenOf(k3.form(REPO)), [`${PATH}@${P1}`], 'known limit: P1 at Z, where a fresh device gives R2');
  assert.deepEqual(frozenOf(keptFrom(k3).form(REPO)), [`${PATH}@${P1}`]);
  const one = pushTo(pushTo(pushTo(drafted(), P1, [cP1], S2, p1Text, 3), R2, [cR1, cR2], S2, p1Text, 5), Z, [cZ], S4, zText, 7);
  assert.deepEqual(frozenOf(one.form(REPO)), [`${PATH}@${P1}`]);
});

test('round 6: a recorded push still folds where the new push\'s one commit sits on it', () => {
  const { cP1 } = hidden('15', '16');
  const cZ1 = C(Z, '2026-11-16T00:00:00Z', [P1]);
  const zText = SPEC('2026-11-16');
  const want = freshAt(Z, [cZ1, cP1, cH, cB], [Z, P1, H], zText, S4);
  assert.deepEqual(want, [`${PATH}@${Z}`]);
  const k = pushTo(keptFrom(pushTo(keptFrom(drafted()), P1, [cP1], S2, DRAFT('Edited.'), 3)), Z, [cZ1], S4, zText, 5);
  assert.deepEqual(frozenOf(k.form(REPO)), want);
  assert.deepEqual(k.state.changes.get(PATH), [P1, H]);
});

// ---------- round 7: a recorded push passes over seen one-commit pushes that leave the spec alone ----------
test('round 7: an edit push, then a one-commit push leaving the spec alone, then a freezing push: the kept device dates the freeze as a fresh device does', () => {
  const { cP1 } = hidden('15', '16');
  const Q = '9'.repeat(40);
  const cQ = C(Q, '2026-11-16T00:00:00Z', [P1]);
  const cZq = C(Z, '2026-11-17T00:00:00Z', [Q]);
  const zText = SPEC('2026-11-17');
  const want = freshAt(Z, [cZq, cQ, cP1, cH, cB], [Z, P1, H], zText, S4);
  assert.deepEqual(want, [`${PATH}@${Z}`]);
  const k1 = pushTo(keptFrom(drafted()), P1, [cP1], S2, DRAFT('Edited.'), 3);
  const kq = pushTo(keptFrom(k1), Q, [cQ], S2, DRAFT('Edited.'), 5);
  assert.deepEqual(kq.state.pushed.get(PATH) && kq.state.pushed.get(PATH).at, Q, 'the record moves on to Q');
  const k = pushTo(keptFrom(kq), Z, [cZq], S4, zText, 7);
  assert.deepEqual(frozenOf(k.form(REPO)), want);
  assert.deepEqual(k.state.changes.get(PATH), [P1, H]);
  const one = pushTo(pushTo(pushTo(drafted(), P1, [cP1], S2, DRAFT('Edited.'), 3), Q, [cQ], S2, DRAFT('Edited.'), 5), Z, [cZq], S4, zText, 7);
  assert.deepEqual(frozenOf(one.form(REPO)), want);
});

test('round 7: a multi-commit push leaving the spec alone between the recorded push and its next change gives no event, never a guess (AC1)', () => {
  const { cP1, cR1, cR2, cZ } = hidden('15', '16');
  const zText = SPEC('2026-11-17');
  // R1 and R2 leave the spec alone; a fresh device dates the freeze at Z, but the kept device cannot see that R1 and R2
  // did not change and restore it, so it gives none
  assert.deepEqual(freshAt(Z, [cZ, cR2, cR1, cP1, cH, cB], [Z, P1, H], zText, S4), [`${PATH}@${Z}`]);
  const k1 = pushTo(keptFrom(drafted()), P1, [cP1], S2, DRAFT('Edited.'), 3);
  const k2 = pushTo(keptFrom(k1), R2, [cR1, cR2], S2, DRAFT('Edited.'), 5);
  assert.equal(k2.state.pushed.size, 0);
  const k3 = pushTo(keptFrom(k2), Z, [cZ], S4, zText, 7);
  assert.deepEqual(frozenOf(k3.form(REPO)), []);
  assert.deepEqual(k3.state.changes.get(PATH), [P1, H], 'since round 11 P1, current at the two-commit push, is folded there');
  // a merge leaving the spec alone drops it too
  const M = '3'.repeat(39) + '4';
  const cM = C(M, '2026-11-16T00:00:00Z', [P1, B]);
  const cZm = C(Z, '2026-11-17T00:00:00Z', [M]);
  const km = pushTo(keptFrom(k1), M, [cM], S2, DRAFT('Edited.'), 5);
  assert.equal(km.state.pushed.size, 0);
  assert.deepEqual(frozenOf(pushTo(keptFrom(km), Z, [cZm], S4, zText, 7).form(REPO)), []);
});

// ---------- round 8: a record kept without `at` by an earlier build (the Reviewer's round 5, finding 1) ----------
const restoredFrom = (k) => { const r = reader(); assert.ok(r.restore(k)); return r; };

test('round 8: a store kept by an earlier build holding a push record without `at`, behind a hidden change-and-restore, gives no event, never P1', () => {
  const { cP1, cR1, cR2 } = hidden('15', '15');
  const p1Text = SPEC('2026-11-15');
  assert.deepEqual(freshAt(R2, [cR2, cR1, cP1, cH, cB], [R2, R1, P1, H], p1Text, S2), [`${PATH}@${R2}`], 'a fresh device dates it at R2');
  const k1 = pushTo(keptFrom(drafted()), P1, [cP1], S2, p1Text, 3);
  const atP1 = JSON.parse(JSON.stringify(k1.keep()));
  const k2 = pushTo(keptFrom(k1), R2, [cR1, cR2], S2, p1Text, 5);
  const atR2 = JSON.parse(JSON.stringify(k2.keep()));
  assert.equal(atR2.filesAt, R2);
  assert.deepEqual(atR2.pushed, {});
  // the store as f67bfe74 kept it at R2: the record from P1, without `at`, kept across the two-commit push, the history
  // held whole only to H (no fold at the move), and no steps (`dirty`), which that build did not keep
  const { at, ...old } = atP1.pushed[PATH];
  assert.equal(at, P1);
  const { dirty, ...noSteps } = atR2;
  const f67 = { ...noSteps, changes: { [PATH]: [H] }, grown: { [PATH]: H } };
  const stale = restoredFrom({ ...f67, pushed: { [PATH]: old } });
  assert.deepEqual(stale.state.dirty.get(PATH), [[H, R2]], 'a store without steps counts the whole range since H as changed');
  assert.equal(stale.state.pushed.size, 0, 'the record without `at` is dropped: its commit is not the tree kept');
  assert.deepEqual(frozenOf(stale.form(REPO)), [], 'no event rather than a guess, never P1');
  // a record with a stale `at`, however it came to be held, dates nothing either
  const staleAt = restoredFrom({ ...f67, pushed: { [PATH]: { ...old, at: P1 } } });
  assert.deepEqual(frozenOf(staleAt.form(REPO)), [], 'form() reads a recorded push only where its `at` is the tree last taken');
});

test('round 8: a push record without `at` kept at its own commit is restored and dates the freeze as a fresh device does', () => {
  const { cP1 } = hidden('15', '15');
  const p1Text = SPEC('2026-11-15');
  const want = freshAt(P1, [cP1, cH, cB], [P1, H], p1Text, S2);
  assert.deepEqual(want, [`${PATH}@${P1}`]);
  const atP1 = JSON.parse(JSON.stringify(pushTo(keptFrom(drafted()), P1, [cP1], S2, p1Text, 3).keep()));
  const { at, ...old } = atP1.pushed[PATH];
  const r = restoredFrom({ ...atP1, pushed: { [PATH]: old } });
  assert.deepEqual(r.state.pushed.get(PATH), { ...old, at: P1 });
  assert.deepEqual(frozenOf(r.form(REPO)), want);
});

// ---------- round 9 and round 10: a hidden change-and-restore inside one move (L-0112) ----------
// A move to a new tree that is not one single-parent commit on the tree last taken (several commits, a merge, a gap) may
// change a spec and restore its exact text inside it, unseen. Under the owner's answer L-0112 ("Keep the date",
// questions/P-005-kept-freeze.md) the held spec histories are kept across such a move, so a frozen spec's event stays
// on a kept device after a merge; push records are still dropped there. The cases below are KNOWN LIMITS: they assert
// today's answer on the kept device, which differs from a fresh device's.
const X2 = 'ab'.repeat(20);
const X3 = 'cd'.repeat(20);
const X4 = 'ef'.repeat(20);

test('round 9 (a), a known limit (L-0112): a history read whole at a freezing push keeps its date across one push that unfreezes and refreezes with the same text', () => {
  const cX2 = C(X2, '2026-11-15T00:00:00Z', [H]);
  const cR1 = C(R1, '2026-11-15T06:00:00Z', [X2]);
  const cR2 = C(R2, '2026-11-15T12:00:00Z', [R1]);
  const cX4 = C(X4, '2026-11-16T00:00:00Z', [R2]);
  const x2Text = SPEC('2026-11-15');
  const x4Text = SPEC('2026-11-15', 'Said better.');
  assert.deepEqual(freshAt(X4, [cX4, cR2, cR1, cX2, cH, cB], [X4, R2, R1, X2, H], x4Text, S4), [`${PATH}@${R2}`], 'a fresh device dates it at R2');
  // the spec's whole history read at X2 and kept there: the kept device keeps X2, which a fresh device does not name
  const atX2 = () => { const r = reader(); readAt(r, X2, [cX2, cH, cB], [X2, H], x2Text, S2); return r; };
  const h2 = pushTo(keptFrom(atX2()), R2, [cR1, cR2], S2, x2Text, 5);
  assert.deepEqual(h2.state.changes.get(PATH), [X2, H], 'the held history is kept across the move (L-0112)');
  assert.deepEqual(frozenOf(h2.form(REPO)), [`${PATH}@${X2}`], 'known limit: X2 at R2, where a fresh device gives R2');
  const h3 = pushTo(keptFrom(h2), X4, [cX4], S4, x4Text, 7);
  assert.deepEqual(frozenOf(h3.form(REPO)), [`${PATH}@${X2}`], 'known limit: X2 at X4, where a fresh device gives R2');
  // X2 as a recorded push instead (kept at the draft at H): since round 11 the record is folded at the move and since
  // round 12 the move is taken as not touching the spec, so this gives X2 too, the same known limit
  const k1 = pushTo(keptFrom(drafted()), X2, [cX2], S2, x2Text, 3);
  const k2 = pushTo(keptFrom(k1), R2, [cR1, cR2], S2, x2Text, 5);
  assert.equal(k2.state.pushed.size, 0);
  assert.deepEqual(frozenOf(k2.form(REPO)), [`${PATH}@${X2}`], 'known limit');
  assert.deepEqual(frozenOf(pushTo(keptFrom(k2), X4, [cX4], S4, x4Text, 7).form(REPO)), [`${PATH}@${X2}`], 'known limit');
});

test('round 9 (b), a known limit (L-0112): a history read at a draft keeps its date across one push that freezes and reverts, then a refreeze with the same text', () => {
  const cX2 = C(X2, '2026-11-15T00:00:00Z', [H]);
  const cX3 = C(X3, '2026-11-15T12:00:00Z', [X2]);
  const cX4 = C(X4, '2026-11-16T00:00:00Z', [X3]);
  const frozenText = SPEC('2026-11-15');
  assert.deepEqual(freshAt(X4, [cX4, cX3, cX2, cH, cB], [X4, X3, X2, H], frozenText, S4), [`${PATH}@${X3}`], 'a fresh device dates it at X3');
  const k2 = pushTo(keptFrom(drafted()), X3, [cX2, cX3], S1, DRAFT(), 3);
  assert.deepEqual(k2.state.changes.get(PATH), [H], 'the held history is kept across the move (L-0112)');
  const k3 = pushTo(keptFrom(k2), X4, [cX4], S4, frozenText, 5);
  assert.deepEqual(frozenOf(k3.form(REPO)), [`${PATH}@${H}`], 'known limit: H, where a fresh device gives X3');
  assert.deepEqual(frozenOf(keptFrom(k3).form(REPO)), [`${PATH}@${H}`]);
});

test('round 10 (L-0112): a kept device still shows a frozen spec\'s event after a merge that does not touch it, as a fresh device does', () => {
  // frozen at H (frozen_at H's day), read whole there and kept; a merge M brings in a side commit Y that leaves it alone
  const Y = '12'.repeat(20);
  const M = '34'.repeat(20);
  const cY = C(Y, '2026-11-15T00:00:00Z', [H]);
  const cM = C(M, '2026-11-16T00:00:00Z', [H, Y]);
  const text = SPEC('2026-11-14');
  const atH = () => { const r = reader(); readAt(r, H, [cH, cB], [H, B], text, S1); return r; };
  assert.deepEqual(frozenOf(atH().form(REPO)), [`${PATH}@${H}`]);
  const want = freshAt(M, [cM, cY, cH, cB], [H, B], text, S1);
  assert.deepEqual(want, [`${PATH}@${H}`], 'a fresh device at M');
  const k = pushTo(keptFrom(atH()), M, [cM, cY], S1, text, 3);
  assert.deepEqual(frozenOf(k.form(REPO)), want, 'the kept device, as the fresh one');
  assert.deepEqual(frozenOf(keptFrom(k).form(REPO)), want, 'and after keep/restore');
  // a later one-commit push changing its body keeps the event where a fresh device has it
  const cX4 = C(X4, '2026-11-17T00:00:00Z', [M]);
  const t4 = SPEC('2026-11-14', 'Said better.');
  const k4 = pushTo(keptFrom(k), X4, [cX4], S4, t4, 5);
  assert.deepEqual(frozenOf(k4.form(REPO)), freshAt(X4, [cX4, cM, cY, cH, cB], [X4, H, B], t4, S4));
  assert.deepEqual(frozenOf(k4.form(REPO)), [`${PATH}@${H}`]);
  // a two-commit push that leaves it alone, likewise
  const cY2 = C(X3, '2026-11-16T00:00:00Z', [H]);
  const cY3 = C(X2, '2026-11-16T06:00:00Z', [X3]);
  const k2 = pushTo(keptFrom(atH()), X2, [cY2, cY3], S1, text, 3);
  assert.deepEqual(frozenOf(k2.form(REPO)), freshAt(X2, [cY3, cY2, cH, cB], [H, B], text, S1));
  assert.deepEqual(frozenOf(k2.form(REPO)), [`${PATH}@${H}`]);
});

// ---------- round 11: a freeze seen arriving as a one-commit push keeps across a merge (the Design reviewer's round 7,
// finding 1; L-0112, L-0113) ----------
test('round 11 (route V): draft X1, freeze X2 seen as a one-commit push, merge M, a two-commit push P2, a body edit B: the kept device gives the fresh device\'s event throughout', () => {
  const X1 = H;
  const Y = '56'.repeat(20);
  const M = '78'.repeat(20);
  const Pa = '9a'.repeat(20);
  const Pb = 'bc'.repeat(20);
  const Bc = 'de'.repeat(20);
  const cX2 = C(X2, '2026-11-15T00:00:00Z', [X1]);
  const cY = C(Y, '2026-11-15T12:00:00Z', [X2]);
  const cM = C(M, '2026-11-16T00:00:00Z', [X2, Y]);
  const cPa = C(Pa, '2026-11-16T12:00:00Z', [M]);
  const cPb = C(Pb, '2026-11-17T00:00:00Z', [Pa]);
  const cBc = C(Bc, '2026-11-18T00:00:00Z', [Pb]);
  const frozen = SPEC('2026-11-15');
  const edited = SPEC('2026-11-15', 'Said better.');
  const line = [cBc, cPb, cPa, cM, cY, cX2, cH, cB];
  const wantM = freshAt(M, line.slice(3), [X2, X1], frozen, S2);
  const wantP2 = freshAt(Pb, line.slice(1), [X2, X1], frozen, S2);
  const wantB = freshAt(Bc, line, [Bc, X2, X1], edited, S3);
  for (const w of [wantM, wantP2, wantB]) assert.deepEqual(w, [`${PATH}@${X2}`], 'a fresh device dates it at X2');
  // across keep/restore before each move
  const k2 = pushTo(keptFrom(drafted()), X2, [cX2], S2, frozen, 3);
  assert.deepEqual(frozenOf(k2.form(REPO)), [`${PATH}@${X2}`], 'seen as a one-commit push');
  const kM = pushTo(keptFrom(k2), M, [cM, cY], S2, frozen, 5);
  assert.equal(kM.state.pushed.size, 0, 'the push record is dropped at the merge');
  assert.deepEqual(kM.state.changes.get(PATH), [X2, X1], 'after it is folded into the held history');
  assert.deepEqual(frozenOf(kM.form(REPO)), wantM, 'at M');
  assert.deepEqual(frozenOf(keptFrom(kM).form(REPO)), wantM, 'at M, restored');
  const kP = pushTo(keptFrom(kM), Pb, [cPa, cPb], S2, frozen, 7);
  assert.deepEqual(frozenOf(kP.form(REPO)), wantP2, 'at P2');
  assert.deepEqual(frozenOf(keptFrom(kP).form(REPO)), wantP2, 'at P2, restored');
  const kB = pushTo(keptFrom(kP), Bc, [cBc], S3, edited, 9);
  assert.deepEqual(frozenOf(kB.form(REPO)), wantB, 'at B');
  // one session
  const one = pushTo(pushTo(pushTo(pushTo(drafted(), X2, [cX2], S2, frozen, 3), M, [cM, cY], S2, frozen, 5), Pb, [cPa, cPb], S2, frozen, 7), Bc, [cBc], S3, edited, 9);
  assert.deepEqual(frozenOf(one.form(REPO)), wantB);
  // a record that is not current at the move (a tree taken past it that touched nothing is still current; a stale `at`
  // is not) is dropped unfolded
  const stale = keptFrom(k2);
  stale.state.pushed.set(PATH, { ...stale.state.pushed.get(PATH), at: B });
  const kS = pushTo(stale, M, [cM, cY], S2, frozen, 5);
  assert.deepEqual(kS.state.changes.get(PATH), [X1], 'not folded');
  assert.deepEqual(frozenOf(kS.form(REPO)), []);
});

// ---------- round 12: a same-day merge after a freeze (the Design reviewer's round 8, finding 1) ----------
// heldHolds no longer refuses on a later first-parent commit the device knows did not change the spec: one inside a
// single-commit step, or inside a move whose two ends hold the same blob for it (L-0112, L-0113)
const V = (() => {
  const X1d = 'f1'.repeat(20);
  const X2d = 'f2'.repeat(20);
  const Yd = 'f3'.repeat(20);
  const Md = 'f4'.repeat(20);
  const Pa = 'f5'.repeat(20);
  const Pb = 'f6'.repeat(20);
  const Bd = 'f7'.repeat(20);
  const Qd = 'f8'.repeat(20);
  const cX1 = C(X1d, '2026-12-19T10:00:00Z', [B]);
  const cX2 = C(X2d, '2026-12-20T08:00:00Z', [X1d]);
  const cY = C(Yd, '2026-12-20T09:00:00Z', [X2d]);
  const cM = C(Md, '2026-12-20T10:00:00Z', [X2d, Yd]);
  const cPa = C(Pa, '2026-12-20T11:00:00Z', [Md]);
  const cPb = C(Pb, '2026-12-20T12:00:00Z', [Pa]);
  const cBd = C(Bd, '2026-12-20T13:00:00Z', [Pb]);
  const cQ = C(Qd, '2026-12-20T11:00:00Z', [Md]);
  const draftAt = () => { const r = reader(); readAt(r, X1d, [cX1, cB], [X1d], DRAFT(), S1); return r; };
  return { X1d, X2d, Md, Pb, Bd, Qd, cX1, cX2, cY, cM, cPa, cPb, cBd, cQ, draftAt };
})();

test('round 12 (route V, same day): freeze X2 seen as a one-commit push, merge M on frozen_at\'s day, a two-commit push P2: the kept device gives the fresh device\'s event at M and P2, also across keep/restore', () => {
  const { X1d, X2d, Md, Pb, Bd, cX1, cX2, cY, cM, cPa, cPb, cBd, draftAt } = V;
  const frozen = SPEC('2026-12-20');
  const edited = SPEC('2026-12-20', 'Said better.');
  const wantM = freshAt(Md, [cM, cY, cX2, cX1, cB], [X2d, X1d], frozen, S2);
  const wantP2 = freshAt(Pb, [cPb, cPa, cM, cY, cX2, cX1, cB], [X2d, X1d], frozen, S2);
  assert.deepEqual(wantM, [`${PATH}@${X2d}`], 'a fresh device at M');
  assert.deepEqual(wantP2, [`${PATH}@${X2d}`], 'a fresh device at P2');
  const k2 = pushTo(keptFrom(draftAt()), X2d, [cX2], S2, frozen, 3);
  assert.deepEqual(frozenOf(k2.form(REPO)), [`${PATH}@${X2d}`]);
  const kM = pushTo(keptFrom(k2), Md, [cM, cY], S2, frozen, 5);
  assert.deepEqual(frozenOf(kM.form(REPO)), wantM, 'at M');
  assert.deepEqual(frozenOf(keptFrom(kM).form(REPO)), wantM, 'at M, restored');
  const kP = pushTo(keptFrom(kM), Pb, [cPa, cPb], S2, frozen, 7);
  assert.deepEqual(frozenOf(kP.form(REPO)), wantP2, 'at P2');
  assert.deepEqual(frozenOf(keptFrom(kP).form(REPO)), wantP2, 'at P2, restored');
  const one = pushTo(pushTo(pushTo(draftAt(), X2d, [cX2], S2, frozen, 3), Md, [cM, cY], S2, frozen, 5), Pb, [cPa, cPb], S2, frozen, 7);
  assert.deepEqual(frozenOf(one.form(REPO)), wantP2, 'one session');
  // B, a same-day body edit: the day rule gives B on a fresh device; the kept device cannot tell whether B is the last
  // change on or before the day it can date, and gives no event rather than a guess (AC1); the day rule is its own item
  const wantB = freshAt(Bd, [cBd, cPb, cPa, cM, cY, cX2, cX1, cB], [Bd, X2d, X1d], edited, S3);
  assert.deepEqual(wantB, [`${PATH}@${Bd}`], 'a fresh device at B (the day rule)');
  assert.deepEqual(frozenOf(pushTo(keptFrom(kP), Bd, [cBd], S3, edited, 9).form(REPO)), []);
});

test('round 12: a same-day one-commit push leaving the spec alone after the freeze (and a merge) keeps the fresh device\'s event', () => {
  const { X1d, X2d, Md, Qd, cX1, cX2, cY, cM, cQ, draftAt } = V;
  const frozen = SPEC('2026-12-20');
  const want = freshAt(Qd, [cQ, cM, cY, cX2, cX1, cB], [X2d, X1d], frozen, S2);
  assert.deepEqual(want, [`${PATH}@${X2d}`]);
  const kM = pushTo(keptFrom(pushTo(keptFrom(draftAt()), X2d, [cX2], S2, frozen, 3)), Md, [cM, cY], S2, frozen, 5);
  const kQ = pushTo(keptFrom(kM), Qd, [cQ], S2, frozen, 7);
  assert.deepEqual(frozenOf(kQ.form(REPO)), want, 'Q, on frozen_at\'s day, did not change the spec');
  assert.deepEqual(frozenOf(keptFrom(kQ).form(REPO)), want);
  // a same-day one-commit push that does change the spec still stops the held answer (it may be the day's last change)
  const kE = pushTo(keptFrom(kM), Qd, [cQ], S3, SPEC('2026-12-20', 'Edited the same day.'), 7);
  assert.deepEqual(freshAt(Qd, [cQ, cM, cY, cX2, cX1, cB], [Qd, X2d, X1d], SPEC('2026-12-20', 'Edited the same day.'), S3), [`${PATH}@${Qd}`]);
  assert.deepEqual(frozenOf(kE.form(REPO)), [], 'no event rather than a guess');
});

// ---------- round 13: a spec removed and added back (the Reviewer's round 9, findings 1 and 2) ----------
/** A push read as ahead whose tree is `tree` (path -> blob); `deskAdding` is the adding commit the desk's own read holds. */
function moveTo(r, head, commits, tree, cycle, deskAdding = null) {
  r.head(head);
  const ctx = { cycle, head, tree: new Map(Object.entries(tree).map(([p, b]) => [p, { sha: b }])), deskHistory: () => deskAdding, deskBlob: () => null };
  const cmp = r.plan(25, ctx);
  r.apply(cmp, cmp.map((it) => (it.k === 'compare' ? { ok: true, status: 'ahead', last: 1, commits } : { ok: true, next: null, list: [] })), cycle);
  const after = r.plan(25, { ...ctx, cycle: cycle + 1 });
  assert.deepEqual(after.filter((it) => it.k === 'history'), [], 'no history read: the desk holds the adding commit');
  r.apply(after, after.map(() => ({ ok: true, next: null, list: [] })), cycle + 1);
  return r;
}

test('round 13: a frozen spec removed and added back by one-commit pushes after a same-day merge gives no event on a kept device, never X2', () => {
  const { X1d, X2d, Md, cX1, cX2, cY, cM, draftAt } = V;
  const Rd = 'e1'.repeat(20);
  const Ad = 'e2'.repeat(20);
  const cR = C(Rd, '2026-12-20T11:00:00Z', [Md]);
  const cA = C(Ad, '2026-12-20T12:00:00Z', [Rd]);
  const frozen = SPEC('2026-12-20');
  assert.deepEqual(freshAt(Ad, [cA, cR, cM, cY, cX2, cX1, cB], [Ad, Rd, X2d, X1d], frozen, S2), [`${PATH}@${Ad}`], 'a fresh device at A');
  const check = (k, why) => {
    const kR = moveTo(keptFrom(k), Rd, [cR], {}, 7);
    assert.equal(kR.state.changes.has(PATH) || kR.state.grown.has(PATH) || kR.state.dirty.has(PATH), false, `${why}: the held history leaves with the file`);
    const kA = moveTo(keptFrom(kR), Ad, [cA], { [PATH]: S2 }, 9, X1d);
    assert.equal(kA.state.changes.has(PATH), false, `${why}: added back, it holds no history`);
    assert.deepEqual(frozenOf(kA.form(REPO)), [], `${why}: no event rather than a guess, never X2`);
    assert.deepEqual(frozenOf(keptFrom(kA).form(REPO)), []);
  };
  // the freeze seen as a one-commit push, folded at the merge (`grown` X2)
  const kM = pushTo(keptFrom(pushTo(keptFrom(draftAt()), X2d, [cX2], S2, frozen, 3)), Md, [cM, cY], S2, frozen, 5);
  assert.deepEqual(frozenOf(kM.form(REPO)), [`${PATH}@${X2d}`]);
  check(kM, 'folded');
  // the older form: the spec's whole history read at X2 itself (no `grown`), kept across the merge
  const atX2 = reader();
  readAt(atX2, X2d, [cX2, cX1, cB], [X2d, X1d], frozen, S2);
  const hM = pushTo(keptFrom(atX2), Md, [cM, cY], S2, frozen, 5);
  assert.deepEqual(frozenOf(hM.form(REPO)), [`${PATH}@${X2d}`]);
  check(hM, 'read whole');
});

test('round 13: a store whose steps lack the spec, or hold a malformed value for it, counts the whole range since `grown` as changed', () => {
  const { Md, Qd, cX2, cY, cM, cQ, draftAt } = V;
  const frozen = SPEC('2026-12-20');
  const kM = pushTo(keptFrom(pushTo(keptFrom(draftAt()), V.X2d, [cX2], S2, frozen, 3)), Md, [cM, cY], S2, frozen, 5);
  const kQ = pushTo(keptFrom(kM), Qd, [cQ], S2, frozen, 7);
  const k = JSON.parse(JSON.stringify(kQ.keep()));
  const base = k.grown[PATH];
  assert.ok(base);
  assert.deepEqual(frozenOf(restoredFrom(k).form(REPO)), [`${PATH}@${V.X2d}`], 'with its steps kept, the event holds');
  for (const dirty of [{}, { [PATH]: 'x' }, { [PATH]: [['nope', Qd]] }, { [PATH]: [[base]] }]) {
    const r = restoredFrom({ ...k, dirty });
    assert.deepEqual(r.state.dirty.get(PATH), [[base, Qd]], JSON.stringify(dirty));
    assert.deepEqual(frozenOf(r.form(REPO)), [], 'Q, on frozen_at\'s day, may have changed it: no event rather than a guess');
  }
});

// ---------- round 14: a kept read's held history for a file no longer in its files (the Reviewer's round 10, finding 1) ----------
test('round 14: at restore, held-history entries for a path not in the kept files are dropped, so a re-added spec gives no pre-removal date', () => {
  const { X1d, X2d, Md, cX1, cX2, cY, cM, draftAt } = V;
  const Rd = 'e1'.repeat(20);
  const Ad = 'e2'.repeat(20);
  const cR = C(Rd, '2026-12-20T11:00:00Z', [Md]);
  const cA = C(Ad, '2026-12-20T12:00:00Z', [Rd]);
  const frozen = SPEC('2026-12-20');
  const kM = pushTo(keptFrom(pushTo(keptFrom(draftAt()), X2d, [cX2], S2, frozen, 3)), Md, [cM, cY], S2, frozen, 5);
  const atM = JSON.parse(JSON.stringify(kM.keep()));
  const kR = moveTo(keptFrom(kM), Rd, [cR], {}, 7);
  const atR = JSON.parse(JSON.stringify(kR.keep()));
  assert.ok(!(PATH in atR.files));
  // the store as bc401d22 kept it at R: the spec gone from `files`, its held history, mark, steps and record left over
  const orphan = { ...atR, changes: atM.changes, grown: atM.grown, dirty: atM.dirty, histFirst: { [PATH]: [X2d] },
    pushed: { [PATH]: { sha: X2d, was: S1, at: Rd } } };
  const r = restoredFrom(orphan);
  for (const k of ['changes', 'histFirst', 'grown', 'dirty', 'pushed']) assert.equal(r.state[k].has(PATH), false, `${k} for the removed path is dropped`);
  const kA = moveTo(r, Ad, [cA], { [PATH]: S2 }, 9, X1d);
  assert.deepEqual(frozenOf(kA.form(REPO)), [], 'added back: no event rather than the pre-removal date X2');
  // a path in the kept files keeps its held history
  const kept = restoredFrom(atM);
  assert.deepEqual(kept.state.changes.get(PATH), atM.changes[PATH]);
  assert.deepEqual(frozenOf(kept.form(REPO)), [`${PATH}@${X2d}`]);
});

// ---------- round 15: a held history first read at a merge (the Reviewer's round 11, findings 1 and 3) ----------
const P2 = (() => {
  const s2 = (c) => c.repeat(20);
  const A = s2('a1'), F = s2('f1'), E = s2('e1'), SD = s2('5d'), M1 = s2('d1'), SE = s2('5e'), M2 = s2('d2'), M3 = s2('d3'), SF = s2('5f');
  const c = { A: C(A, '2026-11-14T00:02:00Z', [B]), F: C(F, '2026-11-15T00:07:00Z', [A]), E: C(E, '2026-11-16T00:08:00Z', [F]),
    SD: C(SD, '2026-11-16T00:09:00Z', [A]), M1: C(M1, '2026-11-16T00:10:00Z', [E, SD]), SE: C(SE, '2026-11-17T00:11:00Z', [E]),
    M2: C(M2, '2026-11-17T00:12:00Z', [M1, SE]), SF: C(SF, '2026-11-17T00:13:00Z', [M1]), M3: C(M3, '2026-11-17T00:14:00Z', [M1, SF]) };
  const t = { M1: SPEC('2026-11-18', 'Said better.'), M2: SPEC('2026-11-15', 'Said better.') };
  // git log -- path at M1: M1 is TREESAME to SD, so the history follows SD alone: [SD, A], the freeze F left out
  const atM1 = () => { const r = reader(); readAt(r, M1, [c.M1, c.SD, c.E, c.F, c.A, cB], [SD, A], t.M1, S2); return r; };
  return { A, F, E, SD, M1, SE, M2, M3, SF, c, t, atM1 };
})();

test('round 15 (the Reviewer\'s p2): a history read at a merge whose text is the side branch\'s, then a push changing the spec: the kept device gives no event, never A', () => {
  const { A, F, E, SD, M2, c, t, atM1 } = P2;
  const want = freshAt(M2, [c.M2, c.SE, c.M1, c.SD, c.E, c.F, c.A, cB], [M2, SD, E, F, A], t.M2, S3);
  assert.deepEqual(want, [`${PATH}@${F}`], 'a fresh device at M2 gives F');
  const one = pushTo(atM1(), M2, [c.SE, c.M2], S3, t.M2, 3);
  assert.equal(one.state.changes.has(PATH), false, 'the history read at the merge M1 is dropped at the spec\'s change');
  assert.deepEqual(frozenOf(one.form(REPO)), [], 'no event rather than a guess, never A');
  const k = pushTo(keptFrom(atM1()), M2, [c.SE, c.M2], S3, t.M2, 3);
  assert.deepEqual(frozenOf(k.form(REPO)), []);
  assert.deepEqual(frozenOf(keptFrom(k).form(REPO)), []);
});

test('round 15: a spec read at a merge and left alone keeps its frozen row across later merges, as a fresh device shows it', () => {
  const { A, SD, M1, M3, c, t, atM1 } = P2;
  const at = atM1();
  const want = frozenOf(at.form(REPO));
  assert.equal(want.length, 1, 'the fresh read at M1 gives an event');
  // M3 merges a side commit SF that leaves the spec alone; a fresh device at M3 reads the same history
  assert.deepEqual(freshAt(M3, [c.M3, c.SF, c.M1, c.SD, c.E, c.F, c.A, cB], [SD, A], t.M1, S2), want);
  const k = pushTo(keptFrom(at), M3, [c.SF, c.M3], S2, t.M1, 3);
  assert.deepEqual(frozenOf(k.form(REPO)), want, 'kept across the merge');
  assert.deepEqual(frozenOf(keptFrom(k).form(REPO)), want, 'and after keep/restore');
  assert.equal(k.state.readAt.get(PATH), M1);
});

test('round 15: a held history read at a single-parent head is still extended across a later change; one kept without its read head is taken as read at a merge', () => {
  // a body edit after a freeze read whole at H (finding 4's case): the event holds, as before
  const k = keptThenPush(SPEC('2026-11-14'), [H, B], SPEC('2026-11-14', 'It works, said better.'));
  assert.equal(k.state.readAt.get(PATH), H, 'the head the history was read at is kept with it');
  assert.deepEqual(frozenOf(k.form(REPO)), [`${PATH}@${H}`]);
  // the same read kept without `readAt` (round 14's store): the change drops the history
  const r = reader();
  readAt(r, H, [cH, cB], [H, B], SPEC('2026-11-14'), S1);
  assert.equal(r.state.readAt.get(PATH), H);
  const { readAt: gone, ...old } = JSON.parse(JSON.stringify(r.keep()));
  const k2 = pushTo(restoredFrom(old), H2, [cH2], S2, SPEC('2026-11-14', 'It works, said better.'), 3);
  assert.equal(k2.state.changes.has(PATH), false);
  assert.deepEqual(frozenOf(k2.form(REPO)), []);
});

test('round 15 (finding 3): at restore, an adding commit and a page count for a path not in the kept files are dropped', () => {
  const r = reader();
  readAt(r, H, [cH, cB], [H, B], SPEC('2026-11-14'), S1);
  const k = JSON.parse(JSON.stringify(r.keep()));
  const gone = 'specs/S-041.md';
  const back = restoredFrom({ ...k, adding: { ...k.adding, [gone]: { sha: B } }, histLast: { ...k.histLast, [gone]: 2 } });
  assert.equal(back.state.adding.has(gone), false);
  assert.equal(back.state.histLast.has(gone), false);
  assert.ok(back.state.adding.has(PATH), 'a path in the kept files keeps its adding commit');
});
