// S-031 AC3: each screen of the timeline fades what it has and nothing else; where there is no map, or it is folded, a
// solid strip of the page's ground stands behind the top row and goes with it. Check author, from specs/S-031.md (frozen
// 2026-12-24), before any work exists. Red today: nothing but the bar fades.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, PF, P, EV, ENC, isShown, isAway, say, token, far, glassErrs, cardOf, pic, near } from './s031-lib.mjs';

// Every control and heading of the screen: how much of it is seen, and where it stands on the page.
const REST = () => { const B = window.__b; const own = Object.values(B.pieces()).map(([e]) => e).filter(Boolean); return [...document.querySelectorAll('main a,main button,main summary,main h1,main h2')].filter((e) => B.there(e) && !own.some((o) => o === e || o.contains(e) || e.contains(o)) && !e.closest('[role="dialog"],[data-k="tl-map"],svg,details:not([open]) > :not(summary)')).slice(0, 60).map((e, i) => ({ i, n: window.__x.name(e).slice(0, 40), o: Number(B.seen(e).toFixed(2)) })); };

test('S-031 AC3: what each screen fades', { concurrency: 2 }, async (t) => {
  const w = await world(t); const p = await phone(w); const all = []; const sub = (...a) => all.push(t.test(...a));
  for (const [name, hash, want] of [['home', '#/t/', 1], ['the Needs you tab', '#/t/needs', 1], ['a project\'s page', P(SD), 5]]) sub(`${name}: ${want === 1 ? 'the tab bar alone fades; its heading, the bell and More scroll away with the page' : 'the tab bar, the round button, both pills and the bell'}`, async () => {
    const s = await p.at(hash, { size: { width: 390, height: 600 } }); const errs = []; const o = await s.shown(); const there = Object.entries(o).filter(([, x]) => x).map(([n]) => n); if (there.length !== want) errs.push(`it has ${there.join(', ')}`); const a = await s.x(REST); await s.leave(60).catch((e) => errs.push(e.message)); const b = await s.x(REST); for (const x of a) { const y = b.find((q) => q.n === x.n && q.i === x.i); if (y && y.o < x.o - 0.03) errs.push(`"${x.n}" fades too, to ${y.o}`); } if (hash === '#/t/needs' && (await s.bar()).there) errs.push('the setting: a bar on the Needs you tab'); await s.page.close(); assert.deepEqual(errs, []);
  });

  sub('a project whose page keeps no list, so no map: the tab bar, the pills and the bell fade, and with them a solid strip of the page\'s ground behind the top row', async () => {
    const errs = []; for (const dark of [false, true]) {
      const s = await p.at(P(PF), { dark, size: { width: 390, height: 480 }, css: 'main p,main h2,main h3,main li,main [data-event]{background:#c33!important;box-shadow:-60px 0 0 #c33,60px 0 0 #c33!important}' }); if (await s.x(() => !!window.__b.card())) errs.push('the setting: it has a map'); const room = await s.x(() => document.documentElement.scrollHeight - innerHeight); if (room < 120) errs.push(`the setting: ${room} px to scroll`); await s.to(Math.min(room - 70, 160)); await s.page.waitForTimeout(900); const o = await s.shown(); const row = o['the project pill'].box; const ground = token('ground', dark); const m = dark ? 'dark' : 'light';
      const look = async () => { const i = await pic(s, { x: 0, y: 0, width: 390, height: 64 }); let own = 0; let n = 0; for (let y = 2; y < row.b; y += 2) for (const x of [2, 5, 9, 384, 387]) { n += 1; if (far(i.px(x, y), ground) <= 4) own += 1; } return own / n; }; const a = await look(); if (a < 0.98) errs.push(`${m}: beside the top row ${Math.round(a * 100)}% is the page's ground: the strip is not solid`); await s.leave(50).catch((e) => errs.push(e.message)); const seen = []; for (let k = 0; k < 4; k += 1) { seen.push(await look()); await s.drag(12, 6); } if (Math.min(...seen) > 0.9) errs.push(`${m}: with the buttons away the strip still covers the page (${seen.map((v) => Math.round(v * 100)).join(', ')}% ground)`); await s.page.close();
    } assert.deepEqual(errs, []);
  });

  sub('the map folded: the strip fades with the top row and rows show in its place; the folded card stays where it is, as glass', async () => {
    const errs = []; for (const dark of [false, true]) {
      const s = await p.at(P(SD), { dark }); await s.stripe(dark); await s.go(EV('/pull request/717')); await s.stillMap(); await s.fold(); const m = dark ? 'dark' : 'light'; const o = await s.shown(); const row = o['the project pill'].box; const c0 = await cardOf(s, dark); errs.push(...glassErrs(c0, dark, `${m}, folded`)); if (c0.box.y < row.b - 1) errs.push(`${m}: the folded card starts at ${c0.box.y.toFixed(0)}, not under the top row (${row.b.toFixed(0)})`); const ground = token('ground', dark); const look = async () => { const i = await pic(s, { x: 0, y: 0, width: 390, height: 60 }); let own = 0; let n = 0; for (let y = 2; y < row.b; y += 2) for (const x of [2, 5, 9, 384, 387]) { n += 1; if (far(i.px(x, y), ground) <= 4) own += 1; } return own / n; };
      const a = await look(); if (a < 0.98) errs.push(`${m}: behind the top row ${Math.round(a * 100)}% is the page's ground: the strip is not solid`); await s.leave(60).catch((e) => errs.push(e.message)); const b = await look(); if (b > 0.6) errs.push(`${m}: with the buttons away the strip is still there: ${Math.round(b * 100)}% ground`); const c1 = await cardOf(s, dark); if (!near(c1.box.y, c0.box.y, 0.6) || !near(c1.box.h, c0.box.h, 0.6)) errs.push(`${m}: the folded card moved from ${c0.box.y} to ${c1.box.y}`); errs.push(...glassErrs(c1, dark, `${m}, folded, the buttons away`)); await s.page.close();
    } assert.deepEqual([...new Set(errs)], []);
  });

  sub('an event, the bell\'s page, More, the Words sheet and a record: the page behind holds what it showed, and the sheet\'s own controls never fade', async () => {
    const errs = []; for (const h of [EV('/stop/queue/P-001-stop-1.md'), '#/t/bell', '#/t/more', '#/t/words', `#/t/p/${ENC}/r/${encodeURIComponent('queue/P-001-stop-1.md')}`]) { const s = await p.at(P(SD)); await s.to(300); await s.page.waitForTimeout(900); await s.go(h); await s.page.waitForTimeout(1200); const dialog = await s.x(() => window.__x.dialogs().some(window.__x.shown)); if (!dialog) { await s.page.close(); continue; } const own = () => s.x(() => [...window.__x.dialogs().filter(window.__x.shown)[0].querySelectorAll('a,button')].filter(window.__b.there).map((e) => Number(window.__b.seen(e).toFixed(2)))); const a = await own(); await s.watch(); await s.x(() => { const d = window.__x.dialogs().filter(window.__x.shown)[0]; for (const e of [d, ...d.querySelectorAll('*')]) if (e.scrollHeight > e.clientHeight + 4) { window.__x.finger(60); e.scrollTop += 60; } }); await s.page.waitForTimeout(500); const l = await s.watched(); const b = await own(); if (a.some((v, i) => b[i] !== undefined && b[i] < v - 0.03)) errs.push(`${h}: a control of the sheet fades`); const bad = l.find((f) => Object.values(f.o).some((v) => v !== null && v < 0.97)); if (bad) errs.push(`${h}: behind it, ${say(bad.o)}`); await s.page.close(); } assert.deepEqual(errs, []);
  });

  sub('the core screens change nothing: a scroll there fades nothing that stands still', async () => {
    const s = await p.at('#/', { wait: false }); await s.page.waitForTimeout(2500); await s.pace(1); const read = () => s.x(() => [...document.querySelectorAll('body *')].filter((e) => window.__b.there(e) && /fixed|sticky/.test(getComputedStyle(e).position) && !/^Needs you/.test(window.__x.name(e)) && !e.closest('#x8')).map((e) => window.__b.faint(e))); const a = await read(); await s.pace(0.02); await s.drag(120, 12); await s.page.waitForTimeout(500); const b = await read(); await s.page.close(); assert.deepEqual(b, a);
  });

  await Promise.all(all); assert.deepEqual(p.errors, []); assert.ok(isShown && isAway);
});
