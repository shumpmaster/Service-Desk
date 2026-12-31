// S-038, S-037 AC5: all a set's packing at the highest level, to measure the new records or to send a file, shares two minutes and is stopped
// by them; what was measured is the file that goes out; and what the job and the weekly comparison say where that changed something.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { READY_VERSION, readyFile } from '../../src/lib/ready.js';
import { cutAt, cutToFit } from '../../src/tools/ready-cut.mjs';
import { against, cutAsThere, makeSet, packSet, tooHeavy } from '../../src/tools/ready-list.mjs';
import { packSetTexts, packings } from '../../src/tools/ready-pack.mjs';
import { FIXED_AT, fixedPulls, makeRepo } from './ready-records.mjs';
import { SD } from './helpers.mjs';

const dir = mkdtempSync(join(tmpdir(), 'packing-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const repo = join(dir, 'repo'); mkdirSync(repo); const git = makeRepo(repo);
const set = makeSet({ project: SD, dir: repo, commit: git(['rev-parse', 'main']).trim(), pulls: fixedPulls(SD, git), at: FIXED_AT, run: '7' });
const MOST = 110;
/** A packer whose files are so large: 100 bytes at 11 and 120 at 9 for the new records, more for any other; `takes` seconds at 11, stopped at its limit. */
const packer = (takes) => {
  const calls = [];
  const pack = (text, level, limit) => {
    const fresh = Buffer.from(text).includes('"part":"new"'); calls.push({ level, fresh, limit });
    if (level === 11 && takes * 1000 > limit) return { bytes: null, seconds: limit / 1000, late: true };
    return { bytes: Buffer.alloc((level === 11 ? 100 : 120) * (fresh ? 1 : 9)), seconds: level === 11 ? takes : 1, late: false };
  };
  return { calls, packs: packings(pack) };
};
const days = (c) => (Math.floor(set.whole.now / 864e5) * 864e5 - Date.parse(c.fresh.from)) / 864e5;

test('S-037 AC5, S-038: what was packed to measure the new records counts in the two minutes, and is the file that is sent', () => {
  const { calls, packs } = packer(50); const c = cutToFit(set.whole, MOST, packs); assert.equal(days(c), 14);
  assert.equal(calls.filter((x) => x.level === 11).length, 1, 'the new records, and not the whole, which the quick one decides'); assert.equal(packs.seconds, 52);
  const text = Buffer.from(JSON.stringify(c.fresh)); const out = packSetTexts({ list: Buffer.from('the list'), new: text, reads: Buffer.from('the old records') }, 0, packs);
  assert.equal(calls.filter((x) => x.fresh && x.level === 11).length, 1, 'packed once'); assert.deepEqual([out.new.level, out.list.level, out.reads.level], [11, 11, 9]);
  assert.equal(calls.filter((x) => x.level === 11).at(-1).limit, 18_000, 'the last has what the measuring and the list left'); assert.equal(out.seconds, 121, 'and the job counts it all');
});

test('S-037 AC5, S-038: once the two minutes are over nothing is packed at the highest level; the quick size decides then, as that file is the one that is sent', () => {
  const { calls, packs } = packer(500); assert.equal(cutToFit(set.whole, MOST, packs), null, '120 bytes at the quick level, over 110'); assert.equal(packs.stopped, true);
  packSetTexts({ list: Buffer.from('the list'), reads: Buffer.from('the records') }, 0, packs); assert.equal(calls.filter((x) => x.level === 11).length, 1, 'the one that was stopped'); assert.equal(calls.find((x) => x.level === 11).limit, 119_000 - (calls.findIndex((x) => x.level === 11) - 1) * 1000, 'stopped by what is left');
});

test('S-037 AC5: records whose gzip already fits aren\'t packed at all to find that they do', () => {
  const { calls, packs } = packer(1); assert.equal(cutToFit(set.whole, gzipSync(JSON.stringify(set.whole.reads)).length, packs), null); assert.deepEqual(calls, []);
});

test('S-037 AC2, S-038: a packed file over what the new records were cut to fit is said', () => {
  assert.equal(tooHeavy('a/b', 1_500_000, 1_500_000), null); assert.equal(tooHeavy('a/b', undefined, 1), null); assert.match(tooHeavy('a/b', 1_500_001, 1_500_000), /new records of a\/b are 1501 KB, over the 1500 KB/);
});

test('S-027 AC9, S-038: the weekly comparison holds a set cut at fewer days, by a clock, against the same cut; a real difference is still one', async () => {
  const cut = (n) => { const c = cutAt(set.whole, n); return { ...set, reads: c.old, fresh: c.fresh, share: c.share }; };
  const at = async (s, name, change = (x) => x) => { const d = join(dir, name); mkdirSync(d); const f = await packSet(s); for (const p of ['list', 'new', 'reads']) writeFileSync(join(d, readyFile(READY_VERSION, set.commit, p)), p === 'new' ? gzipSync(JSON.stringify(change(JSON.parse(JSON.stringify(f.new.value))))) : f[p].bytes); return d; };
  const mine = cut(14); const said = []; const five = await at(cut(5), 'five');
  const as = cutAsThere(mine, five, false, (x) => said.push(x)); assert.deepEqual(against(as, five), []); assert.match(said.join(), /5 days, and 14 .* compared at 5/); assert.ok(against(mine, five).length > 0, 'the setting: the two cuts differ');
  const bad = await at(cut(5), 'bad', (x) => ({ ...x, marks: 'AAAA' })); assert.deepEqual(against(cutAsThere(mine, bad, false), bad), ['new: marks']);
  const more = await at(mine, 'more');
  assert.ok(against(cutAsThere(cut(5), more, false), more).length > 0, 'more days than the limit gives are no clock\'s'); assert.deepEqual(against(cutAsThere(cut(5), more, true), more), [], 'unless this comparison\'s own clock ran out');
  assert.equal(cutAsThere(mine, more, false), mine);
});
