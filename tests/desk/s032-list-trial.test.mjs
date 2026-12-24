// S-032's first step: the list trial's page (src/public/list-trial.*), on a stand-in for the desk's address that gives
// the file in pieces, whole, or not at all. The page and these tests go with S-032's build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ADDRESS, FAST, LIMIT_MS, NO, TRIES, UNCLEAR, YES, answerOf, oneTry, refusedWords, shows, start, waitedOf, WAITS } from '../../src/public/list-trial.js';
import { readyAsked } from '../../src/lib/readyserve.js';
import { READY_HEADERS } from '../../src/lib/ready.js';
import CONFIG from '../../src/lib/config.js';
import { FakeElement } from './fake-dom.mjs';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '../../src/public');
const FILE = gzipSync(randomBytes(800_000).toString('hex')); // about 900 KB, 1.6 MB of text
const wait = (ms) => new Promise((k) => setTimeout(k, ms));

/**
 * The desk's address as the page sees it, on a clock that moves only when the stand-in moves it. Each try begins to
 * answer after `begins` ms; `arrive(give, pass, fail)` then hands pieces over and lets time pass.
 */
function desk(arrive, { status = 200, headers = {}, type, begins = 500 } = {}) {
  let clock = 0;
  const asked = [];
  // a moment of real time first, for the page to unpack what it has; then the clock moves
  const pass = async (ms) => { await wait(20); clock += ms; };
  return { asked, now: () => clock, fetch: async (url, init) => {
    asked.push([url, init]);
    await pass(begins);
    if (type) return { type, status: 0, headers: new Headers(), body: null };
    if (status !== 200) return new Response('{}', { status, headers });
    return new Response(new ReadableStream({ async start(c) {
      let cut = false;
      await arrive((b) => c.enqueue(new Uint8Array(b)), pass, (e) => { cut = true; c.error(e); });
      if (!cut) c.close();
    } }), { headers });
  } };
}
const parts = (n) => Array.from({ length: n }, (_, i) => FILE.subarray(Math.floor(i * FILE.length / n), Math.floor((i + 1) * FILE.length / n)));
const inPieces = (every) => async (give, pass) => { for (const [i, p] of parts(10).entries()) { if (i) await pass(every); give(p); } };
// a phone that holds the file back: the answer has begun, and all of it is handed over at the end
const whole = (after, n = 1) => async (give, pass) => { await pass(after); for (const p of parts(n)) give(p); };

/** The page itself, its button tapped. */
async function page(d) {
  const heard = new Map();
  const els = {};
  const doc = { visibilityState: 'visible', createElement: (t) => new FakeElement(t, doc), getElementById: (id) => els[id],
    addEventListener: (t, fn) => heard.set(t, fn), removeEventListener: (t) => heard.delete(t) };
  for (const [id, tag] of [['go', 'button'], ['answer', 'p'], ['tries', 'table']]) els[id] = new FakeElement(tag, doc);
  const run = start(doc, d);
  // each try's column of the table, read down: every row's words, then its figure
  const rows = () => els.tries.children.map((tr) => tr.children.map((c) => c.textContent));
  const cards = () => (rows()[0] || ['']).slice(1).map((_, i) => rows().map((x) => x[0] + x[i + 1]).join(''));
  return { doc, els, heard, run, cards };
}

test('S-032 trial: a file handed over in pieces is a yes, in all three tries, each with its times', async () => {
  const d = desk(inPieces(800), { headers: { [WAITS]: '150 200 50' } });
  const p = await page(d);
  const done = p.run();
  assert.equal(p.els.go.disabled, true);
  await p.run(); // a second tap while it runs does nothing
  await done;
  assert.equal(p.els.answer.textContent, YES);
  assert.equal(p.els.go.disabled, false);
  assert.equal(d.asked.length, TRIES);
  const cards = p.cards();
  assert.equal(cards.length, TRIES);
  assert.equal(p.els.tries.hidden, false);
  assert.equal(p.els.tries.children.length, 7, 'one small table, so that one screenshot holds all three');
  cards.forEach((c, i) => {
    assert.match(c, new RegExp(`^Try ${i + 1}The desk waited on GitHub0\\.40 sThe answer began0\\.50 sFirst piece came0\\.50 sFirst eighth of the list could be read(\\d\\.\\d\\d) sLast piece could be read7\\.70 sPieces it came in10$`));
    // an eighth of the text is in the second of the ten pieces, not in the first
    const read = Number(/read(\d\.\d\d) s/.exec(c)[1]);
    assert.ok(read >= 1.3 && read < 4.1, c);
  });
});

