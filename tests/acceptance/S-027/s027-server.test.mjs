// S-027 J2, the desk's server address `GET /api/ready`, called as Cloudflare Pages calls it, with GitHub stood in for.
// Check author, from the frozen spec, before any work exists. Red today because src/functions/api/ready.js does not
// exist: every call answers 404, where the spec asks for the file, or for a refusal with a reason of its own. README.md,
// "The server's address", fixes the names of the query's fields and of the answer's headers, which the spec leaves open.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { callFunction, jwt, ENV, READ_TOKEN, hasFunction } from './s027-desk.mjs';
import { makeGitHub, SD, ML, PO, OWNER, FILES_HOST } from './s027-github.mjs';
import { smallProject, NOW } from './s027-projects.mjs';

const ready = process.env.S027_DESK ? (await import('./s027-standin.mjs')).standin(process.env.S027_DESK).ready : null;
const samples = { [SD]: smallProject(SD), [ML]: smallProject(ML), [PO]: smallProject(PO) };
const C = (c) => c.repeat(40);
// Files of any bytes at all: the server passes them on unread.
const set = (commit, version = 4, run = '900') => ({ version, commit, run, label: `${run} 2026-12-20T17:42:00Z`, list: crypto.randomBytes(900), reads: crypto.randomBytes(5000) });
function world() { const gh = makeGitHub(samples, { now: () => NOW }); return { gh, async ask(q, { token = jwt(), method = 'GET', at = 'ready' } = {}) {
  const u = new URL(`https://desk.example.invalid/api/${at}`); for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v); const r = new Request(u, { method, headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {}, ...(method === 'POST' ? { body: '{}' } : {}) });
  const a = ready ? await ready(r, { fetch: (i, o) => gh.fetch(i, o, 1), signed: token === null ? null : token }) : await callFunction(r, { fetch: gh.fetch, env: ENV }); if (!a) return { status: 404, none: true, h: new Headers(), b: Buffer.alloc(0) }; return { status: a.status, h: a.headers, b: Buffer.from(await a.arrayBuffer()) }; } }; }
const q = (o = {}) => ({ project: `${OWNER}/${ML}`, version: 4, part: 'list', ...o });
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

