// S-031 AC4's table, the words on the lanes: names, numbers, "open" and "draft", "main", the milestone's chip, and the
// plan's map below Now with its rings and lines, keep 4.5:1 for words and 3:1 for marks, over ink, amber and red. Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, token, rgb, far } from './s031-lib.mjs';
import { sweep, places, looks, verdict } from './s031-ink.mjs';

const DRAWN = ['names', 'lines', 'ahead', 'edge', 'rings', 'points', 'gates', 'win', 'arrow', 'dots', 'now', 'icons', 'discs']; const but = (k) => DRAWN.filter((n) => n !== k);
const PLAN = { names: { need: 4.5, but: but('names') }, lines: { need: 3, but: but('lines') }, ahead: { need: 3, but: but('ahead') }, edge: { need: 3, but: but('edge'), color: ['accent-text'] }, rings: { need: 3, but: but('rings') }, points: { need: 3, but: but('points'), color: ['accent-text'] }, gates: { need: 3, but: but('gates'), color: ['icon'] }, arrow: { need: 3, but: but('arrow'), color: ['accent-text'] } };

test('S-031 AC4, s031-glass-names', { concurrency: 2 }, async (t) => {
  const w = await world(t); const p = await phone(w); await Promise.all([false, true].map((dark) => t.test(`${dark ? 'dark' : 'light'}: every word on the lanes and on the plan's map, at least 4.5:1`, async (u) => {
    const s = await p.at(P(SD), { dark }); await s.stripe(dark); const worst = {}; const errs = []; const met = { number: 0, name: 0, main: 0 };
    await sweep(s, places(w).slice(0, 4), async (where, k) => {
      await looks(s, { names: { need: 4.5 }, chip: { need: 4.5, color: ['accent-text'] } }, worst, { dark, where }); if (k) return; const m = await s.map(); if (!m) return;
      const main = await s.x(() => { const e = window.__b.main(); return e && window.__b.faint(e) > 0.9 ? (e.closest('svg') ? getComputedStyle(e).fill : getComputedStyle(e).color) : null; }); if (main) { met.main += 1; if (far(rgb(main), token('map-card-word', dark)) > 2) errs.push(`"main" is ${main}`); } for (const n of m.names) { if (!n.seen) continue; if (!/#\d/.test(n.t)) continue; for (const q of n.parts) { const number = /#\d/.test(q.t); const word = /^(open|draft|closed)$/.test(q.t.trim()); met[number ? 'number' : 'name'] += 1; const want = token(number ? 'text-2' : 'map-card-word', dark); if (far(rgb(q.fill), want) > 2 && !(number && /open|draft|closed/.test(q.t))) errs.push(`${number ? 'the number' : word ? 'the word' : 'the name'} "${q.t.trim()}" is ${q.fill}, not rgb(${want.slice(0, 3)})`); } }
    });
    // The chip's three parts stand on one solid ground in the card's colour.
    const ground = await s.x(() => { const c = window.__b.chip(); if (!c) return null; for (let e = c; e && e !== window.__b.card(); e = e.parentElement) { const q = getComputedStyle(e).backgroundColor; if (!window.__x.clear(q)) return q; } return 'none'; }); if (!ground) errs.push('the setting: no milestone\'s chip'); else if (!/^rgb\(/.test(ground) || far(rgb(ground), dark ? [28, 28, 30] : [255, 255, 255]) > 2) errs.push(`the chip's ground is ${ground}`);
    const plan = {}; await s.ahead(); const y0 = await s.x(() => scrollY); for (let k = 0; k < 11; k += 1) { await s.to(y0 - 20 * k); await s.shown(); if (!(await s.map('plan'))) break; await looks(s, PLAN, plan, { dark, where: 'the plan\'s map' }); }
    if (Object.values(met).some((n) => !n)) errs.push(`the setting: ${JSON.stringify(met)} read`); verdict(u, worst, ['names', 'chip'], 5); verdict(u, plan, ['names', 'lines', 'ahead', 'edge', 'rings', 'points', 'arrow'], 2); assert.deepEqual([...new Set(errs)].slice(0, 10), []); await s.page.close();
  }))); assert.deepEqual(p.errors, []);
});