test('S-032 trial: a file handed over whole, in one piece or many at once, is a no', async () => {
  for (const n of [1, 10]) {
    const p = await page(desk(whole(6000, n)));
    await p.run();
    assert.equal(p.els.answer.textContent, NO);
    assert.match(p.cards()[0], /The answer began0\.50 sFirst piece came6\.50 sFirst eighth of the list could be read6\.50 sLast piece could be read6\.50 s/);
  }
});

test('S-032 trial: an answer that begins only after seconds, with all of it at once, is a no with its times as they are', async () => {
  for (const arrive of [whole(0), whole(0, 10), inPieces(50)]) {
    const p = await page(desk(arrive, { begins: 6000 }));
    await p.run();
    assert.equal(p.els.answer.textContent, NO);
    assert.match(p.cards()[0], /The answer began6\.00 sFirst piece came6\.00 s/);
  }
});

test('S-032 trial: a slow GitHub is not taken for a phone that holds the file back', async () => {
  for (const [waits, words, shown] of [['1000 2000 1000', FAST, '4\\.00 s'], ['500 500', NO, '1\\.00 s'], [null, NO, 'not known']]) {
    const p = await page(desk(whole(0), { begins: 5000, headers: waits ? { [WAITS]: waits } : {} }));
    await p.run();
    assert.equal(p.els.answer.textContent, words);
    assert.match(p.cards()[0], new RegExp(`The desk waited on GitHub${shown}The answer began5\\.00 s`));
  }
  // the pieces' own mark is not moved by it, nor is the wait between the answer and its first piece
  const t = { waited: 4000, answered: 4500, first: 4600, read: 8000, came: 8600, last: 8600, pieces: 9 };
  assert.equal(shows(t), 'no');
  assert.equal(shows({ ...t, first: 5600, read: 5700, came: 5700, last: 5700 }), 'no');
  assert.deepEqual([waitedOf('12 30 5'), waitedOf('0 0'), waitedOf(''), waitedOf(null), waitedOf('soon')], [47, 0, null, null, null]);
  assert.equal(WAITS, READY_HEADERS.waits);
});

test('S-032 trial: pieces that all came within a second are too fast to tell', async () => {
  for (const arrive of [inPieces(50), whole(200)]) {
    const p = await page(desk(arrive));
    await p.run();
    assert.equal(p.els.answer.textContent, FAST);
  }
});

test('S-032 trial: the pass mark, at its edges', () => {
  const t = (o) => ({ answered: 500, first: 600, read: 1000, came: 4600, last: 4600, pieces: 9, ...o });
  assert.equal(shows(t()), 'yes');
  assert.equal(shows(t({ read: 2599 })), 'yes');
  assert.equal(shows(t({ read: 2600 })), 'no', 'half the time had gone');
  assert.equal(shows(t({ read: 4600 })), 'no', 'pieces came, but nothing could be read until the end');
  assert.equal(shows(t({ came: 1600, last: 1600 })), 'fast');
  assert.equal(shows(t({ came: 1601, last: 1601 })), 'yes', 'just over a second counts');
  const at = (last) => t({ answered: last - 200, first: last - 100, read: last, came: last, last });
  assert.equal(shows(at(3000)), 'fast');
  assert.equal(shows(at(3001)), 'no', 'over three seconds, and all of it at once');
  assert.equal(shows(t({ answered: 500, first: 1501, read: 1600, came: 1600, last: 1600 })), 'no', 'held for over a second');
  assert.equal(shows(t({ answered: 500, first: 4500, read: 4600 })), 'no');
  assert.equal(answerOf([t(), t(), t()]), YES);
  assert.equal(answerOf([t(), t(), t({ came: 1500, last: 1500 })]), FAST, 'a yes needs all three');
});

