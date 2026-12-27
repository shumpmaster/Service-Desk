// S-028 AC2 and AC3: the bar, on every page of the timeline but home (S-040 AC1) and at every moment of AC3's table but "something newly
// waits" (s028-count.test.mjs). A real page in a real browser, tapped and scrolled. Check author, from the frozen spec,
// before any work exists. Red today: the desk has no bar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, ML, PF, P, E, repo, contrast, rgb, short, still } from './s028-lib.mjs';

const ENC = encodeURIComponent(repo(SD)); const STOP = `${repo(SD)}/stop/queue/P-001-stop-1.md`;
const SCREENS = { 'a project\'s page': P(SD), 'an event': E(SD, STOP), 'the bell': '#/t/bell', More: '#/t/more', 'the Words sheet': '#/t/words', 'a record': `#/t/p/${ENC}/r/${encodeURIComponent('queue/P-001-stop-1.md')}` };
const near = (a, b, by = 1) => Math.abs(a - b) <= by;
const meet = (a, b) => a.x < b.r - 0.5 && b.x < a.r - 0.5 && a.y < b.b - 0.5 && b.y < a.b - 0.5;
// The controls the bar must stand clear of: the round button, the tab bar and the top row.
const fixed = (s) => s.x(() => [['the round button', '[data-k="tl-round-now"],[data-tonow]'], ['the tab bar', '.tl-tabbar'], ['the top row', '.tl-top a,.tl-top button,.tl-pills summary,.tl-pills a,.tl-hh-top a']].flatMap(([n, q]) => [...document.querySelectorAll(q)].filter((e) => window.__x.shown(e)).map((e) => [n, window.__x.box(e.getBoundingClientRect())])));

