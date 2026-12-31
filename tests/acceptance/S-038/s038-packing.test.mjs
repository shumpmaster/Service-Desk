// S-038's maker keeps S-037 AC5's two minutes for all the packing together, what it packs only to measure included, and S-027 AC9's five
// for the whole job (specs/S-037.md:74, S-033.md:48, S-038.md:108): on a slow machine and on a middling one, with the records cut in two
// and whole. Every packing is written down as the maker runs, by the maker's own clock (s038-zlib.mjs). Check author, 31 December 2026.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scratch } from '../S-027/s027-projects.mjs';
import { keep } from '../S-037/s037-lib.mjs';
import { make, cutLimit, kinds, unpack, unzip, CUT, UNCUT } from './s038-set.mjs';

const SHIM = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 's038-zlib.mjs')).href; const TWO = 120; const FIVE = 300;
// A right maker takes 114 to 121 seconds of its clock at the highest level, on a busy machine too. That clock runs 40 times ours, so half a second
// lost in stopping a packing is 20 of its seconds, and such a loss only ever adds. So little room is left, and a run that is over by less than NEAR
// is made again, three times in all: one of them within the time shows that the maker keeps it. So is one in which the maker stopped a packing
// at 9 as well: that is quick work, held up. Of the whole job, only the packing at the highest
// level is slowed on purpose. The rest is ordinary work, which a busy machine stretches: it counts ten times ours, a quarter of the clock's.
const ROOM = 20; const NEAR = 60; const TIMES = 3; const REST = 1 / 4;
let one = null; const sample = () => (one ||= (async () => { const k = keep(); const o = { pulls: k.pulls }; return { k, o, limit: await cutLimit(k.sample, o) }; })());
async function run({ cut, nap, plant = process.env.S038_PACK_PLANT || '' }) {
  const { k, o, limit } = await sample(); const log = path.join(fs.mkdtempSync(path.join(scratch(), 'pack-')), 'log'); fs.writeFileSync(log, '');
  const m = await make(k.sample, { ...o, limit: cut ? limit : null, env: { NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${SHIM}`.trim(), S038_PACK_LOG: log, S038_PACK_NAP: String(nap), S038_PACK_PLANT: plant } }); assert.equal(m.code, 0, `the job ended with ${m.code}: ${m.said.slice(-600)}`); return { m, l: fs.readFileSync(log, 'utf8').trim().split('\n').map((x) => JSON.parse(x)) };
}
// Every packing: { q, from, to }, in seconds from the job's beginning. One that was stopped wrote no end: it lasted until its process or thread was
// over, or, where nothing tells that, until something is packed at a lower level or the job is over.
function packings(l) { const t0 = l[0].at; const over = l.filter((x) => x.exit && x.by === l[0].by).at(-1).at; const done = new Map(l.filter((x) => x.end).map((x) => [x.end, x.at])); return { whole: over - t0, all: l.flatMap((x, i) => (x.start ? [{ q: x.q, in: x.in, stopped: !done.has(x.start), from: x.at - t0, to: (done.get(x.start) ?? l.slice(i + 1).find((y) => y.gone === x.by)?.at ?? l.slice(i + 1).find((y) => y.start && y.q < 10)?.at ?? over) - t0 }] : [])) }; }
const used = (high, until) => { let sum = 0; let end = -1; for (const x of high) { const a = Math.max(x.from, end); const b = Math.min(x.to, until); if (b > a) sum += b - a; end = Math.max(end, b); } return sum; }; // two at once count once
// What counts is the two minutes together, not when a packing begins: one that stops its measuring at 110 s may use the last 10.
function judge({ whole, all }) { const s = Math.round(used(all.filter((x) => x.q >= 10).sort((a, b) => a.from - b.from), Infinity)); const e = []; const job = s + (whole - s) * REST; const over = Math.max(s - TWO - ROOM, job - FIVE); if (s > TWO + ROOM) e.push(`${s} s at the highest level, of ${TWO}`); if (job > FIVE) e.push(`the whole job took ${Math.round(job)} s, of ${FIVE}`); return Object.assign(e, { near: e.length > 0 && over < NEAR }); }
const says = ({ whole, all }) => `${all.map((x) => `${x.q}${x.in ? ` (${Math.round(x.in / 1000)} KB)` : ''} at ${Math.round(x.from)}-${Math.round(x.to)}${x.stopped ? ', stopped' : ''}`).join('; ')}; the job ${Math.round(whole)} s`;

describe('S-038, the maker\'s two minutes of packing', { concurrency: 1 }, () => {
  for (const cut of [false, true]) for (const [what, nap] of [['slow', 200], ['middling', 60]]) test(`AC5 (S-037), S-027 AC9: a ${what} machine, the records ${cut ? 'cut in two' : 'whole'}: everything packed at the highest level, to measure or to keep, takes two minutes in all; nothing goes on at it after; the job ends within five`, { timeout: 300000 }, async (t) => {
    let m; let p; let e; for (let i = 0; i < TIMES && (!e || e.near || (!e.length && p.all.some((x) => x.q < 10 && x.stopped))); i += 1) { const x = await run({ cut, nap }); m = x.m; p = packings(x.l); e = judge(p); t.diagnostic(says(p)); } assert.deepEqual(kinds(m), [...(cut ? CUT : UNCUT)].sort(), 'the files made'); for (const k of kinds(m).filter((x) => x.endsWith('.br'))) assert.ok(unpack(m.files[k]).equals(unzip(m.files[k.replace('.br', '.gz')])), `the packed ${k} doesn't open to its plain one's text`);
    assert.ok(p.all.some((x) => x.q >= 10) && p.all.some((x) => x.q === 9), `the setting: levels ${p.all.map((x) => x.q).join(', ')}`); assert.deepEqual([...e], []); assert.match(m.said, /level 9/i, 'the job says that it used level 9');
  });
  for (const [what, nap] of [['slow', 200], ['middling', 60]]) test(`the check itself: on a ${what} machine a packing at 11 after the two minutes are over is found`, { timeout: 300000 }, async (t) => { const p = packings((await run({ cut: false, nap, plant: 'late60' })).l); t.diagnostic(says(p)); const e = judge(p); assert.ok(e.some((x) => /at the highest level, of/.test(x)), says(p)); });
  for (const n of [30, 50]) test(`the check itself: ${n} s of measuring at 11 beside the two minutes are found each time`, { timeout: 300000 }, async (t) => { for (let i = 0; i < TIMES; i += 1) { const p = packings((await run({ cut: true, nap: 200, plant: `own${n}` })).l); t.diagnostic(says(p)); assert.ok(judge(p).some((x) => /at the highest level, of/.test(x)), says(p)); } });
  test('the check itself: what is counted', () => {
    const ends = (...l) => packings([{ at: 0, by: 'a', begin: true }, { at: 10, by: 'b', start: 'b1', q: 11 }, ...l, { at: 200, by: 'a', exit: true }]).all[0].to; assert.equal(ends({ at: 130, by: 'a', gone: 'b' }), 130, 'stopped, and nothing packed after'); assert.equal(ends({ at: 131, by: 'a', start: 'a1', q: 9 }), 131); assert.equal(ends(), 200); assert.equal(ends({ at: 60, by: 'b', end: 'b1' }, { at: 130, by: 'a', gone: 'b' }), 60);
    const p = (...all) => judge({ whole: 200, all: all.map(([q, from, to, stopped = false]) => ({ q, from, to, stopped })) }).length; assert.equal(p([11, 10, 131, true], [9, 131, 140]), 0); assert.equal(p([11, 10, 120, true], [9, 120, 122], [11, 122, 133, true], [9, 133, 140]), 0, 'measuring stopped at 110 s, the last 10 used'); assert.equal(p([11, 10, 131, true], [11, 12, 131, true], [9, 131, 140]), 0, 'two side by side count once');
    assert.equal(p([11, 10, 80], [11, 80, 160]), 1); assert.equal(p([11, 10, 131, true], [11, 131, 156]), 1, 'one more after the time'); assert.equal(p([9, 10, 400]), 0); assert.equal(judge({ whole: 1210, all: [] }).length, 1, 'other work alone, over five minutes'); assert.equal(judge({ whole: 600, all: [] }).length, 0);
  });
});
