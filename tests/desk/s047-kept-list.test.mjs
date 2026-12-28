// S-047: the file list a phone keeps (AC2) and an answer written out once (AC1). The Builder's own tests; every record
// here is made up. The locked checks (tests/acceptance/S-047) hold the page as a whole to the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore, createPageStore, memoryPageStore } from '../../src/lib/store.js';
import { parseTree, treeToKeep, treeFromKept } from '../../src/lib/records.js';
import { CONFIG, fakeClock } from './helpers.mjs';

const SD = CONFIG.projects.find((p) => p.model === 'v3');
const T0 = Date.parse('2026-12-28T12:00:00Z');
const AT = '2026-12-28T10:00:00Z';
const H = 'a'.repeat(40);
const H2 = 'd'.repeat(40);
const CARD = 'queue/P-001-stop-1.md';
const raw = (paths, more = {}) => JSON.stringify({ sha: 'b'.repeat(40), truncated: false, ...more,
  tree: [{ path: 'docs', type: 'tree', sha: 'c'.repeat(40) }, ...paths.map((path, i) => ({ path, mode: '100644', type: 'blob', sha: String(i).padStart(40, 'e'), size: i * 7 }))] });
const PATHS = ['README.md', 'docs/a file with  spaces.md', 'docs/größe-東京.md', 'odd/new\nline.txt', CARD];
const kept = (commit, paths, more) => { const t = parseTree(raw(paths, more)); return treeToKeep({ commit, at: AT, blobs: t.blobs, truncated: t.truncated }); };

test('a kept list read back is the list GitHub gave: every path, order, fingerprint and size, and the "truncated" mark', () => {
  for (const truncated of [false, true]) {
    const t = parseTree(raw(PATHS, { truncated }));
    const back = treeFromKept(structuredClone(treeToKeep({ commit: H, at: AT, blobs: t.blobs, truncated: t.truncated })));
    assert.deepEqual([...back.blobs], [...t.blobs]);
    assert.equal(back.commit, H);
    assert.equal(back.truncated, truncated);
  }
  const v = kept(H, PATHS);
  assert.equal(v.at, Date.parse(AT));
  assert.ok(!('files' in v) && v.list.includes('docs/a file with  spaces.md'));
  assert.equal(treeToKeep({ commit: H, at: null, blobs: parseTree(raw(PATHS)).blobs, truncated: false }), null, 'a commit without a time is not kept');
});

test('a list damaged, cut short or of another form is no list', () => {
  const v = kept(H, PATHS);
  const bad = [null, 'x', 7, [], {}, { ...v, form: 2 }, { ...v, commit: 'main' }, { ...v, commit: [H] }, { ...v, at: 'x' }, { ...v, truncated: undefined }, { ...v, list: '' },
    { ...v, list: v.list.split('\0') }, { ...v, list: v.list.slice(0, -60) }, { ...v, list: v.list.split('\0').slice(1).join('\0') }, { ...v, n: undefined }];
  assert.deepEqual(bad.map(treeFromKept), bad.map(() => null));
  assert.ok(treeFromKept(v));
});

// One opening: `pageStore` keeps a list or not; `call(path, body, n)` answers the nth board check.
const settle = async () => { for (let i = 0; i < 8; i++) await new Promise((k) => setImmediate(k)); };
async function opening({ list = null, load = null, answer }) {
  const clock = fakeClock(T0);
  const sent = [];
  const saved = [];
  const pageStore = { ...memoryPageStore({}), loadTree: load || (async () => list), saveTree: async (n, v) => { saved.push(v); return true; } };
  const call = async (path, body) => {
    if (path !== '/api/poll') return { ok: true, status: 200, json: { state: 'ok', blobs: [], history: [], page: [] } };
    sent.push(body.head);
    return answer(body, sent.length);
  };
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  desk.start();
  return { desk, clock, sent, saved, tree: () => { const t = desk.snapshot(SD.name).tree; return t && [...t.keys()]; }, withdrawn: () => desk.states.get(SD.name).withdrawn,
    pass: async (ms) => { await clock.runUntil(clock.now() + ms); await settle(); } };
}
const at = (sha, paths) => (body) => ({ ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: AT, head: { sha, treeSha: 'b'.repeat(40), committedAt: AT }, etags: {},
  pulls: [], pullUrls: [], pullNext: [], checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: body.head === sha ? null : raw(paths) } });

test('the list waits for the check: its commit is sent, nothing stands before the answer, and the list is used, not kept again, where main stands there', async () => {
  let go; const wait = new Promise((k) => { go = k; });
  const o = await opening({ list: kept(H, PATHS), answer: async (b) => { await wait; return at(H, ['asked/again.md'])(b); } });
  await o.pass(1000);
  assert.deepEqual(o.sent, [H]);
  assert.equal(o.tree(), null);
  go(); await o.pass(1000);
  assert.deepEqual(o.tree(), PATHS);
  assert.deepEqual(o.saved, []);
  o.desk.stop();
});

