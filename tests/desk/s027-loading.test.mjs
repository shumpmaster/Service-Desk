// S-027 AC2 to AC5, AC8: the parts under the loading of a ready-made list. The locked tests run it on the real page.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { READY_HEADERS as H, READY_VERSION, keptReadOf } from '../../src/lib/ready.js';
import { FALLBACK_MS, HOLD_MS, LATE_MS, createReadyReader, createReadySet } from '../../src/lib/readyset.js';
import { PAGE_DB } from '../../src/lib/store.js';
import { createPageReader, pageFileClass, pageStoreName } from '../../src/lib/scheduler.js';
import { makeSet, packSet } from '../../src/tools/ready-list.mjs';
import { FIXED_AT, fixedPulls, makeRepo } from './ready-records.mjs';
import { CONFIG, SD, SRC, fakeClock } from './helpers.mjs';

const dir = mkdtempSync(join(tmpdir(), 'loading-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const git = makeRepo(dir);
const HEAD = git(['rev-parse', 'main']).trim();
const set = makeSet({ project: SD, dir, commit: HEAD, pulls: fixedPulls(SD, git), at: FIXED_AT, run: '7' });
const files = await packSet(set);
const headers = (part) => new Headers({ [H.commit]: HEAD, [H.run]: '7', [H.at]: FIXED_AT, [H.sha256]: files[part].sha256 });
const EARLY = readFileSync(join(SRC, 'public/early.js'), 'utf8');

/** early.js run as the page runs it, at `hash`, on a device holding the lists named `kept`. */
async function early(hash, kept = [], fetch = async () => ({ status: 404, headers: new Headers() })) {
  const asked = [];
  const opened = [];
  const later = (r, result) => setImmediate(() => { r.result = result; r.onsuccess(); });
  const indexedDB = { open(name, version) {
    opened.push([name, version]);
    const r = {};
    later(r, { close() {}, transaction: (s) => ({ objectStore: () => ({ getKey: (k) => { const g = {}; opened.push([s, k]); later(g, kept.includes(k) ? k : undefined); return g; } }) }) });
    return r;
  } };
  const window = { indexedDB };
  vm.runInNewContext(EARLY, { window, indexedDB, location: { hash }, fetch: (u, i) => { asked.push(u); return fetch(u, i); }, AbortController, setTimeout, clearTimeout, Uint8Array, Date, Promise });
  const got = window.deskEarly ? await window.deskEarly.done : null;
  return { early: window.deskEarly || null, got, asked, opened };
}

test('S-027 AC4: the early request is the desk\'s own: its version, its store and the kept list\'s name', async () => {
  const name = SD.repo.split('/')[1];
  const url = `/api/ready?project=${encodeURIComponent(SD.repo)}&version=${READY_VERSION}&part=list`;
  for (const at of [encodeURIComponent(SD.repo), name, `${encodeURIComponent(SD.repo)}/e/x%2Fy`]) {
    const r = await early(`#/t/p/${at}`);
    assert.deepEqual(r.asked, [url], at);
    assert.deepEqual(r.opened, [[PAGE_DB, 1], ['reads', pageStoreName(SD.name)]]);
    assert.equal(r.early.repo, SD.repo);
  }
  assert.match(readFileSync(join(SRC, 'lib/store.js'), 'utf8'), /const PAGE_STORE = 'reads';/);
  for (const p of CONFIG.projects) assert.equal((await early(`#/t/p/${p.repo.split('/')[1]}`)).early.repo, p.repo, 'an address may name a project by its name alone');
  const held = await early(`#/t/p/${name}`, [pageStoreName(SD.name)]);
  assert.deepEqual([held.asked, held.got], [[], null], 'a device holding a list asks for none');
  for (const at of ['', '#/t', '#/t/needs', '#/queue']) assert.equal((await early(at)).early, null, at);
});

test('S-027 AC4: the desk takes the early request over, and asks again where it was lost', async () => {
  const bytes = files.list.bytes || files.list;
  const calls = [];
  const fetch = async (u) => { calls.push(u); return { status: 200, headers: headers('list'), body: null, arrayBuffer: async () => bytes }; };
  const mine = (done) => createReadyReader({ fetch, setTimeout, clearTimeout, early: { repo: SD.repo, at: 1, last: null, onBytes: null, kept: Promise.resolve(false), done: Promise.resolve(done) } });
  const one = mine({ status: 200, headers: headers('list'), bytes });
  assert.deepEqual(one.begun(SD.repo), { at: 1, last: null });
  const r = await one({ repo: SD.repo, part: 'list' });
  assert.deepEqual([r.ok, r.named.commit, calls.length, one.begun(SD.repo)], [true, HEAD, 0, null]);
  const two = mine(null);
  assert.deepEqual(await two({ repo: SD.repo, part: 'list' }), { failed: true, lost: true });
  assert.equal((await two({ repo: SD.repo, part: 'list' })).ok, true);
  assert.equal(calls.length, 1);
  // early.js looks only at whether a read is kept; the desk, finding it never finished, asks at once, with none lost
  const kept = createReadyReader({ fetch, setTimeout, clearTimeout, early: { repo: SD.repo, at: 1, last: null, onBytes: null, kept: Promise.resolve(true), done: Promise.resolve(null) } });
  assert.equal((await kept({ repo: SD.repo, part: 'list' })).ok, true);
  assert.equal(calls.length, 2);
});

/** The asking of one project over a clock, `answer(q)` giving each request's answer: { asked: [[second, part]], said, ask, at }. */
function asking(answer, over = {}) {
  const clock = fakeClock(0);
  const s = { asked: [], said: [], shown: true, online: true, clock };
  const at = () => clock.now() / 1000;
  s.ask = createReadySet({ repo: SD.repo, clock, shown: () => s.shown, online: () => s.online, usable: () => true, withdrawn: () => false, noSets: () => false,
    change: (w) => s.said.push([at(), w]), ask: async (q) => { s.asked.push([at(), q.part]); return answer(q, s.asked.length, clock); }, ...over });
  return s;
}
const never = () => new Promise(() => {});
const ok = (part) => ({ ok: true, bytes: files[part].bytes || files[part], named: { project: SD.repo, version: READY_VERSION, part, commit: HEAD, run: '7', made_at: FIXED_AT, sha256: files[part].sha256 } });
const settle = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 5)); };

