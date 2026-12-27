// S-034 AC4, L-0217: a waiting list keeps its order while it is on the screen. In a real browser, on Needs you and in the
// panel: the times the pull requests were marked ready are held back, then land, with a finger on the first or the last
// pull request, or none. What was aimed at is what opens, and the new order comes when the list is next opened, or when
// the desk is shown again after 5 minutes hidden. Home's project cards the same.
//
//   node --test tests/desk/browser/s034-order.mjs
//
// Not part of `npm test`: it needs Playwright and Chromium, found as tests/acceptance/S-027/README.md says. It runs on
// S-027's sample projects, whose files it only reads. The pull requests are MADE UP: ten, so their times come in two calls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, ML, PO, PF, sleep } from '../../acceptance/S-028/s028-lib.mjs';
import { show, ready, RELEASE, ORDINARY, HOUR, NOW } from '../../acceptance/S-034/s034-lib.mjs';

// shown by number while no time is in; the later the number, the earlier it was ready, so the times turn the order round
const NUMBERS = [840, 841, 842, 843, 844, 845, 846, 847, 848, 849];
const id = (n) => `pr:${n}`;
const PULLS = NUMBERS.map((n) => show(n, { ref: n % 2 ? RELEASE : ORDINARY, opened: NOW - 60 * HOUR, updated: NOW - HOUR, events: [ready(NOW - (n - 838) * HOUR)] }));

