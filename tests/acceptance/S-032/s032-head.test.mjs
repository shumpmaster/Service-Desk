// S-032 AC2, AC3 and J1, the file: what the job's list holds at its front, when it has a head and when it has none, and
// how the job proves it. Check author, from specs/S-032.md (frozen 2026-12-24), before any work exists. Red today because
// the maker gives no list a head.
import './s032-env.mjs';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { make, bytesToHead, stepsOf, rowsOf, newestOf, round, time } from './s032-file.mjs';
import { longDesk, lengthen, bigMerge, sameTimes, waiting, LONE, commitTo, smallProject, SD } from './s032-samples.mjs';
import { NOW, HOUR, ML } from '../S-027/s027-projects.mjs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';

const bare = (m) => gzipSync(JSON.stringify(m.rest)).length; // the list without its head, gzipped
const packed = (m) => brotliCompressSync(JSON.stringify(m.rest), { params: { [constants.BROTLI_PARAM_LGWIN]: 24 } }).length; // as sent since S-037: packed
const has = (m, why = 'the list has no head') => { assert.equal(m.code, 0, m.said.slice(-900)); assert.ok(m.head, `${why} (${(m.bytes.length / 1000).toFixed(0)} KB as sent)${m.said.trim() ? `; it said: ${m.said.slice(-400)}` : ''}`); return m; };
const none = (m, why) => { assert.equal(m.code, 0, `${why}: the job ended with ${m.code}: ${m.said.slice(-900)}`); assert.equal(m.files.length >= 2, true, why); assert.equal(m.head, null, `${why}: it has a head`); assert.equal('head' in m.list, false, why); };
const SAYS = /\bhead\b/i;
// Every step in the head is the list's own, whole and unchanged, and none is there twice.
const own = (m) => { const all = new Map(m.events.map((e) => [e.id, e])); const s = stepsOf(m.head); for (const e of s) assert.deepEqual(e, all.get(e.id), `${e.id} isn't the list's own`); const ids = new Set(s.map((e) => e.id)); assert.equal(ids.size, s.length, 'a step is there twice'); return ids; };
const missing = (ids, want) => want.filter((e) => !ids.has(e.id)).map((e) => `${e.number} ${e.title.slice(0, 40)}`);
const folded = (m, ids) => missing(ids, [...rowsOf(m.events).under].filter(([id]) => ids.has(id)).flatMap(([, x]) => x));
// Whether a number stands under a name, anywhere in the head but in a step.
const under = (x, name) => { const num = (y) => typeof y === 'number' || (!!y && typeof y === 'object' && Object.values(y).some(num)); return !!x && typeof x === 'object' && !('title' in x && 'number' in x) && Object.entries(x).some(([k, y]) => (k === name ? num(y) : under(y, name))); };
const newest = (m, n) => newestOf(m.events, n);

