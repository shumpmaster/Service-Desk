// S-049 J2, "the row held as new rows arrive": the owner scrolls up, earlier steps load, and the row they read stays under
// their finger, whatever is folded. The list's headings stand above its loose steps, so earlier steps come in below a
// heading being read as well as above a step being read. Both are followed on the screen, picture by picture.
// join-test: S-049/J2 (a part's folds -> the page as it stands)
// Check author, from specs/S-049.md (frozen 2026-12-28), on 29 December 2026, after the Design review saw the page thrown
// thousands of pixels down the list. Red on 5fa6abd7, and on main before it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P } from './s049-fold.mjs';
import { lengthen } from '../S-032/s032-samples.mjs';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
// What moved on the screen beyond the finger's own way, and how often earlier rows came in: with a heading at the pointer,
// and with a step there.
function thrown(l) {
  const bad = []; let sum = 0; const n = { heading: 0, step: 0 };
  for (const [i, x] of l.entries()) {
    const was = l[i - 1]; if (!was) continue; const came = x.steps - was.steps; if (came > 0) n[was.is === 'step' ? 'step' : 'heading'] += 1; sum += x.slid || 0; const how = came > 0 ? `as ${came} earlier steps came in` : 'with nothing coming in';
    if (x.slid === null) bad.push(`${was.at}, the row read, is gone ${how}; the pointer is on ${x.at}`); else if (Math.abs(x.slid) > 2) bad.push(`${was.at}, the row read, moved ${Math.round(x.slid)} px ${how}; the pointer is on ${x.at}`);
  }
  if (!bad.length && Math.abs(sum) > 4) bad.push(`the rows read crept ${Math.round(sum)} px in all`); return { bad: [...new Set(bad)].slice(0, 6), n };
}
// Up the list by a finger, `most` pulls of 240 px or to the page's top; it never pulls further than the page goes.
async function up(s, most) { for (let i = 0; i < most; i += 1) { const y = await s.x(() => scrollY); if (y <= 61) { await wait(500); if (await s.x(() => scrollY) <= 61) return; continue; } await s.drag(-Math.min(240, y), 10); await wait(60); } }

