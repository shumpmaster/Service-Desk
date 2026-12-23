// S-027 AC7: a page hidden, closed or cut off keeps what landed; and AC9's one line in the device's log. Check author,
// from the frozen spec, before any work exists. Red today because no page asks for a set, so nothing of one is kept.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, ML, P, part, not, release, listLines } from './s027-world.mjs';

describe('S-027 AC7 and the log', { concurrency: 4 }, () => {
  test('closed between the two parts: the next opening draws the rows at once and asks for the second part of the same commit, not for its records', async (t) => {
    const w = await world(t, { speed: 10 }); const set = await w.putSet(ML); const free = w.gh.hold(part(w, ML, set.commit, 'reads')); const p = await w.phone(); const s = await p.open(P(ML)); const a = await s.greyed(); await s.wait(6000); await s.page.close(); free();
    w.push(ML, 1); await w.putSet(ML); const n = w.ready().length; const m = w.gh.log.length; const held = w.gh.hold(not(release)); const u = await p.open(P(ML)); const b = await u.until('the kept rows, at once', (o) => o.ids.length > 0, 1500); assert.deepEqual(b.ids, a.ids); assert.equal(b.grey, true); held(); await u.listed(15000);
    const asks = w.ready().slice(n); assert.ok(asks.length >= 1 && asks.every((c) => c.query.part === 'reads' && c.query.commit === set.commit), `asked: ${JSON.stringify(asks.map((c) => c.query))}`);
    assert.ok(w.gh.log.slice(m).filter((e) => e.repo === ML && /path=research%2FQ-/.test(e.url)).length === 0, 'its records were read one by one');
  });
  test('hidden, then shown: the same rows at the same place, and reading goes on at once; the check stays at one a minute', async (t) => {
    const w = await world(t, { speed: 10 }); const set = await w.putSet(SD); const free = w.gh.hold(part(w, SD, set.commit, 'reads')); const s = await (await w.phone()).open(P(SD)); await s.greyed(); await s.settled(); await s.scrollBy(-900); const a = await s.settled(); await s.hide(true); free(); await s.wait(20000); await s.hide(false);
    const b = await s.look(); assert.ok(b.ids.length >= a.ids.length && a.ids.every((id) => b.ids.includes(id)), 'the same rows'); assert.deepEqual(b.at.map((x) => x.id), a.at.map((x) => x.id)); await s.listed(4000); await s.wait(100000);
    const polls = w.api('poll').filter((c) => c.body && c.body.project && c.body.project.endsWith(SD)).map((c) => c.at); for (let i = 1; i < polls.length; i += 1) assert.ok(polls[i] - polls[i - 1] >= 55000, `two checks ${Math.round((polls[i] - polls[i - 1]) / 1000)} s apart`);
  });
  test('storage refused: the opening works from memory, and the next one is a first open', async (t) => {
    const w = await world(t, { speed: 10, storage: 'refuse' }); await w.putSet(ML); const p = await w.phone(); const s = await p.open(P(ML)); await s.greyed(); await s.listed(15000); const n = w.ready().length; await s.page.close(); const u = await p.open(P(ML)); await u.greyed(); assert.equal(w.ready().slice(n)[0].query.part, 'list'); await u.listed(15000); assert.deepEqual(p.errors, []);
  });
  test('home open for two minutes, then a project tapped: the log\'s two times run from the tap, not from the page\'s start', async (t) => {
    const w = await world(t, { speed: 10 }); const set = await w.putSet(ML); const free = w.gh.hold(part(w, ML, set.commit, 'list')); const s = await (await w.phone()).open('#/t/'); await s.until('the project on home', (o) => /Model-Lab/.test(o.text) && o.badge); await s.wait(120000);
    const tap = await s.page.evaluate(() => Date.now()); await s.page.locator('a[href*="#/t/p/"]:not(:has-text("Show on timeline"))').filter({ hasText: 'Model-Lab' }).last().tap(); await s.wait(10000); free(); await s.greyed(); await s.listed(15000); await s.wait(5000);
    const f = await s.frames(); const rows = f.find((x) => x.project && x.ids.length).t - tap; const sure = f.find((x) => x.project && x.ids.length && x.grey === false).t - tap; const l = await listLines(s); assert.equal(l.length, 1, `${l.length} "list" lines`); const [x] = l; const near = (a, b) => Math.abs(a - b) <= 4000;
    assert.ok(near(x.rows_ms, rows), `rows_ms is ${x.rows_ms}; the rows were painted ${Math.round(rows)} ms after the tap`); assert.ok(near(x.confirmed_ms, sure), `confirmed_ms is ${x.confirmed_ms}; the grey went ${Math.round(sure)} ms after the tap`);
  });
  test('the device\'s log gains one line a first open, "list": when the rows and the confirmed list came, and which set', async (t) => {
    const w = await world(t, { speed: 10 }); const set = await w.putSet(ML); const p = await w.phone(); const s = await p.open(P(ML)); await s.greyed(); await s.listed(15000); await s.wait(5000); let l = await listLines(s); assert.equal(l.length, 1, `${l.length} "list" lines`); const [x] = l;
    assert.deepEqual(Object.keys(x).filter((k) => !['at', 'event', 'project', 'rows_ms', 'confirmed_ms', 'set', 'refused'].includes(k)), [], 'fields the locked log test does not allow'); assert.match(String(x.project), /Model-Lab$/); assert.ok(x.rows_ms > 0 && x.confirmed_ms > x.rows_ms, JSON.stringify(x)); assert.ok(JSON.stringify(x.set).includes(set.commit));
    await s.page.close(); const u = await p.open(P(ML)); await u.listed(15000); await u.wait(5000); l = await listLines(u); assert.equal(l.length, 1, 'a later open is not a first open');
  });
});
