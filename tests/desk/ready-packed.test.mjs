// Spec S-033, part 2: the records packed tighter. The maker's packing and what it says where that fails; which of the two
// forms the desk's server sends; what the page asks for, and what it does with a file that won't open. The locked checks
// (tests/acceptance/S-033/) see it whole. What packing takes on GitHub's own machines is in ready-packed-time.test.mjs.
// join-test: S-033/J1
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brotliCompressSync, createBrotliDecompress } from 'node:zlib';
import CONFIG from '../../src/lib/config.js';
import { READY_HEADERS as H, READY_VERSION, checkReady, opensPacked, packedFile, readyFile, readyFileOf, sha256Of } from '../../src/lib/ready.js';
import { pickReady, readyAsked } from '../../src/lib/readyserve.js';
import { createReadyReader, createReadySet } from '../../src/lib/readyset.js';
import { LEVEL, QUICK_LEVEL, opensTo, packAt, packSetTexts, timeToLeaveOut } from '../../src/tools/ready-pack.mjs';
import { POOM, SD, fakeClock } from './helpers.mjs';
import { NEW, at, github, merged, opening, phoneOf } from './s027-opening.mjs';

const SHA = 'c'.repeat(40);
const text = Buffer.from(JSON.stringify(Array.from({ length: 3000 }, (_, i) => `The record ${i * 7919 % 3001} of the sample.`)));

// ---------- the maker ----------
const list = Buffer.from(`${JSON.stringify({ head: Array.from({ length: 200 }, (_, i) => `row ${i * 7919 % 211}`) })}\n${text}`);
const texts = { list, reads: text };
test('S-033 AC5, S-037 J1: each packed file opens to the text of today\'s, at the largest standard window, and nothing is said', () => {
  const r = packSetTexts(texts, list.indexOf(10) + 1);
  assert.deepEqual([opensTo(r.list.bytes, list), opensTo(r.reads.bytes, text), r.list.level, r.reads.level, r.words], [true, true, 11, 11, []]);
  for (const { bytes } of [r.list, r.reads]) assert.equal(bytes[0] & 0x0f, 0x0f, 'the window its first bits name: 16 MB');
  assert.ok(packAt(text, 1).bytes.length > r.reads.bytes.length);
});

test('S-037 J1: a packed list\'s head opens before the rest of it has come', async () => {
  const cut = list.indexOf(10) + 1;
  const firstOf = (bytes) => new Promise((k) => { const z = createBrotliDecompress(); const got = []; z.on('data', (d) => got.push(d)); z.write(bytes, () => setTimeout(() => k(Buffer.concat(got)), 20)); });
  const alone = brotliCompressSync(list.subarray(0, cut)).length;
  const early = await firstOf(packAt(list, LEVEL, undefined, cut).bytes.subarray(0, alone + 50));
  assert.ok(early.length >= cut && early.equals(list.subarray(0, early.length)), `${early.length} of ${cut}`);
});

test('S-033 AC5, S-037 AC5: over 2 minutes for the set together, level 9 is used; one that differs, won\'t open or can\'t be made is left out alone; each is said', () => {
  const late = packAt(text, LEVEL, 1);
  assert.deepEqual([late.bytes, late.late], [null, true], 'stopped, not waited for');
  const real = (t, level) => ({ bytes: packAt(t, level).bytes, seconds: 30, late: false });
  const given = [];
  const slow = packSetTexts(texts, 0, (t, level, limit) => { given.push(limit); return t === text && level === LEVEL ? { bytes: null, seconds: 90, late: true } : real(t, level); });
  assert.deepEqual([slow.list.level, slow.reads.level, opensTo(slow.reads.bytes, text), slow.words.length], [LEVEL, QUICK_LEVEL, true, 1]);
  assert.match(slow.words[0], /over 2 minutes.*records.*level 9/);
  assert.equal(given[1], 90_000, 'the records have what the list left');
  for (const [bytes, words] of [[brotliCompressSync(Buffer.concat([text, text])), /packed records differ/], [real(text, LEVEL).bytes.subarray(0, 200), /packed records differ/], [null, /records could not be packed/]]) {
    const r = packSetTexts(texts, 0, (t, level) => (t === text ? { bytes, seconds: 1, late: false } : real(t, level)));
    assert.deepEqual([r.reads.bytes, opensTo(r.list.bytes, list)], [null, true]);
    assert.match(r.words.join(), words);
  }
  const bad = packSetTexts(texts, 0, (t, level) => (t === list ? { bytes: null, seconds: 1, late: false } : real(t, level)));
  assert.deepEqual([bad.list.bytes, opensTo(bad.reads.bytes, text)], [null, true]);
  assert.match(bad.words.join(), /list could not be packed/);
});

