// S-027 AC11: the round button and a project's page opened with no step named both go to Now, whether or not anything
// waits. Check author, from the frozen spec, before any work exists. Red today because the page and the button both stop
// at what waits on the owner (the fault found on the owner's phone on 22 December 2026).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, PO, P } from './s027-world.mjs';

const atNow = (o) => o.atNow && !(o.waitsAt || []).length;
const where = (o) => `at the pointer: ${JSON.stringify((o.waitsAt || []).map((x) => `waiting card ${x}`).concat((o.at || []).map((x) => x.id)))}, Now's line at ${Math.round(o.nowY)} of 844, the pointer at ${o.pointerY}`;

describe('S-027 AC11', { concurrency: 4 }, () => {
  for (const [name, hash] of [['a fresh open of the address', P(SD)], ['a tap on the project from home', null]]) {
    test(`${name}, with nine steps waiting, puts Now at the pointer`, async (t) => {
      const w = await world(t, { speed: 20 }); const s = await (await w.phone()).open(hash || '#/t/');
      if (!hash) { await s.until('the project on home', (o) => /Service-Desk/.test(o.text) && o.badge); await s.page.locator('a[href*="#/t/p/"]:not(:has-text("Show on timeline"))').filter({ hasText: 'Service-Desk' }).last().tap(); }
      await s.listed(); const o = await s.settled();
      assert.ok(o.ids.length > 5 && Number(o.badge) >= 9, 'the sample waits and its list is drawn');
      assert.ok(atNow(o), where(o));
    });
  }
  test('the round button goes to Now from the top, the middle, the end and Now itself, on every tap, with nine steps waiting', async (t) => {
    const w = await world(t, { speed: 20 }); const s = await (await w.phone()).open(P(SD)); await s.listed(); await s.settled();
    const errs = [];
    for (const [from, y] of [['the top', 0], ['the middle', 0.5], ['the end', 1], ['Now', null]]) {
      if (y !== null) await s.page.evaluate((k) => window.scrollTo(0, k * document.documentElement.scrollHeight), y);
      for (let i = 1; i <= 3; i += 1) { await s.page.waitForTimeout(150); await s.page.locator('[data-k="tl-round-now"]').tap(); const o = await s.settled(); if (!atNow(o)) errs.push(`from ${from}, tap ${i}: ${where(o)}`); }
    }
    assert.deepEqual(errs, []);
  });
  test('the round button goes to Now with nothing waiting too', async (t) => {
    const w = await world(t, { speed: 20, quiet: true }); const s = await (await w.phone()).open(P(PO)); await s.listed(); await s.settled();
    await s.page.evaluate(() => window.scrollTo(0, 0)); await s.page.locator('[data-k="tl-round-now"]').tap();
    const o = await s.settled(); assert.ok(atNow(o), where(o));
    assert.equal(await s.page.locator('[data-k="tl-round-now"]').getAttribute('aria-label'), 'Go to now', 'its name to a screen reader');
  });
});
