// The ready-made list's address (spec S-027, J2; AC8): GET /api/ready, src/lib/readyserve.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../../src/functions/api/ready.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { READY_HEADERS as H } from '../../src/lib/ready.js';
import { handleReady } from '../../src/lib/readyserve.js';
import { cpuOf, objectsOf } from '../../src/tools/ready-cpu.mjs';
import { CONFIG, ENV, NOW, certsRoute, goodClaims, makeKey, request, signJwt } from './helpers.mjs';

const key = await makeKey('kid-1');
const jwt = await signJwt(key, goodClaims());
const certs = certsRoute([key]);
const [A, B, C] = ['a', 'b', 'c'].map((x) => x.repeat(40));
const BYTES = new Uint8Array([31, 139, 8, 0, 255, 254, 0, 1]);
const REPO = 'https://api.github.com/repos/shumpmaster/Service-Desk';
const STORE = 'https://release-assets.githubusercontent.com/file?sig=secret';
const JOB = { login: 'github-actions[bot]', type: 'Bot' };
let ids = 0;
const asset = (name, over = {}) => ({ id: ids += 1, name, label: '41 2026-10-06T21:00:00Z', state: 'uploaded', size: BYTES.length, digest: `sha256:${'9'.repeat(64)}`, uploader: JOB, created_at: '2026-10-06T21:00:00Z',
  url: 'https://elsewhere.example/never-asked', browser_download_url: 'https://elsewhere.example/never-asked', ...over });
const release = (assets) => () => new Response(JSON.stringify({ assets }));

/** Ask the address; `routes` answer GitHub by url. Returns the answer and every request made but the sign-in's keys. */
async function ask(query, { assets = [], routes = {}, env = ENV, headers = {}, token = jwt, method = 'GET' } = {}) {
  _resetKeyCache();
  const calls = [];
  const fetch = async (url, init) => {
    const c = certs(String(url));
    if (c) return new Response(c.body);
    calls.push({ url: String(url), headers: new Headers(init.headers), init });
    const hit = { [`${REPO}/releases/tags/desk-ready-list`]: release(assets), [STORE]: () => new Response(BYTES), ...routes }[url];
    if (hit) return hit();
    return /\/releases\/assets\/\d+$/.test(url) ? new Response(null, { status: 302, headers: { Location: STORE } }) : new Response('{}', { status: 404 });
  };
  const req = request(`/api/ready${query}`, { method, jwt: token, contentType: null });
  for (const [k, v] of Object.entries(headers)) req.headers.set(k, v);
  const res = await handleReady({ request: req, env }, { fetch, now: () => NOW, config: CONFIG });
  return { res, calls };
}
const LIST = '?project=shumpmaster/Service-Desk&version=1&part=list';

test('S-027 J2: the sign-in check comes first: with none, or another\'s, 403 and no request to GitHub', async () => {
  for (const token of [null, 'not.a.jwt', await signJwt(key, goodClaims({ email: 'intruder@example.com' })), await signJwt(key, goodClaims({ exp: 1 }))]) {
    const { res, calls } = await ask(LIST, { token, assets: [asset(`1-${A}-list.json.gz`)] });
    assert.equal(res.status, 403);
    assert.equal(calls.length, 0);
  }
  assert.equal((await onRequest({ request: request(`/api/ready${LIST}`, { method: 'GET' }), env: ENV })).status, 403, 'the address itself is guarded');
});

test('S-027 J2: only GET, only from the desk\'s own pages, and only what it knows how to answer; nothing refused here reaches GitHub', async () => {
  const none = async (status, q, o) => { const { res, calls } = await ask(q, o); assert.equal(res.status, status, q); assert.equal(calls.length, 0, q); };
  await none(405, LIST, { method: 'POST' });
  await none(403, LIST, { headers: { Origin: 'https://elsewhere.example' } });
  for (const q of ['', '?project=Other&version=1&part=list', '?project=Service-Desk&version=1&part=list', '?project=portfolio&version=1&part=list', '?project=__proto__&version=1&part=list',
    '?project=shumpmaster/Service-Desk&version=0&part=list', '?project=shumpmaster/Service-Desk&version=1e3&part=list', '?project=shumpmaster/Service-Desk&part=list', '?project=shumpmaster/Service-Desk&version=1&part=all', '?project=shumpmaster/Service-Desk&version=1&part=reads',
    `${LIST}&commit=HEAD`, `${LIST}&commit=${A.toUpperCase()}`, `${LIST}&refused=x`, `${LIST}&refused=`, `${LIST}&refused=${Array(11).fill(A).join(',')}`, `${LIST}&commit=${A}&refused=${B}`, `${LIST}&url=https://x`, `${LIST}&part=list`]) await none(400, q);
});

