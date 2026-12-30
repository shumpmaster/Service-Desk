// join-test: S-053/J2
// S-038 AC5: the device's log says of each opening where no step was confirmed early why that was, also where the list itself was
// refused and the project read in full; and says nothing of it where no set was cut. On the Check author's stand-ins (s038-desk.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { linesOfLogs } from '../../src/tools/ready-weekly.mjs';
import { copy, push, story } from '../acceptance/S-038/s038-story.mjs';
import { close, isCut, newest, open, pullsOf, setOf } from '../acceptance/S-038/s038-desk.mjs';
import { make, remade } from '../acceptance/S-038/s038-set.mjs';

after(close);
const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' });
/** The "list" lines the device keeps. */
const log = (d) => [...d.store.m.values()].filter((v) => typeof v === 'string' && v.includes('"event":"list"')).flatMap((v) => JSON.parse(v)).filter((l) => l.event === 'list');
/** The one line of an opening's log, once the list is confirmed. */
async function lineOf(set_, how = {}) { const d = await open(x, set_, how); let l; for (let t = 0; t < 600 && !l; t += 5) { await d.pass(5000); l = log(d).find((y) => y.confirmed_ms != null); } close(); assert.ok(l, 'the setting: the list was never confirmed'); return l; }

test('the new records are not on the release: the opening is noted, with the refusal as its cause', { timeout: 300000 }, async () => {
  const l = await lineOf(set, { put: { leave: ['new.gz', 'new.br'] } }); assert.deepEqual(l.refused, [set.commit]); assert.equal(l.none_early, 'its list was refused: its new records are gone');
});
test('the new records, or the older ones, are not in their form: noted with that cause', { timeout: 600000 }, async () => {
  const why = 'its list was refused: its records are not in their form';
  assert.equal((await lineOf(set, { put: remade((o) => { o.new.keep.commits = 'x'; })(set) })).none_early, why, 'the new');
  // the older ones asked for before any step is confirmed: the new ones are a minute late
  const slow = { onCall: (c, p) => (c.path === '/api/ready' && c.query.part === 'new' ? p.hold(new Promise((k) => { setTimeout(k, 60000); })) : null) };
  assert.equal((await lineOf(set, { ...slow, put: remade((o) => { o.reads.keep.files = 'x'; })(set) })).none_early, why, 'the older');
});
test('steps were confirmed early, and then the older records are refused: it is no such opening', { timeout: 300000 }, async () => {
  const d = await open(x, set, { hold: ['reads'], put: remade((o) => { o.reads.keep.files = 'x'; })(set) }); await newest(d); d.go(); let l; for (let t = 0; t < 600 && !l; t += 5) { await d.pass(5000); l = log(d).find((y) => y.confirmed_ms != null); } close();
  assert.deepEqual(l.refused, [set.commit]); assert.ok(!('none_early' in l), l.none_early);
});
test('a refused list that was not cut is no such opening', { timeout: 300000 }, async () => {
  const whole = await make(s.r, { pulls: pullsOf(s) }); assert.ok(!whole.cut, 'the setting'); const l = await lineOf(whole, { put: remade((o) => { o.reads.keep.files = 'x'; })(whole) });
  assert.equal(l.refused.length, 1, 'the setting: it was refused'); assert.ok(!('none_early' in l), l.none_early);
});
test('the page is closed right after the draw that ends the grey: the line that draw wrote, which has no time yet, counts in the weekly report', { timeout: 300000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 's038-drawn-')); const real = Date.now; const wrote = [];
  try {
    // each line as it is written, the draw's own among them
    const d = await open(x, set, { hold: ['reads'] }); const put = d.store.m.set.bind(d.store.m); d.store.m.set = (k, v) => { if (typeof v === 'string' && v.includes('"event":"list"')) wrote.push(JSON.parse(v).filter((l) => l.event === 'list').at(-1)); return put(k, v); };
    await newest(d); d.go(); for (let t = 0; t < 120 && !wrote.some((l) => l.confirmed_ms != null); t += 1) await d.pass(1000); close();
    const plain = wrote.find((l) => l.confirmed_ms == null); assert.ok(plain, 'the setting: a line without its time is written'); assert.ok('rows_ms' in plain && plain.at);
    const said = (...l) => { writeFileSync(join(dir, 'iphone.jsonl'), l.map((v) => JSON.stringify(v)).join('\n')); return linesOfLogs(dir, plain.project); };
    assert.deepEqual(said({ ...plain, put_right_open: ['b'] }), ['0 of 0 openings confirmed no step early.', '0 steps were put right after the full check on the devices.', '1 step was still to be told apart.']);
    assert.deepEqual(said({ ...plain, put_right: ['a'] }), ['0 of 0 openings confirmed no step early.', '1 step was put right after the full check on the devices.']);
    const day = plain.at.slice(0, 10); assert.deepEqual(said({ ...plain, put_right_open: ['b'] }, { ...plain, confirmed_ms: 9, put_right: ['b'] }), [`0 of 1 openings confirmed no step early, ${day} to ${day}.`, '1 step was put right after the full check on the devices.'], 'the same opening is not counted twice');
  } finally { Date.now = real; rmSync(dir, { recursive: true, force: true }); }
});
test('the weekly report counts the steps still to be told apart on a line of their own, never among those put right', () => {
  const dir = mkdtempSync(join(tmpdir(), 's038-logs-')); const line = (more) => JSON.stringify({ at: '2026-12-21T09:00:00.000Z', event: 'list', project: 'o/r', rows_ms: 5, confirmed_ms: 9, set: 'a'.repeat(40), refused: [], ...more });
  const said = (...l) => { writeFileSync(join(dir, 'iphone.jsonl'), l.map(line).join('\n')); return linesOfLogs(dir, 'o/r').slice(1); };
  try {
    assert.deepEqual(said({ put_right: ['a'] }), ['1 step was put right after the full check on the devices.']);
    assert.deepEqual(said({ put_right: ['a'], put_right_open: ['b'] }), ['1 step was put right after the full check on the devices.', '1 step was still to be told apart.']);
    assert.deepEqual(said({ put_right_open: ['b'] }, { put_right_open: ['c', 'd'] }), ['0 steps were put right after the full check on the devices.', '3 steps were still to be told apart.']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
