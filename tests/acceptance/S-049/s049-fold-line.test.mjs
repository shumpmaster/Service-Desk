// S-049 AC5 and AC4's button: what a folded phase, milestone and sprint says, whole, greyed and before the whole list is
// in, and the round button at each heading. Check author, from specs/S-049.md (frozen 2026-12-28), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, slow, phone, line, P, SD } from './s049-fold.mjs';
import { few } from './s049-ring.mjs';

test('S-049 AC4, AC5: folded lines and their buttons', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w); const part = (n) => w.parts.find((q) => q.n === n);

  await t.test('the setting: the parts are numbered as this file takes them, and what waits in each is what its rows say', async () => {
    const s = await p.at(P(SD)); await s.unfold(); const got = await s.x(() => [...document.querySelectorAll('[data-k="tl-list"] .tl-lv[data-row]')].map((e) => [e.dataset.row, [...e.querySelectorAll('[data-event].c-wait')].length])); assert.deepEqual(got.map(([n]) => n).sort(), w.parts.map((q) => q.n).sort()); for (const [n, k] of got) if (n !== '3.2.1') assert.equal(k, part(n).waits, `what waits in ${n}`); assert.ok(part('3.1').waits === 1 && part('3.2').waits === 3 && part('3').waits === 4); await s.page.close();
  });

  await t.test('AC4: at each heading a round button at the left, which the Needs you bar never covers; a phase folds and opens by it', async () => {
    const s = await p.at(P(SD)); const errs = []; for (const n of ['3', '3.2', '3.1', '1', '1.1', '4']) { await s.put(`.tl-lv[data-row="${n}"]`); const b = await s.x((k) => window.__f.round(k), n); if (!b) { errs.push(`${n}: no round button at its heading`); continue; } const h = (await s.head(n)).box; const bar = await s.bar(); if (b.box.x > 60 || b.box.x < h.x - 12) errs.push(`${n}: its button stands at ${b.box.x.toFixed(0)} px, not at its left`); if (!b.sign) errs.push(`${n}: its button is empty`); if (bar.there && bar.face && b.box.r > bar.face.x) errs.push(`${n}: the Needs you bar covers its button`); if (part(n).kind === 'phase') { const r = await s.x((k) => window.__f.touch(k), n); if (!r || r.w < 43.5 || r.h < 43.5) errs.push(`${n}: its button takes a tap over ${r ? `${r.w.toFixed(0)} by ${r.h.toFixed(0)}` : 'nothing'}, not 44 by 44`); } }
    for (const n of ['3', '1']) { const h = await s.head(n); if (h.open === null) { errs.push(`${n}: no control says whether it is open`); continue; } await s.put(`.tl-lv[data-row="${n}"]`); if ((await s.tapHead(n)) !== false) errs.push(`${n}: a tap at its button did not fold it`); const f = await s.head(n); if (f.rows) errs.push(`${n}: folded, ${f.rows} of its rows show`); if ((await s.heads()).some((x) => x.n.startsWith(`${n}.`))) errs.push(`${n}: folded, its milestones still show`); await s.tapHead(n); if (!(await s.heads()).some((x) => x.n === `${n}.1`)) errs.push(`${n}: opened again, its milestones don't show`); }
    assert.deepEqual(few(errs), []); await s.page.close();
  });

  for (const dark of [false, true]) await t.test(`AC5, ${dark ? 'dark' : 'light'}: number and name on one line, then what waits in amber, the state, the count and the days, for every milestone and sprint and then every phase`, async () => {
    const s = await p.at(P(SD), { dark }); const errs = []; let n = 0; const all = async (kinds) => { for (const h of await s.heads()) { const q = part(h.n); if (kinds.includes(q.kind) && h.open === false) { errs.push(...line(h, q)); n += 1; } } };
    await all(['sprint']); for (const k of ['3.2', '3.1']) await s.set(k, false); await all(['milestone']); for (const k of ['4', '3', '1']) await s.set(k, false); await all(['phase']); assert.deepEqual(few(errs), []); assert.ok(n >= 11, `the setting: ${n} folded lines looked at`); await s.page.close();
  });

  await t.test('AC5: while the desk checks the page a folded line is grey and gives no state, and what waits keeps its amber; the state comes once the whole check ends', async () => {
    const s = await p.at(P(SD)); const errs = []; for (const k of ['3.2', '1']) await s.set(k, false); await s.put('.tl-lv[data-row="3.1"]'); const free = await s.check(7); const g = (await s.heads()).filter((h) => h.open === false); assert.ok(g.length >= 5, 'the setting: too few folded lines'); const seen = (h) => { const q = part(h.n); /* the new memo may be counted in M2 already */ const m = h.runs.map((r) => r.t).join(' ').match(/\b(\d+) events/); return h.n === '3.2' && m && Number(m[1]) === q.own + 1 ? { ...q, own: q.own + 1 } : q; }; for (const h of g) errs.push(...line(h, { ...seen(h), days: h.n === '3.2' || h.n === '3' ? null : part(h.n).days }, { grey: true }).filter((x) => !/its days read/.test(x) || !/^3(\.2)?:/.test(x)));
    await free(); const o = (await s.heads()).filter((h) => h.open === false); for (const h of o) if (!['3', '3.2'].includes(h.n)) errs.push(...line(h, part(h.n))); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC5: with text of 200% on a phone 320 px wide, each folded line keeps its number, what waits and its count whole, and nothing runs off sideways', async () => {
    const s = await p.at(P(SD), { css: '*{-webkit-text-size-adjust:200%!important;text-size-adjust:200%!important}', size: { width: 320, height: 640 } }); const errs = []; await s.set('3.2', false); for (const h of await s.heads()) { if (h.open !== false) continue; for (const r of h.runs) { if (r.right > 320.5) errs.push(`${h.n}: "${r.t.slice(0, 20)}" runs off the screen`); if (/^\d+ (waits?|events?|milestones?)\b/.test(r.t) && r.cut > 1 && !r.dots) errs.push(`${h.n}: "${r.t}" is cut`); } if (!h.runs.map((r) => r.t).join(' ').startsWith(h.n) && h.n.includes('.')) errs.push(`${h.n}: its number isn't first`); } if (await s.x(() => document.documentElement.scrollWidth > innerWidth)) errs.push('the page scrolls sideways'); assert.deepEqual(few(errs), []); await s.page.close();
  });
  assert.deepEqual(p.errors, []);
});