describe('S-027 J2, the server', { concurrency: true }, () => {
  // join-test: S-027/J2
  test('J2: the newest set\'s first part, its bytes unread, with its commit, run, time, size, SHA-256 and uploader in the headers', async () => {
    const w = world(); const a = set(C('a'), 4, '900'); const b = set(C('b'), 4, '901'); w.gh.putSet(ML, a, { at: NOW - 9e6 }); w.gh.putSet(ML, b, { at: NOW - 6e6 });
    for (const [part, want, extra] of [['list', b, {}], ['reads', b, { commit: b.commit }], ['reads', a, { commit: a.commit }], ['list', a, { refused: b.commit }]]) {
      const r = await w.ask(q({ part, ...extra })); assert.equal(r.status, 200, `${part}: ${r.b.toString().slice(0, 80)}`); assert.ok(r.b.equals(want[part]), `${part}: other bytes than the file's`);
      assert.deepEqual(Object.fromEntries(['commit', 'run', 'size', 'sha256', 'uploader'].map((k) => [k, r.h.get(`x-ready-${k}`)])), { commit: want.commit, run: want.run, size: String(want[part].length), sha256: sha(want[part]), uploader: 'github-actions[bot]' });
      assert.equal(Date.parse(r.h.get('x-ready-made')), Date.parse('2026-12-20T17:42:00Z'));
    }
  });
  test('nothing is kept: the answer is no-store, every request to GitHub is marked so, and Cloudflare\'s cache is never opened', async () => {
    const w = world(); w.gh.putSet(ML, set(C('a'))); let opened = 0; const old = Object.getOwnPropertyDescriptor(globalThis, 'caches'); Object.defineProperty(globalThis, 'caches', { configurable: true, get() { opened += 1; return { default: { match: async () => undefined, put: async () => {} }, open: async () => ({}) }; } });
    let r; try { r = await w.ask(q()); } finally { if (old) Object.defineProperty(globalThis, 'caches', old); else delete globalThis.caches; }
    assert.equal(r.status, 200); assert.match(r.h.get('cache-control') || '', /no-store/); assert.equal(opened, 0); assert.deepEqual(w.gh.log.filter((e) => !e.unkept).map((e) => e.url), []);
  });
  test('the desk\'s key goes to GitHub\'s own address and never to the host it redirects to; two requests and the file, only read', async () => {
    const w = world(); w.gh.putSet(ML, set(C('a'))); const r = await w.ask(q()); assert.equal(r.status, 200); const files = w.gh.log.filter((e) => e.host === FILES_HOST); const api = w.gh.log.filter((e) => e.host === 'api.github.com');
    assert.equal(files.length, 1); assert.equal(files[0].auth, null, 'the key was sent to the redirect\'s host'); assert.ok(api.length <= 2, `${api.length} requests`); for (const e of api) assert.ok((e.auth || '').includes(READ_TOKEN)); assert.ok(w.gh.log.every((e) => e.method === 'GET')); assert.ok(!r.b.includes(READ_TOKEN) && !JSON.stringify([...r.h]).includes(READ_TOKEN));
  });
  test('only the signed-in owner: anyone else gets what the desk\'s other addresses give them, and GitHub is asked for nothing', async () => {
    assert.ok(ready || hasFunction('api/ready'), 'there is no /api/ready'); const w = world(); w.gh.putSet(ML, set(C('a')));
    for (const [who, token] of [['no sign-in', null], ['another person', jwt({ email: 'someone@example.invalid' })], ['another audience', jwt({ aud: ['other'] })], ['a sign-in that ended', jwt({ exp: 1000 })], ['a changed sign-in', `${jwt().slice(0, -6)}AAAAAA`]]) {
      const r = await w.ask(q(), { token }); const other = ready ? { status: 403 } : await w.ask({}, { token, at: 'poll', method: 'POST' }); assert.equal(r.status, other.status, who); assert.ok(r.status === 401 || r.status === 403, `${who}: ${r.status}`); assert.equal(r.h.get('x-ready-commit'), null);
    }
    assert.equal(w.gh.log.length, 0);
  });
  test('only the desk\'s own projects, a whole-number version, a known part and a full commit; else a refusal, and GitHub is asked for nothing', async () => {
    const w = world(); w.gh.putSet(ML, set(C('a'))); assert.equal((await w.ask(q())).status, 200); const n = w.gh.log.length; const errs = [];
    for (const o of [{ project: 'someone/Model-Lab' }, { project: `${OWNER}/other` }, { project: `${OWNER}/${ML}/../other` }, { project: '' }, { part: 'all' }, { part: '' }, { version: 'x' }, { version: '-1' }, { version: '4/../../5' }, { part: 'reads' }, { part: 'reads', commit: 'main' }, { part: 'reads', commit: `${C('a')}-x` }, { refused: 'main' }]) { const r = await w.ask(q(o)); if (r.status !== 400 && r.status !== 404) errs.push(`${JSON.stringify(o)}: ${r.status}`); }
    if ((await w.ask(q(), { method: 'POST' })).status < 400) errs.push('POST was answered'); assert.deepEqual(errs, []); assert.equal(w.gh.log.length, n, 'GitHub was asked');
  });
  test('a file GitHub does not record as put up by the job\'s account is never passed on, in either part, by commit or as the newest', async () => {
    for (const uploader of [{ login: OWNER, id: 5, type: 'User' }, { login: 'github-actions', id: 6, type: 'User' }, { login: 'other[bot]', id: 7, type: 'Bot' }, null]) {
      const w = world(); const good = set(C('a')); const bad = set(C('b')); w.gh.putSet(ML, good, { at: NOW - 9e6 }); w.gh.putSet(ML, bad, { at: NOW, list: { uploader }, reads: { uploader } }); if (uploader === null) for (const x of w.gh.p[ML].releases[0].assets) if (x.name.includes(bad.commit)) x.uploader = { login: '', id: 0, type: '' };
      const r = await w.ask(q()); assert.ok(!r.b.equals(bad.list)); assert.ok(r.b.equals(good.list), 'the good set below it is given'); const s = await w.ask(q({ part: 'reads', commit: bad.commit })); assert.ok(s.status >= 400 && !s.b.equals(bad.reads));
    }
  });
  test('an older page still gets its own version after a newer desk is out; a version with no set, a deleted set and a project with no release are "none"', async () => {
    const w = world(); const a = set(C('a'), 3); const b = set(C('b'), 4); w.gh.putSet(ML, a, { at: NOW - 9e6 }); w.gh.putSet(ML, b, { at: NOW }); assert.ok((await w.ask(q({ version: 3 }))).b.equals(a.list)); assert.ok((await w.ask(q())).b.equals(b.list));
    for (const o of [{ version: 5 }, { version: 40 }, { part: 'reads', commit: C('c') }, { refused: b.commit }, { project: `${OWNER}/${PO}` }]) { const r = await w.ask(q(o)); assert.equal(r.status, 404, JSON.stringify(o)); assert.equal(r.none, undefined, 'there is no /api/ready'); }
  });
  test('a set whose first part never went up is not offered; GitHub\'s limit is passed on with the time it names, and its failure as a failure', async () => {
    const w = world(); const a = set(C('a')); w.gh.putSet(ML, a, { at: NOW - 9e6 }); w.gh.putSet(ML, set(C('b')), { at: NOW, only: 'reads' }); assert.ok((await w.ask(q())).b.equals(a.list));
    const v = world(); v.gh.putSet(ML, a); v.gh.fail(() => true, { left: 9, status: 429, headers: { 'retry-after': '37' } }); const r = await v.ask(q()); assert.equal(r.status, 429); assert.ok(Number(r.h.get('retry-after')) >= 37); const x = world(); x.gh.putSet(ML, a); x.gh.fail(() => true, { left: 9, status: 502 }); assert.ok((await x.ask(q())).status >= 500);
  });
});
