// S-040 AC1 and AC2: the timeline's home with no bar on it, and what takes over what the bar did there. A real page in a
// real browser, tapped and scrolled, each picture looked at. Check author, from the frozen spec, before any work exists.
// Red today: the bar stands on home.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, open, homeErrs, still, ML, answered } from './s040-lib.mjs';

const bottom = (s) => s.x(() => document.documentElement.scrollHeight - innerHeight);

test('S-040 AC1, AC2: home', { concurrency: 1 }, async (t) => {
  const w = await world(t); const ph = await phone(w); await (await ph.open('#/t/')).page.close();

  for (const [what, size, dark] of [['390 by 600', { width: 390, height: 600 }, false], ['440 by 956, dark', { width: 440, height: 956 }, true]]) {
    await t.test(`AC1: at ${what}, no bar stands on home, whole or drawn back, and nothing in its place: at the top, while the page scrolls, at rest, at the end`, async () => {
      const s = await open(ph, '#/t/', { size, dark }); await s.settled(3000); const errs = []; await s.watch(); await s.page.waitForTimeout(300); errs.push(...homeErrs(await s.watched(), 'at the top'));
      await s.watch(); await s.drag(200, 4); await s.page.waitForTimeout(100); errs.push(...homeErrs(await s.watched(), 'while it scrolls down')); await s.watch(); await s.page.waitForTimeout(900); await s.drag(-20, 4); errs.push(...homeErrs(await s.watched(), 'at rest, and scrolled up a little'));
      await s.to(await bottom(s)); await s.watch(); await s.page.waitForTimeout(900); errs.push(...homeErrs(await s.watched(), 'at the end')); await s.page.close(); assert.deepEqual(errs, []);
    });
  }

  await t.test('AC1: the arrow on a project\'s card, with the card where the bar stood, is the owner\'s to tap: it opens the project', async () => {
    const s = await open(ph, '#/t/', { size: { width: 390, height: 600 } }); await s.settled(3000); const at = await s.x(() => {
      const mid = innerHeight * 0.62 - 60; const a = window.__x.all('main a[href^="#/t/p/"]').filter((e) => window.__x.shown(e) && !/\/(e|s|r)\//.test(e.getAttribute('href')) && e.getBoundingClientRect().right > innerWidth - 60); const max = document.documentElement.scrollHeight - innerHeight;
      for (const e of a) { const r = e.getBoundingClientRect(); const y = r.y + scrollY + r.height / 2 - mid; if (y < 0 || y > max) continue; window.__x.finger(y); scrollTo({ top: y, behavior: 'instant' }); return { href: e.getAttribute('href'), x: r.right - 10, y: mid }; } return null;
    }); assert.ok(at && at.x > 390 - 44, `the setting: no project's card can be brought where the bar stood (${JSON.stringify(at)})`);
    await s.page.waitForTimeout(900); await s.page.touchscreen.tap(at.x, at.y); await s.until(`the project's page, by its card's arrow`, (o) => o.hash === at.href && !(o.dialog), 5000); await s.page.close();
  });

  await t.test('AC1: scrolled far down, the Needs you tab is there at rest, with its number, and opens the list as a page', async () => {
    const s = await open(ph, '#/t/', { size: { width: 390, height: 600 } }); await s.settled(3000); await s.drag(300, 10); await s.page.waitForTimeout(1000); assert.equal((await s.look()).badge, '10'); await s.tab('Needs you'); const o = await s.until('the Needs you page', (x) => x.hash === '#/t/needs' && x.waits.length === 10, 5000); assert.ok(!(await s.panel()).open, 'it opened as a panel'); assert.ok(o); await s.page.close();
  });

  await t.test('AC1, awkward: home opened by an address that was not found: no bar, and home\'s line opens the panel', async () => {
    const s = await open(ph, '#/t/p/no-such-project', { wait: false }); await s.wait('home, whole, with the line that says so', (o) => o.screen === 'home' && /^10 things/.test(o.line || ''), 30000); assert.match(await s.text(), /could not be found|can.t find|couldn.t find|no such|not found/i); await s.pace(1); await s.watch(); await s.page.waitForTimeout(500);
    await s.tapLine(); await s.see('the panel', (o) => o.panel.open && o.panel.waits.length === 10); await s.page.keyboard.press('Escape'); await s.shut(); assert.deepEqual(homeErrs(await s.watched(), 'not found'), []); await s.page.close();
  });

  // The five ways left to close it (a second tap on the bar is gone with the bar).
  const ways = {
    'its close button': (s) => s.tapClose(),
    'a tap where the bar stood': (s) => s.page.touchscreen.tap(390 - 18, 844 * 0.62 - 60),
    'a swipe right': async (s, p) => { const c = await ph.context.newCDPSession(s.page); const y = p.box.y + 300; let x = p.box.x + 40; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let k = 0; k < 14; k += 1) { x += 18; await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); await s.page.waitForTimeout(16); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
    Escape: (s) => s.page.keyboard.press('Escape'),
    'the phone\'s Back': (s) => s.x(() => history.back()),
  };
  for (const [how, close] of Object.entries(ways)) {
    await t.test(`AC2: opened by home's line and closed by ${how}: still on home, no bar in any picture, and focus on home's line`, async () => {
      const s = await open(ph, '#/t/bell'); await s.go('#/t/'); await s.wait('home', (o) => o.screen === 'home' && o.line); await s.full(); await s.watch(); await s.x(() => window.__x.line().focus()); await s.page.keyboard.press('Enter'); await s.see('the panel, all ten in it', (o) => o.panel.open && o.panel.waits.length === 10); await still(s); const p = await s.panel();
      await close(s, p); await s.shut(); await s.page.waitForTimeout(450); const o = await s.now(); const errs = homeErrs(await s.watched(), 'open and shut'); if (o.screen !== 'home' || (await s.x(() => location.hash)) !== '#/t/') errs.push(`it is on ${o.screen}`); if (o.focus !== 'home\'s line') errs.push(`focus is on ${o.focus}`); await s.page.close(); assert.deepEqual(errs, []);
    });
  }

  await t.test('AC2: a panel kept open across a reload opens again on home, and closes to home\'s line', async () => {
    const s = await open(ph, '#/t/'); await s.openPanel(); await s.page.reload({ waitUntil: 'commit' }); await s.see('the panel open again', (o) => o.panel.open && o.panel.waits.length === 10, 15000); await s.eye(); await s.watch(); await still(s); await s.page.keyboard.press('Escape'); await s.shut(); await s.page.waitForTimeout(450); const o = await s.now(); assert.deepEqual(homeErrs(await s.watched(), 'after a reload'), []); assert.equal(o.focus, 'home\'s line'); await s.page.close();
  });
  assert.deepEqual(ph.errors, []);
});

test('S-040 AC2, awkward: the last step answered with the panel open on home: it closes to the Needs you tab', async (t) => {
  const w = await world(t, { quiet: true, ml: { ask: 'P-001-ml-question' } }); w.all = 1; const ph = await phone(w); const s = await open(ph, '#/t/'); await s.x(() => window.__x.line().focus()); await s.page.keyboard.press('Enter'); await s.see('the panel', (o) => o.panel.open && o.panel.waits.length === 1); answered(w, ML, 'P-001-ml-question'); await s.pace(6); await s.see('nothing left in it', (o) => o.panel.open && o.panel.waits.length === 0, 60000);
  await s.pace(1); await s.watch(); await s.page.keyboard.press('Escape'); await s.shut(); await s.page.waitForTimeout(450); const o = await s.now(); assert.deepEqual(homeErrs(await s.watched(), 'the last one answered'), []); assert.equal(o.line, null); assert.equal(o.focus, 'the Needs you tab'); assert.deepEqual(ph.errors, []);
});
