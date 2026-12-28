// S-031 AC4's table, the marks on the lanes: lanes, curves, main, dots, the rings of what waits or failed, Now's mark, the
// read step's blue ring (S-049; an arrow before it) and the chosen milestone's dashed edge keep 3:1 against what lies next to them, on the card, on each blue
// tint and on both, while ink, amber and red pass behind the glass; and each is in its colour of the table. Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, EV, token, rgb, far } from './s031-lib.mjs';
import { sweep, places, looks, verdict, wait } from './s031-ink.mjs';

const ALL = ['lines', 'ahead', 'dots', 'ringed', 'now', 'icons', 'discs', 'arrow', 'ring', 'edge', 'names', 'rings', 'points', 'gates', 'win'];
const but = (k) => ALL.filter((n) => n !== k);
const KINDS = { lines: { need: 3, but: but('lines'), color: ['text-2'] }, dots: { need: 3, but: but('dots'), color: ['text-2-on-field', 'ink-dot'] }, ringed: { need: 3, but: but('ringed'), color: ['status-wait-tag', 'status-bad'] }, now: { need: 3, but: but('now'), color: ['accent-text'] }, ring: { need: 3, but: but('ring'), color: ['accent-text'] }, edge: { need: 3, but: but('edge'), color: ['accent-text'] } };

test('S-031 AC4, s031-glass-lanes', { concurrency: 2 }, async (t) => {
  const w = await world(t); const p = await phone(w); await Promise.all([false, true].map((dark) => t.test(`${dark ? 'dark' : 'light'}: every line, dot, ring, Now's mark, the read step's ring and the dashed edge, at least 3:1`, async (u) => {
    const s = await p.at(P(SD), { dark }); await s.stripe(dark); const worst = {}; const rings = new Set(); const errs = [];
    await sweep(s, places(w), async (where, k) => {
      await wait(s); await looks(s, KINDS, worst, { dark, where }); if (k) return;
      // The ring: 1.5 px, the dot's own fill as it was.
      for (const m of await s.x(() => [...window.__b.map().querySelectorAll('[data-n]')].flatMap((g) => [...g.querySelectorAll('circle')].filter(window.__b.there).map((c) => { const q = getComputedStyle(c); const ring = q.stroke !== 'none' ? q : [...g.querySelectorAll('circle')].filter((o) => o !== c && window.__b.there(o)).map((o) => getComputedStyle(o)).find((o) => o.fill === 'none' && o.stroke !== 'none') || q; /* on the dot, or a circle of its own */ return { n: g.dataset.n, fill: q.fill, stroke: ring.stroke, w: parseFloat(ring.strokeWidth) * (c.getScreenCTM().a || 1), small: c.getBoundingClientRect().width <= 14 }; })))) { if (!m.small || !/^rgb/.test(m.fill)) continue; const wait = far(rgb(m.fill), token('status-wait-dot', dark)) <= 2; const bad = far(rgb(m.fill), token('status-bad-dot', dark)) <= 2; if (!wait && !bad) continue; rings.add(wait ? 'wait' : 'bad'); if (!/^rgb/.test(m.stroke) || far(rgb(m.stroke), token(wait ? 'status-wait-tag' : 'status-bad', dark)) > 2 || Math.abs(m.w - 1.5) > 0.1) errs.push(`${wait ? 'an amber' : 'a red'} dot, ${m.n}, has the ring ${m.stroke} at ${m.w.toFixed(1)} px`); }
    });
    await s.go(P(SD)); await s.ready(); await s.stillMap(); for (let k = 0; k < 4; k += 1) { await wait(s); await looks(s, KINDS, worst, { dark, where: 'at Now' }); await s.to((await s.x(() => scrollY)) - 20); await s.shown(); }
    // The upper lanes, behind the buttons, are seen whole while those are away.
    await s.go(EV('/pull request/734')); await s.stillMap(); const back = await s.leave(40); await s.page.waitForTimeout(700); await looks(s, KINDS, worst, { dark, where: 'with the buttons away', top: 0 }); await back();
    assert.deepEqual([...new Set(errs)].slice(0, 8), []); if (!rings.has('wait') || !rings.has('bad')) assert.fail(`the setting: only ${[...rings].join()} dots were on the map`); verdict(u, worst, Object.keys(KINDS)); await s.page.close();
  }))); assert.deepEqual(p.errors, []);
});
