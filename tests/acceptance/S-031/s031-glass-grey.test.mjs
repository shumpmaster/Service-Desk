// S-031 AC4's table, greyed: while the desk checks, every word on the map, open or folded, keeps 4.5:1 and every mark 3:1.
// Greying is by colour, never by making the map see-through. Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, EV, hues, rgb } from './s031-lib.mjs';
import { looks, verdict } from './s031-ink.mjs';

const ALL = ['lines', 'dots', 'ringed', 'icons', 'discs', 'arrow', 'edge', 'names', 'rings', 'points']; const but = (k) => ALL.filter((n) => n !== k);
const GREY = { names: { need: 4.5, color: ['text-2'] }, chip: { need: 4.5, color: ['text-2'] }, lines: { need: 3, but: but('lines'), color: ['text-2'] }, dots: { need: 3, but: but('dots'), color: ['text-2'] }, ringed: { need: 3, but: but('ringed'), color: ['status-wait-tag', 'status-bad'] }, arrow: { need: 3, but: but('arrow'), color: ['text-2'] }, icons: { need: 3, color: ['text-2'] }, nowgrey: { need: 3, but: but('nowgrey'), color: ['text-2'] } };

test('S-031 AC4, s031-glass-grey', { concurrency: 2 }, async (t) => {
  for (const dark of [false, true]) await t.test(`${dark ? 'dark' : 'light'}: the greyed map, open, at the plan and folded`, async (u) => {
    const w = await world(u); const p = await phone(w); const s = await p.at(P(SD), { dark }); await s.go(P(SD)); await s.ready(); await s.stillMap(); await s.x(() => { window.__now31 = [...window.__b.map().querySelectorAll('[data-n]')].filter((g) => [...g.querySelectorAll('circle')].some((c) => { const m = (getComputedStyle(c).fill.match(/[\d.]+/g) || []).map(Number); return m[2] > m[0] + 60 && window.__b.faint(c) > 0.9; })).map((g) => g.dataset.n)[0]; }); const free = await s.check(); await s.stripe(dark); const worst = {}; const y0 = await s.x(() => scrollY);
    const faint = await s.x(() => { const m = window.__b.map(); return m ? window.__b.faint(m) : 0; }); assert.ok(faint > 0.985, `the greyed map is drawn at ${Math.round(faint * 100)}%`);
    for (let k = 0; k < 11; k += 1) { await s.to(y0 - 20 * k); await s.shown(); await looks(s, GREY, worst, { dark, where: 'greyed' }); }
    await s.go(EV('/pull request/734')); await s.stillMap(); const y1 = await s.x(() => scrollY); for (let k = 0; k < 11; k += 1) { await s.to(y1 - 20 * k); await s.shown(); await looks(s, GREY, worst, { dark, where: 'greyed, further up' }); }
    const plan = {}; await s.ahead(); await looks(s, { names: { need: 4.5 }, lines: { need: 3, but: but('lines') }, rings: { need: 3, but: but('rings') } }, plan, { dark, where: 'the plan, greyed' });
    const hot = await s.x(() => [...window.__b.map().querySelectorAll('path,line,circle,text,tspan')].filter((e) => window.__b.there(e)).flatMap((e) => { const c = getComputedStyle(e); return [c.fill, ...(parseFloat(c.strokeWidth) > 0 ? [c.stroke] : [])].filter((x) => /^rgb/.test(x) && !/, 0(\.\d+)?\)$/.test(x)).map((x) => [e.tagName, x]); })); const errs = hot.filter(([, c]) => hues(rgb(c)) > 24).map(([n, c]) => `the plan's map, greyed, has a ${n} in ${c}`);
    await s.go(EV('/pull request/717')); await s.page.waitForTimeout(800); await s.fold(); const slim = {}; for (let k = 0; k < 11; k += 1) { await s.to((await s.x(() => scrollY)) - 20); await s.shown(); await looks(s, { folded: { need: 4.5, color: ['text-1'] }, handle: { need: 3 }, squares: { need: 3, color: ['text-2', 'text-2-on-field', 'accent-text', 'status-wait-tag', 'status-bad'] } }, slim, { dark, where: 'folded, greyed', top: 0 }); }
    await free(); verdict(u, worst, ['names', 'chip', 'lines', 'dots', 'ringed', 'arrow', 'icons', 'nowgrey'], 5); verdict(u, plan, ['names', 'lines']); verdict(u, slim, ['folded', 'squares', 'handle'], 5); assert.deepEqual([...new Set(errs)].slice(0, 8), []); assert.deepEqual(p.errors, []);
  });
});
