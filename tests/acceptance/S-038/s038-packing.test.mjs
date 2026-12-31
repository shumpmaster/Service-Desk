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
const LAG = 60; // seconds of the maker's clock, a second and a half of ours: to stop what is running and to start the next. Each packing at 11 that is let run on the slow machine takes over 200.
let one = null; const sample = () => (one ||= (async () => { const k = keep(); const o = { pulls: k.pulls }; return { k, o, limit: await cutLimit(k.sample, o) }; })());
async function run({ cut, nap, plant = process.env.S038_PACK_PLANT || '' }) {
  const { k, o, limit } = await sample(); const log = path.join(fs.mkdtempSync(path.join(scratch(), 'pack-')), 'log'); fs.writeFileSync(log, '');
  const m = await make(k.sample, { ...o, limit: cut ? limit : null, env: { NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${SHIM}`.trim(), S038_PACK_LOG: log, S038_PACK_NAP: String(nap), S038_PACK_PLANT: plant } }); assert.equal(m.code, 0, `the job ended with ${m.code}: ${m.said.slice(-600)}`); return { m, l: fs.readFileSync(log, 'utf8').trim().split('\n').map((x) => JSON.parse(x)) };
}
// Every packing: { q, from, to }, in seconds from the job's beginning. One that was stopped wrote no end: it is taken to last until something is
// packed at a lower level, or the job is over.
function packings(l) { const t0 = l[0].at; const over = l.filter((x) => x.exit && x.by === l[0].by).at(-1).at; const done = new Map(l.filter((x) => x.end).map((x) => [x.end, x.at])); return { whole: over - t0, all: l.flatMap((x, i) => (x.start ? [{ q: x.q, in: x.in, stopped: !done.has(x.start), from: x.at - t0, to: (done.get(x.start) ?? l.slice(i + 1).find((y) => y.start && y.q < 10)?.at ?? over) - t0 }] : [])) }; }
const used = (high, until) => { let sum = 0; let end = -1; for (const x of high) { const a = Math.max(x.from, end); const b = Math.min(x.to, until); if (b > a) sum += b - a; end = Math.max(end, b); } return sum; }; // two at once count once
function judge({ whole, all }) { const high = all.filter((x) => x.q >= 10).sort((a, b) => a.from - b.from); const e = []; const s = Math.round(used(high, Infinity)); if (s > TWO + LAG) e.push(`${s} s at the highest level, of ${TWO}`); for (const x of high) { const u = Math.round(used(high, x.from)); if (u > TWO + 5 || (u > TWO - 15 && high.some((y) => y.stopped && y.from < x.from))) e.push(`one more begun at level ${x.q} after ${u} s`); } if (whole > FIVE) e.push(`the whole job took ${Math.round(whole)} s, of ${FIVE}`); return e; }
const says = ({ whole, all }) => `${all.map((x) => `${x.q}${x.in ? ` (${Math.round(x.in / 1000)} KB)` : ''} at ${Math.round(x.from)}-${Math.round(x.to)}${x.stopped ? ', stopped' : ''}`).join('; ')}; the job ${Math.round(whole)} s`;

describe('S-038, the maker\'s two minutes of packing', { concurrency: 1 }, () => {
  for (const cut of [false, true]) for (const [what, nap] of [['slow', 200], ['middling', 60]]) test(`AC5 (S-037), S-027 AC9: a ${what} machine, the records ${cut ? 'cut in two' : 'whole'}: everything packed at the highest level, to measure or to keep, takes two minutes in all; nothing begins or goes on at it after; the job ends within five`, { timeout: 300000 }, async (t) => {
    const { m, l } = await run({ cut, nap }); const p = packings(l); t.diagnostic(says(p)); assert.deepEqual(kinds(m), [...(cut ? CUT : UNCUT)].sort(), 'the files made'); for (const k of kinds(m).filter((x) => x.endsWith('.br'))) assert.ok(unpack(m.files[k]).equals(unzip(m.files[k.replace('.br', '.gz')])), `the packed ${k} doesn't open to its plain one's text`);
    assert.ok(p.all.some((x) => x.q >= 10) && p.all.some((x) => x.q === 9), `the setting: levels ${p.all.map((x) => x.q).join(', ')}`); assert.deepEqual(judge(p), []); assert.match(m.said, /level 9/i, 'the job says that it used level 9');
  });
  for (const [what, nap] of [['slow', 200], ['middling', 60]]) test(`the check itself: on a ${what} machine a packing at 11 after the two minutes are over is found`, { timeout: 300000 }, async (t) => { const p = packings((await run({ cut: false, nap, plant: 'late' })).l); t.diagnostic(says(p)); const e = judge(p); assert.ok(e.some((x) => /one more begun/.test(x)), e.join('; ')); });
  test('the check itself: a last short packing at 11, begun once another was stopped, is found, and two that run side by side count once', () => {
    const p = (all) => judge({ whole: 200, all: all.map(([q, from, to, stopped = false]) => ({ q, from, to, stopped })) }); assert.deepEqual(p([[11, 10, 131, true], [9, 131, 140]]), []); assert.deepEqual(p([[11, 10, 131, true], [11, 12, 131, true], [9, 131, 140]]), []); assert.equal(p([[11, 10, 131, true], [11, 131, 141]]).length, 1); assert.equal(p([[11, 10, 80], [11, 80, 150], [11, 150, 160]]).length, 1); assert.equal(p([[11, 10, 200]]).length, 1);
  });
});
