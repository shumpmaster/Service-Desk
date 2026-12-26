// S-033 AC5, AC6 and J1, the maker: the packed records beside today's file, opened again and compared; level 9 when level
// 11 takes too long; the weekly comparison; and the sign that the first piece is due. Check author, from specs/S-033.md
// (frozen 2026-12-24), before any work exists. Red today because nothing is packed.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { make } from './s033d-make.mjs';
import { pack } from './s033d-packed.mjs';
import { serviceDesk, smallProject, commitTo, stopRecord, OWNER, SD, ML, NOW } from '../S-027/s027-projects.mjs';

const sample = () => serviceDesk({ rows: 12 }); const packs = (m) => m.levels.filter(([q]) => q >= 9);
const three = (m) => { assert.equal(m.code, 0, m.said.slice(-600)); assert.deepEqual(m.files.map((f) => f.replace(/^\d+-[0-9a-f]{40}-/, '')).sort(), ['list.json.br', 'list.json.gz', 'reads.json.br', 'reads.json.gz'], 'the files made'); assert.equal(new Set(m.files.map((f) => f.match(/^\d+-[0-9a-f]{40}/)[0])).size, 1, 'one version and commit in their names'); };
const two = (m, why) => { assert.equal(m.code, 0, `${why}: the job ended with ${m.code}: ${m.said.slice(-600)}`); assert.deepEqual(m.files.map((f) => f.replace(/^\d+-[0-9a-f]{40}-/, '')).sort(), ['list.json.gz', 'reads.json.gz'], why); };
// S-037 (J1, AC6): the list has a packed form too, and the sign is "Time to leave old steps out", past 6.5 MB of old
// records. The long memos here come in one day, so more than 1.5 MB is new and nothing is cut: one file holds them all.
const SIGN = /Time to leave old steps out/;
describe('S-033, the maker', { concurrency: 3 }, () => {
  // join-test: S-033/J1
  test('J1: a set is its two files and a packed form of each: the packed records open to the very text of today\'s, at level 11 and the largest standard window; nothing says anything is wrong', async () => {
    const m = await make(sample()); three(m); assert.ok(zlib.brotliDecompressSync(m.br).equals(zlib.gunzipSync(m.gz)), 'not the text of today\'s file'); assert.deepEqual([...new Set(packs(m).map(String))], ['11,24'], 'level and window'); assert.doesNotMatch(m.said, SIGN); assert.doesNotMatch(m.said, /level 9/i); assert.doesNotMatch(m.said, /differ/i);
  });
  for (const [why, fault] of [['it opens to another text', 'differs'], ['it won\'t open', 'broken']]) test(`${why}: today's two files alone are put up, the job goes on, and it says that the packed file differs`, async () => {
    const m = await make(sample(), { fault }); assert.ok(packs(m).length, 'nothing was packed'); two(m, why); assert.match(m.said, /packed[^\n]*differ|differ[^\n]*packed/i, `it says nothing of it: ${m.said.slice(-600)}`);
  });
  test('level 11 takes over 2 minutes: level 9 is used, and it says so', async () => {
    const m = await make(sample(), { fault: 'slow' }); assert.ok(packs(m).length || m.br, 'nothing was packed'); three(m); const t = zlib.gunzipSync(m.gz); assert.ok(zlib.brotliDecompressSync(m.br).equals(t), 'not the text of today\'s file'); assert.ok(packs(m).map(String).includes('9,24'), 'level and window'); assert.ok(Math.abs(m.br.length / pack(t, 9).length - 1) < 0.02, 'not level 9\'s file'); assert.match(m.said, /level 9/i, `it says nothing of it: ${m.said.slice(-600)}`);
  });
  test('the stop record stops the packed file too', async () => { const s = sample(); three(await make(s)); assert.deepEqual((await make(s, { stop: stopRecord({ stopped: [`${OWNER}/${SD}`] }) })).files, []); });
  test('the weekly comparison: a true set passes, with and without its packed file; one that opens to another text, or won\'t open, is found', async () => {
    const s = sample(); const m = await make(s); three(m); const br = path.join(m.dir, m.files.find((f) => f.endsWith('reads.json.br'))); const against = async () => { const r = await make(s, { against: m.dir }); return r.code; }; assert.equal(await against(), 0, 'a true set');
    const t = zlib.gunzipSync(m.gz).toString(); fs.writeFileSync(br, pack(t.replace('sample', 'simple'))); assert.equal(await against(), 1, 'the packed file opens to another text'); fs.writeFileSync(br, m.br.subarray(0, m.br.length >> 1)); assert.equal(await against(), 1, 'the packed file won\'t open'); fs.rmSync(br); assert.equal(await against(), 0, 'a set with no packed file');
  });
  // AC6: the packed records past the sign's size, of text that can't be packed smaller than three quarters.
  const big = (name, mb) => { const s = name === SD ? sample() : smallProject(name); const n = 8; const files = {}; for (let i = 0; i < n; i += 1) files[`research/Q-${700 + i}-memo.md`] = `# Sample memo ${700 + i}\n\nMilestone: M1\n\n${crypto.randomBytes(Math.round((mb * 1e6) / n)).toString('base64').replace(/(.{100})/g, '$1\n')}\n`; commitTo(s, files, NOW - 4e6, 'Add eight long memos'); return s; };
  for (const [name, mb, due] of [[SD, 6.9, true], [SD, 6, false], [ML, 6, false]]) test(`AC6: ${name}'s packed records at about ${mb} MB: the job ${due ? 'says' : 'doesn\'t say'} "Time to leave old steps out"${due ? ', and so does the weekly comparison' : ''}`, async () => {
    const s = big(name, mb); const m = await make(s); three(m); assert.ok(m.br.length > mb * 1e6 && m.br.length < (mb + 0.35) * 1e6, `the setting: ${(m.br.length / 1e6).toFixed(2)} MB`); if (due) { assert.match(m.said, SIGN); assert.match((await make(s, { against: m.dir })).said, SIGN, 'the weekly comparison'); } else assert.doesNotMatch(m.said, SIGN);
  });
});
