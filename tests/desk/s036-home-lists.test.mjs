// Spec S-036 AC7 and AC5, J3: when home asks for each project's ready-made list and what it keeps of it (homeask.js), and
// when the page asks for the small file of checks and deploys (smallask.js). A made-up clock and server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createHomeLists, HOME_DAY_MS } from '../../src/lib/homeask.js';
import { createReadySet } from '../../src/lib/readyset.js';
import { createSmallFiles, SMALL_GAP_MS, SMALL_HOUR_MS } from '../../src/lib/smallask.js';
import { READY_VERSION, READY_TAG, checkReady } from '../../src/lib/ready.js';

const REPO = 'acme/Desk';
// everything begun is done: a file is checked and unpacked on the machine's other threads, which a number of turns of this one
// doesn't wait for, so files of the same size are checked after it, by the same code
const still = async () => {
  for (let i = 0; i < 3; i += 1) {
    const f = listFile('2026-12-10T11:00:00Z');
    await checkReady(f.bytes, f.named);
    for (let k = 0; k < 15; k += 1) await new Promise((r) => { setImmediate(r); });
  }
};
function world() {
  const timers = [];
  const clock = { t: Date.parse('2026-12-10T12:00:00Z'), now: () => clock.t, setTimeout: (f, ms) => { const x = { f, at: clock.t + ms }; timers.push(x); return x; }, clearTimeout: (x) => { x.off = true; } };
  const small = new Map();
  const kept = new Map();
  return { clock, small, kept,
    store: { getJSON: (k, d) => (small.has(k) ? JSON.parse(small.get(k)) : d), setJSON: (k, v) => { small.set(k, JSON.stringify(v)); return true; } },
    pageStore: { load: async (k) => kept.get(k) ?? null, save: async (k, v) => { kept.set(k, structuredClone(v)); }, remove: async (k) => { kept.delete(k); } },
    async pass(ms) {
      const to = clock.t + ms;
      for (;;) {
        await still();
        const x = timers.filter((y) => !y.off && y.at <= to).sort((a, b) => a.at - b.at)[0];
        if (!x) break;
        x.off = true; clock.t = Math.max(clock.t, x.at); x.f();
      }
      clock.t = to;
      await still();
    } };
}
const COMMIT = 'a'.repeat(40);
function listFile(at) {
  const bytes = gzipSync(JSON.stringify({ kind: READY_TAG, project: REPO, version: READY_VERSION, commit: COMMIT, run: '7', made_at: at, part: 'list', store: 4,
    built: { form: 1, key: 'k', value: { events: [], levels: [], offMain: [], plans: {}, sessions: null } }, turns: [], later: null }));
  return { bytes, named: { project: REPO, version: READY_VERSION, part: 'list', commit: COMMIT, run: '7', made_at: at, sha256: createHash('sha256').update(bytes).digest('hex'), packed: false } };
}
function lists(w, o = {}) {
  const asked = [];
  const ask = Object.assign(async (q) => { asked.push(q); return o.answer ? o.answer(q) : { failed: true }; }, { plain() {} });
  const h = createHomeLists({ ask, clock: w.clock, store: w.store, pageStore: w.pageStore, projects: [{ name: 'Desk', repo: REPO }], visible: () => true, online: () => true,
    held: o.held || (() => null), usable: () => true, withdrawn: () => false, changed() {} });
  return { h, asked };
}

test('AC7: home asks once it is shown, for the list alone, and not again within a day, failed or not, in a later opening either', async () => {
  const w = world();
  const a = lists(w);
  a.h.turn();
  await still();
  assert.equal(a.asked.length, 0, 'not before home is shown with what waits in');
  assert.equal(a.h.of('Desk').checking, true);
  a.h.show(true);
  await still();
  assert.deepEqual(a.asked.map((q) => [q.repo, q.part]), [[REPO, 'list']]);
  assert.deepEqual(a.h.of('Desk'), { list: null, checking: false });
  const b = lists(w);
  w.clock.t += HOME_DAY_MS - 1000;
  b.h.show(true);
  await still();
  assert.equal(b.asked.length, 0);
  w.clock.t += 2000;
  b.h.show(true);
  await still();
  assert.equal(b.asked.length, 1);
});

test('AC7: none is asked for while what the device holds is not known, nor where its page holds a list of the last day', async () => {
  const w = world();
  let held;
  const a = lists(w, { held: () => held });
  a.h.show(true);
  await still();
  assert.equal(a.asked.length, 0);
  held = w.clock.t - HOME_DAY_MS + 1000;
  a.h.turn();
  await still();
  assert.equal(a.asked.length, 0);
  held = w.clock.t - HOME_DAY_MS - 1000;
  a.h.turn();
  await still();
  assert.equal(a.asked.length, 1);
});

test('J3: a page opened while home\'s request is out takes that answer, its head too, and home keeps nothing of it', async () => {
  const w = world();
  let answer;
  const a = lists(w, { answer: (q) => { q.onHead({ head: 'first' }); return new Promise((r) => { answer = r; }); } });
  a.h.show(true);
  await still();
  const heads = [];
  const on = a.h.join('Desk', { part: 'list', onBytes() {}, onHead: (x) => heads.push(x) });
  assert.ok(on);
  assert.equal(a.h.join('Desk', { part: 'list' }), null, 'one page, one answer');
  assert.deepEqual(heads, [{ head: 'first' }]);
  const r = { ok: false, none: true };
  answer(r);
  assert.equal(await on, r);
  await still();
  assert.equal(a.asked.length, 1);
  assert.equal(a.h.of('Desk').list, null);
  assert.equal(a.h.join('Desk', { part: 'list' }), null, 'nothing is out any more');
});

