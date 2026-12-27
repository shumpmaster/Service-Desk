// S-035 AC2: the newest 100 rows and the headings of sections among them are at most 20% longer at 440 px than the code
// before the build draws them, in each of the three projects, from the same real lists. Check author, from specs/S-035.md,
// before any work exists. Green today, as nothing is longer; it is here to go red if the cards cost too much.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studio, drawn, realList, under, before, OWNER, SD, ML, PO } from './s035-lib.mjs';

const MOST = 20;
// The newest 100 rows as drawn, from the top of the first, or of the heading of its card, to the foot of the last.
const LENGTH = () => { const c = window.__c; const all = [...document.querySelectorAll('main [data-event]')].filter((e) => window.__x.shown(e) && !e.parentElement.closest('[data-event]')); const l = all.slice(-100); const top = l[0].getBoundingClientRect().y; const head = [...document.querySelectorAll('main *')].filter((e) => c.cardHead(e) && window.__x.shown(e)).map((e) => e.getBoundingClientRect()).filter((r) => r.y < top && top - r.bottom < 24).pop(); const prev = all[all.length - 101]; const from = head && (!prev || head.y >= prev.getBoundingClientRect().bottom - 1) ? head.y : top; return { px: l[l.length - 1].getBoundingClientRect().bottom - from, ids: l.map((e) => e.dataset.event), wide: c.wide() }; };
test('S-035 AC2: the newest 100 rows are at most 20% longer', { concurrency: 1 }, async (t) => {
  const { show } = await studio(t); const old = before();
  for (const name of [SD, ML, PO]) await t.test(name === PO ? 'the third project' : name, async (u) => {
    const repo = `${OWNER}/${name}`; const v = (await realList(name)).built.value; const a = drawn(v.events, { repo, root: old, loads: 12, ...under(v) }); const b = drawn(v.events, { repo, loads: 12, ...under(v) }); const errs = [];
    for (const width of [440, 390, 320]) {
      const size = { width, height: 844 }; const s = await show(a, { size, old: true }); const was = await s.x(LENGTH); await s.page.close(); const q = await show(b, { size }); const now = await q.x(LENGTH); await q.page.close(); const more = 100 * (now.px / was.px - 1);
      u.diagnostic(`${width} px: ${Math.round(was.px)} before, ${Math.round(now.px)} now: ${more.toFixed(1)}%`); assert.equal(was.ids.length, 100, 'the setting: not 100 rows'); assert.deepEqual(now.ids, was.ids, 'not the same 100 rows'); if (width === 440 && more > MOST) errs.push(`at 440 px ${more.toFixed(1)}% longer, over ${MOST}%`); if (now.wide > 0) errs.push(`at ${width} px the page scrolls ${now.wide} px sideways`);
    }
    assert.deepEqual(errs, []);
  });
});
