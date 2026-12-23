// S-027 AC9's stop record, `intake/desk-ready-list.json` on Service-Desk's main: how a wrong list is taken back from
// every phone. Check author, from the frozen spec, before any work exists. Red today because no page draws a set or
// reads the record. The last test but one is a guard that passes today and must go on passing.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, ML, PO, OWNER, P, stopRead, stopRecord, STOP_FILE, ofRepo } from './s027-world.mjs';

const GOOD = '2026-12-20T15:05:00Z'; const BAD = '2026-12-20T17:42:00Z'; const GREY = /^As of 11:42 am\. Can't check whether this list was withdrawn, so it stays grey\./;
const named = (repo, version, commit) => stopRecord({ withdrawn: [{ project: `${OWNER}/${repo}`, version, commit }] });
const file = (w, text) => w.commit(SD, { [STOP_FILE]: text }, 'Change the stop record');
const rows = async (s) => (await s.frames()).filter((f) => f.project && f.ids.length);

describe('S-027 AC9, the stop record', { concurrency: 5 }, () => {
  for (const [name, make] of Object.entries({
    'the record is missing': (w) => { w.commit(SD, { [STOP_FILE]: null }, 'Lose the stop record'); }, 'the record is not JSON': (w) => { file(w, 'not a record\n'); },
    'the record is JSON of another form': (w) => { file(w, '[]\n'); }, 'GitHub does not give the record': (w) => { w.gh.fail(stopRead(w), { left: 1e9, status: 502 }); } })) {
    test(`${name}: the list from a set stays grey, and its line says why`, async (t) => {
      const w = await world(t, { speed: 20 }); await w.putSet(ML, { at: BAD }); make(w); const s = await (await w.phone()).open(P(ML)); await s.greyed(); await s.until('the line that says it cannot check', (o) => GREY.test(o.asOf || ''), 9000); await s.wait(60000);
      const f = await rows(s); assert.ok(f.every((x) => x.grey), 'the grey left'); assert.equal((await s.look()).grey, true);
    });
  }
  test('the project is named as stopped: the list from a set stays grey', async (t) => {
    const w = await world(t, { speed: 20 }); await w.putSet(ML, { at: BAD }); file(w, stopRecord({ stopped: [`${OWNER}/${ML}`] })); const s = await (await w.phone()).open(P(ML)); await s.greyed(); await s.wait(90000); assert.ok((await rows(s)).every((x) => x.grey), 'the grey left');
  });
  test('another project named as stopped or withdrawn changes nothing here', async (t) => {
    const w = await world(t, { speed: 20 }); const set = await w.putSet(ML); file(w, stopRecord({ stopped: [`${OWNER}/${PO}`], withdrawn: [{ project: `${OWNER}/${PO}`, version: set.version, commit: 'all' }, { project: `${OWNER}/${ML}`, version: set.version, commit: 'c'.repeat(40) }] })); const s = await (await w.phone()).open(P(ML)); await s.greyed(); await s.listed(15000);
  });
  test('a commit withdrawn: that list is dropped and the older one, which is not named, is drawn', async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(ML, { at: GOOD }); w.push(ML, 1); const set = await w.putSet(ML, { at: BAD }); file(w, named(ML, set.version, set.commit)); const free = w.gh.hold(ofRepo(ML, /\/compare\//)); const s = await (await w.phone()).open(P(ML)); await s.greyed();
    await s.until('the older list', (o) => o.grey && /9:05 am/.test(o.asOf || ''), 9000); free(); await s.listed(15000);
  });
  test('"all" withdrawn: every list of that version is dropped and today\'s reading starts', async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(ML, { at: GOOD }); w.push(ML, 1); const set = await w.putSet(ML, { at: BAD }); file(w, named(ML, set.version, 'all')); const free = w.gh.hold(ofRepo(ML, /path=research/)); const s = await (await w.phone()).open(P(ML)); // the rows may show greyed first, or never
    const o = await s.until('today\'s reading', (x) => /Reading every record/.test(x.text), 9000); assert.equal(o.ids.length, 0, 'rows of a withdrawn list are still drawn'); assert.ok(w.ready().some((c) => c.status === 200), 'no list was ever had, so none was dropped'); assert.ok((await rows(s)).every((x) => x.grey)); free(); await s.listed(40000);
  });
  test('a phone that has caught up with main still obeys a later withdrawal, by commit and by "all", within its next check', async (t) => {
    await Promise.all(['commit', 'all'].map(async (how) => {
      const w = await world(t, { speed: 10 }); const set = await w.putSet(ML, { at: BAD }); w.push(ML, 2); const s = await (await w.phone()).open(P(ML)); await s.greyed(); await s.listed(15000); await s.wait(70000); w.push(ML, 1, 'later'); await s.until('main\'s later record', (o) => /later.*memo 1/i.test(o.text), 12000);
      const free = w.gh.hold(ofRepo(ML, /path=research/)); file(w, named(ML, set.version, how === 'all' ? 'all' : set.commit)); const filed = w.now(); await s.until(`the list dropped (${how})`, (o) => o.ids.length === 0 && /Checking Model-Lab/.test(o.text), 12000); const took = (await s.frames()).findLast((x) => x.project && !x.ids.length).t - filed; assert.ok(took <= 75000, `the list was dropped ${Math.round(took / 1000)} s after the withdrawal was filed: more than one check later`); free(); await s.listed(40000);
    }));
  });
  test('a phone closed for months: its kept list, once from a withdrawn set, is dropped on its next opening', async (t) => {
    const w = await world(t, { speed: 20 }); const set = await w.putSet(ML, { at: BAD }); w.push(ML, 1); const p = await w.phone(); const s = await p.open(P(ML)); await s.greyed(); await s.listed(15000); await s.wait(5000); await s.page.close(); w.gh.dropSet(ML, set.commit); file(w, named(ML, set.version, set.commit)); w.push(SD, 2, 'months-later');
    const free = w.gh.hold(ofRepo(ML, /path=research/)); const u = await p.open(P(ML)); await u.until('the kept list, then none', (o) => o.ids.length === 0 && /Reading every record/.test(o.text), 9000); assert.ok((await rows(u)).every((x) => x.grey), 'it lost its grey'); free(); await u.listed(40000);
  });
  test('a guard: a list read from GitHub with no set needs no record and does not wait for it', async (t) => {
    const w = await world(t, { speed: 20, sd: { stop: null } }); const p = await w.phone(); const s = await p.open(P(ML)); const o = await s.listed(25000); assert.equal(o.asOf, null); w.commit(SD, { [STOP_FILE]: named(ML, 1, 'all') }, 'Withdraw every list'); await s.wait(90000); const f = await rows(s); const i = f.findIndex((x) => !x.grey); assert.ok(f.slice(i).every((x) => !x.grey && x.ids.length), 'the withdrawal touched a list that never came from a set');
  });
  test('an unchanged record costs nothing after its first read in an opening, and a changed one costs one request', async (t) => {
    const w = await world(t, { speed: 20 }); await w.putSet(ML); const s = await (await w.phone()).open(P(ML)); await s.greyed(); await s.listed(15000); const first = stopRead(w); const n = () => w.gh.log.filter((e) => first(e)).length; assert.equal(n(), 1, 'its first read'); w.push(SD, 1); await s.wait(130000); assert.equal(n(), 1, 'read again though it had not changed');
    file(w, stopRecord({ withdrawn: [{ project: `${OWNER}/${PO}`, version: 1, commit: 'all' }] })); const next = stopRead(w); await s.wait(130000); assert.equal(w.gh.log.filter((e) => next(e) && !first(e)).length + n() - 1, 1, 'a changed record');
  });
});
