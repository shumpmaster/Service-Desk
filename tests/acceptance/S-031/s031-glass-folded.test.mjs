// S-031 AC4's table, the folded card: its number, phase and line in ink at 4.5:1; its small squares and its handle at 3:1,
// the squares on one solid strip. Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, EV, glassErrs, cardOf, veilOf } from './s031-lib.mjs';
import { looks, verdict } from './s031-ink.mjs';

test('S-031 AC4, s031-glass-folded', { concurrency: 2 }, async (t) => {
  const w = await world(t); const p = await phone(w); await Promise.all([false, true].map((dark) => t.test(`${dark ? 'dark' : 'light'}: the folded card's words, squares and handle, over ink, amber and red`, async (u) => {
    const s = await p.at(P(SD), { dark }); await s.stripe(dark); await s.go(EV('/pull request/717')); await s.stillMap(); const open = veilOf(await cardOf(s, dark), dark); await s.fold(); const slim = await cardOf(s, dark); const errs = glassErrs(slim, dark, 'folded'); const v = veilOf(slim, dark); if (!open || !v || Math.abs(open.color[3] - v.color[3]) > 0.005) errs.push(`folded, its veil is ${v && v.color[3]}; open it is ${open && open.color[3]}`); const worst = {}; const y0 = await s.x(() => scrollY);
    for (let k = 0; k < 14; k += 1) { await s.to(y0 - 20 * k); await s.shown(); await looks(s, { folded: { need: 4.5, color: ['text-1'] }, squares: { need: 3, color: ['text-2', 'text-2-on-field', 'accent-text', 'status-wait-tag', 'status-bad'] }, handle: { need: 3, color: ['text-1'] } }, worst, { dark, top: 0 }); }
    verdict(u, worst, ['folded', 'squares', 'handle'], 10); assert.deepEqual(errs, []); await s.page.close();
  }))); assert.deepEqual(p.errors, []);
});
