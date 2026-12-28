// How S-030's checks wait for a map to stand still (`standing` and `stillMap`, s030-lib.mjs): a slow machine's few looks are no
// fault of the map's, the plan's map is moved on from only where a check asks for that, and a map that keeps changing is never
// taken for a still one. First on looks made up, on a clock of their own; then on the real page. Check author, 28 December 2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standing, world, phone, P, SD } from './s030-lib.mjs';

// `at(n)`: the n-th look. Each takes `cost` ms. Gives what came of it, and how many looks it took.
const run = async (at, cost = 20) => { let t = 0; let n = 0; const o = await standing({ now: () => t, wait: async () => { t += 100; }, look: async () => { t += typeof cost === 'function' ? cost(n) : cost; const x = at(n); n += 1; return { slides: 0, plan: false, m: x.key ? { is: x.key } : null, key: null, ...x }; } }).then((m) => ({ m }), (e) => ({ e: e.message })); return { ...o, n, t }; };
const still = (k) => ({ key: k });

test('looks made up: when the wait ends, and how', async (t) => {
  await t.test('a map that stands still is given after five equal looks, also where each look takes 30 seconds, or one of them 70', async () => {
    let r = await run(() => still('a')); assert.deepEqual([r.m, r.n], [{ is: 'a' }, 5]); r = await run((n) => still(n ? 'b' : 'a'), 3e4); assert.deepEqual([r.m, r.n], [{ is: 'b' }, 6]); r = await run((n) => still(n ? 'b' : 'a'), (n) => (n === 3 ? 7e4 : 2800)); assert.deepEqual([r.m, r.n], [{ is: 'b' }, 6]);
  });
  await t.test('a map that keeps changing is never still, on a fast machine or a slow one: at every look, at every fifth, by turns, sliding, or gone in between', async () => {
    const kinds = { 'every look': (n) => still(`${n}`), 'every fourth look': (n) => still(`${Math.floor(n / 4)}`), 'by turns': (n) => still(n % 2 ? 'a' : 'b'), sliding: () => ({ ...still('a'), slides: 1 }), 'gone in between': (n) => (n % 3 ? still(`${n}`) : {}) };
    for (const [name, at] of Object.entries(kinds)) for (const cost of [1, 3000]) { const r = await run(at, cost); assert.match(r.e || `given: ${JSON.stringify(r.m)}`, /never stood still/, `${name}, ${cost} ms a look`); assert.ok(r.n >= 40 && r.t >= 15000, `${name}: gave up after ${r.n} looks and ${r.t} ms`); }
  });
  await t.test('where the plan\'s map shows it moves on after five looks; seen for a moment only, on the way, it doesn\'t', async () => {
    let r = await run(() => ({ plan: true })); assert.deepEqual([r.m, r.n], [null, 5]); r = await run((n) => (n < 3 ? { plan: true } : still('a'))); assert.deepEqual([r.m, r.n], [{ is: 'a' }, 8]); r = await run(() => ({})); assert.ok(r.m === null && r.n >= 40, 'no map at all: null, once the time is over');
  });
});
test('the real page: its map still; at the page\'s end the plan\'s; and one made to move without an end is never still', { timeout: 300000 }, async (t) => {
  const w = await world(t); const p = await phone(w); const s = await p.open(P(SD)); await s.listed(60000); const map = s.map; let looks = 0; s.map = (...a) => { looks += 1; return map(...a); };
  assert.ok((await s.stillMap()).names.length, 'the setting: a map with names');
  await s.x(() => { let n = 0; window.__plant = setInterval(() => { n += 1; for (const e of document.querySelectorAll('[data-k="tl-branch-map"] text')) e.style.transform = `translateX(${n % 40}px)`; }, 50); }); await assert.rejects(s.stillMap(), /never stood still/); await s.x(() => { clearInterval(window.__plant); for (const e of document.querySelectorAll('[data-k="tl-branch-map"] text')) e.style.transform = ''; }); assert.ok(await s.stillMap(), 'the plant gone, it stands still again');
  for (let i = 0; i < 40 && !(await map('plan')); i += 1) { await s.x(() => window.scrollTo({ top: 1e7, behavior: 'instant' })); await s.page.waitForTimeout(200); } assert.ok(await map('plan'), 'the setting: the page never came to the plan\'s map'); looks = 0; assert.equal(await s.stillMap({ orPlan: true }), null); assert.ok(looks < 20, `the plan's map: ${looks} looks`); looks = 0; assert.equal(await s.stillMap(), null); assert.ok(looks >= 40, `unasked, it moved on from the plan's map after ${looks} looks`); await s.page.close();
});
