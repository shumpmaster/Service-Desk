// S-037 AC6 and J1, the desk's server: it passes on six files as it does S-033's two and three, unread; a phone that can
// open a packed file gets it for the list and for the new records too, and any other gets the plain one; and a set stands
// only once its plain list is there. Called as Cloudflare Pages calls it, with GitHub stood in for. Check author, from
// specs/S-037.md (frozen 2026-12-26), before any work exists. Red today because the server knows neither the new records
// nor a packed list. README.md, "What the Builder provides", fixes the names.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { callFunction, jwt, ENV, READ_TOKEN } from '../S-027/s027-desk.mjs';
import { makeGitHub, SD, ML, PO, OWNER, FILES_HOST } from '../S-027/s027-github.mjs';
import { smallProject, NOW } from '../S-027/s027-projects.mjs';
import { putCut, sha } from './s037-set.mjs';

const samples = { [SD]: smallProject(SD), [ML]: smallProject(ML), [PO]: smallProject(PO) }; const C = (c) => c.repeat(40); const KEYS = ['list.gz', 'list.br', 'new.gz', 'new.br', 'reads.gz', 'reads.br'];
const set = (commit, run) => ({ version: 2, commit, run, label: `${run} 2026-12-20T17:42:00Z`, at: '2026-12-20T17:42:00Z', files: Object.fromEntries(KEYS.map((k, i) => [k, crypto.randomBytes(900 + i * 100)])) }); // any bytes: passed on unread
function world(o = {}) {
  const gh = makeGitHub(samples, { now: () => NOW }); const a = set(C('a'), '900'); putCut(gh, ML, a, { at: NOW - 6e5, ...o });
  const ask = async (q = {}, token = jwt()) => { const from = gh.log.length; const u = new URL('https://desk.example.invalid/api/ready'); for (const [k, v] of Object.entries({ project: `${OWNER}/${ML}`, version: 2, part: 'new', commit: C('a'), packed: 1, ...q })) if (v !== null) u.searchParams.set(k, v); const r = await callFunction(new Request(u, { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} }), { fetch: gh.fetch, env: ENV }); return { status: r.status, h: r.headers, b: Buffer.from(await r.arrayBuffer()), packed: r.headers.get('x-ready-packed') === '1', log: gh.log.slice(from) }; };
  return { gh, a, ask };
}
const is = (r, w, k, why = k) => { assert.equal(r.status, 200, `${why}: answered with ${r.status}`); const which = Object.entries(w.a.files).find(([, b]) => b.equals(r.b)); assert.equal(which && which[0], k, `${why}: which file came`); assert.equal(r.packed, k.endsWith('br'), `${why}: said to be packed or not`); assert.equal(r.h.get('x-ready-sha256'), sha(r.b), `${why}: another file's fingerprint`); assert.equal(r.h.get('x-ready-size'), String(r.b.length)); assert.equal(r.h.get('x-ready-commit'), C('a')); };

describe('S-037, the server', { concurrency: true }, () => {
  // join-test: S-037/J1
  for (const part of ['list', 'new', 'reads']) test(`J1: the ${part}: packed for a phone that says it opens that, plain for one that doesn't; that very file's own fingerprint and size; not to be opened or kept on the way`, async () => {
    const w = world(); const r = await w.ask({ part }); is(r, w, `${part}.br`); assert.equal(r.h.get('content-encoding'), null); assert.equal(r.h.get('content-type'), 'application/octet-stream'); assert.match(r.h.get('cache-control') || '', /no-store/); is(await w.ask({ part, packed: null }), w, `${part}.gz`);
  });
  test('J1: the list asked for with no commit is the newest set\'s, packed where asked', async () => { const w = world(); is(await w.ask({ part: 'list', commit: null }), w, 'list.br'); is(await w.ask({ part: 'list', commit: null, packed: null }), w, 'list.gz'); });
  for (const part of ['list', 'new']) test(`AC6: the packed ${part} missing, put up by someone else, or with no fingerprint on record: the plain one is sent`, async () => {
    for (const [why, o] of Object.entries({ missing: { leave: [`${part}.br`] }, 'by someone else': { assets: { [`${part}.br`]: { uploader: { login: OWNER, id: 7, type: 'User' } } } }, 'with no fingerprint': { assets: { [`${part}.br`]: { digest: null } } } })) { const w = world(o); is(await w.ask({ part }), w, `${part}.gz`, why); }
  });
  test('J1: the new records missing, or put up by someone else: refused, and said, not another file', async () => { for (const o of [{ leave: ['new.gz', 'new.br'] }, { assets: Object.fromEntries(['new.gz', 'new.br'].map((k) => [k, { uploader: { login: OWNER, id: 7, type: 'User' } }])) }]) { const w = world(o); is(await w.ask({ part: 'reads' }), w, 'reads.br'); const r = await w.ask(); assert.ok(r.status === 404 || r.status === 409 || r.status === 502, `answered with ${r.status}`); assert.notEqual(r.status, 400, 'the question itself is refused'); assert.ok(r.b.length < 400); } });
  test('J1: a set stands only once its plain list is there: with its packed list alone, the set before it is given', async () => {
    const w = world(); const b = set(C('b'), '901'); putCut(w.gh, ML, b, { at: NOW, leave: ['list.gz'] }); const r = await w.ask({ part: 'list', commit: null }); is(r, w, 'list.br', 'the newest set'); w.gh.dropSet(ML, C('b')); putCut(w.gh, ML, b, { at: NOW }); const x = await w.ask({ part: 'list', commit: null }); assert.ok(x.b.equals(b.files['list.br']), 'once its plain list is there it is the newest');
  });
  test('J1: a desk of version 1 gets no set of version 2, nor the other way round', async () => { const w = world(); const r = await w.ask({ part: 'list', commit: null, version: 1 }); assert.notEqual(r.status, 200); const t = world(); is(await t.ask({ part: 'list', commit: null }), t, 'list.br'); t.gh.dropSet(ML, C('a')); t.gh.putSet(ML, { version: 1, commit: C('c'), label: '1 2026-12-20T17:42:00Z', list: crypto.randomBytes(300), reads: crypto.randomBytes(300) }, { at: NOW }); assert.notEqual((await t.ask({ part: 'list', commit: null })).status, 200); });
  test('AC6: at most two requests to GitHub and the file for each part, the key to GitHub alone, and nothing without signing in', async () => {
    const w = world(); for (const part of ['list', 'new', 'reads']) { const r = await w.ask({ part }); assert.equal(r.status, 200, part); const api = r.log.filter((e) => e.host === 'api.github.com'); const files = r.log.filter((e) => e.host === FILES_HOST); assert.ok(api.length <= 2, `${part}: ${api.length} requests`); assert.ok(api.every((e) => (e.auth || '').includes(READ_TOKEN))); assert.equal(files.length, 1); assert.equal(files[0].auth, null); } const n = w.gh.log.length; const r = await w.ask({}, null); assert.ok([401, 403].includes(r.status), String(r.status)); assert.equal(w.gh.log.length, n, 'it asked GitHub');
  });
});
