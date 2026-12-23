// S-028 AC5 and AC6: the bar and the panel by name, keyboard and comfort setting, and what home and a project's page
// keep once the waiting cards leave them. Check author, from the frozen spec, before any work exists. Red today: home and
// a project's page list the waiting cards at the top, and there is no bar and no panel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, OWNER, P, STEPS, still } from './s028-lib.mjs';

const EV = [`${OWNER}/${SD}/gate/queue/P-002-criteria-2.md`, `${OWNER}/${SD}/stop/queue/P-001-stop-1.md`];
const cardsOnPage = (s) => s.x(() => [...document.querySelectorAll('main [data-wait]')].filter((e) => window.__x.shown(e) && !e.closest('[role="dialog"]')).map((e) => e.dataset.wait));
const focus = (s) => s.x(() => { const e = document.activeElement; const p = window.__x.panel(); return { bar: e === window.__x.bars()[0], inside: !!(p && p.contains(e)), heading: !!(p && e === window.__x.heading(p)), what: `${e.tagName} "${window.__x.name(e).slice(0, 40)}"` }; });

test('S-028 AC5, AC6: names, keyboard, comfort settings, and home', { concurrency: 3 }, async (t) => {
  const w = await world(t); const ph = await phone(w); await (await ph.open('#/t/')).page.close(); const all = []; const sub = (...a) => all.push(t.test(...a));

  sub('AC5: the bar is a button named as the badge is, says whether the panel is open, and drawn back is still there by name', async () => {
    const s = await ph.open(P(SD)); const b = await s.full(); const badge = (await s.look()).badgeLabel; assert.equal(b.name, 'Needs you, 10 waiting'); assert.equal(b.name, badge); assert.equal(b.expanded, 'false');
    const hid = await s.x(() => !!window.__x.bars()[0].closest('[aria-hidden="true"],[inert]')); assert.equal(hid, false); const stop = await s.keepScrolling(2); await s.see('the bar drawn back', (o) => o.bar.back, 10000); const d = await s.bar(); const tree = await s.x(() => { const e = window.__x.bars()[0]; return { hidden: !!e.closest('[aria-hidden="true"],[inert]'), tab: e.tabIndex }; }); await stop(); assert.equal(d.name, 'Needs you, 10 waiting'); assert.deepEqual(tree, { hidden: false, tab: 0 });
    await s.full(); await s.openPanel(); assert.equal((await s.bar()).expanded, 'true'); await s.tapBar(); await s.shut(); assert.equal((await s.bar()).expanded, 'false'); await s.page.close();
  });

  sub('AC5: it comes next after the tab bar in reading order, on home and on a project\'s page', async () => {
    for (const h of ['#/t/', P(SD)]) { const s = await ph.open(h); await s.full(); const next = await s.x(() => { const l = [...document.querySelectorAll('a[href],button,summary,input,textarea,[tabindex]:not([tabindex="-1"]),[role="button"]')].filter((e) => window.__x.shown(e) && !e.closest('[inert],[aria-hidden="true"]')); const tabs = l.filter((e) => e.closest('.tl-tabbar')); const i = l.indexOf(tabs[tabs.length - 1]); const n = l[i + 1]; return n ? (n === window.__x.bars()[0] ? 'the bar' : window.__x.name(n)) : 'nothing'; }); assert.equal(next, 'the bar', h); await s.page.close(); }
  });

  sub('AC5: the panel is a dialog with a heading; focus goes to the heading, stays inside by Tab and Shift+Tab, and returns to the bar on closing', async () => {
    const errs = []; const s = await ph.open(P(SD)); await s.full(); await s.x(() => window.__x.bars()[0].focus()); await s.page.keyboard.press('Enter'); await s.see('the panel, opened by the keyboard', (o) => o.panel.open); await still(s);
    const d = await s.x(() => { const p = window.__x.panel(); return { modal: p.getAttribute('aria-modal'), named: window.__x.name(p), outside: [...document.querySelectorAll('main a,main button')].some((e) => window.__x.shown(e) && !e.closest('[inert],[aria-hidden="true"],[role="dialog"]')) }; }); if (!/^Needs you/.test(d.named)) errs.push(`it is named "${d.named}"`); if (d.modal !== 'true' && d.outside) errs.push('the page behind is still there for a screen reader');
    const f = await focus(s); if (!f.heading) errs.push(`focus went to ${f.what}, not its heading`);
    for (const key of ['Tab', 'Shift+Tab']) { const seen = new Set(); for (let i = 0; i < 32; i += 1) { await s.page.keyboard.press(key); const g = await focus(s); seen.add(g.what); if (!g.inside) { errs.push(`${key} left it for ${g.what}`); break; } } if (seen.size < 5) errs.push(`${key} reached only ${[...seen].join(', ')}`); }
    await s.page.keyboard.press('Escape'); await s.shut(); const g = await focus(s); if (!g.bar) errs.push(`on closing, focus went to ${g.what}, not the bar`);
    await s.openPanel(); await s.x(() => { const b = [...window.__x.panel().querySelectorAll('button')].find((e) => /close/i.test(window.__x.name(e))); b.click(); }); await s.shut(); if (!(await focus(s)).bar) errs.push('closed by its close button, focus did not return to the bar');
    await s.page.close(); assert.deepEqual(errs, []);
  });

  sub('AC5: with reduced motion the panel and the bar change at once, with no slide; without it the panel slides from the right', async () => {
    for (const [reduced, last] of [[true, true], [false, false], [false, false], [false, true]]) { // the slide: three looks, since a busy machine can paint too few frames of one
      const s = await ph.open(P(SD), { media: reduced ? { reducedMotion: 'reduce' } : {} }); await s.full(); await s.record(); await s.tapBar(); await s.see('the panel', (o) => o.panel.open); await s.page.waitForTimeout(700); const f = (await s.stopped()).filter((x) => x.panel !== null); const xs = [...new Set(f.map((x) => Math.round(x.panel)))];
      if (!last && xs.length <= 2) { await s.page.close(); continue; }
      if (reduced) assert.ok(xs.length <= 2, `it slid, through ${xs.join(', ')}`); else { assert.ok(xs.length > 2, `it stood at ${xs.join(', ')} only`); assert.ok(xs[0] > xs[xs.length - 1], 'it did not come from the right'); }
      if (reduced) { await s.tapBar(); await s.shut(); await s.page.waitForTimeout(700); await s.record(); const drew = async () => { for (const end = Date.now() + 5000; Date.now() < end && !(await s.x(() => { const r = window.__x.rec; return r.length > 0 && r[r.length - 1].full; }));) await s.page.waitForTimeout(50); }; await drew(); const stop = await s.keepScrolling(3); await s.see('the bar drawn back', (o) => o.bar.back, 10000); await s.page.waitForTimeout(200); await stop(); await s.see('the bar full', (o) => o.bar.full); await drew(); const sizes = [...new Set((await s.stopped()).map((x) => `${Math.round(x.face.w)}x${Math.round(x.face.h)}`))]; assert.deepEqual(sizes.sort(), ['28x104', '5x64'], 'the bar passed through other sizes'); }
      await s.page.close(); if (!reduced) break;
    }
  });

  sub('AC5: on a computer it is the same bar at the window\'s right edge, and opens the same panel', async () => {
    const s = await ph.open(P(SD)); await s.page.setViewportSize({ width: 1280, height: 800 }); await s.page.waitForTimeout(400); const b = await s.full(); assert.ok(Math.abs(b.right - 4) <= 1, `it stands ${b.right} px from the window's edge`); await s.page.mouse.click(b.touch.x + 22, b.touch.y + 60); await s.see('the panel', (o) => o.panel.open); await still(s); const p = await s.panel(); assert.equal(p.waits.length, 10); assert.ok(p.box.r <= b.face.x + 0.5 && p.box.r > 1200, `the panel stands from ${p.box.x} to ${p.box.r}`); await s.page.close();
  });

  sub('AC6: home has no waiting card: one line, "10 things need you, in 2 projects.", that opens the panel, then Projects', async () => {
    const s = await ph.open('#/t/'); await s.until('home\'s line', (o) => o.sentence, 5000); const errs = []; const got = await cardsOnPage(s); if (got.length) errs.push(`${got.length} waiting cards stand on home`);
    const line = await s.x(() => { const h = document.querySelector('[data-screen="home"]'); const l = window.__x.all('*', h).filter((e) => window.__x.shown(e) && /^\d+ things? needs? you\b/.test(window.__x.words(e))).pop(); return l ? { t: window.__x.words(l.closest('button,a,[role="button"],p') || l) } : null; }); if (!line || line.t !== '10 things need you, in 2 projects.') errs.push(`its line reads "${line && line.t}"`);
    const text = (await s.look()).text; if (/Start at the top/.test(text)) errs.push('"Start at the top." is still there'); if (/Your actions, most important first/i.test(text)) errs.push('its old heading is still there');
    const gap = await s.x(() => { const h = document.querySelector('[data-screen="home"]'); const l = window.__x.all('*', h).filter((e) => window.__x.shown(e) && /^\d+ things? needs? you\b/.test(window.__x.words(e))).pop(); const p = window.__x.all('h2,h3', h).find((e) => window.__x.shown(e) && /^Projects$/i.test(window.__x.words(e))); return l && p ? p.getBoundingClientRect().y - l.getBoundingClientRect().bottom : null; }); if (gap === null || gap < 0 || gap > 60) errs.push(`Projects stands ${gap} px under it`);
    await s.page.getByText(/^10 things need you/).last().tap(); await s.see('the panel, opened by home\'s line', (o) => o.panel.open && o.panel.waits.length === 10).catch((e) => errs.push(e.message)); await s.page.close(); assert.deepEqual(errs, []);
  });

  sub('AC6: a project\'s page has no waiting card; its pill keeps the count and its menu of projects; each step keeps its own row', async () => {
    const s = await ph.open(P(SD)); const errs = []; const got = await cardsOnPage(s); if (got.length) errs.push(`${got.length} waiting cards stand on the page`); const o = await s.look(); if (o.pill !== '9') errs.push(`its pill reads ${o.pill}`); for (const id of EV) if (!o.ids.includes(id)) errs.push(`${id} has no row`);
    await s.page.locator('.tl-pill.proj summary').tap(); await s.page.waitForTimeout(300); const menu = await s.x(() => [...document.querySelectorAll('.tl-pill.proj [role="menuitem"]')].filter(window.__x.shown).map(window.__x.words)); if (menu.length !== 3 || !menu.some((m) => /Model-Lab 1/.test(m))) errs.push(`its menu holds ${menu.join(', ')}`); await s.page.close(); assert.deepEqual(errs, []);
  });

  sub('AC6: the Needs you tab stays a page of its own, with its badge and all ten steps', async () => {
    const s = await ph.open('#/t/'); await s.openNeedsYou(); const o = await s.until('the Needs you tab', (x) => x.waits.length > 0 && x.hash === '#/t/needs' && !x.dialog); for (const end = Date.now() + 5000; Date.now() < end && (await cardsOnPage(s)).length < 10;) await s.page.waitForTimeout(100); assert.deepEqual(await cardsOnPage(s), STEPS(w)); assert.equal(o.badge, '10'); assert.match(o.text, /Waiting on you/i); await s.page.close();
  });

  await Promise.all(all); assert.deepEqual(ph.errors, []);
});

test('S-028 AC6: with nothing waiting, home keeps its calm line and has no line that opens a panel', async (t) => {
  const w = await world(t, { quiet: true }); const s = await (await phone(w)).open('#/t/'); const o = await s.look(); assert.equal(o.nothing, true); assert.ok(!/things? needs? you/i.test(o.text.replace(/Nothing needs you/gi, '')), o.text); assert.equal((await s.bar()).there, false);
});
