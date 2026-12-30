// The judge of the timed openings, tried without a browser: no run may call itself proof of S-038 AC1 when it isn't. Check
// author, 30 December 2026, from specs/S-038.md AC1 (frozen 2026-12-27).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge, against, mid } from './s038-judge.mjs';

const one = (o = {}) => ({ signal: 'weak', repo: 'Service-Desk', rows: 6.8, whole: 9, newest: 29.5, all: 50, early: 14, short: { rows: 0, whole: 0.03, newest: 0.11, all: 0.2 }, untrue: null, ...o }); const five = (o, n = 5) => Array.from({ length: n }, () => one(o));
test('AC1: five true openings inside every limit are proof', () => { const r = judge(five()); assert.equal(r.bad, 0); assert.deepEqual(r.notes, []); });
test('AC1: a median at its limit passes, and a hair over it misses', () => { const none = { short: {} }; assert.equal(judge(five({ ...none, rows: 7 })).bad, 0); const r = judge(five({ ...none, rows: 7.0001 })); assert.equal(r.bad, 1); assert.equal(r.what.rows.is, 'MISSED'); });
test('AC1: a limit within the known error isn\'t proven', () => { const r = judge(five({ newest: 29.95 })); assert.equal(r.what.newest.is, 'NOT PROVEN'); assert.equal(r.bad, 1); });
test('AC1: an opening that isn\'t true is left out of the medians, is named, and the run is no proof', () => { const r = judge([...five(), one({ rows: 1, untrue: 'no worker ran' }), one({ rows: 1, untrue: 'no worker ran' })]); assert.equal(r.what.rows.median, 6.8); assert.equal(r.true, 5); assert.equal(r.bad, 1); assert.match(r.notes.join(), /VOID: 2 of 7.*no worker ran/); });
test('AC1: fewer than five true openings are no proof', () => { assert.equal(judge(five({}, 4)).bad, 1); assert.equal(judge([]).bad, 1); const r = judge(five({ untrue: 'x' })); assert.equal(r.bad, 1); assert.equal(r.what.rows.is, 'NONE TRUE'); });
test('AC1: the two slow rows on weak have no seconds: one code\'s times alone are no proof, and never a miss by a number', () => {
  for (const repo of ['Model-Lab', 'Personal-Org-Operating-Model']) for (const rows of [5.4, 5.55, 6.1]) { const l = five({ repo, rows, all: 25, early: 0 }); const alone = judge(l); assert.equal(alone.what.rows, undefined); assert.equal(alone.bad, 1); assert.match(alone.notes.join(), /no slower than the code before/); assert.equal(judge(l, { turns: true }).bad, 0); assert.equal(judge(l.map((g) => ({ ...g, all: 40.1 })), { turns: true }).what.all.is, 'MISSED'); assert.equal(judge(l.map((g) => ({ ...g, signal: 'normal', rows: 3.6 }))).what.rows.is, 'MISSED', 'on normal the 3.5 stands'); }
});
test('AC1: no step confirmed early misses the newest steps\' limit', () => { assert.equal(judge(five({ early: 0, newest: 12 })).what.newest.is, 'MISSED'); });
test('AC1: the turns: differences are taken in the same round, a void one\'s round left out', () => {
  const a = five({}, 8); const b = a.map((g, i) => one({ rows: 6.8 + (i + 1) / 100 })); const r = against(a, b, 'rows'); assert.equal(r.n, 8); assert.ok(Math.abs(r.middle - 0.045) < 1e-9); assert.ok(Math.abs(r.most - 0.07) < 1e-9, `of eight, the seventh: ${r.most}`);
  b[0] = one({ rows: 1, untrue: 'x' }); assert.equal(against(a, b, 'rows').n, 7); assert.equal(against(a.slice(0, 4), b.slice(0, 4), 'rows').most, null, 'too few to say'); assert.equal(mid([3, 1, 2, 4]), 2.5);
});