test('S-027 J2: a set\'s part is handed on as it came, with its record in the headers, never to be stored', async () => {
  const { res, calls } = await ask(LIST, { assets: [asset(`1-${A}-list.json.gz`)] });
  assert.equal(res.status, 200);
  assert.deepEqual(new Uint8Array(await res.arrayBuffer()), BYTES);
  assert.deepEqual(['commit', 'run', 'at', 'size', 'sha256', 'uploader', 'via'].map((k) => res.headers.get(H[k])), [A, '41', '2026-10-06T21:00:00Z', '8', '9'.repeat(64), JOB.login, 'release-assets.githubusercontent.com']);
  assert.match(res.headers.get(H.waits), /^\d+ \d+ \d+$/);
  assert.match(res.headers.get('Cache-Control'), /no-store/);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
  assert.equal(calls.length, 3);
  assert.ok(!JSON.stringify([...res.headers]).includes('secret'), 'the store\'s signed address is not told');
});

test('S-027 J2: the desk\'s key goes to GitHub and never to its file store; no redirect is followed unseen; nothing is stored on the way', async () => {
  const { calls } = await ask(LIST, { assets: [asset(`1-${A}-list.json.gz`)] });
  assert.deepEqual(calls.map((c) => c.headers.get('Authorization')), ['Bearer test-read-token', 'Bearer test-read-token', null]);
  assert.ok(!JSON.stringify([...calls[2].headers]).includes('test-read-token') && !calls[2].url.includes('test-read-token'));
  assert.ok(calls.every((c) => c.init.redirect === 'manual' && c.init.cache === 'no-store' && !c.url.includes('elsewhere')));
});

test('S-027 J2: GitHub may answer the file itself, with no redirect', async () => {
  const one = asset(`1-${A}-list.json.gz`);
  const { res, calls } = await ask(LIST, { assets: [one], routes: { [`${REPO}/releases/assets/${one.id}`]: () => new Response(BYTES) } });
  assert.deepEqual(new Uint8Array(await res.arrayBuffer()), BYTES);
  assert.equal(res.headers.get(H.via), 'GitHub itself');
  assert.equal(calls.length, 2);
});

test('S-027 J2, AC5: the newest set not refused, of the version asked for; the second part by its commit', async () => {
  const assets = [asset(`1-${A}-reads.json.gz`), asset(`1-${A}-list.json.gz`, { created_at: '2026-10-06T20:00:00Z' }), asset(`1-${B}-list.json.gz`, { created_at: '2026-10-06T21:30:00Z' }),
    asset(`1-${C}-list.json.gz`, { created_at: '2026-10-06T21:59:00Z', state: 'starter' }), asset(`2-${C}-list.json.gz`, { created_at: '2026-10-06T21:59:00Z' }), asset('notes.txt')];
  const commit = async (q) => { const { res } = await ask(q, { assets }); return res.status === 200 ? res.headers.get(H.commit) : (await res.json()).reason; };
  assert.equal(await commit(LIST), B);
  assert.equal(await commit(`${LIST}&refused=${B}`), A);
  assert.equal(await commit(`${LIST}&refused=${B},${A}`), 'none');
  assert.equal(await commit('?project=shumpmaster/Service-Desk&version=2&part=list'), C);
  assert.equal(await commit('?project=shumpmaster/Service-Desk&version=3&part=list'), 'none');
  assert.equal(await commit(`?project=shumpmaster/Service-Desk&version=1&part=reads&commit=${A}`), A);
  assert.equal(await commit(`?project=shumpmaster/Service-Desk&version=1&part=reads&commit=${B}`), 'gone');
});

test('S-027 J2: a file GitHub does not record as the job\'s, or with no SHA-256, is never passed on; a good older set is', async () => {
  const reason = async (over, more = []) => { const { res, calls } = await ask(`${LIST}`, { assets: [asset(`1-${B}-list.json.gz`, { created_at: '2026-10-06T21:30:00Z', ...over }), ...more] }); return [res.status, res.headers.get(H.refused) || res.headers.get(H.commit), calls.length]; };
  assert.deepEqual(await reason({ uploader: { login: 'shumpmaster', type: 'User' } }), [409, 'not-the-job', 1]);
  assert.deepEqual(await reason({ uploader: { login: 'github-actions[bot]', type: 'User' } }), [409, 'not-the-job', 1]);
  assert.deepEqual(await reason({ uploader: null }), [409, 'not-the-job', 1]);
  assert.deepEqual(await reason({ digest: null }), [409, 'no-fingerprint', 1]);
  assert.deepEqual(await reason({ uploader: null }, [asset(`1-${A}-list.json.gz`)]), [200, A, 3]);
  const { res } = await ask(`${LIST}&commit=${B}`, { assets: [asset(`1-${B}-list.json.gz`, { uploader: null }), asset(`1-${A}-list.json.gz`)] });
  assert.equal((await res.json()).reason, 'not-the-job');
});