test('S-049 J2: the row read is held as earlier rows arrive', { concurrency: 1 }, async (t) => {
  const w = await world(t, { more: (y) => { lengthen(y.sd); y.gh.move(SD); } }); const p = await phone(w); const phases = w.parts.filter((q) => q.kind === 'phase').map((q) => q.n); const all = w.parts.map((q) => q.n);
  const settings = [['as the page first opens', {}], ['with every part open', { open: all }], ['with phase 3 folded', { shut: ['3'] }], ['with every phase folded', { shut: phases }]];
  for (const [how, { open = [], shut = [] }] of settings) await t.test(`going up the list ${how}, from Now and from phase 3's heading: through every loading of earlier steps, the row at the pointer moves by the finger's own way and no more`, async () => {
    let s = await p.at(P(SD)); /* folded by the headings' own controls, not by scrolling to them: that is what is looked at below */ const turn = async (n, to) => { for (let i = 0; i < 40; i += 1) { const h = await s.head(n); if (h && h.open === to) return; if (h && i % 10 === 0) await s.x((k) => window.__f.control(window.__f.part(k)).click(), n); await wait(100); } assert.fail(`the setting: ${n} did not ${to ? 'open' : 'fold'}`); }; for (const n of open) await turn(n, true); for (const n of shut) await turn(n, false); await wait(300);
    const errs = []; const n = { heading: 0, step: 0 }; const watched = async (what, act) => { await s.seen(); await s.x(() => window.__f.watch('3')); await act(); const a = thrown(await s.x(() => window.__f.watched())); n.heading += a.n.heading; n.step += a.n.step; errs.push(...a.bad.map((x) => `${what}: ${x}`)); };
    // Each time a fresh opening, with only its newest steps there.
    s = await s.reopen(P(SD)); for (const k of shut) assert.equal((await s.head(k)).open, false, `the setting: ${k} is open`); for (const k of open) assert.equal((await s.head(k)).open, true, `the setting: ${k} is folded`); await watched('from Now', () => up(s, 30));
    s = await s.reopen(P(SD)); await s.menu('3'); await watched('from phase 3\'s heading', () => up(s, 12));
    // From just under the list's top, where earlier steps always come in, however long the open parts are: pulled up until they do.
    const near = []; for (let i = 0; i < 2; i += 1) { s = await s.reopen(P(SD)); await s.x(() => scrollTo(0, 1400)); const was = n.heading + n.step; await watched('from just under the list\'s top', async () => { const count = () => s.x(() => document.querySelectorAll('[data-k="tl-list"] [data-event]').length); const k = await count(); for (let j = 0; j < 12 && await count() === k; j += 1) await up(s, 1); await up(s, 1); }); near.push(n.heading + n.step - was); }
    // The button for earlier steps, at the list's top: they come in, and what the owner reads stays.
    s = await s.reopen(P(SD)); await s.x(() => scrollTo(0, 0)); await s.seen(); const count = () => s.x(() => document.querySelectorAll('[data-k="tl-list"] [data-event]').length); await watched('the button for earlier steps tapped', async () => { const k = await count(); for (let i = 0; i < 4 && await count() === k; i += 1) { const c = await s.page.locator('[data-k="tl-earlier"]').boundingBox(); assert.ok(c, 'the setting: no button for earlier steps'); await s.page.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2); for (let j = 0; j < 30 && await count() === k; j += 1) await wait(100); } await wait(800); });
    assert.deepEqual(errs, []); assert.ok(near.every((x) => x >= 1), `the setting: from just under the top, earlier steps came in ${near} times`); if (!open.length) assert.ok(n.heading >= 1, 'the setting: no earlier steps came in with a heading at the pointer'); await s.page.close();
  });

  // One scroll event may cross from a loose step into the headings and load earlier steps at once. What is at the pointer
  // then is the heading, and the steps that come in below it must not push it away.
  for (const far of [600, 650, 700]) await t.test(`one flick of ${far} px, from a loose step up into the headings, loads earlier steps: the heading then at the pointer stays there`, async () => {
    const s = await p.at(P(SD)); const from = await s.x((d) => { const at = window.__b.pointer(); const loose = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')].find((e) => !e.closest('.tl-lv') && e.getClientRects().length); const r = loose.getBoundingClientRect(); const own = scrollY + r.y - at; const l = [...document.querySelectorAll('[data-k="tl-list"] .tl-lv[data-row]')].filter((e) => e.getClientRects().length).map((e) => { const h = (e.querySelector('.hd') || e).getBoundingClientRect(); return { n: e.dataset.row, y: scrollY + h.y, b: scrollY + h.bottom }; });
      /* a start with a loose step well at the pointer, from which the flick ends well inside a heading, and not at the page's very top, where nothing loads by itself */ for (let y = Math.ceil(own + 12); y < own + Math.min(260, r.height * 2); y += 1) { const h = l.find((q) => q.y + 12 < y - d + at && q.b - 12 > y - d + at); if (h && y - d > 120) return { y, n: h.n }; } return null; }, far); assert.ok(from, 'the setting: no such place in the list');
    await s.to(from.y); await s.seen(); const was = await s.x((n) => ({ is: window.__r.at().is, steps: document.querySelectorAll('[data-k="tl-list"] [data-event]').length, y: window.__f.y(n), scroll: scrollY }), from.n); assert.equal(was.is, 'step', 'the setting: no step at the pointer before the flick'); await s.x((n) => window.__f.watch(n), from.n); const landed = await s.x((d) => window.__f.flick(-d), far); await wait(1200); const l = (await s.x(() => window.__f.watched())).slice(1); assert.ok(l.at(-1).steps > was.steps, `the setting: no earlier steps came in, ${was.steps} and then ${l.at(-1).steps}, from ${was.scroll} px to ${landed}`);
    const off = l.filter((x) => x.scroll !== was.scroll).map((x) => (x.y === null ? null : Math.round(x.y - was.y - far))); assert.ok(off.length > 5, 'the setting: the page did not scroll'); const bad = [...new Set(off.filter((x) => x === null || Math.abs(x) > 2))]; assert.deepEqual(bad.map((x) => `the heading of ${from.n}: ${x === null ? 'gone' : `${x} px from where the flick put it`}`).slice(0, 4), []); const o = await s.x(() => window.__r.at()); assert.equal(o.n, from.n, 'the pointer'); await s.page.close();
  });
});
