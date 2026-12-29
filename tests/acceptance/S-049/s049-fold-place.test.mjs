// S-049 AC4 and AC6: folding and opening by a finger, and how little the page moves: the heading tapped stays where it is,
// and where the step read folds away its line comes to the pointer by the shortest move. Check author, from specs/S-049.md
// (frozen 2026-12-28), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, P, SD } from './s049-fold.mjs';
import { few } from './s049-ring.mjs';

test('S-049 AC4, AC6: folding and the place read', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w); const first = (n) => w.steps.filter((x) => x.n.startsWith(`${n}.`) && x.n.split('.').length === n.split('.').length + 1 && !x.into).sort((a, b) => Number(a.n.split('.').pop()) - Number(b.n.split('.').pop()))[0];
  // After a fold that took the step read with it: the folded line at the pointer, by the shortest move.
  const came = async (s, n) => { const o = await s.x((k) => ({ ...window.__f.fits(k), scroll: scrollY, end: scrollY + innerHeight >= document.documentElement.scrollHeight - 1 }), n); const l = []; const h = o.b - o.y; if (o.pointer < o.y - 1 || o.pointer > o.b + 1) { if (!(o.pointer > o.b && o.scroll <= 1) && !(o.pointer < o.y && o.end)) l.push(`${n}: its folded line stands from ${o.y.toFixed(0)} to ${o.b.toFixed(0)} px, and the pointer at ${o.pointer.toFixed(0)}`); } else if (o.b - o.pointer > h / 2 + 1 && o.scroll > 1 && !o.end) l.push(`${n}: its line moved ${(o.b - o.pointer).toFixed(0)} px past the pointer, further than it need`); const a = await s.x(() => window.__r.at()); if (!l.length && o.pointer <= o.b && (!a || a.n !== n)) l.push(`${n}: the pointer is on ${a ? `${a.is} ${a.n}` : 'nothing'}, not its line`); return l; };

  await t.test('AC6: a heading tapped, at its button or on its words, stays where it is on the screen, folding and opening, above the step read or below it', async () => {
    const s = await p.at(P(SD)); const errs = []; const turn = async (n, at) => { const y = await s.x((k) => window.__f.y(k), n); const open = await s.tapHead(n, at); const z = await s.x((k) => window.__f.y(k), n); if (Math.abs(z - y) > 1) errs.push(`${n}, ${open ? 'opened' : 'folded'} at its ${at === 'left' ? 'button' : 'words'}: its heading moved ${(z - y).toFixed(1)} px`); };
    await s.put('.tl-lv[data-row="3.2"]'); for (const at of ['left', 'words']) for (const n of ['3.1', '3.1', '3.2', '3.3', '3.3', '3.2']) await turn(n, at); await s.set('3.2', false); await s.put('.tl-lv[data-row="4"]'); for (const n of ['4', '4', '4.1', '4.1']) await turn(n, 'left'); await s.put('.tl-lv[data-row="3"]'); for (const n of ['1.2', '1.2', '1', '1']) if ((await s.x((k) => window.__f.y(k), n)) > 346 + 48) await turn(n, 'left'); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC6: the step read folded away, by its milestone, its sprint and its phase: the folded line comes to the pointer, no further than it need', async () => {
    const s = await p.at(P(SD)); const errs = []; for (const [n, e, also] of [['3.1', first('3.1').id, []], ['3.2.1', first('3.2.1').id, []], ['4', first('4.1').id, ['4.1']]]) { for (const k of also) await s.set(k, true); if (n === '4') await s.fold(); /* the map folded: room for the phase's heading above the row read */ await s.atStep(e); /* its row's top just above the pointer, so the heading over it is on the screen */ await s.to(await s.x(() => { const r = document.querySelector('.is-centre').closest('[data-event]').getBoundingClientRect(); return scrollY + r.y - window.__b.pointer() + 12; })); await s.seen(); const o = await s.place(); assert.ok(o.at.n.startsWith(`${n}.`), `the setting: the pointer is on ${o.at.n}, not in ${n}`); await s.tapHead(n); errs.push(...await came(s, n)); if (n === '4') await s.fold(); }
    for (const n of ['3.1.41', '3.2.24']) { await s.atStep(w.steps.find((x) => x.n === n).id); const b = await s.bar49(); if (!b) { errs.push(`at ${n}: no bar to fold from`); continue; } await s.tapFold(); const m = n.split('.').slice(0, 2).join('.'); const h = await s.head(m); if (h.open !== false) errs.push(`${m}: "Fold" in the bar did not fold it`); else errs.push(...await came(s, m)); } assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC6: Now, At work and the plan never fold: with every part folded they stand, and hold no button to fold them by', async () => {
    const s = await p.at(P(SD)); for (const n of ['3.2', '4', '3', '1']) await s.set(n, false); const o = await s.x(() => ({ now: window.__f.vis(document.querySelector('[data-k="tl-now"]')), ahead: window.__f.vis(document.querySelector('[data-k="tl-ahead"]')), work: /At work now/i.test(document.querySelector('[data-k="tl-page"]').innerText), folds: [...document.querySelectorAll('[data-k="tl-now"] [aria-expanded],[data-k="tl-ahead"] .tl-lv,[data-k="tl-ahead"] h2 [aria-expanded]')].length, open: window.__f.heads().filter((h) => h.open !== false).map((h) => h.n) })); assert.deepEqual(o, { now: true, ahead: true, work: true, folds: 0, open: [] }); await s.page.close();
  });
  assert.deepEqual(p.errors, []);
});