test('S-037 AC6: the sign comes once a packed list passes 850 KB, or packed records 6.5 MB, and says which', () => {
  assert.match(timeToLeaveOut({ list: 850_001 }), /^Time to leave old steps out: its packed list is 850 KB, over 850 /);
  assert.match(timeToLeaveOut({ list: 900_000, reads: 7_000_000 }), /list is 900 KB.*records are 7\.0 MB/);
  assert.deepEqual([timeToLeaveOut({ list: 850_000, reads: 6_500_000 }), timeToLeaveOut({}), timeToLeaveOut({ list: null, reads: undefined })], [null, null, null]);
});

// ---------- the server ----------
const job = { login: 'github-actions[bot]', type: 'Bot' };
let id = 0;
const asset = (name, over = {}) => ({ id: id += 1, name, state: 'uploaded', uploader: job, digest: `sha256:${'9'.repeat(64)}`, created_at: '2026-12-24T12:00:00Z', ...over });
const ask = (q) => readyAsked(`https://desk.example/api/ready?project=${SD.repo}&version=1&${q}`, CONFIG);

test('S-033 J1, S-037 J1: the new question is asked of either part, and yes is its one answer', () => {
  assert.equal(ask(`part=reads&commit=${SHA}&packed=1`).packed, true);
  assert.equal(ask('part=list&packed=1').packed, true);
  assert.equal(ask(`part=reads&commit=${SHA}`).packed, false);
  for (const q of [`part=reads&commit=${SHA}&packed=0`, `part=reads&commit=${SHA}&packed=`, `part=reads&commit=${SHA}&packed=1&packed=1`]) assert.ok(ask(q).error, q);
});

test('S-033 AC4: the packed file is sent only where the job put it up whole; today\'s stands in for any other, and the list passes over it', () => {
  const todays = asset(readyFile(1, SHA, 'reads'));
  const name = packedFile(1, SHA);
  assert.equal(readyFileOf(name), null, 'a desk from before S-033 passes over its name');
  const packed = asset(name);
  const q = ask(`part=reads&commit=${SHA}&packed=1`);
  const sent = (a, asked = q) => { const p = pickReady([todays, a], asked); return [p.asset, Boolean(p.packed)]; };
  assert.deepEqual(sent(packed), [packed, true]);
  assert.deepEqual(sent(packed, ask(`part=reads&commit=${SHA}`)), [todays, false]);
  for (const over of [{ uploader: { login: 'shumpmaster', type: 'User' } }, { uploader: null }, { digest: null }, { state: 'starter' }, { id: 'x' }, { name: packedFile(2, SHA) }, { name: packedFile(1, 'd'.repeat(40)) }]) assert.deepEqual(sent({ ...packed, ...over }), [todays, false], JSON.stringify(over));
  assert.equal(pickReady([packed], ask('part=list')).refusal, 'none');
  assert.equal(pickReady([], q).refusal, 'gone');
});

test('S-037 J1: a packed list is sent for the newest set whose plain list stands, and never by itself', () => {
  const plain = asset(readyFile(1, SHA, 'list'));
  const packed = asset(packedFile(1, SHA, 'list'));
  const later = asset(packedFile(1, 'd'.repeat(40), 'list'), { created_at: '2026-12-24T13:00:00Z' });
  const q = ask('part=list&packed=1');
  const sent = (assets, asked = q) => { const p = pickReady(assets, asked); return p.refusal || [p.asset, Boolean(p.packed), p.named.commit]; };
  assert.deepEqual(sent([plain, packed, later]), [packed, true, SHA], 'a newer set with its packed list alone is not there yet');
  assert.deepEqual(sent([plain, { ...packed, digest: null }]), [plain, false, SHA]);
  assert.deepEqual(sent([plain, packed], ask('part=list')), [plain, false, SHA]);
  assert.equal(sent([packed]), 'none');
  assert.equal(sent([plain, packed], ask(`part=list&packed=1&refused=${SHA}`)), 'none');
});

// ---------- the page ----------
/** The page's reader over a server that answers each question with `answer(url)`: { status, bytes, packed }. `opens`: whether the phone can open Brotli. */
function phone(answer, opens = true) {
  const Real = globalThis.DecompressionStream;
  globalThis.DecompressionStream = class { constructor(form) { if (form === 'brotli' && !opens) throw new TypeError('no such form'); return new Real(form); } };
  const asked = [];
  const fetch = async (url) => {
    const q = new URL(url, 'https://desk.example').searchParams;
    asked.push(`${q.get('part')}${q.get('packed') ? ' packed' : ''}`);
    const a = answer(q);
    const headers = { [H.commit]: SHA, [H.run]: '7', [H.at]: '2026-12-24T12:00:00Z', [H.sha256]: a.bytes ? await sha256Of(a.bytes) : '', ...(a.packed ? { [H.packed]: '1' } : {}) };
    return new Response(a.bytes || '', { status: a.status || 200, headers });
  };
  try { return { asked, ask: createReadyReader({ fetch, setTimeout, clearTimeout }) }; } finally { globalThis.DecompressionStream = Real; }
}
const reads = { repo: SD.repo, part: 'reads', commit: SHA };
const native = opensPacked(); // Node opens Brotli so itself only from some versions on

