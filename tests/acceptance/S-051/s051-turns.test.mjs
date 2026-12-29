// S-051 AC4: the timing script's rule, on made-up times: who opens when, when it ends, and what it says. Nothing is timed
// here. It proves the script, not the desk, so it is green before the build. Check author, from specs/S-051.md (frozen 2026-12-29).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { LOOKS, ML, OLD, PLAN, PO, ROUGH, ROUNDS, SLACK, gain, judge, order, turns } from './s051-turns.mjs';

// Made-up openings: each side's time by its own rule; `log` has every opening in its order.
const play = async (times, o = {}) => { const log = []; const said = []; const n = {}; const names = o.names || Object.keys(times); const r = await turns({ repo: PO, names, rounds: ROUNDS, looks: LOOKS, say: (x) => said.push(x), ...o, open: async (x) => { n[x] = (n[x] ?? -1) + 1; log.push(x); return times[x](n[x]); } }); return { r, log, said: said.join('\n'), n }; };
const near = (at, by = 0.05) => (i) => at + by * (((i * 7) % 5) - 2); // openings a little apart

describe('S-051 the timing script', { concurrency: 1 }, () => {
  test('AC4: the plan\'s sides, rounds and slack, and S-049\'s own rule', () => {
    assert.deepEqual(PLAN, { rough: [[PO, ['now', 's049']]], final: [[PO, ['now', 's049', 'old']], [ML, ['now', 's049']]] }); assert.deepEqual([ROUGH, ROUNDS, LOOKS, SLACK], [8, 16, 4, 0.15]); assert.equal(OLD.slice(0, 8), '7366e81e'); assert.equal(PLAN.final.reduce((n, [, l]) => n + l.length * ROUNDS, 0), 80);
    assert.equal(judge(Array.from({ length: 16 }, (_, i) => 0.3 + i / 100)).is, 'slower'); assert.equal(judge(Array.from({ length: 16 }, (_, i) => (i - 8) / 100)).is, 'no slower'); assert.equal(judge(Array.from({ length: 16 }, (_, i) => (i - 8) / 10)).is, 'unsure');
  });
  test('AC4: every side is opened once in each round, and the first to go changes each round', () => {
    for (const names of [['a', 'b'], ['a', 'b', 'c']]) { const l = Array.from({ length: 48 }, (_, i) => order(names, i)); for (const x of l) assert.deepEqual([...x].sort(), names); for (let i = 1; i < 48; i += 1) assert.notEqual(l[i][0], l[i - 1][0], `rounds ${i} and ${i + 1}`); for (const n of names) assert.equal(l.filter((x) => x[0] === n).length, 48 / names.length, `${n} goes first as often as the others`); }
  });
  test('AC4: the same speed is no slower after 16 rounds: 48 openings and one uncounted of each; all rounds are shown', async () => {
    const { r, log, said } = await play({ now: near(6), s049: near(6), old: near(6.1) }); assert.equal(r.is, 'no slower'); assert.equal(r.rounds, 16); assert.equal(log.length, 51); for (let i = 1; i <= 16; i += 1) assert.match(said, new RegExp(`round ${i}: `));
  });
  test('AC4: the uncounted opening is left out', async () => { const { r } = await play({ now: (i) => (i ? near(6)(i) : 99), s049: near(6) }); assert.equal(r.is, 'no slower'); assert.equal(Math.max(...r.got.now) < 7, true); });
  test('AC4: a slower build is called slower, in the rough look of eight rounds too', async () => {
    assert.equal((await play({ now: near(6.6), s049: near(6) })).r.is, 'slower'); const { r, log } = await play({ now: near(6.6), s049: near(6) }, { rounds: ROUGH, looks: 1 }); assert.equal(r.is, 'slower'); assert.equal(log.length, 18);
  });
  test('AC4: where it can\'t tell it goes on to 64 rounds and no more, and the code before S-049 stops at 16', async () => {
    const wild = (i) => 6 + 3 * Math.sin(i * 12.9); const { r, n, said } = await play({ now: wild, s049: (i) => wild(i + 7), old: near(6) }); assert.equal(r.is, 'unsure'); assert.equal(r.rounds, 64); assert.deepEqual(n, { now: 64, s049: 64, old: 16 }); assert.match(said, /CAN'T TELL: .*64 rounds/); assert.equal(said.match(/against the code before S-049/g).length, 1);
  });
  test('AC4: "won back" only with the upper bound at nothing or less, "not won back" with the lower above nothing, else "can\'t tell"', async () => {
    assert.deepEqual([[-0.2, -0.01], [-0.2, 0], [-0.2, 0.01], [0, 0.1], [0.01, 0.1], [-Infinity, Infinity]].map(([low, high]) => gain({ low, high })), ['won back', 'won back', 'can\'t tell', 'can\'t tell', 'not won back', 'can\'t tell']);
    const said = async (at) => (await play({ now: near(6), s049: near(6), old: (i) => at + 0.05 * (((i * 3) % 5) - 2) })).r.gain; assert.equal(await said(6.5), 'won back'); assert.equal(await said(5.5), 'not won back'); assert.equal(await said(6), 'can\'t tell');
  });
  test('AC4: rows that never show are a miss in this work; in the code it is compared with, the setting is broken', async () => {
    const never = (at) => (i) => (i === at ? Infinity : near(6)(i)); assert.equal((await play({ now: never(5), s049: near(6) })).r.is, 'missed'); assert.equal((await play({ now: never(0), s049: near(6) })).r.is, 'missed');
    for (const n of ['s049', 'old']) await assert.rejects(play({ now: near(6), s049: near(6), old: near(6), [n]: never(5) }), /the setting is broken/);
  });
});
