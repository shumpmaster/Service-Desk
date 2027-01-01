// join-test: S-053/J1
// S-053 AC1: the worker's file (tl-build.js) is asked for ahead by early.js, everywhere but on a
// project's page whose ready-made list is on its way: there it would share a weak signal with the first rows, which need nothing of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '../../src/public');
const EARLY = readFileSync(join(PUBLIC, 'early.js'), 'utf8');
const LIST = '#/t/p/Service-Desk';
const rest = () => new Promise((r) => { setImmediate(r); });

/** early.js run at `hash`; `kept`: the device holds a read; `answer`: what the list's request gives, a promise. Returns { asked() , end }. */
function page(hash, { kept = false, answer = null, idb = true } = {}) {
  const added = []; const window = { addEventListener() {} };
  const document = { hidden: false, baseURI: 'https://desk.example/', head: { append: (l) => added.push(l) }, addEventListener() {}, removeEventListener() {}, getElementById: () => null, createElement: () => ({ setAttribute(k, v) { this[k] = v; } }) };
  const got = {}; const db = { transaction: () => ({ objectStore: () => ({ getKey: () => { setImmediate(() => { got.result = kept ? 'a key' : undefined; got.onsuccess(); }); return got; } }) }), close() {} };
  const indexedDB = { open: () => { const q = { result: db }; setImmediate(() => q.onsuccess()); return q; } }; if (idb) window.indexedDB = indexedDB;
  vm.runInNewContext(EARLY, { window, document, indexedDB, location: { hash }, URL, Object, Date, Promise, Uint8Array, AbortController, DecompressionStream: class {}, localStorage: { getItem: () => null }, setTimeout: () => 1, clearTimeout() {}, fetch: () => answer() });
  return { early: window.deskEarly, asked: () => added.map((l) => [l.rel, l.href, l.fetchpriority].join(' ')) };
}
const LINE = ['modulepreload tl-build.js low'];
const pieces = (all, end = () => {}) => ({ status: 200, headers: new Map(), body: { getReader: () => ({ read: async () => { if (all.length) return { done: false, value: all.shift() }; await end(); return { done: true }; } }) } });

test('index.html doesn\'t ask for the worker\'s file, and still asks for app.js', () => {
  const html = readFileSync(join(PUBLIC, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /tl-build\.js/);
  assert.match(html, /<link rel="modulepreload" fetchpriority="low" href="app\.js">/);
});

test('on every page but a project\'s it is asked for at once, and once', () => {
  for (const hash of ['', '#/', '#/t/', '#/p/Service-Desk', '#/t/p/portfolio', '#/t/p/%zz']) assert.deepEqual(page(hash).asked(), LINE, hash);
});

test('on a project\'s page it isn\'t asked for while the list comes, nor once it has', async () => {
  let go; const held = new Promise((r) => { go = r; }); const p = page(LIST, { answer: () => Promise.resolve(pieces([new Uint8Array(3)], () => held)) });
  for (let i = 0; i < 6; i += 1) await rest();
  assert.deepEqual(p.asked(), []); go();
  assert.equal((await p.early.done).status, 200); assert.deepEqual(p.asked(), []);
});

test('it is asked for as soon as no list is coming: the device holds one, the server has none, or the request fails or breaks off', async () => {
  const ways = { 'one is kept': { kept: true }, 'none on the server': { answer: () => Promise.resolve({ status: 404, headers: new Map() }) }, 'the request fails': { answer: () => Promise.reject(new Error('lost')) },
    'it breaks off': { answer: () => Promise.resolve(pieces([new Uint8Array(3)], () => Promise.reject(new Error('lost')))) }, 'nothing can be kept here, and none on the server': { idb: false, answer: () => Promise.resolve({ status: 404, headers: new Map() }) } };
  for (const [name, way] of Object.entries(ways)) { const p = page(LIST, way); await p.early.done; assert.deepEqual(p.asked(), LINE, name); }
});

test('the desk ends the request before it began: it is asked for all the same', async () => {
  const p = page(LIST); p.early.end(); await p.early.done; assert.deepEqual(p.asked(), LINE);
});

test('the page asks for it first, as it starts its worker: early.js asks no more, though the list breaks off then', async () => {
  let go; const held = new Promise((_, no) => { go = no; }); const p = page(LIST, { answer: () => Promise.resolve(pieces([new Uint8Array(3)], () => held)) });
  for (let i = 0; i < 6; i += 1) await rest();
  p.early.worker(true); go(new Error('lost')); await p.early.done; assert.deepEqual(p.asked(), []); p.early.worker(); assert.deepEqual(p.asked(), []);
});

test('no list has come 10 seconds after app.js began: it is asked for then, once, and not before', async () => {
  const code = readFileSync(join(PUBLIC, 'app.js'), 'utf8'); const lines = /const \{ deskEarly \} = window;\nif [^\n]+\n/.exec(code); assert.ok(lines, 'app.js has it');
  assert.ok(code.indexOf(lines[0]) < code.indexOf('\nconst view = '), 'as the first thing it does');
  const p = page(LIST, { answer: () => new Promise(() => {}) }); for (let i = 0; i < 6; i += 1) await rest();
  const set = []; vm.runInNewContext(lines[0], { window: { deskEarly: p.early }, setTimeout: (f, ms) => set.push([f, ms]) }); assert.deepEqual(set.map((x) => x[1]), [10_000]);
  assert.deepEqual(p.asked(), []); set[0][0](); assert.deepEqual(p.asked(), LINE); set[0][0](); assert.deepEqual(p.asked(), LINE);
  vm.runInNewContext(lines[0], { window: {}, setTimeout: () => assert.fail('nothing was left to the page') });
});