describe('S-032, the list\'s file', { concurrency: 3 }, () => {
  // join-test: S-032/J1
  test('J1: one gzipped JSON object with one line break in it, right after the head; its first line, closed with a brace, holds the names and the head', async () => {
    const m = has(await make(longDesk())); assert.equal(m.breaks, 1, 'the line breaks'); assert.ok(m.line, 'the first line, closed with a brace, isn\'t JSON'); assert.deepEqual(m.line.head, m.head); const names = ['project', 'version', 'commit', 'made_at', 'run']; assert.deepEqual(names.map((k) => m.line[k]), names.map((k) => m.list[k])); assert.deepEqual([m.line.project, m.line.commit, m.line.made_at, m.line.run], ['shumpmaster/Service-Desk', m.commit, '2026-12-20T17:42:00Z', '77']);
    assert.equal(Object.keys(m.line).at(-1), 'head', 'something follows the head on its line'); for (const k of ['built', 'later']) assert.ok(!(k in m.line) && k in m.rest, `"${k}" isn't in the rest of the file, as today`);
  });
  test('J1: the head can be read from the file\'s first part alone, long before the rest', async () => { const m = has(await make(longDesk())); const n = bytesToHead(m.bytes); assert.ok(n < m.bytes.length * 0.7, `it needs ${n} of ${m.bytes.length} bytes`); assert.ok(n - bytesToHead(m.bytes.subarray(0, n)) <= 64); });
  test('J1: the rest of the file is the whole list, exactly as the same list without a head', async () => { const s = longDesk(); const m = has(await make(s)); const p = await make(s, { fault: 'title' }); none(p, 'a head that differs'); assert.deepEqual(m.rest, p.list); });
  test('AC3: it holds the newest 300 steps, with every step folded into one of them, each the list\'s own with its number', async () => { const m = has(await make(longDesk())); const ids = own(m); assert.deepEqual(missing(ids, newest(m, 300)), [], 'missing'); assert.ok(newest(m, 300).filter((e) => rowsOf(m.events).under.has(e.id)).length > 3, 'the setting: folded steps among them'); assert.deepEqual(folded(m, ids), [], 'folded steps missing'); assert.ok(ids.size < m.events.length * 0.6, `${ids.size} of ${m.events.length} steps are no head`); });
  test('AC3, J1: for each older step that waits on the owner, two of them neighbours and one far from the rest, the 10 rows on each side of it', async () => {
    const m = has(await make(longDesk())); const ids = own(m); const w = m.events.filter((e) => e.waits_on_owner); const old = new Set(newest(m, 340).map((e) => e.id)); assert.equal(w.length, 3, 'the setting: three wait'); assert.ok(w.every((e) => !old.has(e.id)), 'the setting: all three are older'); assert.ok(w.some((e) => e.id.includes(LONE)));
    for (const e of w) assert.deepEqual(missing(ids, round(m.events, e.id, 10)), [], `round ${e.id}`); assert.deepEqual(folded(m, ids), [], 'folded steps missing');
  });
  test('J1: a newest merge with 2,000 steps in it: the row comes with all of them, and the other 19 of the opening\'s 20 rows beside it', async () => { const { sample, merge } = await bigMerge(); const m = has(await make(sample.sample, { pulls: sample.pulls })); const ids = own(m); const inside = m.events.filter((e) => e.rolls_into && e.rolls_into.includes(merge)); assert.ok(inside.length >= 2000, `the setting: ${inside.length} steps are folded into it`); const top = rowsOf(m.events).rows.slice(0, 20); assert.ok(top.some((e) => e.id.includes(merge)), 'the setting: the merge is not among the newest 20 rows'); assert.deepEqual(folded(m, ids).slice(0, 3), []); assert.deepEqual(missing(ids, top), [], 'the opening\'s 20 rows'); assert.ok(bytesToHead(m.bytes) <= 200e3); });
  test('J1: steps of one time at the edge of a stretch: whichever it takes, each is the list\'s own, and the 300 are there', async () => { const m = has(await make(sameTimes())); const ids = own(m); const r = [...m.events].sort((a, b) => time(b) - time(a)); const edge = time(r[299]); assert.ok(r.filter((e) => time(e) === edge).length > 20, 'the setting: many at that time'); assert.deepEqual(missing(ids, r.filter((e) => time(e) > edge)), []); assert.ok(r.filter((e) => time(e) >= edge && ids.has(e.id)).length >= 300, 'fewer than 300 of them'); });
  test('J1: a project with no plan gets a head too', async () => { const s = lengthen(smallProject(ML), { ms: ['M1'], lone: -1 }); commitTo(s, { 'docs/projects/P-001.md': null }, NOW - 5 * HOUR, 'Take the plan away'); const m = has(await make(s)); assert.deepEqual(missing(own(m), newest(m, 300)), []); });

  test('AC2, as S-037 AC1 has it: a list under 200 KB as sent, packed, gets no head, though it is over that gzipped; one over it does', async () => {
    const s = await make(longDesk({ n: 1200 })); assert.ok(bare(s) > 204e3 && packed(s) > 175e3 && packed(s) < 196e3, `the setting: ${bare(s)} bytes, ${packed(s)} packed`); none(s, 'a small list'); assert.doesNotMatch(s.said, SAYS, 'a small list needs none, and that is nothing to tell'); const m = has(await make(longDesk({ n: 1450 }))); assert.ok(packed(m) > 204e3 && packed(m) < 240e3, `the setting: ${packed(m)} bytes packed`);
  });
  test('AC2: where 300 steps would pass 200 KB, it takes fewer, never fewer than the opening\'s 20 rows, and stays under', async () => { const m = has(await make(longDesk({ wide: 1100, n: 420, lone: -1 }))); const ids = own(m); const n = bytesToHead(m.bytes); assert.ok(n <= 200e3, `${n} bytes`); assert.ok(newest(m, 300).some((e) => !ids.has(e.id)), 'the setting: 300 of them would have fitted'); assert.deepEqual(missing(ids, newest(m, 20)), []); assert.deepEqual(folded(m, ids), []); });
  test('AC2: where even that would pass 200 KB, the file is made with no head, and the job says so', async () => { const m = await make(longDesk({ wide: 1500, n: 420, lone: -1, more: 14 })); none(m, 'too much waits'); assert.match(m.summary, SAYS, `the job's summary says nothing of it: "${m.summary.slice(-400)}"; it printed: ${m.said.slice(-400)}`); });
  for (const [fault, why] of Object.entries({ title: 'a row\'s words differ', number: 'a row\'s number differs', gone: 'a row in the middle is gone', folded: 'a folded step is gone', counts: 'every fact worked out from the whole list is one too high', lanes: 'the lanes\' rows alone are one too high', height: 'the map\'s height alone is' })) {
    test(`AC3, the job proves it: ${why}: the file is made with no head, and the job says so`, async () => { const s = longDesk(); const good = has(await make(s), 'the same list, with nothing wrong, has no head'); if (fault === 'lanes' || fault === 'height') assert.ok(under(good.head, fault), `no number in the head under the name "${fault}" (README.md, "What the Builder provides", 2)`); const m = await make(s, { fault }); none(m, why); assert.match(m.summary, SAYS, `the job's summary says nothing of it: "${m.summary.slice(-400)}"; it printed: ${m.said.slice(-400)}`); });
  }
  test('S-027 AC9: the maker\'s own comparison passes a true set and finds a head that differs, or is gone', async () => {
    const s = longDesk(); const m = has(await make(s)); const at = path.join(m.dir, m.name); const against = async (t) => { fs.writeFileSync(at, gzipSync(t)); return (await make(s, { against: m.dir })).code; }; assert.equal(await against(m.text), 0, 'a true set'); const t = stepsOf(m.head)[4].title; const i = m.text.indexOf('\n'); assert.equal(await against(m.text.slice(0, i).replace(JSON.stringify(t), JSON.stringify(`${t} x`)) + m.text.slice(i)), 1, 'other words in the head alone'); assert.equal(await against(JSON.stringify(m.rest)), 1, 'no head');
  });
});