test('S-027 J2, AC5: each way GitHub can fail has its own reason, its limit with the time to wait', async () => {
  const one = asset(`1-${A}-list.json.gz`);
  const rel = `${REPO}/releases/tags/desk-ready-list`;
  const file = `${REPO}/releases/assets/${one.id}`;
  const say = async (routes, o = {}) => { const { res } = await ask(LIST, { assets: [one], routes, ...o }); const v = await res.json(); assert.equal(res.headers.get(H.refused), v.reason); return [res.status, v.reason, v.retryAfter]; };
  const to = (Location) => () => new Response(null, { status: 302, headers: Location ? { Location } : {} });
  const st = (status, headers = {}, body = '{}') => () => new Response(body, { status, headers });
  assert.deepEqual(await say({ [rel]: st(404) }), [404, 'none', null]);
  assert.deepEqual(await say({ [rel]: st(403, { 'Retry-After': '30' }) }), [429, 'rate-limit', 30]);
  assert.deepEqual(await say({ [file]: st(403, { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset': String(NOW / 1000 + 90) }) }), [429, 'rate-limit', 90]);
  assert.deepEqual(await say({ [rel]: st(401) }), [502, 'token', null]);
  assert.deepEqual(await say({}, { env: { ...ENV, GITHUB_READ_TOKEN: '' } }), [502, 'token', null]);
  assert.deepEqual(await say({ [rel]: () => { throw new TypeError('lost'); } }), [502, 'github', null]);
  assert.deepEqual(await say({ [rel]: st(200, {}, 'not json') }), [502, 'github', null]);
  assert.deepEqual(await say({ [file]: st(404) }), [404, 'gone', null]);
  assert.deepEqual(await say({ [file]: st(500) }), [502, 'github', null]);
  assert.deepEqual(await say({ [file]: to(null) }), [502, 'store', null]);
  assert.deepEqual(await say({ [file]: to('http://plain.example/x') }), [502, 'store', null]);
  for (const x of ['https://evil.example/x', 'https://169.254.169.254/x', 'https://api.github.com/user', 'https://githubusercontent.com.evil.example/x', 'https://evilgithubusercontent.com/x', 'https://release-assets.githubusercontent.com:8443/x', 'https://u@release-assets.githubusercontent.com/x', 'https://u:p@release-assets.githubusercontent.com/x']) {
    const { res, calls } = await ask(LIST, { assets: [one], routes: { [file]: to(x), [x]: () => new Response(BYTES) } });
    assert.deepEqual([res.status, res.headers.get(H.refused), calls.length], [502, 'store', 2], `${x} is never asked`);
  }
  assert.deepEqual(await say({ [STORE]: st(403) }), [502, 'store', null]);
  assert.deepEqual(await say({ [STORE]: to('https://objects.githubusercontent.com/') }), [502, 'store', null], 'one redirect only');
});

test('S-027 J2: a file whose label does not say its run and time is handed on with neither, for the phone to refuse', async () => {
  const { res } = await ask(LIST, { assets: [asset(`1-${A}-list.json.gz`, { label: null })] });
  assert.deepEqual([res.status, res.headers.get(H.run), res.headers.get(H.at)], [200, '', '']);
});

test('S-027 AC8: the live log read for this address alone, by part, however the log is printed', () => {
  const e = (path, cpuTime) => ({ cpuTime, event: { request: { url: `https://desk.example/api/${path}`, headers: { x: 'a } "quoted" { brace' } } } });
  const log = `Connected {\n${[e('ready?part=list', 3), e('ready?part=list', 5), e('ready?part=list', 4)].map((x) => JSON.stringify(x, null, 2)).join('\n')}`.replace('Connected {', 'Connected');
  const more = [e('ready?part=reads', 2), e('ready?part=reads'), e('poll', 40), { event: { request: { url: 'https://desk.example/app.js' } } }].map((x) => JSON.stringify(x)).join('\n');
  assert.deepEqual(cpuOf(objectsOf(`${log}\n${more}`)), { '/api/poll': { calls: 1, middle: 40, highest: 40, untimed: 0 },
    '/api/ready list': { calls: 3, middle: 4, highest: 5, untimed: 0 }, '/api/ready reads': { calls: 2, middle: 2, highest: 2, untimed: 1 } });
});

test('S-027 AC8: the address\'s own work on the server, the sign-in check included, is well inside 10 ms', async () => {
  const many = Array.from({ length: 13 }, (_, i) => asset(`1-${String(i).repeat(40).slice(0, 40)}-${i % 2 ? 'list' : 'reads'}.json.gz`, { notes: 'x'.repeat(1500) }));
  for (let i = 0; i < 30; i++) await ask(LIST, { assets: many });
  const from = process.cpuUsage();
  for (let i = 0; i < 100; i++) assert.equal((await ask(LIST, { assets: many })).res.status, 200);
  const { user, system } = process.cpuUsage(from);
  const ms = (user + system) / 1000 / 100;
  console.log(`# /api/ready: ${ms.toFixed(2)} ms of processor time a call here, the stand-in's own work in it`);
  assert.ok(ms < 10, `${ms.toFixed(2)} ms`);
});