/** A desk whose GitHub holds the times back: `land(numbers)` lets those in. */
async function held(t, pulls = PULLS.map((p) => [SD, p]), size = undefined) {
  const asked = [];
  const gates = new Map(pulls.map(([, { number: n }]) => { let open; const on = new Promise((k) => { open = k; }); return [n, { on, open }]; }));
  const w = await world(t, { before: ({ gh }) => {
    for (const [repo, { events, refuse, files, from, ...p }] of pulls) gh.p[repo].pulls.push({ ...p, files });
    const real = gh.fetch;
    gh.fetch = async (input, init, call) => {
      const m = String(input.url || input).match(/\/issues\/(84\d)\/events/);
      if (!m) return real(input, init, call);
      asked.push(Number(m[1]));
      await gates.get(Number(m[1])).on;
      return Response.json(pulls.find(([, p]) => p.number === Number(m[1]))[1].events);
    };
  } });
  w.all = 10 + pulls.length;
  t.after(() => { for (const g of gates.values()) g.open(); }, 0);
  return { w, asked, ph: await phone(w, { kept: false, ...(size && { size }) }), land: (l = [...gates.keys()]) => { for (const n of l) gates.get(n).open(); } };
}
/** The cards in sight of the place: { id, n, timed, x, y } with the middle of each one's first button. */
const cards = (s, panel) => s.x((p) => {
  const root = p ? window.__x.panel() : document.querySelector('.tl-ny');
  return root ? [...root.querySelectorAll('[data-wait]')].map((e) => { const r = e.querySelector('.tl-wbtn.main').getBoundingClientRect(); return { id: e.dataset.wait, n: Number(e.querySelector('.n').textContent), top: e.getBoundingClientRect().top, timed: /waiting \d/.test(e.innerText), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }) : [];
}, panel);
const pulls = (l) => l.filter((c) => /^pr:84/.test(c.id));
async function until(what, f, ms = 60000) {
  const end = Date.now() + ms;
  for (;;) { const x = await f(); if (x) return x; if (Date.now() > end) throw new Error(`never saw ${what}`); await sleep(40); }
}
/** The Needs you tab's number has come to `n`. */
const counted = (s, n) => until('the tab with its number', async () => (await s.look()).badge === String(n));
/** The panel opened as home opens it, by its line (S-040). */
async function openPanel(s) {
  await s.page.locator('[data-needs-open]').tap();
  await s.see('the panel open', (o) => o.panel.open);
}
/** The place opened on a phone that holds nothing, its ten cards there with no time. The browser keeps nothing in place itself, as Safari before 27. */
async function open(h, panel) {
  const s = await h.ph.open(panel ? '#/t/' : '#/t/needs', { wait: false, css: '* { overflow-anchor: none !important; }' });
  if (panel) { await counted(s, 20); await openPanel(s); }
  const l = await until('the ten with no time', async () => { const c = await cards(s, panel); return c.length === 20 && pulls(c).length === 10 && c; });
  assert.ok(pulls(l).every((c) => !c.timed));
  await s.pace(1);
  await sleep(300);
  return s;
}
const landed = (s, panel, numbers = NUMBERS) => until('the times', async () => { const c = pulls(await cards(s, panel)); return numbers.every((n) => c.find((x) => x.id === id(n)).timed) && c; });
/** The number of the pull request whose sheet is open, or null once none has come. */
async function opened(s) {
  const end = Date.now() + 2500;
  for (;;) {
    const got = await s.x(() => { const d = [...document.querySelectorAll('.tl-sheet')].find((e) => e.getClientRects().length); const m = d && /Sample pull request (84\d)/.exec(d.innerText); return m ? Number(m[1]) : null; });
    if (got || Date.now() > end) return got;
    await sleep(50);
  }
}
const aim = async (s, panel, n) => {
  await s.x(([p, x]) => { const root = p ? window.__x.panel() : document; root.querySelector(`[data-wait="${x}"] .tl-wbtn.main`).scrollIntoView({ block: 'center', behavior: 'instant' }); }, [panel, id(n)]);
  await sleep(300);
  return (await cards(s, panel)).find((c) => c.id === id(n));
};
const orderOf = (l) => l.map((c) => c.id);
/** The desk hidden for `minutes` of its clock, then shown: what `read` says of the page the moment it is shown, before anything else runs. */
const away = async (s, minutes, read) => {
  await s.x(() => window.__s027.hide(true));
  const till = await s.x((m) => window.__s027.now() + m * 60000, minutes);
  await s.pace(60);
  await until('the time to pass', () => s.x((x) => window.__s027.now() >= x, till));
  await s.pace(1);
  return s.x(`(() => { window.__s027.hide(false); return (${read})(); })()`);
};
const listed = (panel) => `() => [...${panel ? 'window.__x.panel()' : "document.querySelector('.tl-ny')"}.querySelectorAll('[data-wait]')].map((e) => e.dataset.wait).filter((x) => /^pr:84/.test(x))`;

for (const panel of [false, true]) {
  const where = panel ? 'the panel' : 'Needs you';
  for (const n of [840, 849]) {
    test(`${where}: a finger on #${n}, the ${n === 840 ? 'first' : 'last'} pull request, as the times land: it stays under the finger, and is what opens`, async (t) => {
      const h = await held(t);
      const s = await open(h, panel);
      const at = await aim(s, panel, n);
      const was = orderOf(await cards(s, panel));
      const c = await h.ph.context.newCDPSession(s.page);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: at.y }] });
      h.land();
      await s.pace(20);
      await landed(s, panel);
      await s.pace(1);
      const now = await cards(s, panel);
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      assert.deepEqual(orderOf(now), was, 'the cards keep their order');
      assert.deepEqual(now.map((x) => x.n), now.map((_, i) => i + 1), 'and their numbers');
      assert.ok(Math.abs(now.find((x) => x.id === id(n)).top - at.top) <= 1.5, `the card moved ${now.find((x) => x.id === id(n)).top - at.top} px`);
      assert.equal(await opened(s), n);
      assert.deepEqual(h.ph.errors, []);
    });
    test(`${where}: a tap on #${n} just after the times land, where its button stood: no other opens, and the first card in sight has not moved`, async (t) => {
      const h = await held(t);
      const s = await open(h, panel);
      const at = await aim(s, panel, n);
      const top = await s.x((p) => (p ? window.__x.panel().querySelector('.tl-nlist').getBoundingClientRect().top : 0), panel);
      const before = await cards(s, panel);
      const first = before[before.findIndex((c, i) => (before[i + 1] ? before[i + 1].top : Infinity) > top + 12)];
      h.land();
      await s.pace(20);
      const now = await landed(s, panel);
      await s.page.touchscreen.tap(at.x, at.y);
      const all = await cards(s, panel);
      const got = await opened(s);
      const by = all.length ? all.find((c) => c.id === first.id).top - first.top : 0;
      t.diagnostic(`${where}, #${n}: its button moved ${Math.round(now.find((x) => x.id === id(n)).y - at.y)} px, the first in sight (${first.id}) ${by} px; opened: ${got}`);
      assert.ok(Math.abs(by) <= 1.5, `${first.id} moved ${by} px`);
      // the lines above it move the button down, so the tap may find none; aimed at the middle, as here, it finds no other's.
      // Rarely one does: at 440 wide with many one-line titles, 14 to 20 px above the middle (the design re-check of #631)
      assert.ok(got === n || got === null, `#${got} opened`);
    });
  }
}

