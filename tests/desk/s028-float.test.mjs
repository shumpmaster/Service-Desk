// S-028 AC2 to AC6, S-040: the bar and the panel that float Needs you. The Builder's own tests, on a made-up page with an exact
// clock; the locked checks (tests/acceptance/S-028/) see them on the real page in a browser.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installDom, FakeElement } from './fake-dom.mjs';
import { homeModel, homeNode, barNode, panelNodes, badgeOf, countWords } from '../../src/lib/tl-home.js';
import { ranked, NR } from '../../src/lib/tl-waiting.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { domOf } from '../../src/public/timeline.js';
import { createFloat, ownMove, sync } from '../../src/public/tl-float.js';

const NOW = '2026-12-23T12:00:00Z';
const SD = 'shumpmaster/Service-Desk';
const step = (id) => ({ project: SD, id, kind: 'question', name: 'Question', title: `About ${id}`, due_at: '2026-12-23T10:00:00Z', changed_at: '2026-12-23T10:00:00Z', open_key: id, holds_up: NR });
const model = (ids, o = {}) => homeModel({ now: NOW, projects: [{ project: SD, read: { ok: NOW, failed: null }, events: [], ...o }], waiting: ranked(ids.map(step)) });
const wrap = (children) => ({ tag: 'section', attrs: {}, children });
const all = (el, k) => el.querySelectorAll(k);

test('S-028 AC2, J1: the bar\'s name, number and plus sign are the badge\'s; no number while none is known, no bar with nothing waiting; 99+ from 100 on', () => {
  assert.deepEqual([countWords(99), countWords(100), countWords(120, true), countWords(3, true)], ['99', '99+', '99+', '3+']);
  const m = model(['a', 'b']);
  const b = barNode(m);
  assert.equal(b.attrs['aria-label'], badgeOf(m).label);
  assert.equal(b.attrs['aria-expanded'], 'false');
  const strong = (n, out = []) => { for (const c of n.children || []) { if (c.tag === 'strong') out.push(c.children.join('')); strong(c, out); } return out; };
  assert.deepEqual(strong(b), ['2']);
  assert.equal(barNode(model([])), null);
  const unread = model([], { read: { ok: null, failed: null } });
  assert.deepEqual(strong(barNode(unread)), []);
});

test('S-028 AC4, AC6: the panel holds every card, home only its line; "Nothing needs you." only with every project read', () => {
  const m = model(['a', 'b']);
  const home = textOf(homeNode(m));
  assert.match(home, /2 things need you ?, in 1 project\. +Projects/);
  assert.doesNotMatch(home, /About a|Start at the top/);
  const panel = textOf(wrap(panelNodes(m)));
  assert.match(panel, /^Needs you 2 Your actions, most important first .*About a.*About b.*Open the Needs you page$/);
  assert.match(textOf(wrap(panelNodes(model([])))), /Nothing needs you\./);
  const unread = textOf(wrap(panelNodes(model([], { read: { ok: null, failed: null } }))));
  assert.doesNotMatch(unread, /Nothing needs you/);
  assert.match(unread, /Checking Service-Desk…/);
});

