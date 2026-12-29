// S-028 AC4: the panel, opened by a real tap, on home's line on home (S-040 AC1) and on the bar on a project's page: what it holds, how fast it
// comes, every way it closes, and the page behind it, which stands exactly where it was. Check author, from the frozen
// spec, before any work exists. Red today: the desk has no bar and no panel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, ML, PF, P, repo, STEPS, sleep, still, answered } from './s028-lib.mjs';

const STOP = `${repo(SD)}/stop/queue/P-001-stop-1.md`;
const lanes = (t) => { const all = []; return { sub: (...a) => { all.push(t.test(...a)); }, done: () => Promise.all(all) }; };

test('S-028 AC4: the panel', { concurrency: 2 }, async (t) => {
  const w = await world(t); const ph = await phone(w); await (await ph.open('#/t/')).page.close(); const order = STEPS(w); // the sample's ten, in S-020 J4's rank
  const { sub, done } = lanes(t);

  for (const [n, hash] of [['home', '#/t/'], ['a project\'s page', P(SD)], ['another project\'s page', P(PF)]]) {
    for (const how of hash === '#/t/' ? ['line'] : ['full', 'drawn back']) {
      sub(`${how === 'line' ? 'home\'s line tapped' : `the bar tapped ${how}`} on ${n}: the panel holds every waiting step of every project, in their order, each with its Show on timeline, under its heading and count`, async () => {
        const s = await ph.open(hash); await s.full(); const errs = [];
        if (how === 'drawn back') { await s.page.setViewportSize({ width: 390, height: 560 }); await s.full(); const stop = await s.keepScrolling(1); await s.see('the bar drawn back', (o) => o.bar.back, 10000); await s.tapBar(); await stop(); } else await (how === 'line' ? s.tapLine() : s.tapBar());
        await s.see('the panel open', (o) => o.panel.open); await still(s); const p = await s.panel();
        assert.deepEqual(p.waits.map((c) => c.id), order, 'its steps, in S-020 AC18\'s order');
        for (const c of p.waits) if (!/Show on timeline/.test(c.text) || !/(Decide what's next|Answer)/.test(c.text)) errs.push(`${c.id} lacks a button: ${c.text}`);
        if (!/^Needs you\b.*\b10$/.test(p.heading)) errs.push(`its heading reads "${p.heading}"`);
        if (!p.text.includes('Your actions, most important first')) errs.push('"Your actions, most important first" is missing');
        const link = await s.x(() => { const a = [...window.__x.panel().querySelectorAll('a[href="#/t/needs"]')].find(window.__x.shown); return a ? window.__x.words(a) : null; }); if (!link) errs.push('no link to the Needs you tab');
        else { await s.page.locator('[role="dialog"]:visible a[href="#/t/needs"]').first().tap(); await s.see('the Needs you tab, with the panel closed', (o) => !o.panel.open && !o.panel.dialog); if (await s.x(() => location.hash) !== '#/t/needs') errs.push('the link did not open the Needs you tab'); }
        await s.page.close(); assert.deepEqual(errs, []);
      });
    }
  }

  // ---- closing: six ways, the page exactly where it was ----
  const ways = {
    'a second tap on the bar': (s) => s.tapBar(),
    'its close button': (s) => s.x(() => { const b = [...window.__x.panel().querySelectorAll('button')].find((e) => /close/i.test(window.__x.name(e))); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }).then((c) => s.page.touchscreen.tap(c.x, c.y)),
    'a tap outside': async (s, p) => { await s.page.touchscreen.tap(Math.max(3, p.box.x / 2), 500); },
    'a swipe right': async (s, p) => { const c = await ph.context.newCDPSession(s.page); const y = p.box.y + 300; let x = p.box.x + 40; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let k = 0; k < 14; k += 1) { x += 18; await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); await s.page.waitForTimeout(16); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
    Escape: (s) => s.page.keyboard.press('Escape'),
    'the phone\'s Back': (s) => s.x(() => history.back()),
  };
  for (const [how, close] of Object.entries(ways)) {
    sub(`closed by ${how}: the page stands exactly where it was, to the pixel, with the same folds open`, async () => {
      const s = await ph.open('#/t/'); await s.go(P(SD)); await s.listed(); await s.full(); // so Back has somewhere to go
      const first = s.page.locator('[data-k="tl-list"] details.tl-lv summary').first(); if (!await first.evaluate((e) => e.parentElement.open)) await first.tap(); /* the phone remembers an open one (S-049 AC7) */ await s.page.waitForTimeout(500);
      await s.to(713); await s.rested(); await s.pixels(); await s.rested(); /* a first picture may stir the bar */ const was = await s.stand(); const a = await s.pixels(); assert.ok(was.folds.length > 0 && was.y > 600, 'the page was not set up');
      const p = await s.openPanel(); const under = await s.stand(); assert.deepEqual(under, was, 'the page moved as the panel opened');
      await close(s, p); await s.shut(); await s.full(); const now = await s.stand(); assert.deepEqual(now, was, 'the page is not where it was');
      await s.x(() => document.activeElement && document.activeElement.blur()); let diff = Infinity; for (const end = Date.now() + 2500; diff >= 60 && Date.now() < end;) { const b = await s.pixels(); diff = 0; for (let i = 0; i < a.px.length; i += 1) if (Math.abs(a.px[i] - b.px[i]) > 24) diff += 1; }
       assert.ok(diff < 60, `${diff} parts of the picture differ from before it opened`); // the slide may still be leaving at the first look
      await s.page.close();
    });
  }

  sub('nothing else closes it: a tap on a card\'s words, a swipe left, a scroll of its list, the desk hidden and shown', async () => {
    const s = await ph.open(P(SD)); await s.full(); const p = await s.openPanel(); const c = await ph.context.newCDPSession(s.page); const swipe = async (x0, y0, dx, dy) => { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] }); for (let k = 1; k <= 10; k += 1) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (dx * k) / 10, y: y0 + (dy * k) / 10 }] }); await s.page.waitForTimeout(16); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await s.page.waitForTimeout(400); };
    const open = async (what) => assert.ok((await s.panel()).open, `${what} closed it`);
    await s.page.touchscreen.tap(p.waits[0].box.x + 60, p.waits[0].box.y + 45); await s.page.waitForTimeout(300); await open('a tap on a card\'s words');
    await swipe(p.box.x + 250, 400, -160, 0); await open('a swipe left'); const y0 = (await s.panel()).waits[0].box.y; await swipe(p.box.x + 150, 600, 0, -300); await open('a scroll of its list'); assert.ok((await s.panel()).waits[0].box.y < y0 - 100, 'its list does not scroll');
    await s.hide(true); await s.page.waitForTimeout(200); await s.hide(false); await s.page.waitForTimeout(500); await open('hiding and showing the desk'); await s.page.close();
  });

  sub('the page behind does not scroll or move while it is open: a drag past the list\'s end, a drag on what is outside, a wheel', async () => {
    const s = await ph.open(P(SD)); await s.full(); await s.to(300); await s.rested(); const was = await s.stand(); const p = await s.openPanel(); const c = await ph.context.newCDPSession(s.page);
    await s.x(() => { const d = window.__x.panel(); for (const e of [d, ...d.querySelectorAll('*')]) if (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 1e6; });
    for (const [x, y] of [[p.box.x + 150, 600], [6, 600]]) for (const d of [-1, 1]) { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let k = 1; k <= 12; k += 1) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + d * k * 16 }] }); await s.page.waitForTimeout(12); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await s.page.waitForTimeout(250); }
    await s.page.mouse.move(6, 500); await s.page.mouse.wheel(0, 400); await s.page.waitForTimeout(300);
    assert.deepEqual(await s.stand(), was); await s.page.close();
  });

  for (const [n, id] of [['Decide what\'s next', 'P-001-stop-1'], ['Answer', 'question:P-001-second-question']]) {
    sub(`${n} opens that step's sheet over the panel, and closing the sheet returns to the same card at the same place`, async () => {
      const s = await ph.open('#/t/'); await s.full(); await s.to(90); await s.rested(); const y = await s.x(() => scrollY); await s.openPanel(); const card = s.page.locator(`[role="dialog"]:visible [data-wait="${id}"]`); await card.scrollIntoViewIfNeeded(); await still(s); await s.page.waitForTimeout(150);
      const at = (await s.panel()).waits.find((c) => c.id === id).box; await card.getByText(n === 'Answer' ? /^Answer$/ : /^Decide what.s next$/).first().tap();
      const sheet = await s.until('its sheet', (o) => o.dialog && /Open on GitHub/.test(o.dialog), 5000).catch(() => s.look()); assert.ok(/Open on GitHub/.test(sheet.text) && !(await s.bar()).there, `the step's sheet did not open: ${String(sheet.dialog).slice(0, 80)}`);
      await s.page.locator('[role="dialog"]:visible').filter({ hasText: 'Open on GitHub' }).locator('[aria-label="Close"]:visible').first().tap(); await s.see('the panel again', (o) => o.panel.open); await still(s); await s.page.waitForTimeout(300);
      const now = (await s.panel()).waits.find((c) => c.id === id).box; assert.ok(Math.abs(now.y - at.y) <= 1, `its card stood at ${at.y}, and now at ${now.y}`); await s.tapClose(); await s.shut(); assert.equal(await s.x(() => location.hash), '#/t/', 'the page under it is another'); assert.ok(Math.abs((await s.x(() => scrollY)) - y) <= 1, 'the page under it moved'); await s.page.close();
    });
  }

  sub('Show on timeline: the panel is no dialog from the tap on, not after its slide, and it closes', async () => {
    const s = await ph.open('#/t/'); await s.full(); await s.openPanel(); await s.x(() => { window.__gone = null; document.addEventListener('click', () => { let n = 0; const look = () => { if (!window.__x.dialogs().length) window.__gone = n; else if (n < 200) { n += 1; requestAnimationFrame(() => setTimeout(look, 0)); } }; setTimeout(look, 0); }, { capture: true, once: true }); });
    await s.pace(0.2); // so that two frames stay two frames on a busy machine, not a tenth of a second of the desk's own time
    await s.page.locator('[role="dialog"]:visible [data-wait="P-002-criteria-2"]').getByText('Show on timeline', { exact: true }).tap(); await s.see('the panel closed', (o) => !o.panel.open && !o.panel.dialog, 12000); await s.page.waitForTimeout(150); const n = await s.x(() => window.__gone); await s.pace(1); assert.ok(n !== null && n <= 2, `it was still a dialog ${n} frames after the tap`); await s.until('the project\'s page', (o) => o.project === repo(SD)); await s.page.close();
  });

  // S-027's part: the event's own address and the landing. Its own checks hold the rest of AC10.
  sub('with S-027 AC10: Show on timeline in the panel lands on the step\'s own row, with the bar full', async () => {
    const s = await ph.open('#/t/'); await s.full(); await s.openPanel(); await s.page.locator('[role="dialog"]:visible [data-wait="P-001-stop-1"]').getByText('Show on timeline', { exact: true }).tap(); await s.until('the stop\'s own row at the pointer', (o) => o.at && o.at.some((a) => a.id === STOP), 8000); await s.full(); await s.page.close();
  });

  sub('a reload keeps it open, from what the device keeps and not from the address', async () => {
    const s = await ph.open(P(SD)); await s.full(); const hash = await s.x(() => location.hash); await s.openPanel(); assert.equal(await s.x(() => location.hash), hash, 'the address changed as it opened'); await s.page.reload({ waitUntil: 'commit' }); await s.see('the panel open again', (o) => o.panel.open && o.panel.waits.length === 10, 15000); await s.page.keyboard.press('Escape'); await s.shut(); await s.page.reload({ waitUntil: 'commit' }); await s.pace(w.speed); await s.loaded(); await s.see('the bar', (o) => o.bar.there); await sleep(400); assert.equal((await s.panel()).open, false, 'closed, it opened again on a reload'); await s.page.close();
  });

  await done(); assert.deepEqual(ph.errors, []);
});

