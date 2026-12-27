// The bar and the panel that float Needs you over every page of the timeline (spec S-028 AC2 to AC5): when the bar comes
// and goes, how the panel opens, closes, holds the page behind it and the keyboard inside it, and what newly waits. What
// they draw is src/lib/tl-home.js's (barNode, panelNodes), from home's one model; nothing here reads or counts.
//
// The buttons go and come with the bar, by its one rule (spec S-031 AC1, AC2): the tab bar, the round button and the top
// row. Whether they are away is one class on the document (timeline.css, `tl-gone`), so no drawing of the page changes it.
//
// The bar is part of the page (tl-shell.js draws it after the tab bar), so a drawing never drops it; the panel, its scrim,
// the sheet of a step opened from it and the words a screen reader hears live in a layer of their own, beside the page.

import { barNode, panelNodes, countWords } from './lib/tl-home.js';
import { shownPlace } from './lib/tl-map.js';
import { heldOrder } from './lib/tl-waiting.js';

const DOWN = 14; // px scrolled down before the bar draws back, and up before it comes again (AC3)
const UP = 6;
const REST = 600; // ms after the scrolling stops
const NEWS = 3000; // ms "1 new" stands
const SLIDE = 320; // ms: the panel's way out, after which its rows go
const SCROLL_KEYS = { ArrowDown: 40, ArrowUp: -40, PageDown: 0.85, PageUp: -0.85, ' ': 0.85, Home: -Infinity, End: Infinity };
// what floats over the page and goes with the bar; and the screens that are a sheet over it
const BUTTONS = '.tl-tabbar, .tl-round, .tl-pills > *';
const SHEET_SCREENS = new Set(['bell', 'words', 'more']);
// the screens with no bar: Needs you is that list (S-028 AC3), and home's own line opens the panel (S-040 AC1)
const NO_BAR = new Set(['needs', 'home']);
// the kinds of sheet the bar stays over (AC3); any other sheet is a waiting step's own, where the bar goes
const OTHER_SHEETS = new Set(['event', 'handover', 'sessions', 'about', 'milestone']);

/** Makes `el` say what the tree `node` says, keeping each element that stays: a card under the finger, a focused control. */
export function sync(el, node, domOf) {
  for (const k of el.getAttributeNames()) if (node.attrs[k] == null || node.attrs[k] === false) el.removeAttribute(k);
  for (const [k, v] of Object.entries(node.attrs)) {
    if (v == null || v === false) continue;
    const s = v === true ? '' : String(v);
    if (el.getAttribute(k) !== s) el.setAttribute(k, s);
  }
  fill(el, node.children, domOf);
}
/** The same for what is inside it: a part is known by its `data-k`, else by its place among those with none. */
export function fill(el, children, domOf) {
  const olds = [...el.childNodes];
  const keyOf = (x) => (x.nodeType === 1 ? x.getAttribute('data-k') : null);
  const byKey = new Map(olds.filter(keyOf).map((x) => [keyOf(x), x]));
  const rest = olds.filter((x) => !keyOf(x));
  const next = children.map((c) => {
    const text = typeof c === 'string';
    const key = text ? null : c.attrs['data-k'];
    const old = key ? byKey.get(key) : rest.shift();
    if (text) {
      if (!old || old.nodeType !== 3) return document.createTextNode(c);
      if (old.data !== c) old.data = c;
      return old;
    }
    if (!old || old.nodeType !== 1 || old.tagName.toLowerCase() !== c.tag) return domOf(c);
    if (c.tag === 'svg') { const made = domOf(c); return old.outerHTML === made.outerHTML ? old : made; }
    sync(old, c, domOf);
    return old;
  });
  const stays = new Set(next);
  for (const x of olds) if (!stays.has(x)) x.remove();
  // one that is in its place is not moved, so it keeps its focus and its scroll
  next.forEach((x, i) => { if (el.childNodes[i] !== x) el.insertBefore(x, el.childNodes[i] || null); });
}