test('Needs you: the times land in two calls, a card comes meanwhile, and the new order is there once the page is opened again', async (t) => {
  const h = await held(t);
  const s = await open(h, false);
  const was = orderOf(await cards(s));
  await s.pace(20);
  await until('the first call', () => h.asked.length);
  await s.pace(1); // held no longer than a call may take
  await sleep(300);
  const one = h.w.api('blobs').find((c) => c.body.moves).body.moves.filter((n) => NUMBERS.includes(n));
  assert.ok(one.length < NUMBERS.length, 'the times came in one call');
  h.land(one);
  await landed(s, false, one);
  await s.pace(20);
  assert.deepEqual(orderOf(await cards(s)), was);
  h.land();
  await landed(s, false);
  assert.deepEqual(orderOf(await cards(s)), was);
  await s.ask('P-001-another-question');
  const l = await until('the new question', async () => { const c = await cards(s); return c.length === 21 && c; }, 90000);
  assert.deepEqual(orderOf(l).filter((x) => !/another/.test(x)), was);
  assert.deepEqual(l.map((c) => c.n), l.map((_, i) => i + 1));
  await s.x(() => { location.hash = '#/t/'; });
  await until('home', () => s.x(() => !document.querySelector('.tl-ny')));
  await s.x(() => { location.hash = '#/t/needs'; });
  const then = await until('Needs you again', async () => { const c = pulls(await cards(s)); return c.length === 10 && c; });
  assert.deepEqual(orderOf(then), [...NUMBERS].reverse().map(id));
});

test('Needs you: back from a card\'s sheet the list has the order and the scroll it had; left for home and opened again, the new order', async (t) => {
  const h = await held(t);
  const s = await open(h, false);
  await aim(s, false, 843);
  h.land();
  await s.pace(20);
  await landed(s, false);
  await s.pace(1);
  const at = await aim(s, false, 843);
  const y = await s.x(() => scrollY);
  await s.page.touchscreen.tap(at.x, at.y);
  assert.equal(await opened(s), 843);
  await s.x(() => history.back());
  await until('Needs you again', async () => pulls(await cards(s)).length === 10);
  await sleep(500);
  assert.deepEqual(orderOf(pulls(await cards(s))), NUMBERS.map(id));
  assert.ok(Math.abs(await s.x(() => scrollY) - y) <= 2, 'the same place');
  await s.x(() => { location.hash = '#/t/'; });
  await until('home', () => s.x(() => !document.querySelector('.tl-ny')));
  await s.x(() => { location.hash = '#/t/needs'; });
  assert.deepEqual(orderOf(await until('Needs you again', async () => { const c = pulls(await cards(s)); return c.length === 10 && c; })), [...NUMBERS].reverse().map(id));
  assert.deepEqual(h.ph.errors, []);
});

test('the panel: closed and opened again, it has the new order', async (t) => {
  const h = await held(t);
  const s = await open(h, true);
  h.land();
  await s.pace(20);
  await landed(s, true);
  await s.pace(1);
  await s.page.keyboard.press('Escape');
  await s.shut();
  await openPanel(s);
  assert.deepEqual(orderOf(pulls(await cards(s, true))), [...NUMBERS].reverse().map(id));
});

for (const panel of [false, true]) {
  test(`${panel ? 'the panel' : 'Needs you'}: shown again after 5 minutes hidden it has the new order at once, on a page scrolled down too; after 2 it keeps the one it had`, async (t) => {
    const h = await held(t);
    const s = await open(h, panel);
    await aim(s, panel, 849);
    h.land();
    await s.pace(20);
    await landed(s, panel);
    await s.pace(1);
    // the order, and the scroll before the desk is shown and after
    const box = panel ? "window.__x.panel().querySelector('.tl-nlist')" : 'document.scrollingElement';
    const read = `() => ({ order: (${listed(panel)})(), y: ${box}.scrollTop, was: window.__y })`;
    await s.x(`window.addEventListener('visibilitychange', () => { window.__y = ${box}.scrollTop; }, true); 0`);
    assert.deepEqual((await away(s, 2, read)).order, NUMBERS.map(id));
    const now = await away(s, 5.1, read);
    assert.deepEqual(now.order, [...NUMBERS].reverse().map(id));
    assert.ok(now.was > 100);
    // the place in the page stays, but for the lines a drawing adds above it: it does not follow a card to its new place
    const by = now.y - now.was;
    t.diagnostic(`the scroll changed by ${by} px`);
    assert.ok(Math.abs(by) < 200, `the scroll changed by ${by} px`);
    assert.deepEqual(h.ph.errors, []);
  });
}

for (const panel of [false, true]) {
  test(`${panel ? 'the panel' : 'Needs you'}: the button that has the keyboard's focus keeps it as the order is let go`, async (t) => {
    const h = await held(t);
    const s = await open(h, panel);
    h.land();
    await s.pace(20);
    await landed(s, panel);
    await s.pace(1);
    await s.x(([p, x]) => (p ? window.__x.panel() : document).querySelector(`[data-wait="${x}"] .tl-wbtn:not(.main)`).focus(), [panel, id(841)]);
    const on = '() => { const e = document.activeElement; const c = e.closest("[data-wait]"); return [c && c.dataset.wait, e.className, e.innerText]; }';
    assert.deepEqual(await away(s, 5.1, on), [id(841), 'tl-wbtn', 'Show on timeline']);
    await sleep(500);
    assert.equal((await s.x(`(${on})()`))[0], id(841), 'and after the drawings that follow');
  });
}