/** A page with the bar on it, 844 high and 4,000 long, that the test scrolls, and a history of its own. */
function page({ wasOpen = false } = {}) {
  const dom = installDom('#/t/p/Service-Desk');
  const { document: doc, window: win } = dom;
  for (const el of [doc.documentElement, doc.body]) el.classList.toggle = () => {};
  doc.documentElement.scrollHeight = 4000;
  doc.documentElement.clientWidth = 390;
  doc.visibilityState = 'visible';
  doc.removeEventListener = () => {};
  Object.assign(win, { innerWidth: 390, innerHeight: 844, matchMedia: () => ({ matches: false }) });
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'history');
  const entries = [null];
  const history = { scrollRestoration: 'auto', get state() { return entries[entries.length - 1]; }, pushState: (s) => entries.push(s), go: (n) => { entries.length += n; win.dispatch('popstate'); } };
  Object.defineProperty(globalThis, 'history', { value: history, configurable: true, writable: true });
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: Date.parse(NOW) });
  const kept = [];
  const live = (x) => { if (!(x instanceof FakeElement)) return; x.classList.toggle = (c, on) => (on ? x.classList.add(c) : x.classList.remove(c)); x.style = { setProperty() {}, removeProperty() {} }; x.childNodes.forEach(live); };
  const made = (node) => { const el = domOf(node); live(el); return el; };
  const float = createFloat({ domOf: made, sheetOf: () => null, sheetOff: () => {}, keep: () => kept.push(float.open), wasOpen });
  let section = null;
  const draw = (m, where = {}) => {
    const node = float.drawn(m, { address: '#/t/p/Service-Desk', place: { screen: 'project' }, sheet: null, ...where });
    const next = made({ tag: 'section', attrs: { class: 'tl' }, children: node ? [node] : [] });
    if (section) section.replaceWith(next); else doc.body.append(next);
    section = next;
  };
  const bar = () => doc.querySelector('.tl-nbar');
  return { doc, win, float, draw, bar, kept, entries,
    back: () => bar().classList.contains('back'),
    scroll: (y, own = false) => { win.scrollY = y; float.scrolled(y, own); },
    tap: (el) => { doc.dispatch('pointerdown', { target: el }); doc.dispatch('click', { target: el, defaultPrevented: false }); },
    layer: () => doc.querySelector('.tl-float'),
    end: () => { mock.timers.reset(); if (saved) Object.defineProperty(globalThis, 'history', saved); else delete globalThis.history; dom.restore(); } };
}

test('S-028 AC3: past 14 px down the bar draws back, past 6 px up it is full, and 0.6 s after the scrolling stops; the desk\'s own scroll moves nothing', () => {
  const p = page();
  try {
    p.draw(model(['a']));
    p.scroll(300, true);
    assert.equal(p.back(), false, 'a landing is no scroll of the owner\'s');
    p.scroll(312);
    assert.equal(p.back(), false, '12 px');
    p.scroll(316);
    assert.equal(p.back(), true, '16 px');
    p.scroll(311);
    assert.equal(p.back(), true, '5 px up');
    p.scroll(309);
    assert.equal(p.back(), false, '7 px up');
    p.scroll(340);
    assert.equal(p.back(), true);
    mock.timers.tick(599);
    assert.equal(p.back(), true);
    mock.timers.tick(1);
    assert.equal(p.back(), false, 'at rest');
    p.scroll(400);
    p.scroll(2);
    assert.equal(p.back(), false, 'at the top');
  } finally { p.end(); }
});

test('S-028 AC3: a step that newly waits is told once, for 3 seconds, and said; one found while the count was not whole is not, and one found while hidden is told when shown', () => {
  const p = page();
  const news = () => { const x = all(p.doc.body, '.new')[0]; return x ? x.textContent : null; };
  const said = () => all(p.layer(), '[role="status"]').map((x) => x.textContent).join('');
  try {
    p.draw(model(['a']));
    assert.deepEqual([news(), said()], [null, '']);
    p.draw(model(['a']));
    assert.equal(news(), null, 'a read that changes nothing tells nothing');
    p.draw(model(['a', 'b']));
    assert.deepEqual([news(), said()], ['1 new', '1 new thing needs you, 2 in all']);
    assert.equal(p.float.open, false, 'nothing opens by itself');
    mock.timers.tick(3000);
    assert.deepEqual([news(), said()], [null, '']);
    p.doc.visibilityState = 'hidden';
    p.draw(model(['a', 'b', 'c', 'd']));
    assert.equal(news(), null);
    p.doc.visibilityState = 'visible';
    p.doc.dispatch('visibilitychange', {});
    assert.deepEqual([news(), said()], ['2 new', '2 new things need you, 4 in all']);
    mock.timers.tick(3000);
    p.draw(model(['a', 'b', 'c', 'd', 'e'], { soFar: true }));
    p.draw(model(['a', 'b', 'c', 'd', 'e']));
    assert.equal(news(), null, 'found while the count carried its plus sign');
  } finally { p.end(); }
});

test('S-028 AC3: a step found and answered while the desk was hidden is not told; what still waits is', () => {
  const p = page();
  const news = () => { const x = all(p.doc.body, '.new')[0]; return x ? x.textContent : null; };
  const show = (v) => { p.doc.visibilityState = v; p.doc.dispatch('visibilitychange', {}); };
  try {
    p.draw(model(['a']));
    show('hidden');
    p.draw(model(['a', 'b']));
    p.draw(model(['a']));
    show('visible');
    assert.deepEqual([news(), all(p.layer(), '[role="status"]').map((x) => x.textContent).join('')], [null, ''], 'answered meanwhile');
    show('hidden');
    p.draw(model(['a', 'b', 'c']));
    p.draw(model(['a', 'c']));
    show('visible');
    assert.equal(news(), '1 new');
  } finally { p.end(); }
});

