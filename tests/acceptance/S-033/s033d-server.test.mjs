// S-033 AC4 and J1, the desk's server: which of the two forms of the records it sends. Called as Cloudflare Pages calls
// it, with GitHub stood in for. Check author, from specs/S-033.md (frozen 2026-12-24), before any work exists. Red today
// because the server refuses the new question. README.md, "What the Builder provides", fixes the names.
import './s033d-env.mjs';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DESK, LIFTED } from './s033d-env.mjs';
import { callFunction, jwt, ENV, READ_TOKEN } from '../S-027/s027-desk.mjs';
import { makeGitHub, SD, ML, PO, OWNER, FILES_HOST } from '../S-027/s027-github.mjs';
import { smallProject, NOW } from '../S-027/s027-projects.mjs';
import { ready } from './s033d-standin.mjs';
import { putPacked } from './s033d-packed.mjs';

const samples = { [SD]: smallProject(SD), [ML]: smallProject(ML), [PO]: smallProject(PO) }; const C = (c) => c.repeat(40); const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const set = (commit, run) => ({ version: 4, commit, run, label: `${run} 2026-12-20T17:42:00Z`, list: crypto.randomBytes(900), reads: crypto.randomBytes(5000) }); // any bytes: the server passes them on unread
function world() {
  const gh = makeGitHub(samples, { now: () => NOW }); const br = crypto.randomBytes(3000);
  const ask = async (q = {}, token = jwt()) => {
    const u = new URL('https://desk.example.invalid/api/ready'); for (const [k, v] of Object.entries({ project: `${OWNER}/${ML}`, version: 4, part: 'reads', commit: C('a'), packed: 1, ...q })) if (v !== null) u.searchParams.set(k, v); const r = new Request(u, { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} });
    const a = DESK && !LIFTED ? await ready(DESK, r, (i, o) => gh.fetch(i, o, 1), token) : await callFunction(r, { fetch: gh.fetch, env: ENV }); return { status: a.status, h: a.headers, b: Buffer.from(await a.arrayBuffer()), packed: a.headers.get('x-ready-packed') === '1' };
  };
  const a = set(C('a'), '900'); gh.putSet(ML, a, { at: NOW }); return { gh, br, a, ask, put: (o = {}) => putPacked(gh, ML, a, { bytes: br, ...o }) };
}
const todays = (r, w, why) => { assert.equal(r.status, 200, `${why}: ${r.status}`); assert.ok(r.b.equals(w.a.reads), `${why}: not today's file`); assert.equal(r.packed, false, `${why}: said to be the packed one`); assert.equal(r.h.get('x-ready-sha256'), sha(w.a.reads), `${why}: another file's fingerprint`); assert.equal(r.h.get('x-ready-size'), String(w.a.reads.length)); };

describe('S-033, the server', { concurrency: true }, () => {
  // join-test: S-033/J1
  test('J1: a phone that can open the packed file gets it: its bytes unread, said to be the packed one, with that very file\'s own fingerprint, size, run and time', async () => {
    const w = world(); w.put({ label: '901 2026-12-20T17:43:00Z' }); const r = await w.ask(); assert.equal(r.status, 200, `the new question was answered with ${r.status}`); assert.ok(r.b.equals(w.br), 'not the packed file\'s bytes'); assert.ok(r.packed, 'nothing says it is the packed one');
    assert.deepEqual(Object.fromEntries(['commit', 'run', 'size', 'sha256', 'uploader'].map((k) => [k, r.h.get(`x-ready-${k}`)])), { commit: C('a'), run: '901', size: '3000', sha256: sha(w.br), uploader: 'github-actions[bot]' }); assert.equal(Date.parse(r.h.get('x-ready-made')), Date.parse('2026-12-20T17:43:00Z'));
  });
  test('it goes out as bytes nobody on the way may open or keep: no Content-Encoding, not to be stored; two requests and the file, the key to GitHub alone', async () => {
    const w = world(); w.put(); const r = await w.ask(); assert.ok(r.packed, 'the packed file was not sent'); assert.equal(r.h.get('content-encoding'), null); assert.equal(r.h.get('content-type'), 'application/octet-stream'); assert.match(r.h.get('cache-control') || '', /no-store/); assert.deepEqual(w.gh.log.filter((e) => !e.unkept).map((e) => e.url), []);
    const files = w.gh.log.filter((e) => e.host === FILES_HOST); assert.equal(files.length, 1); assert.equal(files[0].auth, null, 'the key was sent to the redirect\'s host'); const api = w.gh.log.filter((e) => e.host === 'api.github.com'); assert.ok(api.length <= 2, `${api.length} requests`); assert.ok(api.every((e) => (e.auth || '').includes(READ_TOKEN)));
  });
  for (const [why, put] of Object.entries({
    'the set has no packed file': null, 'the packed file was put up by someone else': { uploader: { login: OWNER, id: 7, type: 'User' } }, 'it was put up by a user named like the job': { uploader: { login: 'github-actions', id: 8, type: 'User' } }, 'GitHub has no fingerprint of it on record': { digest: null }, 'it is still being put up': { state: 'starter', digest: null },
    'the packed file there is another set\'s': { name: `4-${C('b')}-reads.json.br` }, 'the packed file there is another version\'s': { name: `5-${C('a')}-reads.json.br` },
  })) test(`${why}: today's file is sent, and said to be so`, async () => { const w = world(); if (put) w.put(put); todays(await w.ask(), w, why); });
  test('the new question has one answer, yes; any other is refused, and GitHub is asked for nothing', async () => { const w = world(); w.put(); assert.ok((await w.ask()).packed, 'the packed file was not sent'); const n = w.gh.log.length; for (const x of ['0', '2', 'yes', 'br', '']) assert.equal((await w.ask({ packed: x })).status, 400, `packed=${x}`); assert.equal(w.gh.log.length, n); });
  test('the packed file goes only to the signed-in owner', async () => { const w = world(); w.put(); assert.ok((await w.ask()).packed, 'the packed file was not sent'); const n = w.gh.log.length; for (const token of [null, jwt({ email: 'someone@example.invalid' })]) { const r = await w.ask({}, token); assert.ok(r.status === 401 || r.status === 403, `${r.status}`); } assert.equal(w.gh.log.length, n); });
  test('a set whose list never went up is not offered, though both its records are there', async () => { const w = world(); const b = set(C('b'), '902'); w.gh.putSet(ML, b, { at: NOW + 6e4, only: 'reads' }); putPacked(w.gh, ML, b, { bytes: w.br, at: new Date(NOW + 6e4).toISOString() }); w.put(); const r = await w.ask({ part: 'list', commit: null, packed: null }); assert.equal(r.status, 200); assert.equal(r.h.get('x-ready-commit'), C('a')); assert.ok(r.b.equals(w.a.list)); assert.ok((await w.ask()).packed, 'the packed file was not sent'); });
  test('a guard: a phone that doesn\'t ask gets today\'s file, though the packed one is there', async () => { const w = world(); w.put(); todays(await w.ask({ packed: null }), w, 'not asked'); });
});