test('S-028 AC4: a read while it is open', { concurrency: 2 }, async (t) => {
  const { sub, done } = lanes(t);
  sub('a step answered and one newly asked: the cards change, the panel stays, and the card under the owner\'s finger does not move', async (u) => {
    const w = await world(u); const ph = await phone(w); const s = await ph.open('#/t/'); await s.full(); await s.openPanel(); const id = 'status:P-003'; await s.x((x) => { const e = window.__x.panel().querySelector(`[data-wait="${x}"]`); e.scrollIntoView({ block: 'center' }); }, id); await still(s); await s.page.waitForTimeout(200);
    const at = (await s.panel()).waits.find((x) => x.id === id).box; const c = await ph.context.newCDPSession(s.page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x + 60, y: at.y + 60 }] });
    answered(w, SD, 'P-001-first-question'); await s.ask('P-001-another-question'); await s.pace(6); await s.see('the answered step gone and the new one there', (o) => o.panel.open && !o.panel.waits.some((x) => /first-question/.test(x.id)) && o.panel.waits.some((x) => /another-question/.test(x.id)), 90000);
    await s.pace(1); await s.page.waitForTimeout(200); const now = (await s.panel()).waits.find((x) => x.id === id).box; await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); assert.ok(Math.abs(now.y - at.y) <= 1, `the card under the finger moved from ${at.y} to ${now.y}`); assert.match((await s.panel()).heading, /\b10$/);
  });
  sub('the last step answered while it is open: "Nothing needs you." and no more', async (u) => {
    const w = await world(u, { quiet: true, ml: { ask: 'P-001-ml-question' } }); w.all = 1; const ph = await phone(w); const s = await ph.open('#/t/'); await s.full(); assert.equal((await s.openPanel()).waits.length, 1); answered(w, ML, 'P-001-ml-question'); await s.pace(6); const o = await s.see('"Nothing needs you." in the open panel', (x) => x.panel.open && x.panel.waits.length === 0 && /Nothing needs you\./.test(x.panel.text), 60000); assert.ok(!/\b0\b/.test(o.panel.heading), o.panel.heading);
  });
  sub('a project that cannot be read is named in it, and with the last known step answered it does not say nothing needs you (S-020 AC54); a late desk\'s banner stands above the cards', async (u) => {
    const w = await world(u, { quiet: true, ml: { ask: 'P-001-ml-question' } }); w.all = 1; w.gh.fail((e) => e.repo === PF, { left: 1e9, status: 502 }); const ph = await phone(w); const s = await ph.open('#/t/', { wait: false, speed: 20 }); assert.match((await s.line(60000)).text, /^1 thing needs you/); await s.openPanel(); const one = await s.see('the unread project named in the panel', (o) => o.panel.open && /portfolio/.test(o.panel.text), 8000); assert.equal(one.panel.waits.length, 1);
    answered(w, ML, 'P-001-ml-question'); const none = await s.see('the step gone', (o) => o.panel.open && o.panel.waits.length === 0, 60000); assert.ok(!/Nothing needs you/.test(none.panel.text), `it says nothing needs the owner while a project is unread: ${none.panel.text}`);
    const v = await world(u); const s2 = await (await phone(v)).open('#/t/', { speed: 20 }); await s2.full(); v.gh.fail(() => true, { left: 1e9, status: 502 }); await s2.openPanel(); const late = await s2.see('the late desk\'s banner in the panel', (o) => o.panel.open && /Late: /.test(o.panel.text), 40000); const at = late.panel.text.indexOf('Late: '); assert.ok(at < late.panel.text.indexOf('Sample Build gate'), 'the banner is not above the cards');
  });
  await done();
});

