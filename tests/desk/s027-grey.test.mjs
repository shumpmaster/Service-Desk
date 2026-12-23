// S-027 AC1, AC2, AC9: the grey goes within the first minute's calls on each project's page. Every project's list waits for
// the stop record, which lies on Service-Desk's main: it is read however much Service-Desk's own waiting steps ask for.
// Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homeModel } from '../../src/lib/tl-home.js';
import { CALL_TIMEOUT_MS } from '../../src/lib/scheduler.js';
import { liveDesk } from './live-desk.mjs';

const STOP = 'intake/desk-ready-list.json';
const id = (n, of) => (of * 1e6 + n).toString(16).padStart(40, '0');
const commit = (sha, ms, parents) => ({ sha, html_url: `https://github.com/x/y/commit/${sha}`, parents: parents.map((p) => ({ sha: p })),
  commit: { message: 'A step', author: { name: 'chief-of-staff', email: 'c@agents.invalid', date: new Date(ms).toISOString() }, committer: { name: 'chief-of-staff', email: 'c@agents.invalid', date: new Date(ms).toISOString() } } });
/** Service-Desk with `open` questions, the oldest ten pages back on main. */
function serviceDesk(start, open, { stop = '{"stopped":[],"withdrawn":[]}\n', calls = [], fail = () => false } = {}) {
  const line = Array.from({ length: 1300 }, (_, n) => commit(id(n, 1), start - (n + 200) * 60_000, [id(n + 1, 1)]));
  const files = { [STOP]: stop };
  for (let n = 0; n < open; n += 1) files[`questions/P-${String(500 + n)}-a.md`] = '# A question\n';
  const of = (path) => line[path === 'questions/P-500-a.md' ? 945 : Number(/P-(\d+)/.exec(path)[1]) - 500];
  return (clock) => {
    const L = liveDesk({ now: new Date(start).toISOString(), files, main: line, history: (path) => [JSON.stringify([/^questions/.test(path) ? of(path) : line[0]])], clock });
    let stopSha = null;
    return async (path, body) => {
      calls.polls = [...(calls.polls || []), ...(path === '/api/poll' ? [(clock.now() - start) / 1000] : [])];
      if (path === '/api/blobs') calls.push({ at: (clock.now() - start) / 1000, body });
      const r = await L.call(path, body);
      if (path === '/api/poll' && r.json.tree) stopSha = JSON.parse(r.json.tree).tree.find((x) => x.path === STOP).sha;
      const at = (body.blobs || []).indexOf(stopSha);
      const item = (body.page || []).findIndex((x) => x.k === 'blob' && x.sha === stopSha);
      if (at < 0 && item < 0) return r;
      calls.stop = [...(calls.stop || []), (clock.now() - start) / 1000];
      const how = fail();
      if (!how) return r;
      if (how === 'never') return new Promise((done) => clock.setTimeout(() => done({ ok: false, status: 0, reason: 'network' }), CALL_TIMEOUT_MS)); // the phone gives up
      if (how === 'rate') {
        if (item >= 0) r.json.page[item] = { ok: false, status: 429 }; else r.json.blobs[stopSha] = null;
        return Object.assign(r, { json: { ...r.json, state: 'cant-read', reason: 'rate-limit', retryAfter: 300 } });
      }
      if (item >= 0) { r.json.page[item] = { ok: false, status: 502 }; return r; }
      // as github.js readBlobs: a text it can't read stops the call, six reads at once, none begun after
      const order = [...body.blobs.map((k) => ['blobs', k]), ...(body.history || []).map((k) => ['history', k]), ...(body.page || []).map((_, i) => ['page', i])];
      for (const [part, k] of order.slice(at + 6)) r.json[part][k] = null;
      Object.assign(r.json, { state: 'cant-read', reason: 'github' });
      r.json.blobs[stopSha] = null;
      return r;
    };
  };
}
const minutes = (calls) => { const m = {}; for (const c of calls) { const k = Math.floor(c.at / 60); m[k] = (m[k] || 0) + 1; } return m; };

