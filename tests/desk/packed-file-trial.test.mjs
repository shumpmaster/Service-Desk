// Spec S-033, part 2's first step: the packed file's trial (src/public/packed-trial.*), a second line on the list trial's
// page. The browser's opener is stood in for by Node's own. The trial and these tests go with part 2's build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createBrotliDecompress, brotliDecompressSync } from 'node:zlib';
import { Duplex } from 'node:stream';
import { join, dirname } from 'node:path';
import { CAN, CANT, PACKED, SAMPLE, TEXT, opens, start, versionOf } from '../../src/public/packed-trial.js';
import { FILE, sampleText, sha256 } from './packed-sample.mjs';
import { FakeElement } from './fake-dom.mjs';

const PUBLIC = dirname(FILE);
const file = readFileSync(FILE);
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
/** The browser's opener, by Node; `spoil` changes what it gives. */
const opener = ({ spoil = false } = {}) => function Opener(kind) {
  assert.equal(kind, 'brotli');
  const web = Duplex.toWeb(createBrotliDecompress());
  if (!spoil) return web;
  const out = new TransformStream({ transform: (c, ctl) => { const b = Uint8Array.from(c); b[0] ^= 1; ctl.enqueue(b); } });
  return { writable: web.writable, readable: web.readable.pipeThrough(out) };
};
const NoBrotli = function Opener(kind) { throw new TypeError(`Unsupported compression format: '${kind}'`); };
const Stops = function Opener() { return new TransformStream({ transform: () => { throw new TypeError('bad data'); } }); };
const use = (o = {}) => ({ fetch: async () => new Response(file), sha256: async (b) => sha256(new Uint8Array(b)), Opener: opener(), ...o });

function parts(o, agent = IPHONE) {
  const els = {};
  const doc = { createElement: (t) => new FakeElement(t, doc), getElementById: (id) => els[id] };
  for (const [id, tag] of [['open', 'button'], ['opened', 'p'], ['version', 'p'], ['go', 'button']]) els[id] = new FakeElement(tag, doc);
  let changed;
  const Watch = function Watch(fn) { changed = fn; this.observe = (el, what) => assert.deepEqual([el, what.attributeFilter], [els.go, ['disabled']]); };
  const run = start(doc, { agent, Watch, ...use(o) });
  // the list trial starts or ends: its own button rests, and the page hears of it
  const list = (on) => { els.go.disabled = on; changed(); };
  return { els, run, list, heard: () => changed() };
}
async function page(o, agent) {
  const { els, run } = parts(o, agent);
  const done = run();
  assert.equal(els.open.disabled, true);
  await done;
  assert.equal(els.open.disabled, false);
  return { answer: els.opened.textContent, look: els.opened.className, version: els.version.textContent };
}

test('The packed trial: the sample is about 500 KB, made with the whole 16 MB window, and is what its maker makes', () => {
  assert.ok(file.length > 450_000 && file.length < 550_000, String(file.length));
  assert.equal(sha256(file), PACKED);
  const text = brotliDecompressSync(file);
  assert.equal(sha256(text), TEXT);
  assert.ok(text.equals(sampleText()));
  // Brotli's first bits name the window: 1111 (bits 0 to 3, the lowest first) is 24, that is 16 MB
  assert.equal(file[0] & 15, 15);
  // the first part stands again more than 14 MB on, and the file is too small to hold it twice
  assert.ok(text.indexOf(text.subarray(0, 4096), 4096) > 14_000_000);
});

test('The packed trial: a phone that opens it says so, with its version', async () => {
  assert.deepEqual(await page(), { answer: CAN, look: '', version: 'Software: iOS 26.1.' });
  assert.equal(CAN, 'Your phone can open the tighter file');
});

test("The packed trial: one that can't says so and why, with its version", async () => {
  assert.equal(CANT, "Your phone can't open it");
  for (const [Opener, why] of [[NoBrotli, /doesn't know this packing/], [undefined, /doesn't know this packing/], [Stops, /stopped while opening the sample\. Close other tabs and try once more\./], [opener({ spoil: true }), /not to what was packed/]]) {
    const p = await page({ Opener });
    assert.equal(p.answer, CANT);
    assert.match(p.version, why);
    assert.match(p.version, /Software: iOS 26\.1/);
  }
});

test('The packed trial: each trial\'s button rests while the other runs', async () => {
  let asked = 0;
  const { els, run, list, heard } = parts({ fetch: async () => { asked += 1; return new Response(file); } });
  list(true);
  assert.equal(els.open.disabled, true);
  await run(); // a tap that slips in does nothing
  assert.equal(asked, 0);
  list(false);
  assert.equal(els.open.disabled, false);
  const done = run();
  heard();
  assert.deepEqual([els.open.disabled, els.go.disabled], [true, true]);
  await done;
  heard();
  assert.deepEqual([els.open.disabled, els.go.disabled, asked], [false, false, 1]);
});

test("The packed trial: a sample that didn't come is no answer about the phone", async () => {
  const cut = file.subarray(0, 1000);
  for (const [fetch, words] of [
    [async () => ({ status: 0 }), /sign-in has run out/],
    [async () => new Response('', { status: 403 }), /sign-in has run out/],
    [async () => new Response('', { status: 404 }), /answer 404/],
    [async () => { throw new TypeError('Load failed'); }, /didn't come\. Try again/],
    [async () => new Response(cut), /didn't come whole/],
  ]) {
    const p = await page({ fetch });
    assert.match(p.answer, words);
    assert.deepEqual([p.look, p.version], ['failed', '']);
  }
  const awake = setInterval(() => {}, 1000); // the limit's own clock doesn't keep Node running
  await assert.rejects(opens(use({ limit: 20, fetch: (u, { signal }) => new Promise((_, no) => { signal.addEventListener('abort', () => no(signal.reason)); }) })), /didn't come/);
  clearInterval(awake);
});

test('The packed trial: the version is read from what the browser says of itself', () => {
  const ios = (os, rest) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${rest}`;
  assert.equal(versionOf(ios('17_5_1', 'Version/17.5 Mobile/15E148 Safari/604.1')), 'iOS 17.5');
  assert.equal(versionOf(ios('18_6', 'Mobile/15E148')), 'iOS 18.6 or later');
  assert.equal(versionOf(ios('18_4', 'CriOS/135.0 Mobile/15E148 Safari/604.1')), 'iOS 18.4 or later');
  assert.equal(versionOf('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.4 Safari/605.1.15'), 'Safari 18.4');
  assert.equal(versionOf('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'), 'Chrome 141');
  assert.equal(versionOf(''), 'not known');
});

test("The packed trial: only the list trial's page names it, apart from that trial's own parts, and it asks for its sample alone", async () => {
  const asked = [];
  await opens(use({ fetch: async (u, init) => { asked.push([u, init.cache, init.credentials, init.redirect]); return new Response(file); } }));
  assert.deepEqual(asked, [[SAMPLE, 'no-store', 'same-origin', 'manual']]);
  for (const f of readdirSync(PUBLIC, { recursive: true, withFileTypes: true })) {
    if (f.isFile() && /\.(html|js|css|webmanifest)$/.test(f.name) && !/^(packed-trial\.|list-trial\.html)/.test(f.name)) assert.doesNotMatch(readFileSync(join(f.parentPath, f.name), 'utf8'), /packed-trial/, f.name);
  }
  const html = readFileSync(join(PUBLIC, 'list-trial.html'), 'utf8');
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)|\sstyle=|\son\w+=/);
  for (const id of ['open', 'opened', 'version']) assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(html.indexOf('id="tries"') < html.indexOf('id="packed"'));
});
