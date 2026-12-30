// The turns' own check, without a browser: s038-turns.mjs is run on two or three made-up codes whose openings are numbers of
// our own, and must say what L-0282 and L-0286 say. Check author, 30 December 2026, from specs/S-038.md AC1 (frozen
// 2026-12-27) and docs/LEDGER.md.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slower, LOOKS, SLACK, ROUNDS } from './s038-slower.mjs';

const TURNS = fileURLToPath(new URL('./s038-turns.mjs', import.meta.url)); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's038-tt-')); after(() => fs.rmSync(tmp, { recursive: true, force: true }));
// A made-up code: at each opening it answers with the n-th of its times.
const FAKE = `const fs = require('fs'); const p = require('path'); const g = process.env.S038_GATE; const arg = (k) => process.argv[process.argv.indexOf(k) + 1]; const say = require(p.join(process.cwd(), 'times.json')); let n = 0; const next = () => { n += 1; fs.writeFileSync(p.join(g, 'ready-' + n), ''); const wait = setInterval(() => { if (!fs.existsSync(p.join(g, 'go-' + n))) return; clearInterval(wait); const o = { signal: arg('--signal'), repo: arg('--project'), rows: 5.5, whole: 5.5, newest: null, all: 25, early: 0, worker: 1, atWork: true, short: { rows: 0, whole: 0, newest: 0, all: 0 }, untrue: null, slowed: null, ...say[(n - 1) % say.length] }; fs.writeFileSync(p.join(g, 'h'), JSON.stringify(o)); fs.renameSync(p.join(g, 'h'), p.join(g, 'done-' + n)); next(); }, 2); }; next();`;
let k = 0; const code = (times) => { const d = path.join(tmp, `c${k += 1}`); const at = path.join(d, 'tests/acceptance/S-038'); fs.mkdirSync(at, { recursive: true }); fs.writeFileSync(path.join(at, 'package.json'), '{"type":"commonjs"}'); fs.writeFileSync(path.join(at, 's038-measure.mjs'), `import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); ${FAKE}`); fs.writeFileSync(path.join(d, 'times.json'), JSON.stringify(times.map((x) => (typeof x === 'number' ? { rows: x } : x)))); return d; };
const run = (plan, codes) => { const out = path.join(tmp, `out${k += 1}`); const r = spawnSync(process.execPath, [TURNS, '--try', '--plan', plan, '--out', out, ...Object.entries(codes).flatMap(([n, t]) => ['--side', `${n}=${code(t)}:none`])], { encoding: 'utf8', timeout: 100000, env: { ...process.env, TMPDIR: tmp, S038_PUSHES: '' } }); return { end: r.status, said: r.stdout, err: r.stderr, rounds: (r.stdout.match(/\tround \d+\tmain/g) || []).length }; };
const wave = (by, spread = 0.02) => Array.from({ length: 13 }, (_, i) => 5.5 + by + (((i * 5) % 13) - 6) * (spread / 6)); const ML = 'Model-Lab/weak/slowed/16'; const PO = 'Personal-Org-Operating-Model/weak/slowed/16'; const T = { timeout: 120000 };

