// S-032 AC6: rows whose file has not been checked stay for 90 seconds at most, and the file still wins when it lands
// later, also beside a file that is still arriving (left to this by S-033). Check author, from specs/S-032.md (frozen
// 2026-12-24), before any work exists. Red today because no head is drawn. The page's clock runs 8 times the wall's.
// join-test: S-032/J2
import './s032-env.mjs';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { desk, early, whole, flat, hides, P, SD, sleep, states, everything, slow, staysGrey } from './s032-world.mjs';

const drip = () => ({ stop: 'head', then: 'drip' }); const at = async (s, f) => { const x = (await s.frames()).find(f); return x ? x.t : null; };
const firstRows = (s) => at(s, (f) => f.project && f.ids.length > 0); const gone = async (s, w, most) => { const from = await firstRows(s); const o = await s.until('the unchecked rows taken away', (x) => x.ids.length === 0, (most * 1000) / w.speed); // The page notes a frame just after the change, so the look above can come first: wait till that frame is noted.
  let x = null; for (const end = Date.now() + 3000; !x && Date.now() < end; await sleep(20)) { const f = await s.frames(); x = f.slice(f.findIndex((y) => y.ids.length > 0)).find((y) => y.project && y.ids.length === 0); } assert.ok(x, 'no frame without the rows was ever noted'); return { o, after: (x.t - from) / 1000 }; };
describe('S-032, the 90 seconds', { concurrency: 1 }, () => {
  test('AC6, S-027 AC5: a file still arriving after 90 seconds: the rows are taken away and today\'s slow reading starts, neither sooner; the file goes on and still wins', async (t) => {
    const w = await desk(t, { speed: 8, how: (a) => (a.project.endsWith(SD) ? drip(a) : null) }); w.hold(); w.gh.hold((e) => e.repo === SD && /path=research/.test(decodeURIComponent(e.url))); const s = await w.device.open(P(SD)); await early(w, s); await s.wait(60000); let o = await s.look(); assert.ok(o.ids.length, 'the rows went within 60 seconds'); const reads = () => w.gh.log.filter((e) => e.repo === SD && /path=research/.test(decodeURIComponent(`${e.url} ${e.body || ''}`))); assert.ok(!slow(o), 'today\'s slow reading has started'); assert.equal(reads().length, 0, 'today\'s slow reading asks for its records with a head drawn'); const g = await gone(s, w, 60); assert.ok(g.after > 86 && g.after < 97, `they went ${g.after.toFixed(1)} s after they were drawn`); await s.until('today\'s slow reading', slow, 4000); const e = Date.now() + 5000; while (!reads().length && Date.now() < e) await sleep(40); assert.ok(reads().length, 'today\'s slow reading asks for no record'); assert.equal(await at(s, (f) => f.reading && f.ids.length > 0), null, 'today\'s slow reading had started with the rows there'); const [a] = w.line.lists(); await s.wait(12000); assert.equal(a.ended, null, 'the page let the file go'); assert.ok(a.last > w.now() - 4000, 'the setting: nothing is arriving'); assert.equal((await s.look()).ids.length, 0, 'the head is drawn again'); w.line.go(); o = await whole(w, s); assert.equal(o.grey, true); await staysGrey(w, s); assert.equal(w.line.lists().length, 1);
  });
  test('AC6, J1: a head is drawn once for each set: when its file is asked for again after the 90 seconds, no row shows till the whole list is there', async (t) => {
    const w = await desk(t, { speed: 8, how: (a) => (a.project.endsWith(SD) ? { stop: 'head', then: 'wait' } : null) }); w.hold(); w.gh.hold((e) => e.repo === SD && /path=research/.test(decodeURIComponent(e.url))); const s = await w.device.open(P(SD)); await early(w, s); await gone(s, w, 110); const n = w.line.lists().length; const e = Date.now() + 15000; while (w.line.lists().length <= n && Date.now() < e) await sleep(40); assert.ok(w.line.lists().length > n, 'the file was not asked for again'); await s.wait(8000); assert.equal((await s.look()).ids.length, 0, 'the head is drawn again'); assert.equal((await states(s)).filter((x) => x !== 'none').length, 1); w.line.go(); w.line.how = () => null; await whole(w, s, 16000);
  });
  test('AC6: with no connection the 90 seconds go on', async (t) => {
    const w = await desk(t, { speed: 8 }); const s = await w.device.open(P(SD)); await early(w, s); await s.wait(5000); await hides(w, true); const g = await gone(s, w, 110); assert.ok(g.after > 86 && g.after < 97, `they went ${g.after.toFixed(1)} s after they were drawn`); assert.match(await flat(s), /no connection/i); await staysGrey(w, s);
  });
  test('AC6: with the page hidden they don\'t', async (t) => {
    const w = await desk(t, { speed: 8 }); const s = await w.device.open(P(SD)); await early(w, s); await s.wait(20000); await s.hide(true); await s.wait(60000); await s.hide(false); await s.wait(40000); assert.ok((await s.look()).ids.length, 'the rows went after 60 seconds shown'); const g = await gone(s, w, 60); assert.ok(g.after > 146 && g.after < 160, `they went after ${(g.after - 60).toFixed(1)} s with the page shown`); await staysGrey(w, s);
  });
  test('J2: the 90 seconds end as the file lands: the whole list stands, and stays', async (t) => {
    const w = await desk(t, { speed: 6, how: (a) => (a.project.endsWith(SD) ? drip(a) : null) }); w.hold(); w.gh.hold((e) => e.repo === SD && /path=research/.test(decodeURIComponent(e.url))); const all = [];
    for (const ms of [-900, 0, 900]) { const s = await (await w.phone()).open(P(SD)); await early(w, s); all.push({ ms, s, ask: w.line.lists().at(-1), from: await firstRows(s) }); }
    for (const x of all) { while (w.now() < x.from + 90000 + x.ms) await sleep(5); x.ask.go(); } await sleep(3000); for (const { ms, s } of all) { const o = await s.look(); assert.ok(o.ids.length > 0 && !slow(o) && !/Some steps here/.test(o.text) && o.grey === true, `${ms} ms from the end of the 90 seconds: ${o.ids.length} rows${slow(o) ? ', and the slow reading\'s line' : ''}`); }
    const e = await everything(all[1].s); assert.ok(e.length > w.set.o.events.length - 200 && !e.some((x) => x.is === 'loading'), `it isn't the whole list: ${e.length} lines`);
  });
});
