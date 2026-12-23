// S-027 AC2: a ready-made list loses its grey only once GitHub's pull requests are read at main's head, in a first opening
// and in one with a list kept: with that read answering, still out, and refused. The stand-in gives a pull request merged
// after the set was made, as the real desk's scheduler, server and page code read it.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { READY_VERSION } from '../../src/lib/ready.js';
import { deskWorld, pageOf, BUILT_FORM } from '../../src/public/timeline.js';
import { pageNode } from '../../src/lib/tl-page.js';
import { homeModel } from '../../src/lib/tl-home.js';
import { makeSet, packSet } from '../../src/tools/ready-list.mjs';
import { FIXED_AT, fixedPulls, githubOver, makeRepo } from './ready-records.mjs';
import { CONFIG, ENV, SD, certsRoute, fakeClock, goodClaims, makeKey, request, signJwt } from './helpers.mjs';

const dir = mkdtempSync(join(tmpdir(), 'pulls-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const STOP = { on: 'main', by: 'Owner', at: '2026-10-06T10:30:00Z', message: 'The stop record', files: { 'intake/desk-ready-list.json': '{"stopped":[],"withdrawn":[]}\n' } };
const LAST = { on: 'main', merge: 'build/bell', by: 'orchestrator', at: '2026-10-06T12:30:00Z', message: 'Merge pull request #2 from o/build/bell\n\nA quieter bell' };
const NOTE = { on: 'main', by: 'chief-of-staff', at: '2026-10-06T12:40:00Z', message: 'More research', files: { 'research/Q-002.md': '# Research question Q-002 — which bell\n\nasked: 2026-10-06\n', 'research/Q-003.md': '# Research question Q-003 — how loud\n\nasked: 2026-10-06\n' } };
const git = makeRepo(dir, [STOP, LAST, NOTE]);
const NEW = git(['rev-parse', 'main']).trim();
const MERGE = git(['rev-parse', 'main~1']).trim();
const OLD = git(['rev-parse', 'main~2']).trim();
const main = (sha) => git(['update-ref', 'refs/remotes/origin/main', sha]);
main(OLD);
const before = fixedPulls(SD, git);
const set = makeSet({ project: SD, dir, commit: OLD, pulls: before, at: FIXED_AT, run: '7' });
const files = await packSet(set);
const now_ = JSON.parse(before.pages[0]);
Object.assign(now_.data.repository.pullRequests.nodes.find((n) => n.number === 2), { state: 'MERGED', mergedAt: LAST.at, closedAt: LAST.at,
  mergeCommit: { oid: MERGE, message: LAST.message, author: { name: 'orchestrator' } } });
const merged = { project: SD.repo, open: ['[]'], pages: [JSON.stringify(now_)] };

const json = (v) => new Response(JSON.stringify(v));
/** GitHub with main at `head`; `pulls` tells how its pull requests' query goes: 'answers', 'out' or 'refused' (`say.pulls`). */
function github(head, given, say) {
  main(head);
  const g = githubOver(dir, SD, given);
  main(NEW);
  const tree = (sha) => git(['ls-tree', '-r', '-l', sha]).split('\n').filter(Boolean).map((l) => { const [m, path] = l.split('\t'); const [mode, type, s, size] = m.split(/\s+/); return { path, mode, type, sha: s, size: Number(size) || 0 }; });
  const waiting = [];
  const f = async (url, init = {}) => {
    const u = new URL(String(url));
    if (u.pathname.includes('/git/blobs/')) (say.blobs = say.blobs || []).push(u.pathname.split('/').pop());
    if (say.hold && u.search.includes(say.hold)) { say.held = true; await new Promise((r) => waiting.push(r)); }
    if (u.pathname === '/graphql' && !/refs\(refPrefix/.test(JSON.parse(init.body).query)) {
      say.asked = (say.asked || 0) + 1;
      if (say.pulls === 'refused') return new Response('{"message":"no"}', { status: 502 });
      if (say.pulls === 'out') await new Promise((r) => waiting.push(r));
    }
    const c = /\/compare\/([0-9a-f]{40})\.\.\.([0-9a-f]{40})$/.exec(u.pathname);
    if (c) {
      const all = await (await g(`https://api.github.com/repos/${SD.repo}/commits?sha=main&page=1`)).json();
      const mine = new Set(git(['rev-list', `${c[1]}..${c[2]}`]).split('\n'));
      const side = git(['log', '--format=%H %P', `${c[1]}..${c[2]}`]).split('\n').filter(Boolean).map((l) => l.split(' ')[0]);
      const held = new Map(all.map((x) => [x.sha, x]));
      const commits = side.filter((s) => mine.has(s)).reverse().map((s) => held.get(s));
      return json({ status: 'ahead', ahead_by: commits.length, behind_by: 0, total_commits: commits.length, commits,
        files: git(['diff', '--raw', '--no-abbrev', c[1], c[2]]).split('\n').filter(Boolean).map((l) => { const [m, path] = l.split('\t'); const x = m.split(' '); return { filename: path, status: x[4] === 'A' ? 'added' : 'modified', sha: x[3] }; }) });
    }
    const t = /\/git\/trees\/([0-9a-f]{40})$/.exec(u.pathname);
    if (t) return json({ sha: t[1], truncated: false, tree: tree(t[1]) });
    return g(url, init);
  };
  return { f, free: () => { say.pulls = 'answers'; waiting.splice(0).forEach((r) => r()); } };
}

const key = await makeKey('pulls');
const walk = (n) => (Array.isArray(n) ? n.map(walk).join('') : n == null || typeof n !== 'object' ? String(n ?? '') : walk(n.children || []));

/** One opening of Service-Desk's page on a phone (`phone` keeps what the last left). */
async function opening(start, gh, phone, before_ = null) {
  _resetKeyCache();
  const jwt = await signJwt(key, goodClaims({ exp: Math.floor(start / 1000) + 864000, iat: Math.floor(start / 1000) - 60 }));
  const certs = certsRoute([key]);
  const clock = fakeClock(start);
  const config = { ...CONFIG, projects: [SD] };
  let calls = 0;
  const call = async (path, body) => {
    calls += 1;
    const work = handle({ request: request(path, { jwt, body }), env: ENV }, path === '/api/poll' ? 'poll' : 'blobs', { config, now: () => clock.now(),
      fetch: async (u, i) => { const c = certs(String(u)); return c ? new Response(c.body) : gh.f(u, i); } })
      .then(async (res) => (res.status === 200 ? { ok: true, status: 200, json: await res.json() } : { ok: false, status: res.status, reason: 'cloudflare' }));
    try { return await work; } finally { calls += 1; }
  };
  const ready = async ({ part }) => (part === 'list' && before_ && await before_) || ({ ok: true, bytes: files[part].bytes || files[part], named: { project: SD.repo, version: READY_VERSION, part, commit: OLD, run: '7', made_at: FIXED_AT, sha256: files[part].sha256 } });
  ready.begun = () => null;
  const desk = createDesk({ config, call, clock, store: phone.store, pageStore: phone.pages, pullsStore: phone.pulls, isVisible: () => true, onChange: () => {}, j11: true,
    ready, builtForm: BUILT_FORM, startedAt: start });
  const world = () => deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const settle = async () => { for (let still = 0, c = calls; still < 6; c = calls) { await new Promise((r) => setTimeout(r, 5)); world(); still = c === calls ? still + 1 : 0; } };
  desk.start();
  await clock.runUntil(start + 10);
  world().shown(SD.repo);
  await settle();
  const look = async (seconds = 0) => {
    await clock.runUntil(clock.now() + seconds * 1000);
    await settle();
    const w = world();
    const pg = w.pages[SD.repo];
    const m = pageOf({ project: SD.repo }, w, homeModel(w.home), {});
    const text = walk(pageNode(m));
    return { grey: Boolean(pg.asOf) || !pg.events || Object.values(pg.unread).some(Boolean), rows: (pg.events || []).map((e) => e.kind), pull: (pg.events || []).some((e) => e.kind === 'pull request' && e.state_word === 'Merged' && /quieter bell/i.test(`${e.title}${JSON.stringify(e)}`)), text };
  };
  return { look, stop: async () => { desk.keepPages(); await settle(); desk.stop(); } };
}
/** A phone's own storage, which a later opening finds as the last left it. */
const storage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };
const phoneOf = () => { const s = storage(); return { store: createStore(s), pulls: createStore(s), pages: memoryPageStore() }; };
const at = Date.parse('2026-10-06T13:00:00Z');

for (const which of ['first', 'second']) {
  const begin = async (pulls) => {
    const phone = phoneOf();
    if (which === 'second') {
      const one = await opening(at - 1_800_000, github(OLD, before, { pulls: 'answers' }), phone);
      assert.equal((await one.look(5)).grey, false, 'the opening before it ends confirmed');
      await one.stop();
    }
    const say = { pulls };
    const gh = github(NEW, merged, say);
    return { gh, say, o: await opening(at, gh, phone) };
  };

  test(`S-027 AC2, a ${which} opening: the pull requests answer: the grey goes, and the merged one is on the list`, async () => {
    const { o } = await begin('answers');
    const v = await o.look(5);
    assert.deepEqual([v.grey, v.pull], [false, true]);
    await o.stop();
  });

  test(`S-027 AC2, a ${which} opening: the pull requests still out: the list stays grey, and goes once they are in`, async () => {
    const { gh, o } = await begin('out');
    for (const s of [5, 10]) { const v = await o.look(s); assert.equal(v.grey, true, `after ${s} s more`); assert.match(v.text, /As of .*checking for anything newer/); }
    gh.free();
    const v = await o.look(1);
    assert.deepEqual([v.grey, v.pull], [false, true]);
    await o.stop();
  });

  test(`S-027 AC2, a ${which} opening: the pull requests refused: the list stays grey and says why; they are asked for at each check, and it goes once they answer`, async () => {
    const { say, o } = await begin('refused');
    const v = await o.look(5);
    assert.equal(v.grey, true);
    assert.match(v.text, /As of .*\. Can’t read Service-Desk’s pull requests since .*, so it stays grey\./);
    assert.doesNotMatch(v.text, /checking for anything newer/);
    const n = say.asked;
    assert.equal((await o.look(60)).grey, true);
    assert.ok(say.asked > n && say.asked <= n + 2, `asked ${say.asked - n} more in a minute`);
    say.pulls = 'answers';
    const w = await o.look(61);
    assert.deepEqual([w.grey, w.pull], [false, true]);
    assert.doesNotMatch(w.text, /pull requests since/);
    await o.stop();
  });
}

test('S-027 AC5: the list lands while today\'s reading has a call out: no record\'s text is asked of GitHub twice', async () => {
  const say = { pulls: 'answers', hold: encodeURIComponent('research/Q-002.md') };
  const gh = github(NEW, merged, say);
  let land;
  const o = await opening(at, gh, phoneOf(), new Promise((r) => { land = () => r(null); }));
  await o.look(35);
  assert.ok(say.held, 'today\'s reading asks for the newer records');
  land();
  await o.look(5);
  say.hold = null;
  gh.free();
  const v = await o.look(5);
  assert.equal(v.grey, false);
  const twice = say.blobs.filter((b, i) => say.blobs.indexOf(b) !== i);
  assert.deepEqual(twice, []);
  await o.stop();
});
