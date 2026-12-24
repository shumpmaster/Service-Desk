// S-032 AC1 and AC2, the sizes on the real Service-Desk: what the head adds to its list today, and the head of a list
// five times as long with ten old steps waiting. Check author, from specs/S-032.md (frozen 2026-12-24), before any work
// exists. Red today because no list has a head. It needs S018_CLONES.
import './s032-env.mjs';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { HEAD } from './s032-env.mjs';
import { make, stepsOf, rowsOf, round, newestOf, bytesToHead } from './s032-file.mjs';
import { real, fiveTimes } from './s032-samples.mjs';

const phase = (e) => (/^\d+\.\d+\./.test(String(e.number)) ? String(e.number).split('.')[0] : null); // on its phase's map
describe('S-032, the sizes', () => {
  let made = null; const list = () => { assert.ok(process.env.S018_CLONES, 'set S018_CLONES to the folder that holds the projects\' clones: without them this goes unseen (README.md)'); made ||= (async () => { const r = real(process.env.S018_CLONES); return make(r.sample, { pulls: r.pulls }); })(); return made; };
  test('AC1: Service-Desk\'s list is at most 94 KB larger, as sent, with its head than without', async (t) => {
    const m = await list(); assert.equal(m.code, 0, m.said.slice(-600)); assert.ok(m.head, `no head: ${m.said.slice(-400)}`); const plain = gzipSync(JSON.stringify(m.rest)).length; const more = m.bytes.length - plain; t.diagnostic(`${m.events.length} steps, ${(plain / 1000).toFixed(0)} KB without, ${(m.bytes.length / 1000).toFixed(0)} with; the head can be read after ${(bytesToHead(m.bytes) / 1000).toFixed(0)}`); assert.ok(more <= 94e3, `${more} bytes more`);
  });
  test('AC2: the list five times as long, ten old steps waiting: the head stays under 200 KB as sent, with all it must hold', async (t) => {
    const m = await list(); assert.ok(fs.existsSync(HEAD), `there is no function that makes the head (${HEAD}; README.md, "What the Builder provides")`); const big = fiveTimes(m.rest); const e = big.built.value.events; assert.ok(e.length > 35000, `the setting: ${e.length} steps`); const head = (await import(pathToFileURL(HEAD).href)).headOf(big); assert.ok(head, 'no head');
    const names = Object.fromEntries(['project', 'version', 'commit', 'made_at', 'run'].map((k) => [k, big[k]])); const n = gzipSync(JSON.stringify({ ...names, head })).length; t.diagnostic(`${e.length} steps: a head of ${(n / 1000).toFixed(0)} KB`); assert.ok(n <= 200e3, `${n} bytes`);
    const ids = new Set(stepsOf(head).map((x) => x.id)); const gone = (want) => want.filter((x) => !ids.has(x.id)).map((x) => x.number); const { rows, under } = rowsOf(e); assert.deepEqual(gone(newestOf(e, 300)), [], 'the newest 300'); const w = rows.filter((x) => x.waits_on_owner); assert.ok(w.length >= 10); for (const x of w) assert.deepEqual(gone(round(e, x.id, 10)), [], `round ${x.number}`); const inPhase = w.filter((x) => phase(x)); assert.ok(inPhase.length, 'the setting: none of them is on a map'); for (const x of inPhase) assert.deepEqual(gone(round(rows.filter((y) => phase(y) === phase(x)), x.id, 10)), [], `the marks round ${x.number} on its phase's map`); assert.deepEqual(gone([...under].filter(([id]) => ids.has(id)).flatMap(([, x]) => x)), [], 'folded steps');
  });
});
