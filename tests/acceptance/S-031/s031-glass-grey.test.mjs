// S-031 AC4's table, greyed: while the desk checks, every word on the map, open or folded, keeps 4.5:1 and every mark 3:1.
// Greying is by colour, never by making the map see-through;
// but the ring round the read step's dot stays blue (S-049 AC3). Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, EV, hues, rgb } from './s031-lib.mjs';
import { looks, verdict, wait } from './s031-ink.mjs';

const ALL = ['lines', 'ahead', 'dots', 'ringed', 'icons', 'discs', 'arrow', 'ring', 'edge', 'names', 'rings', 'points', 'gates', 'win']; const but = (k) => ALL.filter((n) => n !== k);
const GREY = { names: { need: 4.5, color: ['text-2'] }, chip: { need: 4.5, color: ['text-2'] }, lines: { need: 3, but: but('lines'), color: ['text-2'] }, dots: { need: 3, but: but('dots'), color: ['text-2'] }, ringed: { need: 3, but: but('ringed'), color: ['status-wait-tag', 'status-bad'] }, ring: { need: 3, but: but('ring'), color: ['accent-text'] }, icons: { need: 3, color: ['text-2'] }, nowgrey: { need: 3, but: but('nowgrey'), color: ['text-2'] } };

test('S-031 AC4, s031-glass-grey', { concurrency: 1 /* making a case's desk stops this process, which answers the other's reads */ }, async (t) => {
  for (const dark of [false, true]) await t.test(`${dark ? 'dark' : 'light'}: the greyed map, open, at the plan and folded`, async (u) => {
    const w = await world(u); const p = await phone(w); const s = await p.at(P(SD), { dark }); await s.stripe(dark); const worst = {}; const plan = {}; const slim = {}; const errs = [];
    // The page ends a read after 30 s and then says "Can't read since…", with the lanes' colours back. So each part has a check
    // of its own, and the page's clock runs at a tenth while it is looked at: some seconds of the 30, however slow the machine.
    let n = 0; const part = async (where, go, look) => { await go(); await s.stillMap(); n += 1; const free = await s.check(n); await s.pace(0.1); await look(); const o = await s.x(() => ({ grey: document.querySelector('[data-k="tl-page"]').innerText.match(/Can.t read since[^.]*/), line: (window.__b.line_() || {}).t })); if (o.grey) errs.push(`the setting, ${where}: the read ended while it was looked at: "${o.line}"`); await free(); };
    const lanes = (where) => async () => { const y0 = await s.x(() => scrollY); await wait(s); const faint = await s.x(() => { const m = window.__b.map(); return m ? window.__b.faint(m) : 0; }); if (faint <= 0.985) errs.push(`${where}, the map is drawn at ${Math.round(faint * 100)}%`); for (let k = 0; k < 11; k += 1) { await s.to(y0 - 20 * k); await s.shown(); await wait(s); await looks(s, GREY, worst, { dark, where }); } };
    await part('at Now', async () => { await s.ahead(); await s.go(P(SD)); await s.ready(); await s.stillMap(); await wait(s); }, lanes('greyed'));
    await part('further up', () => s.go(EV('/pull request/734')), lanes('greyed, further up'));
    // The plan from its end up to Now: its map moves along with the pointer, and at its end the line of what is done is off the screen.
    await part('at the plan', () => s.ahead(), async () => { let y = await s.x(() => scrollY); for (let k = 0; k < 14; k += 1) { if (!(await s.map('plan'))) break; await looks(s, { names: { need: 4.5 }, lines: { need: 3, but: but('lines') }, rings: { need: 3, but: but('rings') } }, plan, { dark, where: 'the plan, greyed' });
      const hot = await s.x(() => [...window.__b.map().querySelectorAll('path,line,circle,text,tspan')].filter((e) => window.__b.there(e)).flatMap((e) => { const c = getComputedStyle(e); return [c.fill, ...(parseFloat(c.strokeWidth) > 0 ? [c.stroke] : [])].filter((x) => /^rgb/.test(x) && !/, 0(\.\d+)?\)$/.test(x)).map((x) => [e.tagName, x]); })); errs.push(...hot.filter(([, c]) => hues(rgb(c)) > 24).map(([e, c]) => `the plan's map, greyed, has a ${e} in ${c}`)); y -= 40; await s.to(y); await s.shown(); } });
    await part('folded', async () => { await s.go(EV('/pull request/717')); await s.stillMap(); await s.fold(); await s.fold(); /* the desk has drawn its slim card once */ }, async () => { await s.fold(); for (let k = 0; k < 11; k += 1) { await s.to((await s.x(() => scrollY)) - 20); await s.shown(); await looks(s, { folded: { need: 4.5, color: ['text-1'] }, handle: { need: 3 }, squares: { need: 3, color: ['text-2', 'text-2-on-field', 'accent-text', 'status-wait-tag', 'status-bad'] } }, slim, { dark, where: 'folded, greyed', top: 0 }); } });
    verdict(u, worst, ['names', 'chip', 'lines', 'dots', 'ringed', 'ring', 'icons', 'nowgrey'], 3); verdict(u, plan, ['names', 'lines', 'rings'], 2); verdict(u, slim, ['folded', 'squares', 'handle'], 5); assert.deepEqual([...new Set(errs)].slice(0, 8), []); assert.deepEqual(p.errors, []);
  });
});