test('S-028 AC5: the last step goes while the panel is open: on closing, the focus is on home\'s line, else on the Needs you tab, never on the hidden panel', () => {
  for (const line of [true, false]) {
    const p = page();
    try {
      p.draw(model(['a']));
      p.tap(p.bar());
      assert.equal(p.doc.activeElement.getAttribute('id'), 'tl-np-h');
      p.draw(model([]));
      assert.equal(p.bar(), null);
      const el = (attrs) => { const x = domOf({ tag: 'button', attrs, children: ['x'] }); p.doc.querySelector('section.tl').append(x); return x; };
      const tab = el({ 'data-k': 'tl-tab-needs' });
      const home = line ? el({ 'data-needs-open': true }) : null;
      p.doc.dispatch('click', { target: all(p.layer(), '.tl-npscrim')[0], defaultPrevented: false });
      assert.equal(p.float.open, false);
      assert.equal(p.doc.activeElement, home || tab, line ? 'home\'s line' : 'the tab');
    } finally { p.end(); }
  }
});

test('S-028 AC3: no bar on Needs you; gone under a waiting step\'s own sheet, there over any other', () => {
  const p = page();
  try {
    p.draw(model(['a']), { sheet: { kind: 'event', id: 'x' } });
    assert.equal(p.bar().hidden, false);
    p.draw(model(['a']), { sheet: { kind: 'question', id: 'a' } });
    assert.equal(p.bar().hidden, true);
    p.draw(model(['a']), { address: '#/t/needs', place: { screen: 'needs' } });
    assert.equal(p.bar(), null);
  } finally { p.end(); }
});

test('S-028 AC4, AC5: a tap opens the panel, a dialog whose heading takes the focus; a second tap or Back closes it, the focus on the bar and its entry of the history gone', () => {
  const p = page();
  try {
    p.draw(model(['a', 'b']));
    const panel = () => all(p.layer(), '.tl-npanel')[0];
    p.tap(p.bar());
    assert.equal(p.float.open, true);
    assert.deepEqual([panel().getAttribute('role'), panel().hasAttribute('inert'), p.bar().getAttribute('aria-expanded')], ['dialog', false, 'true']);
    assert.equal(p.doc.activeElement.getAttribute('id'), 'tl-np-h');
    assert.equal(all(panel(), '[data-wait]').length, 2);
    assert.equal(p.entries.length, 2);
    const card = all(panel(), '[data-wait]')[1];
    p.draw(model(['a', 'b', 'c']));
    assert.equal(all(panel(), '[data-wait]').length, 3);
    assert.ok(all(panel(), '[data-wait]').includes(card), 'a read keeps the cards that stay');
    p.tap(p.bar());
    assert.equal(p.float.open, false);
    assert.deepEqual([panel().getAttribute('role'), panel().hasAttribute('inert'), p.entries.length], [null, true, 1]);
    assert.equal(p.doc.activeElement, p.bar());
    mock.timers.tick(2000);
    p.tap(p.bar());
    p.entries.pop();
    p.win.dispatch('popstate');
    assert.deepEqual([p.float.open, p.entries.length], [false, 1], 'the phone\'s Back closes the panel alone');
    assert.deepEqual(p.kept, [true, false, true, false], 'a reload is told how it stood');
  } finally { p.end(); }
});

// ---------- home has no bar (S-040) ----------
const HOME = { address: '#/t/', place: { screen: 'home' } };
/**
 * page(), drawn as home: its line while a step is known to wait, and the Needs you tab on every screen. `there` and `on` answer true or
 * false: a failed comparison of an element itself would write the whole page out, gigabytes of it.
 */
