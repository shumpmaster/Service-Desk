// S-031 AC8: a fault in the map alone never takes the list with it. The map's own module (src/public/lib/tl-map.js) is
// served so that it loads and one of its three functions throws when it is called: mapBase, which works out the lanes, mapModel, what the card shows, or
// mapNode, which draws them; from the first draw, or on an open page from a later one. Check author, from specs/S-031.md
// (frozen 2026-12-24) and the seam fixed in the Builder's brief, before any work exists. Red today: "Can't show the desk".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, EV, near } from './s031-lib.mjs';
import { looks, verdict } from './s031-ink.mjs';

const WORDS = /Can't show the map\. The list below still works\./;
const state = (s) => s.x(() => { const c = window.__b.card(); const t = window.__b.clean(document.body.innerText); return { card: c ? window.__x.box(c.getBoundingClientRect()) : null, said: c ? window.__b.clean(c.innerText) : '', times: (t.match(/Can't show the map/g) || []).length, desk: /Can't show the desk/.test(t), map: !!window.__b.map(), marks: window.__b.map() ? window.__b.map().querySelectorAll('[data-n]').length : 0, ahead: /What's planned from here|Your next gate|In progress/.test(t), rows: document.querySelectorAll('[data-k="tl-list"] [data-event]').length }; });
const FOOT = { folded: { need: 4.5, color: ['text-1'] } };
// The rest of the page: its list, the plan below, the bar and its panel, the pills and the tab bar.
async function works(s, errs, where, rows) {
  const o = await state(s); if (o.desk) errs.push(`${where}: "Can't show the desk"`); if (!WORDS.test(o.said) || o.times !== 1) errs.push(`${where}: the card reads "${o.said.slice(0, 90)}", and it is said ${o.times} times`); if (o.map) errs.push(`the setting, ${where}: a map is drawn`); if (o.rows < rows) errs.push(`${where}: ${o.rows} rows, not ${rows}`); if (!o.ahead) errs.push(`${where}: no plan below Now`); const l = await s.line(); if (!l || !/thing|wait/.test(l.t.replace(WORDS, ''))) errs.push(`${where}: the line at the foot reads "${l && l.t}"`);
  if (!(await s.bar()).there) errs.push(`${where}: no bar`); else { await s.openPanel().then((q) => { if (!q.waits.length) errs.push(`${where}: the panel is empty`); }).catch((e) => errs.push(`${where}: ${e.message}`)); await s.page.keyboard.press('Escape'); await s.shut().catch(() => {}); }
  await s.page.locator('.tl-pill.proj summary').first().tap(); await s.page.waitForTimeout(300); if (!(await s.x(() => !!document.querySelector('.tl-pill.proj[open]')))) errs.push(`${where}: the project pill does not open`); await s.x(() => { const d = document.querySelector('.tl-pill.proj[open] summary'); if (d) d.click(); }); const y0 = await s.x(() => scrollY); await s.drag(200, 10); if (!((await s.x(() => scrollY)) > y0 + 100)) errs.push(`${where}: the page does not scroll`); return o;
}

test('S-031 AC8: a map that can\'t be drawn', { concurrency: 2 }, async (t) => {
  const all = [];
  for (const name of ['mapBase', 'mapModel', 'mapNode']) all.push(t.test(`${name} throws from the first draw: the list, the plan, the bar, the panel, the pills and the tab bar work; the card says so once, as low as when folded; the error is in the browser's log`, async (u) => {
    const w = await world(u); const p0 = await phone(w); const whole = await p0.at(); await whole.go(EV('/pull request/717')); await whole.rest(); const rows = (await state(whole)).rows; await whole.fold(); const slim = (await whole.standing()).card.h; await whole.page.close(); const errs = [];
    const v = await world(u); const p = await phone(v); await p.breakMap([name]); const s = await p.at(); assert.ok((await s.threw()) > 0, `the setting: ${name} was never called on the page`); const o = await works(s, errs, name, rows * 0.8); if (o.card && !near(o.card.h, slim, 1.5)) errs.push(`the card is ${o.card.h} px tall; folded it is ${slim}`); if (!s.logged.some((m) => new RegExp(`${name} is broken`).test(m))) errs.push(`the browser's log does not hold the error: ${s.logged.slice(0, 3).join(' | ').slice(0, 200)}`);
    const tab = (await s.buttons())['the tab bar'].box; await s.tapAt(tab.x + tab.w - 34, tab.y + tab.h / 2); await s.until('Needs you', (x) => /needs/.test(x.hash), 6000).catch(() => errs.push('the tab bar does not work')); assert.deepEqual(errs, []); assert.deepEqual(p.errors, []);
  }));

  for (const name of ['mapBase', 'mapModel', 'mapNode']) all.push(t.test(`${name} begins to throw on an open page, at a later draw: the card keeps its height and the row at the pointer its place; a filter is dropped with "The filter is off." and every row shows; at the next update after it is mended the map is back and nothing more is said`, async (u) => {
    const w = await world(u); const p = await phone(w); const s = await p.at(); const errs = []; await s.go(EV('/pull request/717')); await s.rest(); const rows = (await s.look()).ids.length; const a = await s.standing(); const memo = (n) => w.commit(SD, { [`research/s031-late-${n}-memo.md`]: `# A later memo, ${n}\n\nMilestone: M2\n\nLater.\n` }, `Add late memo ${n}`);
    await s.watch({ stand: true }); await s.breakMap([name]); memo(1); await s.pace(20); for (const end = Date.now() + 90000; Date.now() < end && !((await s.threw()) > 0 && WORDS.test((await state(s)).said));) await s.page.waitForTimeout(200); await s.pace(1); await s.rest(); assert.ok((await s.threw()) > 0, `the setting: ${name} was not called again`); const b = await s.standing(); const l = await s.watched(); const bad = l.find((f) => !f.stand.card || !near(f.stand.card.h, a.card.h, 0.6)); if (bad) errs.push(`the card became ${bad.stand.card ? `${bad.stand.card.h} px tall` : 'nothing'}, not ${a.card.h}`); if (!b.row || b.row.n !== a.row.n || !near(b.row.y, a.row.y, 3)) errs.push(`the row at the pointer went from ${JSON.stringify(a.row)} to ${JSON.stringify(b.row)}`); if (/The filter is off/.test((await state(s)).said)) errs.push('it says "The filter is off." though there was none'); await works(s, errs, name, rows * 0.8);
    await s.breakMap([]); memo(2); await s.pace(20); for (const end = Date.now() + 90000; Date.now() < end && !(await state(s)).map;) await s.page.waitForTimeout(200); await s.listed(60000); await s.pace(1); await s.rest(); const c = await state(s); if (!c.map || !c.marks) errs.push('mended, the map did not come back at the next update'); if (c.times) errs.push('mended, it still says it can\'t show the map');
    // with a filter on
    await s.go(EV('/pull request/717')); await s.rest(); const every = (await s.look()).ids.length; await s.pick('Only what was merged'); const cut = (await s.look()).ids.length; if (!(cut < every)) errs.push(`the setting: the filter left ${cut} of ${every} rows`); await s.breakMap([name]); memo(3); await s.pace(20); for (const end = Date.now() + 90000; Date.now() < end && !WORDS.test((await state(s)).said);) await s.page.waitForTimeout(200); await s.pace(1); await s.rest(); const d = await state(s); if (!/The filter is off\./.test(d.said)) errs.push(`with a filter on, the card reads "${d.said.slice(0, 120)}"`); if ((await s.look()).ids.length < every) errs.push(`with a filter on, ${(await s.look()).ids.length} of ${every} rows are shown`); assert.deepEqual(errs, []); assert.deepEqual(p.errors, []);
  }));

  for (const dark of [false, true]) all.push(t.test(`${dark ? 'dark' : 'light'}: "Can't show the map…" in ink, at least 4.5:1 with ink, amber and red passing behind`, async (u) => {
    const w = await world(u); const p = await phone(w); await p.breakMap(['mapNode']); const s = await p.at(P(SD), { dark }); await s.stripe(dark); const worst = {}; await s.go(EV('/pull request/717')); await s.rest(); const y0 = await s.x(() => scrollY); for (let k = 0; k < 11; k += 1) { await s.to(y0 - 20 * k); await s.shown(); await looks(s, FOOT, worst, { dark, where: 'the map broken', top: 0 }); } verdict(u, worst, ['folded'], 10);
  }));
  await Promise.all(all);
});