test('S-027 AC4, AC5: nothing comes: the other reads go on at 3 seconds, today\'s reading at 30, hidden time not counted', async () => {
  const s = asking(never);
  s.ask.begin();
  await s.clock.flush();
  await s.clock.runUntil(HOLD_MS - 1);
  assert.equal(s.ask.holds, true);
  await s.clock.runUntil(10_000);
  assert.equal(s.ask.holds, false);
  s.shown = false; s.ask.turn();
  await s.clock.runUntil(50_000);
  s.shown = true; s.ask.turn();
  await s.clock.runUntil(100_000);
  assert.deepEqual(s.said.map(([t, w]) => [Math.round(t), w]), [[3, 'free'], [(FALLBACK_MS + 40_000) / 1000, 'fallback']]);
});

test('S-027 AC4: bytes that go on coming hold the other reads, however slowly the whole comes', async () => {
  const s = asking(async (q, n, clock) => { for (let i = 1; i < 6; i++) clock.setTimeout(() => q.onBytes(), i * 2500); return never(); });
  s.ask.begin();
  await s.clock.flush();
  await s.clock.runUntil(15_000);
  assert.equal(s.ask.holds, true);
  await s.clock.runUntil(16_000);
  assert.equal(s.ask.holds, false);
});

test('S-027 AC5: a failed request again at once, then every 15 seconds; a 429 waits as long as GitHub says; none while offline', async () => {
  const s = asking(async () => ({ failed: true }));
  s.ask.begin();
  await s.clock.flush();
  await s.clock.runUntil(29_000);
  assert.deepEqual(s.asked.map(([t]) => t), [0, 0, 15]);
  const l = asking(async () => ({ failed: true, retryAfter: 20 }));
  l.ask.begin();
  await l.clock.flush();
  await l.clock.runUntil(29_000);
  assert.deepEqual(l.asked.map(([t]) => t), [0, 20]);
  const off = asking(async () => ({ failed: true }));
  off.online = false;
  off.ask.begin();
  await off.clock.flush();
  await off.clock.runUntil(120_000);
  assert.deepEqual([off.asked, off.said.filter(([, w]) => w === 'fallback')], [[], []]);
});