test('S-049 AC5: before the whole list is in, a folded line has its count and no days; the days come with the list, the state once the check ends', async (t) => {
  const w = await slow(t); const free = w.gh.hold((e) => e.repo === SD && /\/(commits\?|compare\/|git\/blobs)|graphql/.test(e.url)); const p = await phone(w, { kept: false }); const s = await p.at(P(SD), { wait: false }); await s.until('the head\'s rows', (o) => o.ids.length > 0, 30000); await s.pace(1); await s.x(() => new Promise((k) => { requestAnimationFrame(() => requestAnimationFrame(k)); })); const part = (n) => w.parts.find((q) => q.n === n); const errs = []; const none = [];
  const look = async (o) => { const l = (await s.heads()).filter((h) => h.open === false); assert.ok(l.length >= 4, `the setting: ${l.length} folded lines`); for (const h of l) if (part(h.n)) errs.push(...line(h, part(h.n), o)); else none.push(h.n); }; assert.equal(await s.x(() => document.querySelector('[data-k="tl-page"]').hasAttribute('data-head')), true, 'the setting: the whole list is in'); await look({ grey: true, whole: false });
  w.line.go(); await s.until('the whole list', async () => !(await s.x(() => document.querySelector('[data-k="tl-page"]').hasAttribute('data-head'))), 30000); await s.page.waitForTimeout(400); const grey = await s.x(() => !!document.querySelector('.tl-page.reading,[data-k="tl-page"].reading')); assert.ok(grey, 'the setting: the check has ended already'); await look({ grey: true, whole: true }); free(); await s.pace(20); await s.ready(); await s.pace(1); await s.page.waitForTimeout(400); await look({}); assert.deepEqual(few(errs), []); assert.deepEqual([...new Set(none)].filter((n) => n.split('.').length < 3), []); assert.deepEqual(p.errors, []);
});
