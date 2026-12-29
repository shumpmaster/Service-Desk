// S-049 AC3: the ring can be seen and disturbs nothing: 3 to 1 against what lies next to it, on a casing, light and dark,
// blue while the map is greyed; it changes dot at once, never flying, and with reduced motion never half drawn. Nothing
// here needs the folding. Check author, from specs/S-049.md (frozen 2026-12-28), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P } from './s049-lib.mjs';
import { looks, verdict } from '../S-031/s031-ink.mjs';
import { few } from './s049-ring.mjs';

const ALL = ['lines', 'dots', 'ringed', 'now', 'icons', 'discs', 'ring', 'edge', 'names', 'win']; const but = (k) => ALL.filter((n) => n !== k);
const RING = { ring: { need: 3, but: but('ring'), color: ['accent-text'] } }; const LINE = { edge: { need: 3, but: but('edge'), color: ['accent-text'] }, names: { need: 4.5 } };
test('S-049 AC3: the ring\'s look', { concurrency: 1 }, async (t) => {
  const w = await world(t, { fold: true }); const p = await phone(w); const bare = w.steps.filter((x) => /^\d+$/.test(x.n) && !x.into).sort((a, b) => a.at - b.at); const at = [w.steps.find((x) => x.id.endsWith('critic.md')).id, ...[711, 717, 734].map((n) => w.steps.find((x) => x.id.endsWith(`/pull request/${n}`)).id), ...[710, 723].map((n) => w.steps.find((x) => x.id.endsWith(`/merge/${w.x.pulls[n].merge}`)).id), w.steps.find((x) => x.n === '3.1.9').id];
  for (const dark of [false, true]) await t.test(`${dark ? 'dark' : 'light'}: the ring, and a dotless step's dashed line, 3:1 at the least with every kind of row passing behind the glass, and the line's words 4.5:1; greyed too, and the ring as blue`, async (u) => {
    const s = await p.at(P(SD), { dark }); await s.stripe(dark); const ring = {}; const line = {}; const grey = {}; const errs = [];
    const go = async (list, kinds, worst, where) => { for (const e of list) { const o = await s.atStep(e); if (o.ring && (o.ring.rim < 2.2 || o.ring.rim > 3.8)) errs.push(`at ${o.at.n} the ring's casing reaches ${o.ring.rim.toFixed(1)} px past it, not 3`); await s.shown(); const y = await s.x(() => scrollY); for (const d of [0, 6]) { if (d) { await s.to(y - d); await s.shown(); await s.seen(); } if (await s.x((k) => !!window.__r[k](), kinds === RING ? 'ring' : 'none')) await looks(s, kinds, worst, { dark, where }); } } };
    await go(at, RING, ring, 'at a step'); await go([bare[2], bare[Math.floor(bare.length / 2)], bare.at(-1)].map((x) => x.id), LINE, line, 'at a step with no dot');
    await s.atStep(at[4]); const free = await s.check(70); await s.pace(0.1); for (let i = 0; i < 4; i += 1) { const o = await s.seen(); if (!o.grey) errs.push('the setting: the page is not greyed'); if (o.ring && !o.ring.blue) errs.push(`greyed, the ring is ${o.ring.stroke}`); if (o.ring) await looks(s, RING, grey, { dark, where: 'greyed' }); await s.to((await s.x(() => scrollY)) - 45); await s.shown(); } await free();
    assert.deepEqual(few(errs), []); verdict(u, ring, ['ring'], 7); verdict(u, line, ['edge', 'names'], 3); verdict(u, grey, ['ring'], 2); await s.page.close();
  });
  for (const still of [false, true]) await t.test(`the ring changes dot at once, without flying across the map${still ? '; with reduced motion it is never half drawn' : ''}`, async () => {
    const s = await p.at(P(SD), { media: { reducedMotion: still ? 'reduce' : 'no-preference' } }); await s.atStep(at[6]); await s.x(() => window.__r.watch()); for (const d of [-90, -90, -90, -420, -90, -90, 300, -90, -90, -90, 260, 90]) { await s.drag(d, 7); await s.page.waitForTimeout(350); } const l = await s.x(() => window.__r.watched()); await s.seen(); const errs = []; const rings = l.filter((f) => f.ring); const steps = new Set(w.steps.map((x) => x.n).filter((n) => n.includes('.'))); const held = new Set(l.filter((f, i) => i > 8 && steps.has(f.at) && l.slice(i - 8, i).every((g) => g.at === f.at)).map((f) => f.at));
    assert.ok(l.length > 60 && held.size >= 4, `the setting: ${l.length} pictures, ${held.size} steps read a while`); const no = [...held].filter((n) => !rings.some((f) => f.ring === n && f.d <= 1.5)); if (no.length) errs.push(`the ring never stood round ${no.join(', ')}, read for a while`); const off = rings.filter((f) => f.d > 1.5); if (off.length) errs.push(`in ${off.length} of ${l.length} pictures the ring was on its way, up to ${Math.max(...off.map((f) => f.d)).toFixed(0)} px from every dot`); const late = l.filter((f, i) => i > 8 && f.ring && steps.has(f.at) && l.slice(i - 8, i).every((g) => g.at === f.at) && f.ring !== f.at); if (late.length) errs.push(`in ${late.length} pictures the ring was still round another dot than the one read, eight pictures on`);
    if (still) { const half = rings.filter((f) => f.o > 0.02 && f.o < 0.98); if (half.length) errs.push(`in ${half.length} pictures the ring was drawn at ${Math.round(half[0].o * 100)}%, though motion is reduced`); } assert.deepEqual(few(errs), []); await s.page.close();
  });
  assert.deepEqual(p.errors, []);
});
