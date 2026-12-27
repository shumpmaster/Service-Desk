// S-032 AC6: something is wrong with the head or with the file behind it, and the owner sees no more than a wait. Check
// author, from specs/S-032.md (frozen 2026-12-24), before any work exists. Red today because no head is drawn, so
// nothing of what must follow can be seen; the guards, which hold today too, say so in their names.
// join-test: S-032/J1
import './s032-env.mjs';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { bytesToHead } from './s032-file.mjs';
import { desk, early, whole, P, SD, ML, OWNER, sleep, stopRecord, STOP_FILE, listLines, clock, states, staysGrey } from './s032-world.mjs';

const T1 = '2026-12-20T16:00:00Z'; const T2 = '2026-12-20T17:42:00Z'; const repo = `${OWNER}/${SD}`;
// The list's file with other names or another head on its first line; the rest is as it was made.
const front = (s, f) => { const o = s.o; const line = structuredClone(o.line); f(line); return { set: { list: gzipSync(`${JSON.stringify(line).slice(0, -1)},${o.text.slice(o.text.indexOf('\n'))}`) } }; };
const stops = (w, x) => { w.line.how = (a) => (a.project.endsWith(SD) ? x(a) : null); };
// Two sets: the newest first. `bad` is what is wrong with it; the older one is whole and right, and goes out whole.
async function two(t, damage, o = {}) { const w = await desk(t, { set: false, speed: 5, ...o }); w.good = await w.put({ at: T1 }); w.push(SD, 1, 'later'); w.set = await w.put({ at: T2, damage }); w.free = w.hold(w.good); w.hold(w.set); stops(w, (a) => (a.commit === w.set.commit ? { stop: 'head', then: 'wait' } : null)); return w; }