// Pull requests that come to wait in other projects than Service-Desk, each its project's oldest wait once its time is in
const later = (repo, n, hours) => [repo, show(n, { repo, opened: NOW - 420 * HOUR, updated: NOW - HOUR, events: [ready(NOW - hours * HOUR)] })];
const HOME = [later(ML, 841, 300), later(PO, 842, 400)];
const groups = '() => [...document.querySelectorAll(".tl-wgroup")].map((e) => { const r = e.getBoundingClientRect(); const w = e.querySelector("[aria-label*=\\"; waiting\\"]"); return { id: e.dataset.k.split("/").pop(), top: r.top, h: r.height, wait: w ? w.getAttribute("aria-label").replace(/^.*; /, "") : null }; })';
/** Home on a phone that holds nothing, `n` things waiting, and a finger put on `[data-k]` of what `on` names. */
async function openHome(h, n) {
  const s = await h.ph.open('#/t/', { wait: false, css: '* { overflow-anchor: none !important; }' });
  await counted(s, n);
  await s.pace(1);
  await sleep(300);
  const c = await h.ph.context.newCDPSession(s.page);
  return { s, look: () => s.x(`(${groups})()`), touch: (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 150, y }] : [] }) };
}
test('home: its project cards keep their order as the times land, with a finger on one; the new order is there when home is shown again after 5 minutes hidden, and the card that has the focus keeps it', async (t) => {
  const h = await held(t, HOME);
  const { s, look, touch } = await openHome(h, 12);
  const was = await look();
  t.diagnostic(`before: ${JSON.stringify(was)}`);
  const last = was[was.length - 1];
  await touch('touchStart', last.top + 20);
  h.land();
  await s.pace(20);
  const now = await until('the times', async () => { const l = await look(); return [ML, PO].every((p) => /waiting 1\d days/.test((l.find((x) => x.id === p) || {}).wait || '')) && l; });
  await s.pace(1);
  t.diagnostic(`after: ${JSON.stringify(now)}`);
  await touch('touchCancel');
  assert.deepEqual(orderOf(now), orderOf(was));
  assert.ok(Math.abs(now[now.length - 1].top - last.top) <= 1.5, `the card under the finger moved ${now[now.length - 1].top - last.top} px`);
  const next = [PO, ML, SD];
  assert.notDeepEqual(orderOf(was), next);
  assert.deepEqual(orderOf(await away(s, 2, groups)), orderOf(was));
  await s.x((x) => document.querySelector(`.tl-wgroup[data-k$="${x}"] .tl-prow`).focus(), PO);
  const [order, focus] = await away(s, 5.1, `() => [(${groups})(), document.activeElement.dataset.k]`);
  assert.deepEqual(orderOf(order), next);
  assert.match(focus, new RegExp(`tl-project-.*${PO}$`));
  assert.deepEqual(h.ph.errors, []);
});

test('home: the time that lands makes a card above taller; the project under the finger stays under it, and is what opens', async (t) => {
  const h = await held(t, [later(PO, 842, 400)], { width: 390, height: 640 }); // no higher, so that the page can scroll
  const { s, look, touch } = await openHome(h, 11);
  // the portfolio, where nothing waits, stands under the cards once its fold is open
  await s.x(() => { document.querySelector('.tl-quiet').open = true; });
  const row = () => s.x((x) => { const e = document.querySelector(`.tl-quiet .tl-prow[data-k$="${x}"]`); return e && e.getBoundingClientRect().top; }, PF);
  await s.x((x) => document.querySelector(`.tl-quiet .tl-prow[data-k$="${x}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), PF);
  await sleep(300);
  const [was, top] = [await look(), await row()];
  assert.equal(was[was.length - 1].wait, null);
  await touch('touchStart', top + 6); // near its top edge, where what stands above would come
  h.land();
  await s.pace(20);
  const now = await until('the time', async () => { const l = await look(); return /waiting 1\d days/.test(l[l.length - 1].wait || '') && l; });
  await s.pace(1);
  const by = await row() - top;
  t.diagnostic(`the card above grew by ${now[now.length - 1].h - was[was.length - 1].h} px, the one under the finger moved ${by} px`);
  assert.ok(now[now.length - 1].h > was[was.length - 1].h + 10, 'the card above is taller');
  assert.ok(Math.abs(by) <= 1.5, `the project under the finger moved ${by} px`);
  await touch('touchEnd');
  assert.ok(await until('its page', () => s.x((x) => location.hash.endsWith(x), PF)));
  assert.deepEqual(h.ph.errors, []);
});