test('AC7: the list is kept on the device, drawn in a later opening with nothing asked for, and goes once the page itself holds one as new', async () => {
  const w = world();
  const f = listFile('2026-12-10T11:00:00Z');
  const a = lists(w, { answer: () => ({ ok: true, bytes: f.bytes, named: f.named }) });
  a.h.show(true);
  await still();
  await new Promise((r) => { setTimeout(r, 50); });
  assert.equal(a.h.of('Desk').list.at, '2026-12-10T11:00:00Z');
  let held = null;
  const b = lists(w, { held: () => held });
  b.h.show(true);
  await still();
  assert.equal(b.asked.length, 0);
  assert.equal(b.h.of('Desk').list.commit, COMMIT);
  assert.equal((await b.h.kept('Desk')).commit, COMMIT, 'for the page, once it is opened');
  held = Date.parse('2026-12-10T11:30:00Z');
  b.h.turn();
  assert.equal(b.h.of('Desk').list, null);
  await still();
  assert.equal(w.kept.size, 0);
});

test('AC7: a list that is not what GitHub recorded is not kept', async () => {
  const w = world();
  const f = listFile('2026-12-10T11:00:00Z');
  const a = lists(w, { answer: () => ({ ok: true, bytes: f.bytes.subarray(0, 20), named: f.named }) });
  a.h.show(true);
  await new Promise((r) => { setTimeout(r, 50); });
  assert.deepEqual(a.h.of('Desk'), { list: null, checking: false });
  assert.equal(w.kept.size, 0);
});

// ---------- the small file ----------
const checksFile = (run, made) => ({ project: REPO, version: READY_VERSION, run, made_at: made, part: 'checks', pulls: [], main: [], deploys: [], left: 0 });
function files(w, o = {}) {
  const asked = [];
  const s = createSmallFiles({ ask: async (q) => { asked.push({ ...q, at: w.clock.t }); return o.answer ? o.answer(q) : { failed: true }; }, clock: w.clock, store: w.store, pageStore: w.pageStore,
    projects: [{ name: 'Desk', repo: REPO }], ready: () => true, online: () => true, stopped: o.stopped || (() => false), changed() {} });
  return { s, asked };
}
test('AC5: asked for when the page is shown, never twice in 10 minutes, then once an hour, with the run it holds; an older file never takes a newer one\'s place', async () => {
  const w = world();
  let next = { value: checksFile('9', '2026-12-10T11:50:00Z') };
  const a = files(w, { answer: () => next });
  a.s.shown('Desk');
  await still();
  assert.deepEqual(a.asked.map((x) => x.run), [null]);
  assert.equal(a.s.of('Desk').first, '2026-12-10T11:50:00Z');
  w.clock.t += SMALL_GAP_MS - 1000;
  a.s.shown('Desk');
  await still();
  assert.equal(a.asked.length, 1);
  next = { value: checksFile('8', '2026-12-10T11:40:00Z') };
  await w.pass(SMALL_HOUR_MS);
  assert.deepEqual(a.asked.map((x) => x.run), [null, '9']);
  assert.equal(a.asked[1].at - a.asked[0].at, SMALL_HOUR_MS);
  assert.equal(a.s.of('Desk').value.run, '9');
});

test('AC5: a stopped project loses its file, on the device too, and none is asked for until it is taken off', async () => {
  const w = world();
  let stop = false;
  const a = files(w, { answer: () => ({ value: checksFile('9', '2026-12-10T11:50:00Z') }), stopped: () => stop });
  a.s.shown('Desk');
  await still();
  assert.equal(a.s.of('Desk').state, 'held');
  stop = true;
  a.s.turn();
  await w.pass(3 * SMALL_HOUR_MS);
  assert.equal(a.s.of('Desk').state, 'cant');
  assert.equal([...w.kept.values()][0].value, null);
  assert.equal(a.asked.length, 1);
  stop = false;
  a.s.turn();
  await still();
  assert.equal(a.asked.length, 2);
});

test('AC7, J3: a list on its way to a page just left is no list to ask for again; once it has landed there is none to ask for either', async () => {
  const w = world();
  let land;
  let shown = true;
  const asks = [];
  const set = createReadySet({ repo: REPO, clock: w.clock, shown: () => shown, online: () => true, usable: () => true, withdrawn: () => false, noSets: () => false, headAllowed: () => false, change() {},
    ask: (q) => { asks.push(q.part); return q.part === 'list' ? new Promise((k) => { land = k; }) : new Promise(() => {}); } });
  set.begin(null);
  assert.deepEqual([asks, set.listOnWay], [['list'], true]);
  shown = false;
  set.turn();
  const { h, asked } = lists(w, { held: () => (set.listOnWay ? undefined : set.z.first ? Date.parse(set.z.first.at) : null) }); // as the desk's `held`
  h.turn();
  h.show(true);
  await w.pass(5000);
  assert.deepEqual([asked.length, h.of('Desk').checking], [0, true]);
  const f = listFile('2026-12-10T11:00:00Z');
  land({ ok: true, ...f });
  await w.pass(5000);
  assert.equal(set.listOnWay, false);
  h.turn();
  await w.pass(5000);
  assert.deepEqual([asked.length, h.of('Desk').checking], [0, false]);
});
