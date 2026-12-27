// S-037 AC6 and J1 on the phone: the list asked for packed, its head shown while the rest is still coming, and the plain
// one where a phone can't open it, or gives no head out of it. The grey stays till the records are in, as today: AC2 to
// AC4, where the newest steps lose theirs first, wait for S-038 (L-0234). Check author, from specs/S-037.md (frozen 2026-12-26),
// before any work exists. Red today because the page asks for no packed list.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, flat, PAGE, SD, ML, OWNER } from './s037-world.mjs';
import { make, pack, unzip, putUp } from './s037-set.mjs';

const light = { big: 0, onBig: 0 }; const long = { ...light, wide: 700, old: 420, recent: 60, per: 40 }; // `long`: a packed list over 200 KB, so with a head
const EARLY = /Newest steps checked, back to|Older steps are still being checked/; // S-038's words

describe('S-037, the page', { concurrency: 1 }, () => {
  // join-test: S-037/J1
  test('J1: the list comes packed, the rows stay greyed until the records are in, then the list stands whole; no word of the newest steps alone', async (t) => {
    const w = await world(t, { sample: light }); const go = w.hold('reads'); const s = await w.device.open(PAGE); await s.greyed(); await s.wait(9000); assert.doesNotMatch(await flat(s), EARLY); assert.equal((await s.look()).grey, true); go(); await s.listed(); assert.deepEqual(w.asks('list').map((a) => a.query.packed), ['1'], 'the list wasn\'t asked for packed');
  });
  test('AC6: a phone that can\'t open a packed file asks for the plain list and the plain records, and all goes as on another', async (t) => {
    const w = await world(t, { sample: light, opens: false }); const s = await w.device.open(PAGE); await s.listed(); assert.deepEqual(['list', 'reads'].map((p) => w.asks(p).map((a) => `${p} ${a.query.packed || 'plain'}`)), [['list plain'], ['reads plain']]);
  });
  test('AC6: a phone that can asks for both packed, once each, and for nothing more of the list; beside them only S-036\'s small file, once', async (t) => {
    const w = await world(t, { sample: light }); const s = await w.device.open(PAGE); await s.listed(); const all = w.line.asks.filter((a) => a.project === `${OWNER}/${SD}`); assert.deepEqual(all.filter((a) => a.part !== 'checks').map((a) => `${a.part} ${a.query.packed || 'plain'}`), ['list 1', 'reads 1']); assert.ok(all.filter((a) => a.part === 'checks').length <= 1, 'the small file was asked for more than once (S-036 AC5)');
  });
  for (const [how, x, next] of [['hands a packed list over only when it is all in', { whole: true }, 'plain'], ['hands it over in pieces, the start three pieces late, as the owner\'s iPhone does', {}, '1']]) test(`AC6: a phone that ${how}: ${next === 'plain' ? 'from then on the page asks for the plain list' : 'its head shows while the rest is coming, and the next list is asked for packed again'}`, async (t) => {
    const w = await world(t, { sample: long, ...x, how: (a) => (a.n === 1 && a.project.endsWith(SD) ? { stop: 'head', then: 'drip' } : null), before: async (y) => { putUp(y.gh, ML, await make(y.gh.p[ML].s)); } }); const s = await w.device.open(PAGE);
    if (next === '1') await s.until('the newest rows, the rest of the list still coming', (o) => o.ids.length > 0); else await s.wait(6000); assert.equal(w.asks('list')[0].done, null, 'the setting: the whole list was in'); assert.equal(w.asks('list')[0].query.packed, '1', 'the first list wasn\'t asked for packed'); w.line.go(); await s.until('the rows', (o) => o.ids.length > 0, 20000); await s.wait(2000); await s.page.close();
    const b = await w.device.open(`#/t/p/${ML}`); await b.until('the other project\'s rows', (o) => (o.project || '').endsWith(ML) && o.ids.length > 0, 15000); assert.deepEqual(w.line.asks.filter((a) => a.project.endsWith(ML) && a.part === 'list').map((a) => a.query.packed || 'plain'), [next]);
  });
  test('AC6: a packed list that won\'t open, its fingerprint right: the plain one is asked for, and the rows show', async (t) => {
    const w = await world(t, { sample: light, put: { damage: (s) => ({ change: s.files['list.br'] ? { 'list.br': s.files['list.br'].subarray(0, s.files['list.br'].length >> 1) } : {} }) } }); const s = await w.device.open(PAGE); await s.listed(20000); assert.deepEqual(w.asks('list').map((a) => a.query.packed || 'plain'), ['1', 'plain']);
  });
});