test('S-033 AC4: a phone that can open the packed file asks for it, one that can\'t asks as today; the list too (S-037 AC6)', async () => {
  const p = phone((q) => ({ bytes: text, packed: Boolean(q.get('packed')) }));
  assert.equal((await p.ask(reads)).named.packed, true);
  await p.ask({ repo: SD.repo, part: 'list' });
  p.ask.whole(); // nothing came of a packed list before its end: lists are asked for plain from then on, records as before
  await p.ask({ repo: SD.repo, part: 'list' });
  await p.ask(reads);
  const old = phone(() => ({ bytes: text }), false);
  assert.equal((await old.ask(reads)).named.packed, false);
  assert.deepEqual([p.asked, old.asked], [['reads packed', 'list packed', 'list', 'reads packed'], ['reads']]);
});

test('S-033 J1: a server from before S-033 refuses the question: it is asked once more without it, and not put again', async () => {
  const p = phone((q) => (q.get('packed') ? { status: 400 } : { bytes: text }));
  assert.equal((await p.ask(reads)).ok, true);
  assert.equal((await p.ask(reads)).ok, true);
  assert.deepEqual(p.asked, ['reads packed', 'reads', 'reads']);
});

test('S-033 AC4: one that came as GitHub holds it and won\'t open is not a fault of the set; a wrong fingerprint is', async () => {
  const bytes = brotliCompressSync(text).subarray(0, 200);
  const named = { packed: true, sha256: await sha256Of(bytes) };
  assert.equal((await checkReady(bytes, named)).shut, true);
  assert.ok(!(await checkReady(bytes, { ...named, sha256: '0'.repeat(64) })).shut);
  assert.ok(!(await checkReady(bytes, { ...named, packed: false })).shut, 'today\'s file that won\'t open is refused, as today');
  if (native) assert.deepEqual(await checkReady(brotliCompressSync('{"x":'), { packed: true, sha256: await sha256Of(brotliCompressSync('{"x":')) }), { ok: false, why: 'it does not open' }, 'opened, and not JSON');
});

test('S-033 AC4: after one that won\'t open, today\'s file of the same set is asked for at once, no row is taken away, and no project\'s packed file is asked for in that opening', async () => {
  const shut = Buffer.from('not Brotli at all');
  const p = phone((q) => (q.get('packed') ? { bytes: shut, packed: true } : { status: 502 }));
  const said = [];
  const clock = fakeClock(0);
  const s = createReadySet({ repo: SD.repo, clock, ask: p.ask, shown: () => true, online: () => true, usable: () => true, withdrawn: () => false, noSets: () => false, change: (w) => said.push(w) });
  s.begin({ version: READY_VERSION, commit: SHA, run: '7', at: '2026-12-24T12:00:00Z', landed: 0, value: {} });
  for (let i = 0; i < 200 && p.asked.length < 2; i += 1) await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(p.asked.slice(0, 2), ['reads packed', 'reads']);
  assert.equal(clock.now(), 0, 'at once');
  assert.deepEqual([s.z.first.commit, s.z.refused, said.includes('dropped')], [SHA, [], false]);
  s.end();
  p.asked.length = 0;
  await p.ask({ ...reads, repo: POOM.repo });
  assert.deepEqual(p.asked, ['reads']);
});

// ---------- the connection's line ----------
test('S-027 AC3: a request the page itself let go is no sign of a slow connection', async () => {
  let ended = null;
  // the list never comes; today's reading is done first, and the page lets the request go
  const never = (part, clock, signal) => new Promise((k) => { signal.addEventListener('abort', () => { ended ??= clock.now(); k({ failed: true, lost: true }); }); });
  const o = await opening(at, github(NEW, merged, { pulls: 'answers' }), phoneOf(), null, never);
  for (let i = 0; i < 60 && ended === null; i += 1) await o.look(5);
  assert.ok(ended !== null, 'the setting: it was never let go');
  const slow = [];
  for (let i = 0; i < 12; i += 1) { await o.look(2); slow.push(o.desk.pageReads(SD.name).net); }
  await o.stop();
  assert.ok(!slow.includes('slow'), slow.join());
});