describe('S-032, a head that may not be drawn', { concurrency: 1 }, () => {
  test('J1: a head cut off half way, the file stalled there: no row, and none is made up (a guard)', async (t) => {
    const w = await desk(t, { speed: 5, how: (a) => (a.project.endsWith(SD) ? { stop: 0.7, then: 'wait' } : null) }); const s = await w.device.open(P(SD)); await s.wait(8000); assert.equal((await s.look()).ids.length, 0); w.line.go(); await whole(w, s);
  });
  test('AC6: a head that can\'t be read: the page waits for the whole list, and draws it', async (t) => {
    const w = await desk(t, { set: false, speed: 5 }); w.set = await w.put({ damage: (s) => front(s, (l) => { l.head = { note: 'no steps' }; }) }); w.hold(); const s = await w.device.open(P(SD)); const e = Date.now() + 6000; while (!(w.line.lists()[0] || {}).first && Date.now() < e) await sleep(30); await s.wait(6000); assert.equal((await s.look()).ids.length, 0); assert.deepEqual((await s.frames()).filter((f) => f.ids.length).map((f) => f.ids.length), [], 'rows were drawn meanwhile'); w.line.go(); await whole(w, s); assert.deepEqual(w.device.errors, []);
    // Beside it, that a good head is drawn: without this the check would pass on a page that knows no heads.
    const v = await desk(t, { speed: 5 }); await early(v, await v.device.open(P(SD)));
  });
  const OTHER = { project: (l) => { l.project = `${OWNER}/${ML}`; }, version: (l) => { l.version += 1; }, commit: (l) => { l.commit = 'a'.repeat(40); }, run: (l) => { l.run = '1'; }, time: (l) => { l.made_at = '2026-12-20T12:00:00Z'; } };
  test('AC6, J1: a head whose project, version, commit, run or time is not what the server says is never drawn; its file is refused, and the next newest is drawn', async (t) => {
    const w = await desk(t, { set: false, speed: 5 }); w.good = await w.put({ at: T1 }); w.hold(w.good); w.push(SD, 1, 'later'); const bad = []; for (const [what, f] of Object.entries(OTHER)) {
      const s = await w.put({ at: T2, damage: (x) => front(x, f) }); w.hold(s); stops(w, (a) => (a.commit === s.commit ? { stop: 'head', then: 'wait' } : null)); const p = await w.phone(); const x = await p.open(P(SD)); const n = w.line.lists().length; const e = Date.now() + 6000; while (!w.line.lists().some((a) => a.first && a.commit === s.commit && a.done === null && !a.ended) && Date.now() < e) await sleep(30); await x.wait(5000); const o = (await x.frames()).find((f) => f.ids.length); if (o) bad.push(`${what}: ${o.ids.length} rows drawn`); void n; w.line.go(); const y = await x.until('the next newest set\'s list', (z) => z.ids.length > 0, 9000).catch(() => null); if (!y) bad.push(`${what}: the next newest set isn't drawn`); else if (!y.text.includes(clock(Date.parse(T1)))) bad.push(`${what}: the refused file's rows are drawn`); await p.close(); w.gh.dropSet(SD, s.commit);
    } assert.deepEqual(bad, []); const v = await desk(t, { speed: 5 }); await early(v, await v.device.open(P(SD)));
  });
  for (const [what, rec] of [['withdraws the set', (x) => ({ stopped: [], withdrawn: [{ project: repo, version: x.version, commit: x.commit }] })], ['stops the project', () => ({ stopped: [repo], withdrawn: [] })]]) test(`AC6: a stop record already read ${what}: its head is not drawn`, async (t) => {
    const w = await desk(t, { set: false, speed: 5 }); w.set = await w.put({ at: T1 }); w.hold(); await w.putSet(ML); w.commit(SD, { [STOP_FILE]: stopRecord ? JSON.stringify(rec(w.set)) : '' }, 'File the stop record'); const s = await w.device.open(P(ML)); await s.greyed(); await s.until('the stop record to have been read', () => w.gh.log.some((e) => `${e.url} ${e.body || ''}`.includes(w.blobOf(SD, STOP_FILE))), 15000); await s.wait(3000); const n = (await s.frames()).length; await s.go(P(SD)); await s.wait(9000); const f = (await s.frames()).slice(n).filter((x) => x.project && x.project.endsWith(SD) && x.ids.length); assert.deepEqual(f.map((x) => x.ids.length), []);
    const v = await desk(t, { speed: 5 }); await early(v, await v.device.open(P(SD)));
  });
});
describe('S-032, a file that fails behind its head', { concurrency: 1 }, () => {
  test('AC6, J1: its fingerprint is wrong: the head\'s rows are taken away, the next newest set is drawn, and the refused set\'s head not again', async (t) => {
    const w = await two(t, () => ({ list: { digest: `sha256:${'0'.repeat(64)}` } })); const s = await w.device.open(P(SD)); await early(w, s); const a = clock(Date.parse(T2)); assert.ok((await s.look()).text.includes(a)); w.line.go(); await s.until('the older set\'s list', (o) => o.ids.length > 0 && o.text.includes(clock(Date.parse(T1)))); await s.wait(20000); assert.equal((await states(s)).filter((x) => x.includes(a)).length, 1); assert.ok((await s.look()).text.includes(clock(Date.parse(T1))));
  });
  const BROKEN = { 'a file that breaks after it': (b) => b.fill(0, b.length - 9000, b.length - 8000), 'a file cut short after it': (b) => { const n = Math.floor(b.length * 0.9); assert.ok(n > bytesToHead(b) + 5000, 'the setting: the cut is in the head'); return b.subarray(0, n); } };
  for (const [what, f] of Object.entries(BROKEN)) test(`AC6, J1: a good head on ${what}: the same, and the refusal is in the device's log`, async (t) => {
    const w = await two(t, (s) => ({ set: { list: f(Buffer.from(s.list)) } })); const s = await w.device.open(P(SD)); await early(w, s); w.line.go(); await s.until('the older set\'s list', (o) => o.ids.length > 0 && o.text.includes(clock(Date.parse(T1)))); await s.wait(20000); assert.equal((await states(s)).filter((x) => x.includes(clock(Date.parse(T2)))).length, 1, 'the refused set\'s head came again'); assert.ok((await s.look()).text.includes(clock(Date.parse(T1))));
    w.free(); await s.listed(20000); let l = []; const e = Date.now() + 5000; while (!l.length && Date.now() < e) { l = (await listLines(s)).filter((x) => /Service-Desk/.test(JSON.stringify(x))); await sleep(100); } assert.equal(l.length, 1, 'one "list" line of this opening in the device\'s log'); assert.ok(JSON.stringify(l[0].refused || '').includes(w.set.commit), `the refusal is not in the device's log: ${JSON.stringify(l[0])}`);
  });
  test('AC6, S-027 AC5: the rest stops coming: the rows stay greyed, the page\'s line says why, and the same set\'s file is asked for again', async (t) => {
    const w = await desk(t, { speed: 5, how: (a) => (a.project.endsWith(SD) && a.n < 3 ? { stop: 'head', then: 'wait' } : null) }); w.hold(); const s = await w.device.open(P(SD)); await early(w, s); await s.until('a line that says the connection is slow', (o) => /slow|still trying/i.test(o.text), 8000); const e = Date.now() + 12000; while (w.line.lists().length < 2 && Date.now() < e) await sleep(40); assert.ok(w.line.lists().length >= 2, 'the file was not asked for again'); const [x, y] = w.line.lists(); assert.ok(Math.abs((y.at - x.first) / 1000 - 31) < 8, `asked again ${Math.round((y.at - x.first) / 1000)} s after the last piece`); assert.ok(y.query.commit === w.set.commit || !y.query.refused, `not the same set: ${JSON.stringify(y.query)}`); w.line.go(); await whole(w, s, 20000); await staysGrey(w, s); assert.ok(!(await states(s)).slice((await states(s)).findIndex((z) => z !== 'none')).includes('none'), 'the rows went meanwhile'); assert.equal((await s.look()).grey, true);
  });
  test('AC6, J2: the same, but the set is gone by then: the newest one\'s whole list takes the head\'s place', async (t) => {
    const w = await desk(t, { set: false, speed: 5 }); w.set = await w.put({ at: T1 }); w.hold(); stops(w, (a) => (a.commit === w.set.commit ? { stop: 'head', then: 'cut' } : null)); const s = await w.device.open(P(SD)); await early(w, s); w.push(SD, 1, 'later'); const b = await w.put({ at: T2 }); w.hold(b); w.gh.dropSet(SD, w.set.commit); await s.until('the newest set\'s list', (o) => o.ids.length > 0 && o.text.includes(clock(Date.parse(T2))) && !/Some steps here/.test(o.text), 16000); const x = await states(s); assert.ok(!x.slice(x.findIndex((z) => z !== 'none')).includes('none'), `a blank between the two: ${x.join(' > ')}`);
  });
});
describe('S-032, what the device keeps and writes down', { concurrency: 1 }, () => {
  test('AC6: closed before the whole file landed: nothing is kept', async (t) => {
    const w = await desk(t, { speed: 5 }); const s = await w.device.open(P(SD)); await early(w, s); await s.wait(5000); const k = await s.kept(); const title = w.set.o.events.at(-1).title.slice(0, 60); await s.page.close(); assert.ok(!k.includes(title), 'a step of the head is kept on the device'); w.line.how = (a) => (a.project.endsWith(SD) ? { stop: 0.2, then: 'wait' } : null); const x = await w.device.open(P(SD)); await x.wait(7000); assert.equal((await x.look()).ids.length, 0, 'the next opening draws rows before any came');
  });
  test('AC6: the log gives the head\'s time as the rows\' time', async (t) => {
    const w = await desk(t, { speed: 5 }); const s = await w.device.open(P(SD)); await early(w, s); const [a] = w.line.lists(); await s.wait(20000); const more = w.now(); w.line.go(); await s.listed(20000); let l = []; const e = Date.now() + 5000; while (!l.length && Date.now() < e) { l = (await listLines(s)).filter((x) => x.project === repo || /Service-Desk/.test(JSON.stringify(x))); await sleep(100); } assert.equal(l.length, 1, 'no line of this opening in the log'); assert.ok(l[0].rows_ms > 0 && l[0].rows_ms < more - a.at - 5000, `the log says ${l[0].rows_ms} ms; the head came ${Math.round(a.first - a.at)} ms after the file was asked for, the rest ${Math.round(more - a.at)} ms after`);
  });
});
