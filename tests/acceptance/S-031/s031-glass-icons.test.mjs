// S-031 AC4's table, the icons: each in its disc on the map, the filter's icon with no filter and with one, the small arrow
// of the line and the fold's handle, at least 3:1; the filter's words 4.5:1. Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P } from './s031-lib.mjs';
import { sweep, places, looks, verdict } from './s031-ink.mjs';

const ICONS = { icons: { need: 3 }, filter: { need: 3, color: ['text-1'] }, footicons: { need: 3, color: ['text-1'] }, handle: { need: 3, color: ['text-1'] } };

test('S-031 AC4, s031-glass-icons', { concurrency: 2 }, async (t) => {
  const w = await world(t); const p = await phone(w); await Promise.all([false, true].map((dark) => t.test(`${dark ? 'dark' : 'light'}: every icon on the map's glass, at least 3:1`, async (u) => {
    const s = await p.at(P(SD), { dark }); await s.stripe(dark); const worst = {}; await sweep(s, places(w).filter((x) => /734|critic|stop/.test(x.id)), (where) => looks(s, ICONS, worst, { dark, where })); verdict(u, worst, ['icons', 'filter', 'footicons', 'handle'], 5);
    const on = {}; await s.pick('Only what was merged'); await s.stripe(dark); const y0 = await s.x(() => scrollY); for (let k = 0; k < 11; k += 1) { await s.to(Math.max(0, y0 - 20 * k)); await s.shown(); await looks(s, { filter: { need: 4.5, color: ['accent-text'] } }, on, { dark, where: 'a filter on' }); } verdict(u, on, ['filter'], 5); await s.page.close();
  }))); assert.deepEqual(p.errors, []);
});
