// S-027 AC1, AC2, AC9: the grey goes within the first minute's calls on each project's page. Every project's list waits for
// the stop record, which lies on Service-Desk's main: it is read however much Service-Desk's own waiting steps ask for.
// Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homeModel } from '../../src/lib/tl-home.js';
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
      if (path === '/api/blobs') calls.push({ at: (clock.now() - start) / 1000, body });
      const r = await L.call(path, body);
      if (path === '/api/poll' && r.json.tree) stopSha = JSON.parse(r.json.tree).tree.find((x) => x.path === STOP).sha;
      if ((body.blobs || []).includes(stopSha)) { calls.stop = [...(calls.stop || []), (clock.now() - start) / 1000]; if (fail()) { r.json.state = 'cant-read'; r.json.reason = 'github'; r.json.blobs[stopSha] = null; } }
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

test('a stop record GitHub does not give is asked for twice at most a check, the grey stays, and Service-Desk\'s waiting steps are read all the same', async () => {
  const F = await import('./s027-opening.mjs?project=Model-Lab');
  const calls = [];
  let out = true;
  const o = await F.opening(F.at, F.github(F.NEW, F.merged, { pulls: 'answers' }), F.phoneOf(), null, null, { on: true }, true, serviceDesk(F.at, 30, { calls, fail: () => out }));
  await o.look(50);
  assert.equal((await o.look()).grey, true);
  assert.ok(calls.stop.length <= 2, `asked at ${calls.stop}`);
  out = false;
  let secs = 50;
  for (; secs < 200 && (await o.look()).grey; secs += 5) await o.look(5);
  assert.ok(secs <= 70, `grey for ${secs} s`);
  await o.look(120);
  assert.equal(homeModel(o.world().home).projects.find((p) => p.name === 'Service-Desk').waiting.length, 30);
  await o.stop();
});