test('S-032 trial: a no needs all three tries too; one or two of them is not clear yet, with the table shown', async () => {
  const yes = { answered: 500, first: 600, read: 1000, came: 4600, last: 4600, pieces: 9 };
  const no = { ...yes, read: 4000 };
  const fast = { ...yes, came: 1500, last: 1500 };
  assert.equal(UNCLEAR, 'Not clear yet. Tap Try it again');
  assert.equal(answerOf([no, no, no]), NO);
  for (const mixed of [[no, yes, yes], [yes, yes, no], [no, no, yes], [no, no, fast], [fast, no, yes], [no, fast, fast]]) assert.equal(answerOf(mixed), UNCLEAR);
  for (const quick of [[fast, fast, fast], [yes, yes, fast], [fast, yes, fast]]) assert.equal(answerOf(quick), FAST);
  // on the page: the first try comes whole, the other two in pieces
  let n = 0;
  const p = await page(desk((...a) => (n++ === 0 ? whole(6000) : inPieces(800))(...a)));
  await p.run();
  assert.equal(p.els.answer.textContent, UNCLEAR);
  assert.deepEqual([p.cards().length, p.els.tries.hidden, p.els.go.disabled], [TRIES, false, false]);
});

test('S-032 trial: a failure is said in plain words, with no answer given', async () => {
  const cut = async (give, pass, fail) => { give(parts(10)[0]); await pass(500); fail(new Error('gone')); };
  const spoilt = async (give) => give(Buffer.from('<html>not a list</html>'));
  const empty = async (give) => give(gzipSync(''));
  const half = async (give) => give(FILE.subarray(0, FILE.length / 2));
  for (const [d, words] of [
    [desk(null, { type: 'opaqueredirect' }), /sign-in has run out/],
    [desk(null, { status: 403 }), /sign-in has run out/],
    [desk(null, { status: 404 }), /no list to read just now/],
    [desk(null, { status: 429, headers: { 'Retry-After': '600' } }), /limit is reached\. Try again in 10 minutes/],
    [desk(null, { status: 502 }), /couldn't get the list \(answer 502\)/],
    [{ now: () => 0, fetch: async () => { throw new TypeError('Load failed'); } }, /connection dropped/],
    [desk(cut), /connection dropped/],
    [desk(spoilt), /couldn't be unpacked/],
    [desk(empty), /couldn't be unpacked/],
    [desk(half), /couldn't be unpacked/],
  ]) {
    const p = await page(d);
    await p.run();
    assert.match(p.els.answer.textContent, words);
    assert.equal(p.els.answer.className, 'failed');
    assert.deepEqual([p.cards().length, p.els.tries.hidden], [0, true]);
    assert.equal(p.els.go.disabled, false, 'it can be tried again');
  }
  assert.match(refusedWords(429, null), /in a minute/);
  const never = { now: () => 0, fetch: (u, { signal }) => new Promise((_, no) => { signal.addEventListener('abort', () => no(signal.reason)); }) };
  await assert.rejects(oneTry({ ...never, limit: 30 }), /hadn't all come/);
});

test('S-032 trial: a page left while it runs gives no answer', async () => {
  const d = desk(inPieces(800));
  const p = await page(d);
  const done = p.run();
  p.doc.visibilityState = 'hidden';
  p.heard.get('visibilitychange')();
  p.doc.visibilityState = 'visible';
  await done;
  assert.match(p.els.answer.textContent, /page was left/);
  assert.equal(d.asked.length, 1);
});

test('S-032 trial: it asks as the desk does, keeps nothing, and nothing of the desk names it', async () => {
  const d = desk(inPieces(200));
  await oneTry(d);
  const [url, init] = d.asked[0];
  assert.deepEqual([init.cache, init.credentials, init.redirect], ['no-store', 'same-origin', 'manual']);
  const asked = readyAsked(`https://desk.example${url}`, CONFIG);
  assert.deepEqual([asked.error, asked.project?.repo, asked.part], [undefined, 'shumpmaster/Service-Desk', 'list']);
  assert.equal(url, ADDRESS);
  assert.equal(LIMIT_MS, 90_000);
  for (const f of readdirSync(PUBLIC, { recursive: true, withFileTypes: true })) {
    if (f.isFile() && /\.(html|js|css|webmanifest)$/.test(f.name) && !f.name.startsWith('list-trial.')) assert.doesNotMatch(readFileSync(join(f.parentPath, f.name), 'utf8'), /list-trial/, f.name);
  }
  const html = readFileSync(join(PUBLIC, 'list-trial.html'), 'utf8');
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)|\sstyle=|\son\w+=/, 'the page allows no code or style written into it');
  for (const id of ['go', 'answer', 'tries']) assert.ok(html.includes(`id="${id}"`));
});