function homePage(o) {
  const p = page(o);
  const add = (attrs) => p.doc.querySelector('section.tl').append(domOf({ tag: 'button', attrs, children: ['x'] }));
  const draw = (ids, where = HOME) => {
    p.draw(model(ids), where);
    add({ 'data-k': 'tl-tab-needs' });
    if (where.place.screen === 'home' && ids.length) add({ 'data-needs-open': true });
  };
  const one = (k) => p.doc.querySelector(k);
  return { ...p, draw, line: () => one('[data-needs-open]'), tab: () => one('[data-k="tl-tab-needs"]'),
    there: () => p.bar() !== null && !p.bar().hidden, on: (el) => el !== null && p.doc.activeElement === el,
    news: () => { const x = all(p.doc.body, '.new')[0]; return x ? x.textContent : null; },
    said: () => all(p.layer(), '[role="status"]').map((x) => x.textContent).join('') };
}
const PROJECT = { address: '#/t/p/Service-Desk', place: { screen: 'project' } };

test('S-040 AC1, AC3: no bar on home, at rest, scrolled or with a step newly there; it stands on every other screen but Needs you, also when opened from home', () => {
  const p = homePage();
  try {
    p.draw(['a']);
    assert.equal(p.there(), false);
    p.scroll(300);
    p.draw(['a', 'b']);
    assert.equal(p.there(), false, 'scrolled down, a step new');
    for (const screen of ['project', 'bell', 'more', 'words', 'records']) {
      p.draw(['a', 'b'], { address: `#/t/${screen}`, place: { screen } });
      assert.equal(p.there(), true, screen);
      p.draw(['a', 'b']);
      assert.equal(p.there(), false, `home again, from ${screen}`);
    }
    p.draw(['a', 'b'], { address: '#/t/needs', place: { screen: 'needs' } });
    assert.equal(p.there(), false);
  } finally { p.end(); }
});

test('S-040 AC2, AC3: a step found on home is said once, and brings the buttons back; a project opened within the 3 s shows "1 new" for what is left, and says nothing again', () => {
  const p = homePage();
  const root = p.doc.documentElement;
  root.classList.toggle = (c, on) => (on ? root.classList.add(c) : root.classList.remove(c));
  try {
    p.draw(['a']);
    p.win.dispatch('touchmove', { touches: [{}] });
    p.scroll(300);
    assert.equal(root.classList.contains('tl-gone'), true, 'scrolled down by a finger, the buttons are away');
    p.draw(['a', 'b']);
    assert.deepEqual([p.said(), p.news(), root.classList.contains('tl-gone')], ['1 new thing needs you, 2 in all', null, false]);
    mock.timers.tick(2000);
    const live = all(p.layer(), '[role="status"]')[0];
    let again = 0;
    const words = live.textContent;
    Object.defineProperty(live, 'textContent', { get: () => words, set: () => { again += 1; }, configurable: true });
    p.draw(['a', 'b'], PROJECT);
    assert.equal(p.news(), '1 new');
    assert.equal(again, 0, 'not said again');
    mock.timers.tick(999);
    assert.equal(p.news(), '1 new');
    mock.timers.tick(1);
    assert.equal(p.news(), null);
  } finally { p.end(); }
});

test('S-040 AC2: a step found while the desk is hidden on home is said once when it is shown again', () => {
  const p = homePage();
  try {
    p.draw(['a']);
    p.doc.visibilityState = 'hidden';
    p.draw(['a', 'b']);
    assert.equal(p.said(), '');
    p.doc.visibilityState = 'visible';
    p.doc.dispatch('visibilitychange', {});
    assert.deepEqual([p.said(), p.there()], ['1 new thing needs you, 2 in all', false]);
    mock.timers.tick(3000);
    p.doc.dispatch('visibilitychange', {});
    assert.equal(p.said(), '');
  } finally { p.end(); }
});

test('S-040 AC1, AC2: home\'s line opens the panel; closed, the focus is on the line again, or on the Needs you tab where the last step went meanwhile', () => {
  for (const left of [['a', 'b'], []]) {
    const p = homePage();
    try {
      p.draw(['a']);
      p.tap(p.line());
      assert.equal(p.float.open, true);
      assert.equal(p.doc.activeElement.getAttribute('id'), 'tl-np-h');
      p.draw(left);
      assert.deepEqual([p.float.open, all(p.layer(), '[data-wait]').length, p.there()], [true, left.length, false], 'a read while it is open');
      p.tap(all(p.layer(), '.tl-npscrim')[0]);
      assert.equal(p.float.open, false);
      assert.equal(p.on(left.length ? p.line() : p.tab()), true, left.length ? 'home\'s line' : 'the tab');
    } finally { p.end(); }
  }
});

