// S-049 AC10, as far as a test can hold it: a phone that remembers every part unfolded opens at Now, the rest filling in
// without moving what is read; and folding asks nobody for anything. The times themselves are measured by hand
// (s049-measure.mjs; README.md). Check author, from specs/S-049.md (frozen 2026-12-28), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, P, SD } from './s049-fold.mjs';
import { few } from './s049-ring.mjs';

test('S-049 AC10: as quick as before', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w); const every = async (s) => { for (const n of ['1.1', '1.2', '3.1', '3.2', '3.2.1', '4.1']) await s.set(n, true); };

  await t.test('AC10: with every part remembered unfolded, the page opens at Now with the rows round it, and nothing moves as the rest fills in', async () => {
    const s = await p.at(P(SD)); await every(s); const left = (await s.opens()).sort(); for (const n of ['1.1', '3.2.1', '4.1']) assert.ok(left.includes(n), 'the setting'); await p.context.addInitScript(() => {
      window.__q49 = []; const f = () => { requestAnimationFrame(f); const now = document.querySelector('[data-k="tl-now"]'); const c = document.querySelector('.tl-centre'); if (!now || !c || !now.getClientRects().length) return; const l = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')].filter((e) => e.getClientRects().length); if (!l.length) return; const y = now.getBoundingClientRect(); const over = l.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 344 && r.y < y.y; }).length; window.__q49.push({ y: Math.round(y.y), at: Math.round(c.getBoundingClientRect().y), rows: l.length, over }); }; requestAnimationFrame(f);
    });
    const z = await s.reopen(P(SD)); await z.page.waitForTimeout(1500); const l = await z.x(() => window.__q49); const errs = []; assert.ok(l.length > 10, `the setting: ${l.length} pictures`); assert.deepEqual((await z.opens()).sort(), left, 'the parts as the owner left them'); const y = l.at(-1).y; const off = l.slice(2).filter((f) => Math.abs(f.y - y) > 3); if (off.length > 2) errs.push(`Now stood elsewhere in ${off.length} of ${l.length} pictures, up to ${Math.max(...off.map((f) => Math.abs(f.y - y)))} px off`); if (Math.abs(l.at(-1).y - l.at(-1).at) > 60) errs.push(`the page did not open at Now: it stands at ${l.at(-1).y} px, the pointer at ${l.at(-1).at}`); if (!l[2].over) errs.push('the first pictures have no row above Now'); assert.deepEqual(few(errs), []); await z.page.close();
  });

  await t.test('AC10: folding and opening, by the headings and from the bar, asks for nothing over the network', async () => {
    const s = await p.at(P(SD)); await every(s); await s.pace(0.02); await s.page.waitForTimeout(300); const asked = []; s.page.on('request', (r) => { if (!/^(data|blob):/.test(r.url())) asked.push(new URL(r.url()).pathname); }); const turn = (n) => s.x((k) => { const c = window.__f.control(window.__f.part(k)); if (!c) throw new Error(`${k} has no control`); c.click(); }, n); for (const n of ['3.2', '3.2', '1', '1', '4', '4', '3', '3']) { await turn(n); await s.page.waitForTimeout(150); } await s.page.waitForTimeout(300); assert.deepEqual([...new Set(asked)], []); await s.page.close();
  });
  assert.deepEqual(p.errors, []);
});