test('L-0286: the rule is S-049\'s: 0.15 seconds, four looks of 16', () => { assert.deepEqual([SLACK, LOOKS, ROUNDS], [0.15, 4, 16]); });
test('L-0282: as fast as before passes after 16 rounds, over the old seconds too, and a try never ends with 0', T, () => { const r = run(ML, { main: wave(0.6), now: wave(0.59) }); assert.equal(r.rounds, 16, r.err); assert.match(r.said, /^no slower: Model-Lab/m); assert.equal(r.end, 3, r.said.slice(-600)); });
test('L-0286: 0.3 s slower is a miss, though both lie under the old 6.0', T, () => { const r = run(ML, { main: wave(0.1), now: wave(0.4) }); assert.match(r.said, /^SLOWER: Model-Lab.*By turns \+0\.30/m); assert.equal(r.end, 1); });
test('L-0286: a slowdown under 0.15 that the turns can show is a miss too', T, () => { const r = run(PO, { main: wave(0), now: wave(0.07) }); assert.match(r.said, /^SLOWER: Personal-Org-Operating-Model.*By turns \+0\.07/m); assert.equal(r.end, 1); });
test('L-0286: where it can\'t tell it goes on to 64 rounds and no further, and that is no pass', T, () => {
  const l = Array.from({ length: 64 }, (_, i) => (((i * 37) % 64) - 31.5) / 31.5); const r = run(PO, { main: [5.5], now: [5.5, ...Array.from({ length: 64 }, (_, i) => 5.58 + l[i])] }); assert.equal(r.rounds, 64, r.err); assert.equal((r.said.match(/^can't tell yet, more turns/gm) || []).length, 3); assert.match(r.said, /^CAN'T TELL, which is no pass/m); assert.equal(r.end, 2);
});
test('L-0282: the first opening of each isn\'t counted', T, () => { const r = run(ML, { main: [{ rows: 5.5 }, ...Array(16).fill(5.5)], now: [{ rows: 99 }, ...Array(16).fill(5.5)] }); assert.match(r.said, /^no slower: Model-Lab.*from 5\.50 to 5\.50/m); });
test('AC1: fewer than 16 rounds are no verdict', T, () => { const r = run('Model-Lab/weak/slowed/8', { main: wave(0), now: wave(0) }); assert.match(r.said, /NO PROOF: S-049's rule asks for 16 rounds/); assert.equal(r.end, 1); });
test('AC1: one code alone can\'t prove the two rows', T, () => { const r = run('Model-Lab/weak/slowed/5', { now: wave(0) }); assert.match(r.said, /NO PROOF: the first rows here need the code before/); assert.equal(r.end, 1); });
test('AC1: a void round doesn\'t count, one more is run in its place, and the end is red', T, () => { const now = [5.5, 5.5, { rows: 1, untrue: 'no worker ran' }, ...Array(20).fill(5.5)]; const r = run(ML, { main: [5.5], now }); assert.equal(r.rounds, 17); assert.match(r.said, /^no slower: Model-Lab.* 16 rounds\. Now: median 5\.50 s, from 5\.50/m); assert.match(r.said, /VOID: 1 of 17/); assert.equal(r.end, 1); });
test('AC1: first rows that never show are a miss in this work, and a broken setting in the code before', T, () => { const never = [5.5, { rows: null }, ...Array(20).fill(5.5)]; const r = run(ML, { main: [5.5], now: never }); assert.match(r.said, /^MISSED: Model-Lab/m); assert.equal(r.end, 1); const q = run(ML, { main: never, now: [5.5] }); assert.match(q.err, /the setting is broken/); assert.equal(q.end, 1); });
test('AC1: first rows that never show in the uncounted opening or in a thrown-away round are a miss too, in each project, and stop the run in the code before', T, () => {
  const never = { rows: null, whole: null, all: null }; const fine = { rows: 5.5, whole: 9, newest: 29, early: 14, all: 38 }; const loud = { ...never, loud: true }; const SD = 'Service-Desk/weak/slowed/5';
  for (const [plan, l, where] of [[ML, [never], 'the uncounted first opening'], [PO, [never], 'the uncounted first opening'], [ML, [fine, loud], 'a round thrown away'], [PO, [fine, loud], 'a round thrown away'], [SD, [loud], 'a round thrown away'], [SD, [fine, never], 'round 2'], ['Service-Desk/normal/slowed/5', [{ ...fine, rows: 3 }, loud], 'a round thrown away']]) {
    const times = [...l, ...Array(40).fill(fine)]; const what = `${plan}, ${where}`;
    const r = run(plan, { main: [fine], now: times }); assert.match(r.said, new RegExp(`^MISSED: .*never showed, in ${where} of now`, 'm'), what); assert.doesNotMatch(r.said, /^no slower/m, what); assert.match(r.said, new RegExp(`^= .*, now, .*MISSED: the first rows never showed, in ${where}`, 'm'), what); assert.equal(r.end, 1, what);
    const q = run(plan, { main: times, now: [fine] }); assert.match(q.err, new RegExp(`the setting is broken: the code before, main, never showed .*in ${where}`), what); assert.equal(q.end, 1, what); assert.doesNotMatch(q.said, /^= /m, what);
  }
});
test('L-0286: what the thrown-away rounds said stands beside the result', T, () => { const now = [5.5, ...Array(6).fill({ rows: 6.5, loud: true }), ...Array(16).fill(5.5)]; const r = run(ML, { main: [5.5], now }); assert.equal(r.rounds, 16, r.err); assert.match(r.said, /^no slower: Model-Lab.*in the 6 rounds thrown away, the middle difference: rows \+1\.00/m); assert.match(r.said, /^= .*now less main.*in the 6 rounds thrown away, the middle difference: rows \+1\.00, whole/m); assert.equal(r.end, 3); });
test('AC1: each side\'s commit is named', T, () => {
  const git = (d, ...a) => spawnSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t.invalid', ...a], { encoding: 'utf8' }).stdout.trim(); const [a, b] = [code([5.5]), code([5.5])]; for (const d of [a, b]) { git(d, 'init', '-q'); git(d, 'commit', '-q', '--allow-empty', '-m', d); } const ids = [a, b].map((d) => git(d, 'rev-parse', 'HEAD')); assert.match(ids[0], /^[0-9a-f]{40}$/); assert.notEqual(ids[0], ids[1]);
  const r = spawnSync(process.execPath, [TURNS, '--try', '--plan', 'Service-Desk/weak/slowed/1', '--out', path.join(tmp, 'ids'), '--side', `main=${a}:none`, '--side', `now=${b}:none`], { encoding: 'utf8', timeout: 100000, env: { ...process.env, TMPDIR: tmp } }).stdout; assert.match(r, new RegExp(`^side main, the code before: commit ${ids[0]}`, 'm')); assert.match(r, new RegExp(`^side now: commit ${ids[1]}`, 'm'));
  assert.match(run('Service-Desk/weak/slowed/1', { main: [5.5], now: [5.5] }).said, /^side now: commit NO COMMIT TO NAME/m);
});
test('AC1: the 40 seconds for all confirmed stand in the same rounds', T, () => { const r = run(ML, { main: [5.5], now: [{ rows: 5.5, all: 41 }] }); assert.match(r.said, /, now, .*all 41\.00 .* of 40 MISSED/); assert.equal(r.end, 1); });
test('AC1: on Service-Desk main\'s own misses are printed and don\'t count, this work\'s do', T, () => {
  const good = { rows: 6.7, whole: 9, newest: 29, early: 14, all: 48 }; const old = { rows: 6.8, whole: 9, all: 78 }; const plan = 'Service-Desk/weak/slowed/5'; const r = run(plan, { main: [old], now: [good] }); assert.match(r.said, /, main, the code before.*all 78\.00 .* of 60 MISSED/); assert.equal(r.end, 3, r.said.slice(-900));
  assert.equal(run(plan, { main: [old], now: [{ ...good, rows: 7.1 }] }).end, 1); assert.equal(run(plan, { main: [{ ...old, untrue: 'x' }], now: [good] }).end, 1, 'the code before, void');
});
test('L-0286: the known error counts against a pass, and a shown slowdown stays one', () => { const g = (rows, e = 0) => ({ rows, untrue: null, short: { rows: e } }); const b = Array.from({ length: 16 }, () => g(5.5)); const near = (e) => b.map((_, i) => g(5.5 + (i % 2 ? 0.1 : -0.1), e)); assert.equal(slower(b, near(0)).is, 'no slower'); assert.equal(slower(b, near(0.1)).is, 'unsure'); assert.equal(slower(b, b.map(() => g(5.6))).is, 'slower'); });