test('S-040 AC2: a panel open on home before a reload opens again, with no bar, and closes to home\'s line', async () => {
  const p = homePage({ wasOpen: true });
  try {
    p.draw(['a']);
    await Promise.resolve();
    assert.deepEqual([p.float.open, p.there()], [true, false]);
    p.tap(all(p.layer(), '.tl-npscrim')[0]);
    assert.deepEqual([p.float.open, p.on(p.line())], [false, true]);
  } finally { p.end(); }
});

test('L-0217: the open panel keeps its order as times land, and takes today\'s at once when the desk is shown again after a while away', () => {
  const p = page();
  try {
    const at = (due) => homeModel({ now: NOW, projects: [{ project: SD, read: { ok: NOW, failed: null }, events: [] }], waiting: ranked(['a', 'b'].map((id) => ({ ...step(id), due_at: due[id] || NR }))) });
    const cards = () => all(p.layer(), '[data-wait]').map((x) => x.getAttribute('data-wait')).join('');
    p.draw(at({}));
    p.float.again();
    p.tap(p.bar());
    assert.equal(cards(), 'ab');
    p.draw(at({ a: '2026-12-23T10:00:00Z', b: '2026-12-23T09:00:00Z' }));
    assert.equal(cards(), 'ab');
    p.float.again();
    assert.equal(cards(), 'ba');
  } finally { p.end(); }
});

test('S-028 AC4: drawing in place keeps each element that stays, in order, and takes away what went', () => {
  const p = page();
  try {
    const li = (k, t) => ({ tag: 'li', attrs: { 'data-k': k }, children: [t] });
    const ol = domOf({ tag: 'ol', attrs: { class: 'x' }, children: [li('a', '1'), li('b', '2'), li('c', '3')] });
    const [a, , c] = ol.children;
    sync(ol, { tag: 'ol', attrs: { 'data-n': '3' }, children: [li('d', '1'), li('a', '2'), li('c', '3')] }, domOf);
    assert.deepEqual(ol.children.map((x) => `${x.getAttribute('data-k')}${x.textContent}`), ['d1', 'a2', 'c3']);
    assert.equal(ol.children[1], a);
    assert.equal(ol.children[2], c);
    assert.deepEqual(ol.getAttributeNames(), ['data-n']);
  } finally { p.end(); }
});

test('S-028 AC8, AC4: the round button keeps its glass over the page\'s plain-button reset; the bar stays over the shade until it has faded, and the shade keeps its taps', () => {
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\n\.tl button \{[^}]*background: none/);
  assert.match(css, /\n\.tl \.tl-round \{[^}]*background: var\(--glass-sheen\), var\(--glass-tint\)/, 'as strong as the reset, or stronger');
  assert.equal((css.match(/\.tl \.tl-round, [^{]*\{ background: var\(--glass-solid\)/g) || []).length, 2, 'and solid where it is asked for');
  assert.match(css, /\n  \.tl \.tl-nbar \{ transition: z-index 0s \.28s; \}/);
  assert.match(css, /\.tl-float > \.tl-npscrim \{ transition: opacity \.28s, visibility 0s \.28s; \}/, 'as long as the shade takes');
  assert.doesNotMatch(css, /\.tl-npscrim \{[^}]*pointer-events/);
});

test('S-028 AC3: a scroll the browser makes as something above grows is no scroll of the owner\'s, at rest; in a glide every step is theirs, whatever height is noted on the way', () => {
  const at = { moved: [100, 200], noted: 340, grew: false, finger: false, since: Infinity };
  assert.equal(ownMove(200, at), true, 'where the desk left it');
  assert.equal(ownMove(340, at), true, 'the browser\'s shift, its height noted before it is told');
  assert.equal(ownMove(500, { ...at, grew: true }), true, 'the same, told first');
  assert.equal(ownMove(500, at), false, 'the owner\'s');
  for (const theirs of [{ since: 16 }, { finger: true }]) {
    assert.equal(ownMove(340, { ...at, ...theirs }), false);
    assert.equal(ownMove(500, { ...at, grew: true, ...theirs }), false);
    assert.equal(ownMove(200, { ...at, ...theirs }), true);
  }
});