test('S-027 AC5: no set: today\'s reading at once, and the file asked for once a minute until that reading is done', async () => {
  const s = asking(async () => ({ none: true }));
  s.ask.begin();
  await s.clock.flush();
  await s.clock.runUntil(130_000);
  assert.deepEqual([s.asked.map(([t]) => t), s.said], [[0, 60, 120], [[0, 'free'], [0, 'fallback']]]);
  s.ask.end();
  await s.clock.runUntil(130_000 + 5 * LATE_MS);
  assert.equal(s.asked.length, 3);
});

test('S-027 AC5: a set refused: its rows go, and the next is asked for with it named as refused', async () => {
  const refused = [];
  const s = asking(async (q) => { refused.push(q.refused); return q.part === 'list' && !q.refused.length ? ok('list') : never(); });
  s.ask.begin();
  await settle();
  assert.deepEqual(s.said.map(([, w]) => w), ['free', 'first']);
  s.ask.refuse('main no longer holds its commit');
  await settle();
  assert.deepEqual([s.said.at(-1)[1], refused.at(-1), s.ask.z.first], ['dropped', [HEAD], null]);
});

test('S-027 AC5: a set\'s second part gone: the newest set is asked for, the greyed rows staying', async () => {
  const s = asking(async (q, n) => (q.part === 'reads' ? { gone: true } : n === 1 ? ok('list') : never()));
  s.ask.begin();
  await settle();
  assert.deepEqual(s.asked.map(([, p]) => p), ['list', 'reads', 'list']);
  assert.ok(s.ask.z.first && !s.said.some(([, w]) => w === 'dropped'));
});

/** A page's reader holding the set, as the desk makes one once the second part is in. */
function setReader() {
  const reader = createPageReader({ now: () => Date.parse(FIXED_AT), classOf: pageFileClass });
  assert.ok(reader.restore(keptReadOf(set.reads, set.list.built)));
  reader.fromSet({ commit: HEAD, version: READY_VERSION, run: '7', at: FIXED_AT }, createPageReader({ now: () => 0 }).state);
  return reader;
}
const OLD = 'a'.repeat(40);

test('S-027: a set newer than the phone\'s last check of main is not taken for one whose commit main lost; twice behind is', () => {
  const reader = setReader();
  const answer = (it, a) => reader.apply([it], [{ ok: true, ...a }], 1);
  const behind = () => { const c = reader.state.compares[0]; assert.ok(c, 'the head is compared with the set'); answer({ k: 'compare', base: c.base, head: c.head, page: 1 }, { status: 'behind', last: 1, commits: [] }); };
  reader.head(OLD);
  behind();
  assert.equal(reader.refused, null, 'the check of main was the older of the two');
  assert.equal(reader.checked, false, 'and the list is not confirmed by it');
  reader.head(OLD);
  behind();
  assert.match(reader.refused, /no longer holds its commit/);
});

test('S-027 AC2: the records are held to main\'s own tree at the set\'s commit', () => {
  const tree = git(['ls-tree', '-r', '-z', HEAD]).split('\0').filter(Boolean).map((l) => { const [, , sha, path] = /^(\S+ \S+) (\S+)\t(.*)$/s.exec(l); return [path, sha]; });
  const read = (blobs, over = {}) => { const r = setReader(); r.apply([{ k: 'tree', sha: HEAD }], [{ ok: true, blobs, ...over }], 1); return r; };
  const same = read(tree);
  assert.deepEqual([same.refused, same.set.tree], [null, true]);
  const record = tree.findIndex(([p]) => p.startsWith('queue/') || p.startsWith('specs/'));
  assert.ok(record >= 0);
  for (const [why, blobs, over] of [['one record changed', tree.map((x, i) => (i === record ? [x[0], OLD] : x))], ['one record more', [...tree, ['specs/S-999.md', OLD]]], ['one record less', tree.filter((_, i) => i !== record)], ['cut short', tree, { truncated: true }]]) {
    assert.match(String(read(blobs, over).refused), /not the ones main holds/, why);
  }
});

test('S-027 AC4: a style sheet asked for early is not taken for one that is in use', () => {
  for (const f of readdirSync(join(SRC, 'public')).filter((x) => x.endsWith('.js'))) {
    assert.doesNotMatch(readFileSync(join(SRC, 'public', f), 'utf8'), /['"`(]link\[href=/, `${f}: index.html's preload links name the same files`);
  }
});