/**
 * The bar and the panel of one opening of the page. `domOf` makes a tree an element; `sheetOf(href)` gives the tree of the
 * waiting step's own sheet at an address, or null; `sheetOff()` says that sheet is closed; `keep()` keeps whether the
 * panel is open for a reload, and `wasOpen` is what was kept. Returns { drawn, scrolled, landed, left, open }.
 */
const GLIDE = 150; // ms from one of the owner's scrolls in which the next is still theirs: a finger on the page, or the glide after a flick
/**
 * Whether a scroll to `y` is none of the owner's: the desk's own, by where it left the page (`moved`), or, on a page at
 * rest, the browser's, which keeps the words in sight still as something above them grows. That one is known by the page's
 * height having changed (`grew`), or by the height noted since at that very place (`noted`); never while the owner's own
 * scroll runs, `since` ms after its last step or with a `finger` down, for the heights are noted during a glide too.
 */
export const ownMove = (y, { moved, noted, grew, finger, since }) => moved.includes(y) || (!finger && !(since < GLIDE) && (grew || y === noted));

export function createFloat({ domOf, sheetOf, sheetOff, keep, wasOpen = false }) {
  // where nothing can be opened (the checks' adapter, with no browser), the bar is still drawn
  const able = typeof document !== 'undefined' && Boolean(document.addEventListener) && typeof window !== 'undefined' && typeof history !== 'undefined';
  const st = { open: false, back: false, news: 0, away: false };
  let home = null;
  let at = null; // the place drawn: { address, place, sheet }
  let ui = null; // the layer: { root, panel, over, live }
  let shown = null; // the panel's rows as last drawn, to draw only what changed
  let order = new Map(); // the times its cards were first shown with, since it was opened (L-0217)
  let sheet = null; // the step's sheet over the panel: { href, card, said }
  let reopen = able && wasOpen;
  let typing = false; // the phone's keyboard is up
  let over = false; // a mouse is on the bar
  let keys = false; // the last thing pressed was a key

  const bar = () => document.querySelector('section.tl > .tl-nbar');
  const state = () => ({ ...st, news: st.open ? 0 : st.news, away: st.away || typing || Boolean(sheet) });
  const paint = () => {
    const el = bar();
    const node = el && home ? barNode(home, state()) : null;
    if (node) sync(el, node, domOf);
  };

  // ---------- the buttons go and come with it (S-031 AC1, AC2) ----------
  let gone = false;
  let touching = false; // a finger is on the page
  let ownerAt = -Infinity; // the owner's last touch, turn of the wheel or scroll key, or the last scroll that one of them began
  const theirs = () => touching || performance.now() - ownerAt < REST;
  const setGone = (v) => {
    if (gone === v) return;
    gone = v;
    document.documentElement.classList.toggle('tl-gone', v);
  };
  const inButtons = (el) => Boolean(el && el.closest && el.closest(`${BUTTONS}, .tl-nbar`));
  /** Whether a sheet or the panel lies over the page: the buttons behind it are held as they are. */
  const covered = () => st.open || Boolean(sheet) || Boolean(at && (at.sheet || at.place.reader || SHEET_SCREENS.has(at.place.screen))) || [...document.querySelectorAll('.tl-ah-sheet')].some((x) => !x.hidden);
  /** Whether they stay however far the page scrolls: a menu open from one, the keyboard's focus on one, or a mouse. */
  const kept = () => mouse || Boolean(document.querySelector('.tl-pill[open], [data-map-panel][open]'))
    || Boolean(document.activeElement && inButtons(document.activeElement) && document.activeElement.matches(':focus-visible'));
  let mouse = false; // a mouse is on one, or on the place where one stands
  let was = false; // whether the page was covered, as last looked at
  /** What covered the page may have closed: then they are shown. */
  const uncovered = () => {
    const now = covered();
    if (was && !now) setGone(false);
    was = now;
  };

  // ---------- the bar comes and goes (AC3) ----------
  let y0 = 0; // the page's last scroll
  let low = 0; // the highest place on the page since the bar came, and the lowest since it drew back
  let high = 0;
  let resting = 0;
  const held = () => st.news > 0 || over || (keys && document.activeElement !== null && document.activeElement === bar());
  const full = () => {
    clearTimeout(resting);
    low = high = y0;
    if (!covered()) setGone(false);
    if (!st.back) return;
    st.back = false;
    paint();
  };
  /** The page scrolled to `y`; `own` (ownMove): no scroll of the owner's, so it changes nothing. */
  const scrolled = (y, own) => {
    if (!able) return;
    const to = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, y)); // a phone's bounce past an end is no scroll back
    const by = to - y0;
    y0 = to;
    if (own || st.open) { low += by; high += by; return; }
    low = Math.min(low, to);
    high = Math.max(high, to);
    if (to < 4) { full(); return; }
    if (st.back && high - to > UP) {
      st.back = false;
      low = to;
      paint();
    } else if (!st.back && to - low > DOWN && !held()) {
      st.back = true;
      high = to;
      paint();
    }
    if (theirs()) ownerAt = performance.now(); // its glide is theirs too
    if (!covered()) {
      if (!st.back) setGone(false);
      else if (theirs() && !kept()) setGone(true);
    }
    clearTimeout(resting);
    resting = setTimeout(full, REST);
  };

  // ---------- what newly waits (AC3) ----------
  let known = null; // the steps this opening has seen wait
  let whole = false; // whether the count was whole when last drawn, with no plus sign
  let untold = new Set(); // found and not said yet
  let newsOver = 0;
  const found = () => {
    const now = new Set(home.rows.map((e) => `${e.project}|${e.id}`));
    const sure = !home.more && (home.count > 0 || home.calm);
    if (sure && whole) for (const id of now) if (!known.has(id)) untold.add(id);
    if (sure) for (const id of untold) if (!now.has(id)) untold.delete(id); // answered before it was told
    known = sure ? now : new Set([...(known || []), ...now]);
    whole = sure;
    if (home.calm) { untold.clear(); st.news = 0; }
  };
  /** Says so once, where it can be seen and heard: what was found while the desk was hidden is told when it is shown again. */
  const tell = () => {
    if (!untold.size || !ui || document.visibilityState === 'hidden') return;
    if (at.place.screen === 'needs') { untold.clear(); return; } // the page is that list
    if (!st.open && state().away) return;
    st.news += untold.size;
    untold.clear();
    clearTimeout(newsOver);
    newsOver = setTimeout(() => { st.news = 0; ui.live.textContent = ''; paint(); }, NEWS);
    ui.live.textContent = `${st.news === 1 ? '1 new thing needs' : `${st.news} new things need`} you, ${countWords(home.count, home.more)} in all`;
    full();
    paint();
  };

  // ---------- the panel ----------
  const make = (tag, attrs) => domOf({ tag, attrs, children: [] });
  const build = () => {
    if (!ui) {
      ui = { root: make('div', { class: 'tl tl-float' }), panel: make('section', { class: 'tl-npanel', inert: true }), over: make('div', {}), live: make('p', { class: 'sb-vh', role: 'status', 'aria-live': 'polite' }) };
      ui.root.append(make('div', { class: 'tl-npscrim' }), ui.panel, ui.over, ui.live);
      ui.panel.addEventListener('touchstart', swipeStart, { passive: true });
      ui.panel.addEventListener('touchmove', swipeMove, { passive: false });
      for (const k of ['touchend', 'touchcancel']) ui.panel.addEventListener(k, swipeEnd);
    }
    if (!ui.root.parentNode) document.body.append(ui.root);
  };
  const list = () => ui.panel.querySelector('.tl-nlist');
  const heading = () => { const h = ui.panel.querySelector('h2'); if (h) h.focus({ preventScroll: true }); };
  let finger = null; // the card a finger is on
  /** Draws the panel's rows where they changed; the card under the finger, or the first in sight, stays where it is. */
  const draw = () => {
    const was = order.size ? list() : null; // as opened, no card is held where it was
    const nodes = panelNodes({ ...home, rows: heldOrder(home.rows, order) });
    const said = JSON.stringify(nodes);
    if (said === shown) return;
    shown = said;
    const cards = [];
    if (was && (was.scrollTop > 0 || finger)) {
      const top = was.getBoundingClientRect().top;
      for (const el of was.querySelectorAll('[data-wait]')) { const r = el.getBoundingClientRect(); if (r.bottom > top) cards.push({ el, y: r.top }); }
      cards.sort((a, b) => Number(b.el === finger) - Number(a.el === finger));
    }
    const focus = document.activeElement;
    const inside = ui.panel.contains(focus);
    fill(ui.panel, nodes, domOf);
    const still = cards.find((x) => ui.panel.contains(x.el));
    if (still) list().scrollTop += still.el.getBoundingClientRect().top - still.y;
    if (!inside || ui.panel.contains(document.activeElement)) return;
    if (ui.panel.contains(focus)) focus.focus({ preventScroll: true }); // its card took another place
    else heading();
  };

  // the phone's Back closes the panel and nothing else (AC4): an entry of the history for the panel, and one for a sheet on it
  const depth = () => Number(history.state && history.state.tlPanel) || 0;
  let skip = 0; // until when the desk's own way back is waited for
  const put = (d) => {
    // the browser puts no scroll of its own back for the entry left: the page stands where it is, or where a link lands it
    history.scrollRestoration = 'manual';
    history.pushState({ ...(history.state || {}), tlPanel: d }, '');
  };
  const goBack = (n) => {
    skip = Date.now() + 1000;
    history.go(-n);
  };
  const popped = () => {
    if (Date.now() < skip) {
      skip = 0;
      if (st.open && !depth()) put(1); // opened again before the way back was over
      return;
    }
    const d = depth();
    if (!st.open) { if (d) goBack(d); return; } // the entry of a closed panel is no place of its own
    if (sheet && d < 2) closeSheet(false);
    if (!d) shut({ back: false });
  };

  /** The page behind neither scrolls nor moves. Where a scrollbar takes room it stays, and only the scrolling is stopped. */
  const stopScroll = (e) => {
    const box = e.target && e.target.closest ? e.target.closest('.tl-nlist, .tl-float .tl-sheet') : null;
    if (e.cancelable && !(box && box.scrollHeight > box.clientHeight)) e.preventDefault();
  };
  const hold = (on) => {
    const root = document.documentElement;
    root.classList.toggle('tl-held', on && window.innerWidth <= root.clientWidth);
    for (const k of ['wheel', 'touchmove']) document[on ? 'addEventListener' : 'removeEventListener'](k, stopScroll, { passive: false, capture: true });
  };

  let emptied = 0;
  const open = (still = false) => {
    if (st.open || !home || !at || at.place.screen === 'needs') return;
    build();
    clearTimeout(emptied);
    st.open = true;
    st.news = 0;
    order = new Map();
    draw();
    const { panel, root } = ui;
    for (const [k, v] of Object.entries({ role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tl-np-h' })) panel.setAttribute(k, v);
    panel.removeAttribute('inert');
    root.classList.toggle('still', still);
    if (!still) panel.getBoundingClientRect(); // it slides from where it stands
    root.classList.add('on');
    document.documentElement.classList.add('tl-under'); // the map's card is solid while the panel is seen (S-031 AC5)
    hold(true);
    if (!depth()) put(1);
    full();
    paint();
    heading();
    keep();
  };
  /**
   * Closes the panel, which is a dialog no more at once. `to`: the address it closes for; `focus`: whether the bar takes
   * the focus back (where there is none, home's line, else the Needs you tab); `back`: whether its entry of the history is still there to leave.
   */
  const shut = ({ to = null, focus = true, back = true } = {}) => {
    if (!st.open) return;
    if (sheet) closeSheet(false);
    st.open = false;
    const { panel, root } = ui;
    const had = root.contains(document.activeElement) || document.activeElement === document.body;
    for (const k of ['role', 'aria-modal', 'aria-labelledby']) panel.removeAttribute(k);
    panel.setAttribute('inert', '');
    panel.classList.remove('drag');
    panel.style.removeProperty('--dx');
    root.classList.remove('on');
    root.classList.remove('still');
    hold(false);
    emptied = setTimeout(() => { shown = null; fill(panel, [], domOf); document.documentElement.classList.remove('tl-under'); }, SLIDE);
    y0 = window.scrollY;
    full();
    paint();
    const b = focus && had ? [bar(), ...['[data-needs-open]', '[data-k="tl-tab-needs"]'].map((k) => document.querySelector(`section.tl ${k}`))].find((x) => x && !x.hidden) : null;
    if (b) b.focus({ preventScroll: true, focusVisible: keys });
    keep();
    setTimeout(() => { if (!st.open) history.scrollRestoration = 'auto'; }, 400); // the desk's own places are the browser's to put back again
    if (to) location.replace(to); // in place of the panel's own entry, so Back leads to the page it was opened on
    else if (back && depth()) goBack(depth());
  };

  // ---------- a step's sheet over the panel (AC4) ----------
  const drawSheet = () => {
    const tree = sheetOf(sheet.href);
    if (!tree) return false;
    const said = JSON.stringify(tree);
    if (said === sheet.said) return true;
    sheet.said = said;
    fill(ui.over, [{ tag: 'a', attrs: { class: 'tl-scrim', href: sheet.href, 'aria-label': 'Close the sheet', tabindex: '-1' }, children: [] }, tree], domOf);
    return true;
  };
  const openSheet = (href, card) => {
    sheet = { href, card, said: null };
    if (!drawSheet()) { sheet = null; sheetOff(); return false; }
    ui.panel.setAttribute('inert', '');
    ui.panel.setAttribute('aria-modal', 'false'); // the sheet over it is not inside it
    put(2);
    paint();
    const x = ui.over.querySelector('.tl-sheet-close');
    if (x) x.focus({ preventScroll: true });
    return true;
  };
  const closeSheet = (back = true) => {
    const { card } = sheet;
    sheet = null;
    fill(ui.over, [], domOf);
    ui.panel.removeAttribute('inert');
    ui.panel.setAttribute('aria-modal', 'true');
    sheetOff();
    paint();
    const li = [...ui.panel.querySelectorAll('[data-wait]')].find((x) => x.getAttribute('data-k') === card);
    if (li) li.querySelector('a').focus({ preventScroll: true }); else heading();
    if (back && depth() > 1) goBack(1);
  };

  // ---------- a swipe right closes it ----------
  let s = null;
  function swipeStart(e) {
    if (!e.touches || !e.touches.length) return;
    const t = e.touches[0];
    finger = e.target.closest ? e.target.closest('[data-wait]') : null;
    s = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, t: performance.now(), on: null, d: 0 } : null;
    // a drawing may take the touched element off the page, and its end is then told to that element alone
    for (const k of ['touchend', 'touchcancel']) e.target.addEventListener(k, () => { finger = null; }, { once: true, passive: true });
  }
  function swipeMove(e) {
    if (!s) return;
    const [dx, dy] = [e.touches[0].clientX - s.x, e.touches[0].clientY - s.y];
    if (s.on === null && Math.hypot(dx, dy) > 8) s.on = dx > 0 && dx > Math.abs(dy) * 1.3;
    if (!s.on) return;
    if (e.cancelable) e.preventDefault();
    s.d = Math.max(0, dx);
    ui.panel.classList.add('drag');
    ui.panel.style.setProperty('--dx', `${s.d}px`);
  }
  function swipeEnd(e) {
    finger = null;
    const x = s;
    s = null;
    if (!x || !x.on) return;
    ui.panel.classList.remove('drag');
    if (e.type === 'touchend' && (x.d > ui.panel.offsetWidth / 3 || (x.d > 30 && x.d / (performance.now() - x.t) > 0.45))) shut();
    else ui.panel.style.removeProperty('--dx');
  }

  // ---------- taps and keys ----------
  const tapped = (e) => {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('.tl-nbar, [data-needs-open]')) { if (st.open) shut(); else open(); return; }
    if (!st.open || !t.closest('.tl-float')) return;
    if (t.closest('.tl-npscrim, [data-k="tl-np-x"]')) { shut(); return; }
    if (sheet && t.closest('.tl-sheet-close, .tl-scrim')) { e.preventDefault(); closeSheet(); return; }
    const a = t.closest('a[href]');
    const href = a ? a.getAttribute('href') : '';
    if (!href.startsWith('#') || a.getAttribute('target') === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const here = e.defaultPrevented; // the page is at that address already, and has landed (timeline.js noteFresh)
    e.preventDefault();
    if (here) { shut({ focus: false }); return; }
    const card = a.classList.contains('main') ? a.closest('[data-wait]') : null;
    if (card && !sheet && openSheet(href, card.getAttribute('data-k'))) return;
    shut({ to: href, focus: false });
  };
  const pressed = (e) => {
    keys = true;
    if (!st.open) return;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.key === 'Escape') { stop(); if (sheet) closeSheet(); else shut(); return; }
    const on = document.activeElement;
    if (e.key === 'Tab') {
      const stops = [...(sheet ? ui.over : ui.panel).querySelectorAll('a[href]:not([tabindex="-1"]), button, summary')].filter((x) => x.getClientRects().length);
      const i = stops.indexOf(on);
      stop();
      if (stops.length) stops[i < 0 ? (e.shiftKey ? stops.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
      return;
    }
    // the page behind has the scroll keys no more: they are the panel's, or its sheet's
    const by = SCROLL_KEYS[e.key];
    if (by === undefined || (e.key === ' ' && on && on.matches('a, button, summary')) || e.metaKey || e.ctrlKey || e.altKey) return;
    stop();
    const box = sheet ? ui.over.querySelector('.tl-sheet') : list();
    if (box) box.scrollTop = Number.isFinite(by) ? box.scrollTop + (Math.abs(by) < 1 ? by * box.clientHeight : by) : by < 0 ? 0 : box.scrollHeight;
  };
  // the phone's own keyboard: a computer has none on its screen
  const types = (el) => Boolean(el && el.matches && el.matches('textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="range"])')) && window.matchMedia('(pointer: coarse)').matches;
  const typesNow = (v) => { if (v !== typing) { typing = v; paint(); if (at) tell(); } };

  if (able) {
    document.addEventListener('click', tapped);
    window.addEventListener('keydown', pressed, true);
    window.addEventListener('popstate', popped);
    document.addEventListener('pointerdown', () => { keys = false; }, { passive: true, capture: true });
    // whose scroll it is: only one that a finger, a wheel or a key began takes the buttons away
    const touch = (e) => { touching = Boolean(e.touches && e.touches.length); ownerAt = performance.now(); };
    for (const k of ['touchmove', 'touchend', 'touchcancel']) window.addEventListener(k, touch, { passive: true, capture: true });
    window.addEventListener('touchstart', (e) => {
      touch(e);
      // a drawing may take the touched element off the page, and its end is then told to that element alone
      for (const k of ['touchend', 'touchcancel']) e.target.addEventListener(k, touch, { once: true, passive: true });
    }, { passive: true, capture: true });
    window.addEventListener('wheel', () => { ownerAt = performance.now(); }, { passive: true, capture: true });
    window.addEventListener('keydown', (e) => { if (e.key in SCROLL_KEYS) ownerAt = performance.now(); }, true);
    window.addEventListener('hashchange', () => { ownerAt = -Infinity; }, true);
    // a mouse on the place of one brings them back; away, they feel no pointer themselves
    document.addEventListener('pointermove', (e) => {
      const over_ = e.pointerType === 'mouse' && [...document.querySelectorAll(BUTTONS)].some((el) => {
        const r = shownPlace(el, window);
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (over_ && !mouse && !covered()) setGone(false);
      mouse = over_;
    }, { passive: true });
    // a menu opened from one that is going, or by a screen reader while they are away (a toggle is told to its own element alone)
    document.addEventListener('toggle', (e) => { if (e.target.open && e.target.matches('.tl-pill, [data-map-panel]') && !covered()) setGone(false); }, true);
    // a sheet of the page's own (Ahead's) opens and closes with no address
    for (const k of ['click', 'keydown']) document.addEventListener(k, () => setTimeout(uncovered, 0));
    document.addEventListener('pointerover', (e) => {
      const on = e.pointerType === 'mouse' && Boolean(e.target.closest && e.target.closest('.tl-nbar'));
      if (on && !over) full(); // and the buttons with it
      over = on;
    }, { passive: true });
    document.addEventListener('focusin', (e) => {
      if (keys && e.target === bar()) full();
      if (inButtons(e.target) && (keys || e.target.matches(':focus-visible')) && !covered()) setGone(false);
      typesNow(types(e.target));
    });
    document.addEventListener('focusout', (e) => { if (typing && !types(e.relatedTarget)) typesNow(false); });
    document.addEventListener('visibilitychange', () => { if (at) tell(); });
    if (!reopen && depth()) goBack(depth()); // the page opened at a closed panel's entry
  }

  return {
    /**
     * The page is about to be drawn at a place ({ address, place, sheet }) from home's model: what newly waits is told, and
     * the open panel follows. Returns the bar's tree, or null for none (NO_BAR).
     */
    drawn(model, where) {
      const moved = !at || at.address !== where.address;
      home = model;
      at = where;
      st.away = Boolean(where.sheet) && !OTHER_SHEETS.has(where.sheet.kind);
      if (able) {
        build();
        if (moved) {
          st.back = false;
          y0 = low = high = window.scrollY || 0;
          if (st.open) shut({ back: false, focus: false });
          if (!covered()) setGone(false); // a sheet over the page holds them as they were
          was = covered();
        }
        found();
        if (st.open) { draw(); if (sheet) drawSheet(); }
        tell();
        if (reopen) {
          reopen = false;
          if (depth() > 1) goBack(1); // a sheet over the panel is not opened again, the panel is
          queueMicrotask(() => open(true)); // once this drawing is on the page
        }
      }
      return NO_BAR.has(where.place.screen) ? null : barNode(home, state());
    },
    scrolled,
    /** The desk moved the page by `by` px itself, perhaps under the owner's own scroll: that much of the next scroll is not theirs. */
    shifted(by) { y0 += by; low += by; high += by; },
    /** A landing of the desk's own put the page where it stands: the bar is there. */
    landed() { if (able) { y0 = window.scrollY || 0; full(); } },
    /** The owner left the timeline for a core screen: nothing of this stays on it. */
    left() {
      if (!ui) return;
      if (st.open) shut({ back: false, focus: false });
      ui.root.remove();
      at = null;
      setGone(false);
      document.documentElement.classList.remove('tl-under');
    },
    /** The desk is shown again after a while away: an open panel's cards take the order of an opening, at once (L-0217). */
    again() { order = new Map(); if (st.open && at) draw(); },
    get open() { return st.open || reopen; },
  };
}
