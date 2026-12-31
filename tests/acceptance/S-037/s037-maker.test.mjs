// S-037 J1, AC5 and AC6 at the maker: a set is four files, the list and the records, each plain and packed; the packed
// list's head opens by itself; each packed file is opened again; and the sign that older steps are due to be left out.
// Check author, from specs/S-037.md (frozen 2026-12-26), before any work existed. J1 since S-038 (specs/S-038.md:128): version 3, and six files
// where the records are cut in two. This sample's are under 1.5 MB, so its set stays at four.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { keep, DAY, MADE, SD, OWNER } from './s037-lib.mjs';
import { make, kinds, unpack, unzip, pack, SET } from './s037-set.mjs';
import { make as cutMake, cutLimit, CUT } from '../S-038/s038-set.mjs';
import { serviceDesk, stopRecord, commitTo } from '../S-027/s027-projects.mjs';
import { longDesk } from '../S-032/s032-samples.mjs';

const SIGN = /Time to leave old steps out/; const ok = (m, l, why = 'the files made') => { assert.equal(m.code, 0, `${why}: the job ended with ${m.code}: ${m.said.slice(-600)}`); assert.deepEqual(kinds(m), [...l].sort(), why); };
const fit = (m, l = ['list', 'reads']) => { for (const p of l) assert.ok(unpack(m.files[`${p}.br`]).equals(unzip(m.files[`${p}.gz`])), `the packed ${p} doesn't open to its plain one's text`); };
let one = null; const good = () => (one ||= (async () => { const k = keep(); const o = { pulls: k.pulls }; const m = await make(k.sample, o); ok(m, SET); return { k, o, m }; })());
describe('S-037, the maker', { concurrency: 2 }, () => {
  // join-test: S-037/J1
  test('J1: a set is the list and the records, each plain and packed, of version 3 and one commit, and with the records cut in two the new ones as well; each packed one opens to its plain one, and each names the set it is of', async () => {
    const { k, o: how, m: whole } = await good(); const cut = await cutMake(k.sample, { ...how, limit: await cutLimit(k.sample, how) }); ok(cut, CUT, 'the records cut in two');
    for (const [m, parts] of [[whole, ['list', 'reads']], [cut, ['list', 'new', 'reads']]]) {
    fit(m, parts); for (const p of parts) { const o = m.open(p); assert.deepEqual([o.project, o.version, o.commit, o.made_at, o.run, o.part], [`${OWNER}/${SD}`, 3, m.commit, m.at, m.run, p], p); } assert.equal(m.version, 3, 'the version'); assert.equal(new Set(m.names.map((f) => f.match(/^\d+-[0-9a-f]{40}/)?.[0]).filter(Boolean)).size, 1, m.names.join(', ')); assert.doesNotMatch(m.said, /differ/i); assert.doesNotMatch(m.said, SIGN); }
  });
  for (const part of ['list', 'reads']) for (const [why, fault] of [['opens to another text', 'differs'], ['won\'t open', 'broken']]) test(`AC5: the packed ${part === 'reads' ? 'records' : 'list'} ${why}: that file alone is left out, and the job says so and goes on`, async () => {
    const { k, o } = await good(); const m = await make(k.sample, { ...o, fault, only: `"part":"${part}"` }); ok(m, SET.filter((x) => x !== `${part}.br`), why); assert.match(m.said, /packed[^\n]*differ|differ[^\n]*packed/i, m.said.slice(-600)); fit(m, ['list', 'reads'].filter((x) => x !== part));
  });
  test('AC5: two minutes is for all the packing together: once they are over, nothing more is packed at the highest level', async () => {
    const { k, o } = await good(); const m = await make(k.sample, { ...o, fault: 'slow' }); ok(m, SET); fit(m); const q = m.packed.map((x) => Number(x.split(' ')[0])).filter((x) => x >= 9); const i = q.indexOf(9); assert.ok(i >= 0, `levels ${q.join(', ')}`); assert.deepEqual(q.slice(i).filter((x) => x > 9), [], `levels ${q.join(', ')}`); assert.match(m.said, /level 9/i);
  });
  test('AC6 and J1: the packed list\'s head opens by itself: no more has to come than the head packed alone', async (t) => {
    const s = longDesk({ n: 1700 }); const m = await make(s); ok(m, SET); const b = m.files['list.br']; const text = unpack(b); const i = text.indexOf(10); assert.ok(i > 0, `no head in a list of ${b.length} bytes`); const line = text.subarray(0, i + 1); const got = (n) => { try { return zlib.brotliDecompressSync(b.subarray(0, n), { finishFlush: zlib.constants.BROTLI_OPERATION_FLUSH }).length; } catch { return 0; } };
    let lo = 0; let hi = b.length; while (hi - lo > 1) { const x = (lo + hi) >> 1; if (got(x) >= line.length) hi = x; else lo = x; } const alone = pack(line, 11).length; t.diagnostic(`a list of ${b.length} bytes, its head of ${line.length} in after ${hi}; alone ${alone}`); assert.ok(b.length >= 200e3, 'the setting'); assert.ok(hi <= alone * 1.03 + 100, `${hi} bytes, ${alone} alone`); /* after a finished block the next one's tables come first, so a few bytes more give no more text */ assert.equal(got(hi + 24), line.length, 'the head doesn\'t end a block');
  });
  for (const [what, o, due] of [['a packed list of about 900 KB', { wide: 1560 }, true], ['one of about 780', { wide: 1340 }, false]]) test(`AC6: ${what}: the job ${due ? 'says' : 'doesn\'t say'} "Time to leave old steps out"`, async () => {
    const s = longDesk({ n: 850, ...o }); const m = await make(s); assert.equal(m.code, 0); const n = (m.files['list.br'] || pack(unzip(m.files['list.gz']), 11)).length; assert.ok(due ? n > 860e3 && n < 960e3 : n > 700e3 && n < 840e3, `the setting: ${n} bytes`); if (due) { assert.match(m.said, SIGN); assert.match((await make(s, { against: m.dir })).said, SIGN, 'the weekly comparison'); } else { assert.ok(m.files['list.br'], 'no packed list'); assert.doesNotMatch(m.said, SIGN); }
  });
  for (const [mb, due] of [[6.8, true], [6.1, false]]) test(`AC6: records of about ${mb} MB: the job ${due ? 'says' : 'doesn\'t say'} it`, async () => {
    const f = {}; for (let i = 0; i < 8; i += 1) f[`research/Q-${700 + i}-memo.md`] = `# Heavy sample memo ${i}\n\nMilestone: M1\n\n${crypto.randomBytes(Math.round((mb * 1e6) / 8)).toString('base64').replace(/(.{100})/g, '$1\n')}\n`;
    const s = serviceDesk({ rows: 12 }); commitTo(s, f, MADE - 40 * DAY, 'Add eight long memos'); const m = await make(s); const n = (m.files['reads.br'] || pack(unzip(m.files['reads.gz']), 11)).length; assert.ok(n > (mb - 0.2) * 1e6 && n < (mb + 0.3) * 1e6, `the setting: ${n}`); ok(m, SET); if (due) assert.match(m.said, SIGN); else assert.doesNotMatch(m.said, SIGN); assert.doesNotMatch(m.said, /Time for the first piece/, 'S-033\'s sign, whose place this one takes');
  });
  test('AC5: the weekly comparison passes a true set, and finds any of its files changed', async () => {
    const { k, o, m } = await good(); const at = (x) => path.join(m.dir, m.names.find((n) => n.endsWith(`-${x.split('.')[0]}.json.${x.split('.')[1]}`))); const run = () => make(k.sample, { ...o, against: m.dir }); assert.equal((await run()).code, 0, 'a true set');
    const swap = async (x, b, why) => { const p = at(x); const was = fs.readFileSync(p); fs.writeFileSync(p, b); try { const r = await run(); assert.equal(r.code, 1, why); } finally { fs.writeFileSync(p, was); } }; const other = (x) => Buffer.from(unzip(m.files[`${x}.gz`]).toString().replace('sample', 'simple'));
    for (const x of ['list', 'reads']) { await swap(`${x}.br`, pack(other(x)), `the packed ${x}`); await swap(`${x}.gz`, zlib.gzipSync(other(x)), `the plain ${x}`); }
  });
  test('the stop record stops all four files', async () => { const { k, o } = await good(); assert.deepEqual(kinds(await make(k.sample, { ...o, stop: stopRecord({ stopped: [`${OWNER}/${SD}`] }) })), []); });
});