test('S-028 AC2, AC3: the bar', { concurrency: 2 }, async (t) => {
  const w = await world(t); const ph = await phone(w); await (await ph.open('#/t/')).page.close(); const all = []; const sub = (...a) => { all.push(t.test(...a)); };

  for (const [name, hash] of Object.entries(SCREENS)) {
    sub(`AC2: on ${name}, the bar stands at the right edge, 28 by 104 px and 4 px in, taken by a tap over 44 by 120, clear of what else floats; one tap opens the panel`, async () => {
      const s = await ph.open(hash); await s.see('its number', (o) => o.bar.count, 8000).catch(() => {}); const b = await s.full(); const errs = [];
      if (b.many !== 1) errs.push(`${b.many} bars`);
      if (!near(b.face.w, 28) || !near(b.face.h, 104)) errs.push(`it is drawn ${b.face.w} by ${b.face.h}`);
      if (!near(b.right, 4)) errs.push(`it stands ${b.right} px from the edge`);
      if (!b.svg) errs.push('it has no icon'); if (b.count !== '10') errs.push(`its count reads ${b.count}`);
      if (!b.disc || rgb(b.disc)[3] !== 1) errs.push(`its count stands on no solid disc (${b.disc})`);
      const r = await s.x(() => window.__x.reachBar()); if (r.w < 43 || r.h < 119) errs.push(`a tap reaches it over ${r.w} by ${r.h} px`);
      for (const [n, f] of await fixed(s)) if (meet(r, f)) errs.push(`its touch area (${JSON.stringify(r)}) meets ${n} (${JSON.stringify(f)})`);
      await s.tapBar(); const p = await s.see('the panel open', (o) => o.panel.open).catch((e) => { errs.push(e.message); return null; });
      if (p && p.panel.waits.length !== 10) errs.push(`the panel holds ${p.panel.waits.length} cards`);
      await s.page.close(); assert.deepEqual(errs, []);
    });
  }

  sub('AC2: inside the phone\'s safe areas, and clear of the round button, the tab bar and the top row there and on a 360 px screen', async () => {
    const errs = [];
    for (const [size, inset] of [[{ width: 390, height: 844 }, { top: 59, bottom: 34, left: 0, right: 0 }], [{ width: 844, height: 390 }, { top: 0, bottom: 21, left: 59, right: 59 }], [{ width: 360, height: 640 }, null]]) {
      const s = await ph.open(P(SD)); await s.page.setViewportSize(size); const at = `${size.width} by ${size.height}${inset ? ', with safe areas' : ''}`;
      if (inset) { const c = await ph.context.newCDPSession(s.page); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: inset }); }
      await s.page.waitForTimeout(300); const b = await s.full(); const r = await s.x(() => window.__x.reachBar()); const i = inset || { top: 0, bottom: 0, right: 0 };
      if (!near(b.right, 4 + i.right)) errs.push(`${at}: it stands ${b.right} px from the edge, not ${4 + i.right}`);
      if (b.face.y < i.top || b.face.b > size.height - i.bottom) errs.push(`${at}: it reaches out of the safe area`);
      for (const [n, f] of await fixed(s)) if (meet(r, f)) errs.push(`${at}: its touch area meets ${n}`);
      await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  sub('AC2: a control under its touch area can still be reached by scrolling, on a project\'s page', async () => {
    const errs = [];
    for (const hash of [P(SD)]) {
      const s = await ph.open(hash); await s.full();
      const bad = await s.x(() => { const r = window.__x.reachBar(); const max = document.documentElement.scrollHeight - innerHeight; const out = []; for (const e of document.querySelectorAll('main a,main button,main summary')) { if (!window.__x.shown(e) || e.closest('nav,[role="dialog"],header,[data-k="tl-band"]') || getComputedStyle(e).position === 'fixed') continue; const b = e.getBoundingClientRect(); const top = b.y + scrollY; if (b.x < r.x) continue; const clear = (y) => top - y + b.height <= r.y || top - y >= r.b; if (!clear(0) && !clear(max)) out.push(e.textContent.trim().slice(0, 40) || e.getAttribute('aria-label')); } return out; });
      errs.push(...bad.map((x) => `${hash}: ${x}`)); await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  sub('AC2: a swipe that starts on the bar scrolls the page and opens nothing', async () => {
    const s = await ph.open(P(SD)); await s.full(); const c = await ph.context.newCDPSession(s.page); const y0 = await s.x(() => scrollY); const b = await s.bar(); const x = b.touch.x + 22; const y = b.touch.y + 60;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let k = 1; k <= 12; k += 1) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - k * 15 }] }); await s.page.waitForTimeout(16); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await s.page.waitForTimeout(500); assert.ok(await s.x(() => scrollY) > y0 + 60, 'the page did not scroll'); assert.equal((await s.panel()).open, false, 'the panel opened'); await s.page.close();
  });

  // ---- AC3's table, a row at a time ----
  sub('AC3: full as a screen opens and at the page\'s top; a scroll down of 10 px leaves it, one past 14 draws it back to a solid 5 by 64 sliver in the same place, at 3:1; it is full again 0.6 s after the scroll stops', async () => {
    const errs = []; let s;
    for (const dark of [false, true]) {
      const say = dark ? 'dark: ' : ''; s = await ph.open(P(SD), { dark }); await s.full(); await s.to(0); const full = await s.full();
      await s.record(); await s.drag(10, 2); await s.page.waitForTimeout(250); if ((await s.stopped()).some((f) => !f.full)) errs.push(`${say}a scroll of 10 px moved it`);
      await s.page.waitForTimeout(800); await s.drag(-10, 5); await s.full(); await s.pace(0.2); await s.drag(30, 10); if (!(await s.see('the bar drawn back', (x) => x.bar.back, 2500).then(() => true, () => false))) errs.push(`${say}a scroll of 30 px did not draw it back`); await s.pace(1); await s.to(0); await s.full();
      await s.keepScrolling(3); await s.see('the bar drawn back while the page scrolls down', (x) => x.bar.back, 10000); await still(s); const b = await s.bar();
      if (b.glass) errs.push(`${say}the sliver is glass`); if (!near(b.face.r, full.face.r, 2) || !near(b.face.y + 32, full.face.y + 52, 2)) errs.push(`${say}the sliver is not in the same place: ${JSON.stringify(b.face)} for ${JSON.stringify(full.face)}`);
      // On a clock five times slower, so that other work on the machine weighs little; the middle of three.
      const rest = async () => { await s.record(); await s.x(() => { window.__go = false; }); await s.see('the bar full again', (x) => x.bar.full, 12000); const f = await s.stopped(); let moved = 0; f.forEach((x, i) => { if (i && x.y !== f[i - 1].y) moved = i; }); const back = f.slice(moved).find((x) => !x.back); return back ? Math.round((back.real - f[moved].real) * 0.2) : 0; }; const got = [await rest()];
      while (got.length < 3) { await s.pace(1); await s.to(0); await s.full(); await s.keepScrolling(2); await s.see('the bar drawn back', (x) => x.bar.back, 10000); got.push(await rest()); } await s.pace(1);
      const mid = [...got].sort((a, z) => a - z)[1]; if (mid < 520 || mid > 760) errs.push(`${say}it came back ${got.join(', ')} ms after the scrolling stopped, not 600`);
      // the sliver's contrast, on a picture taken while it is there
      const clip = { x: Math.round(b.face.x) - 8, y: Math.round(b.face.y) + 20, width: 14, height: 20 }; const go = await s.keepScrolling(3); await s.see('the sliver', (x) => x.bar.back, 10000); await still(s); const px = await s.pixels(clip); await go(); let least = 99; for (let y = 4; y < px.h - 4; y += 4) least = Math.min(least, contrast(px.at((b.face.x + 2.5 - clip.x) * 2, y), px.at(2, y))); if (least < 3) errs.push(`${say}the sliver is ${least.toFixed(2)}:1 on the page`);
      await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  sub('AC3: through the glide after a flick, one touch and then only the page scrolling down, it stays drawn back until the page stops, and then comes back', async () => {
    const s = await ph.open(P(SD)); await s.full(); await s.to(0); await s.page.waitForTimeout(900); await s.full(); await s.record(); const g = await s.glide(1500); await s.see('the bar full again after the glide', (o) => o.bar.full, 12000).catch(() => {}); const f = await s.stopped();
    assert.ok(g.to - g.from > 1400 && g.by > 300, `the page glided for ${g.to - g.from} ms and ${g.by} px only`); const first = f.findIndex((x) => x.t >= g.from && x.back); assert.ok(first >= 0 && f[first].t < g.to, 'the glide never drew it back');
    const early = f.slice(first).find((x) => x.t <= g.to && !x.back); assert.ok(!early, early && `it came back ${early.t - g.from} ms into a glide of ${g.to - g.from} ms`); assert.ok(f[f.length - 1].full, 'it did not come back after the page stopped'); await s.page.close();
  });

  sub('AC3: scrolling up past 6 px brings it back while the page still scrolls; at the page\'s top it is full', async () => {
    const s = await ph.open(P(SD)); await s.full(); await s.pace(0.05); await s.drag(600, 30); await s.see('the bar drawn back', (o) => o.bar.back, 10000); await s.record(); await s.drag(-60, 1); const f = await s.stopped();
    const top = f.reduce((a, x) => Math.max(a, x.y), 0); const up = f.find((x) => x.y < top && !x.back); assert.ok(up, 'it stayed drawn back while the page scrolled up'); const by = top - up.y; assert.ok(by >= 4 && by <= 45, `it came back after ${by} px up`);
    await s.pace(0.2); await s.to(0); await s.page.waitForTimeout(80); await s.full(2500); await s.page.close();
  });

  sub('AC3: drawn back, it takes the first touch: on a project\'s page one tap on it opens the panel', async () => {
    const errs = [];
    for (const [n, hash] of [['a project\'s page', P(SD)]]) {
      const s = await ph.open(hash); await s.page.setViewportSize({ width: 390, height: 600 }); await s.full(); const stop = await s.keepScrolling(1); await s.see(`the bar drawn back on ${n}`, (o) => o.bar.back, 10000); await s.tapBar(); await stop();
      await s.see('the panel', (o) => o.panel.open, 3000).catch((e) => errs.push(`${n}: ${e.message}`)); await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  // A jump that starts while the bar is drawn back: the frames from the last one that moved the page.
  const landing = async (s, jump) => { await s.to(0); await s.page.waitForTimeout(1200); await s.full(); await s.pace(0.2); await s.drag(240, 12); await s.see('the bar drawn back', (o) => o.bar.back, 10000); await s.pace(1); await s.record(); const y0 = await s.x(() => scrollY); await jump(); for (const end = Date.now() + 9000; Date.now() < end && (await s.x(() => scrollY)) === y0;) await s.page.waitForTimeout(60); await s.page.waitForTimeout(1500); await s.full(8000); const f = await s.stopped(); const slow = Math.max(1, ...f.slice(1).map((x, k) => (x.real - f[k].real) / 100)); let i = Math.abs(f[0].y - y0) > 0.5 ? 0 : -1; f.forEach((x, k) => { if (k && Math.abs(x.y - f[k - 1].y) > 0.5) i = k; }); assert.ok(i >= 0, `the page never moved: ${y0}, ${[...new Set(f.map((x) => Math.round(x.y)))].join(', ')}, now ${await s.x(() => scrollY)}`); const full = f.slice(i).find((x) => x.full); assert.ok(full && full.real - f[i].real < 350 * slow, `it was full ${full ? Math.round(full.real - f[i].real) : 'never, not'} ms after the jump landed`); await s.page.close(); };
  sub('AC3: it is full as soon as a jump lands: to an event\'s own place', async () => { const s = await ph.open(P(SD)); await s.full(); await landing(s, () => s.go(E(SD, STOP))); });
  sub('AC3, with S-027 AC10: it is full as soon as Go to now lands', async () => { const s = await ph.open(P(SD)); await s.full(); await landing(s, () => s.page.locator('[data-tonow],[data-k="tl-round-now"]').first().tap()); });

  sub('AC3: with a keyboard on it, or a pointer over it, it stays full while the page scrolls', async () => {
    const errs = []; let s = await ph.open(P(SD)); await s.full();
    await s.page.keyboard.press('Tab'); await s.x(() => window.__x.bars()[0].focus()); assert.ok(await s.x(() => window.__x.bars()[0].matches(':focus-visible')), 'it cannot be reached by a keyboard'); await s.record(); await s.drag(400, 10); if ((await s.stopped()).some((f) => f.back)) errs.push('it drew back with the keyboard on it');
    await s.page.close(); s = await ph.open(P(SD)); await s.full(); await s.page.keyboard.press('Tab'); const stop = await s.keepScrolling(3); await s.see('the bar drawn back', (o) => o.bar.back, 10000); await s.x(() => window.__x.bars()[0].focus({ preventScroll: true })); if (!(await s.see('the bar full with the keyboard on it', (o) => o.bar.full, 4000).then(() => true, () => false))) errs.push('a keyboard reached it drawn back, and it is not full'); await stop();
    await s.page.close(); s = await ph.open(P(SD)); const b = await s.full(); await s.page.mouse.move(b.touch.x + 24, b.touch.y + 60); await s.page.waitForTimeout(100); await s.record(); await s.drag(400, 10); if ((await s.stopped()).some((f) => f.back)) errs.push('it drew back with the pointer over it');
    await s.page.close(); assert.deepEqual(errs, []);
  });

  sub('AC3: with the panel open the bar stays beside it, full and not under it, and a second tap closes the panel', async () => {
    const s = await ph.open(P(SD)); await s.full(); const p = await s.openPanel(); const b = await s.bar(); assert.ok(b.there && b.full, `the bar ${short(b)}`); assert.ok(p.box.r <= b.face.x + 0.5, `the panel (to ${p.box.r}) covers the bar (from ${b.face.x})`); await s.tapBar(); await s.shut(); assert.ok((await s.bar()).full); await s.page.close();
  });

  sub('AC3: gone while the sheet of Decide what\'s next or Answer is open, back when it closes; it stays over every other sheet, and its tap opens the panel there', async () => {
    const errs = [];
    for (const [n, hash] of [['Decide what\'s next', `#/t/p/${ENC}/s/gate/P-002-criteria-2`], ['Decide what\'s next, a stop', `#/t/p/${ENC}/s/card/P-001-stop-1`], ['Answer', `#/t/p/${ENC}/s/question/${encodeURIComponent('question:P-001-first-question')}`]]) {
      const s = await ph.open(P(SD)); await s.full(); await s.go(hash); await s.see(`the sheet of ${n}`, (o) => o.panel.dialog); await s.see(`the bar gone over ${n}`, (o) => !o.bar.there, 1500).catch((e) => errs.push(e.message));
      await s.page.locator('[role="dialog"]:visible [aria-label="Close"]:visible').first().tap(); await s.see('the sheet closed', (o) => !o.panel.dialog); await s.full(2500).catch(() => errs.push(`after ${n} closed, the bar did not come back`)); await s.page.close();
    }
    for (const [n, hash] of [['an event\'s sheet', `#/t/p/${ENC}/s/event/${encodeURIComponent(STOP)}`], ['the project\'s summary', `#/t/p/${ENC}/s/about/${ENC}`], ['the Words sheet', '#/t/words'], ['the bell\'s sheet', '#/t/bell']]) {
      const s = await ph.open(hash); await s.see(n, (o) => o.panel.dialog); await s.full(2500).then(() => s.openPanel()).catch((e) => errs.push(`over ${n}: ${e.message}`)); await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  sub('AC3: gone on the Needs you tab, and there again on leaving it for a project; left for home it stays gone (S-040 AC1, AC3)', async () => {
    const s = await ph.open(P(SD)); await s.full(); await s.openNeedsYou(); await s.see('the bar gone', (o) => !o.bar.there, 1500); await s.go(P(SD)); await s.full(); await s.openNeedsYou(); await s.see('the bar gone', (o) => !o.bar.there, 1500); await s.go('#/t/'); await s.full(); await s.page.waitForTimeout(400); await s.full(); await s.page.close();
  });

  await Promise.all(all); assert.deepEqual(ph.errors, []);
});

test('S-028 AC3: with nothing waiting and every project read, there is no bar; once something waits, there is, but on home, whose line appears', async (t) => {
  const w = await world(t, { quiet: true }); const ph = await phone(w); const s = await ph.open('#/t/'); assert.equal((await s.bar()).there, false);
  await s.ask('P-001-late-question'); await s.pace(w.speed); assert.match((await s.line(25000)).text, /^1 thing needs you\b/); await s.full();
  await s.go(P(PF)); await s.see('the bar on a project\'s page', (o) => o.bar.there && o.bar.count === '1'); await s.go(P(ML)); await s.see('the bar on another project\'s page', (o) => o.bar.there && o.bar.count === '1');
});