test('main moved: the new list is used and kept, and a card the kept one named is not taken for one withdrawn just now', async () => {
  const o = await opening({ list: kept(H, PATHS), answer: at(H2, ['README.md']) });
  await o.pass(1000);
  assert.deepEqual(o.tree(), ['README.md']);
  assert.deepEqual(o.withdrawn(), []);
  assert.deepEqual(o.saved.map((v) => v.commit), [H2]);
  o.desk.stop();
});

test('the check fails: nothing is drawn from the list; the next check in the same opening sends its commit again and uses it', async () => {
  const o = await opening({ list: kept(H, PATHS), answer: (b, n) => (n === 1 ? { ok: false, reason: 'github' } : at(H, [])(b)) });
  await o.pass(1000);
  assert.equal(o.tree(), null);
  await o.pass(10 * 60_000);
  assert.equal(o.sent[1], H);
  assert.deepEqual(o.tree(), PATHS);
  o.desk.stop();
});

test('a list that comes after half a second stands aside: the check asks as on a new phone, and what it brings stays', async () => {
  let give; const o = await opening({ load: () => new Promise((k) => { give = k; }), answer: at(H, ['new.md']) });
  await o.pass(400);
  assert.deepEqual(o.sent, []);
  await o.pass(200);
  assert.deepEqual(o.sent, [null]);
  give(kept(H, PATHS)); await o.pass(1000);
  assert.deepEqual(o.tree(), ['new.md']);
  o.desk.stop();
});

/** A phone's store with room for `room.n` entries, enough of a browser's for createPageStore. `on(op)` is told of each look at the names, as it is asked. */
function phone(rows, room, on = () => {}) {
  let last = Promise.resolve(); // one transaction after another, as a browser does with those that write
  const db = { createObjectStore() {}, transaction() {
    const before = last; let end; last = new Promise((k) => { end = k; });
    const tx = { error: null }; let undo = null; let left = 0; let over = false;
    const finish = (how) => { over = true; end(); tx[how](); };
    const ask = (f) => { left += 1; const r = {}; before.then(() => setImmediate(() => {
      if (over) return;
      undo ||= new Map(rows); r.result = f(); if (r.onsuccess) r.onsuccess(); left -= 1;
      if (rows.size > room.n) { rows.clear(); for (const [k, v] of undo) rows.set(k, v); tx.error = new Error('no room'); finish('onabort'); } else if (!left) finish('oncomplete');
    })); return r; };
    tx.objectStore = () => ({ get: (k) => ask(() => rows.get(k)), put: (v, k) => ask(() => { rows.set(k, v); }), delete: (k) => ask(() => { rows.delete(k); }), getAllKeys: () => { on('getAllKeys'); return ask(() => [...rows.keys()]); } });
    return tx;
  } };
  return { open() { const r = {}; setImmediate(() => { r.result = db; r.onsuccess(); }); return r; } };
}

test('no room: the kept lists go, the record is saved, and no list is kept again in this opening; with no list to take away, a refused save is only refused', async () => {
  const rows = new Map(); const room = { n: 3 };
  const s = createPageStore(phone(rows, room));
  for (const n of ['One', 'Two', 'Three']) assert.equal(await s.saveTree(n, { n }), true);
  assert.equal(await s.saveTree('Four', {}), false, 'a list never takes another\'s place');
  assert.equal(rows.size, 3);
  assert.deepEqual(await Promise.all([s.save('One#page-v4', { files: {} }), s.save('Two#page-v4', { files: {} })]), [true, true]);
  assert.deepEqual([...rows.keys()].sort(), ['One#page-v4', 'Two#page-v4']);
  assert.equal(await s.saveTree('One', {}), false);
  const t = createPageStore(phone(new Map([['One#page-v4', {}]]), { n: 1 }));
  assert.equal(await t.save('Two#page-v4', {}), false);
});

test('no room, one tab: a list another project saves while the lists go doesn\'t take the room back before the record is saved', async () => {
  const rows = new Map([['One#tree-v1', {}]]); let late = null; let s;
  s = createPageStore(phone(rows, { n: 1 }, (op) => { if (op === 'getAllKeys') late ||= s.saveTree('Two', {}); }));
  assert.equal(await s.save('One#page-v4', {}), true);
  assert.ok(late, 'the setting: no list was saved meanwhile');
  assert.equal(await late, false);
  assert.deepEqual([...rows.keys()], ['One#page-v4']);
});

test('no room, two tabs: the other tab takes the lists away first; this one finds none and saves its record once more all the same', async () => {
  const rows = new Map([['One#tree-v1', {}]]);
  const s = createPageStore(phone(rows, { n: 1 }, (op) => { if (op === 'getAllKeys') rows.delete('One#tree-v1'); }));
  assert.equal(await s.save('One#page-v4', {}), true);
  assert.deepEqual([...rows.keys()], ['One#page-v4']);
});
