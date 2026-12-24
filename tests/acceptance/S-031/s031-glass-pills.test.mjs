// S-031 AC4's table, the top row: over a lane, a name, an amber dot and a dark one, and over both blue tints, the pills'
// words keep 4.5:1 and their icons, and the bell, 3:1. The second veil under them is 80 to 85% of the card's colour, as
// tall as the row, and goes and comes with the buttons. Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, EV, cardOf, topVeilOf, TOPVEIL, hues, rgb, meet } from './s031-lib.mjs';
import { looks, verdict } from './s031-ink.mjs';

const PILLS = { pillwords: { need: 4.5 }, pillicons: { need: 3 } };

test('S-031 AC4, s031-glass-pills', { concurrency: 2 }, async (t) => {
  const w = await world(t); const p = await phone(w); await Promise.all([false, true].map((dark) => t.test(`${dark ? 'dark' : 'light'}: the pills and the bell, with the map's upper lanes behind them`, async (u) => {
    const s = await p.at(P(SD), { dark }); await s.stripe(dark); const worst = {}; const under = { line: 0, name: 0, amber: 0, plain: 0, window: 0, milestone: 0 }; const errs = [];
    const clip = { x: 0, y: 0, width: 390, height: 60 }; const behind = async () => { const o = await s.map(); if (!o) return; const st = await s.buttons(); const tops = ['the project pill', 'the phase pill', 'the bell'].map((n) => st[n] && st[n].box).filter(Boolean); const on = (x, y) => tops.some((b) => o.at.x + x > b.x && o.at.x + x < b.r && o.at.y + y > b.y && o.at.y + y < b.b); for (const k of o.marks) if (on(k.x, k.y)) under[hues(rgb(k.fill)) > 40 ? 'amber' : 'plain'] += 1; if (o.lines.some((l) => l.pts.some(([x, y]) => on(x, y)))) under.line += 1; if (o.names.some((n) => n.seen && tops.some((b) => meet({ x: o.at.x + n.box.x, r: o.at.x + n.box.r, y: o.at.y + n.box.y, b: o.at.y + n.box.b }, b)))) under.name += 1; for (const [k, r] of await s.x(() => [...window.__b.map().querySelectorAll('rect')].filter((e) => window.__b.there(e) && window.__b.faint(e) > 0.03).map((e) => { const c = getComputedStyle(e); return [c.strokeDasharray !== 'none' && c.stroke !== 'none' ? 'milestone' : 'window', window.__x.box(e.getBoundingClientRect())]; }))) if (tops.some((b) => meet(r, b))) under[k] += 1; };
    // the map is panned so that each mark of the two upper lanes passes behind the pills: the events after them, one by one
    for (const id of ['/pull request/734', '/pull request/733', ...w.x.commits[734].map((c) => `/commit/${c}`), ...w.x.commits[733].map((c) => `/commit/${c}`)]) { await s.go(EV(id)); await s.page.waitForTimeout(500); await s.shown(); if (!(await s.stillMap())) continue; const y0 = await s.x(() => scrollY); for (let k = 0; k < 4; k += 1) { if (k) { await s.to(y0 - 20 * k); await s.shown(); await s.stillMap(); } await behind(); await looks(s, PILLS, worst, { dark, where: id.split('/')[1], clip, top: 0 }); } }
    for (const [k, n] of Object.entries(under)) if (!n) errs.push(`the setting: ${k === 'line' ? 'no lane' : k === 'name' ? 'no name' : /window|milestone/.test(k) ? `no tint of the ${k}` : `no ${k} dot`} ever stood behind a pill`);
    const o = await cardOf(s, dark); const v = topVeilOf(o, dark); const row = (await s.buttons())['the project pill'].box; if (!v) errs.push('no second veil of the card\'s colour behind the top row'); else { if (v.color[3] < TOPVEIL[0] - 0.005 || v.color[3] > TOPVEIL[1] + 0.005) errs.push(`the second veil is ${Math.round(v.color[3] * 100)}%, not 80 to 85%`); if (v.box.b < row.b - 0.5 || v.box.b > row.b + 10) errs.push(`the second veil ends at ${v.box.b.toFixed(0)} px and the row at ${row.b.toFixed(0)}`); if (v.alpha < 0.98) errs.push(`the second veil is drawn at ${v.alpha}`); }
    const back = await s.leave(); const gone = topVeilOf(await cardOf(s, dark), dark); if (gone && gone.alpha > 0.02) errs.push(`with the buttons away the second veil is still drawn at ${gone.alpha}`); await back(); verdict(u, worst, ['pillwords', 'pillicons'], 20); assert.deepEqual(errs, []); await s.page.close();
  }))); assert.deepEqual(p.errors, []);
});