for (const name of ['Model-Lab', 'Personal-Org-Operating-Model']) {
  const F = await import(`./s027-opening.mjs?project=${name}`);
  for (const [how, onPage] of [['its page opened first', true], ['home opened first', false]]) {
    test(`${name}, ${how}: the grey goes within seconds while Service-Desk's questions take a minute's calls; each project keeps to its own`, async () => {
      for (const open of [2, 30, 45, 80]) {
        const calls = [];
        const o = await F.opening(F.at, F.github(F.NEW, F.merged, { pulls: 'answers' }), F.phoneOf(), null, null, { on: true }, onPage, serviceDesk(F.at, open, { calls }));
        let secs = 0;
        for (; secs < 130 && (await o.look()).grey; secs += 5) await o.look(5);
        assert.ok(secs <= 10, `${open} questions: grey for ${secs} s; Service-Desk's calls by minute ${JSON.stringify(minutes(calls))}, the stop record at ${calls.stop} s`);
        await o.look(150 - secs);
        assert.ok(Object.values(minutes(calls)).every((n) => n <= 6), JSON.stringify(minutes(calls)));
        assert.equal(calls.stop.length, 1, 'the stop record is read once');
        const sd = homeModel(o.world().home).projects.find((p) => p.name === 'Service-Desk');
        assert.equal(sd.waiting.length, open);
        await o.stop();
      }
    });
  }
}

test('a stop record GitHub does not give: the list stays grey, it is asked for once a check, and all 200 of Service-Desk\'s questions are known as soon as without it', async () => {
  const F = await import('./s027-opening.mjs?project=Model-Lab');
  const known = [];
  for (const failing of [false, true]) {
    const calls = [];
    let out = failing;
    const o = await F.opening(F.at, F.github(F.NEW, F.merged, { pulls: 'answers' }), F.phoneOf(), null, null, { on: true }, true, serviceDesk(F.at, 200, { calls, fail: () => out }));
    const waits = () => homeModel(o.world().home).projects.find((p) => p.name === 'Service-Desk').waiting.length;
    const by = [];
    for (let m = 0; m < 6; m += 1) { await o.look(m ? 60 : 50); by.push(waits()); if (failing) assert.equal((await o.look()).grey, true, 'a record not had never reads as "not stopped"'); }
    known.push(by);
    assert.ok(Object.values(minutes(calls)).every((n) => n <= 6), JSON.stringify(minutes(calls)));
    if (failing) {
      assert.ok(Object.values(minutes(calls.stop.map((at) => ({ at })))).every((n) => n === 1), `asked at ${calls.stop}`);
      out = false;
      let secs = 0;
      for (; secs < 130 && (await o.look()).grey; secs += 5) await o.look(5);
      assert.ok(secs <= 70, `given again, grey for ${secs} s`);
    }
    await o.stop();
  }
  assert.equal(known[0].at(-1), 200, `known by minute ${known[0]}`);
  assert.deepEqual(known[1], known[0]);
});

for (const [how, name] of [['rate', 'a rate limit answered to the stop record alone: Service-Desk is asked for nothing until the time GitHub names'], ['never', 'a stop record never answered']]) {
  test(`${name}; the list stays grey, and goes once the record is had`, async (t) => {
    const F = await import('./s027-opening.mjs?project=Model-Lab');
    const calls = [];
    let out = how;
    const o = await F.opening(F.at, F.github(F.NEW, F.merged, { pulls: 'answers' }), F.phoneOf(), null, null, { on: true }, true, serviceDesk(F.at, 30, { calls, fail: () => out }));
    const waits = () => homeModel(o.world().home).projects.find((p) => p.name === 'Service-Desk').waiting.length;
    const known = [];
    for (let secs = 0; secs < 290; secs += 10) {
      const seen = await o.look(10);
      assert.equal(seen.grey, true, `the grey went at ${secs + 10} s`);
      known.push(waits());
    }
    t.diagnostic(`questions known each 10 s: ${known}; calls at ${calls.map((c) => c.at)}; record at ${calls.stop}; polls ${calls.polls}`);
    if (how === 'rate') {
      const until = calls.stop[0] + 300;
      assert.deepEqual([...calls.map((c) => c.at), ...calls.polls].filter((at) => at > calls.stop[0] + 1 && at < until), []);
    }
    out = false;
    let secs = 0;
    for (; secs < 200 && (await o.look()).grey; secs += 5) await o.look(5);
    assert.ok(secs <= 100, `had again, grey for ${secs} s`);
    await o.look(120);
    assert.equal(waits(), 30);
    await o.stop();
  });
}
