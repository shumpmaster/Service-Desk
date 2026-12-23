// The glass trial (spec S-028, "The Builder's first step"): /glass-trial on the preview, linked from nowhere, opened by
// the owner on an iPhone while signed in. It is the desk itself, on Service-Desk's page, with the approved glass on the
// bar, the panel, the tab bar and the round button. The panel holds the trial's own cards: the ten openings, the scrolling
// measure of AC8, what the owner's eye answers, and the number of rows that will be coloured. It asks for nothing beyond
// the desk's own reads, writes nothing to GitHub, and goes when the trial is done.

import { createPageStore } from './lib/store.js';
import { pageStoreName } from './lib/scheduler.js';
import { listedEvents } from './lib/sessionevents.js';

const PREVIEW = 'service-desk-preview.pages.dev';
const REPO = 'shumpmaster/Service-Desk';
const PLACE = `#/t/p/${REPO.split('/')[1]}`;
const OPENINGS = 10;
const LIMIT = 3; // AC8: with glass, at most 3 more late frames in 100 than with solid
const PART_MS = 10_000;
const SPEED = 480; // px a second
const ORDER = ['glass', 'solid', 'solid', 'glass']; // each half once early and once late, so a phone that warms up favours neither
const DOWN = 14;
const UP = 6;
const REST = 600;
const KEY = 'desk-glass-trial';
const TRAY = 'M208,28H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28Zm-4,24v92H179.31a19.86,19.86,0,0,0-14.14,5.86L147,168H109L90.83,149.86A19.86,19.86,0,0,0,76.69,144H52V52ZM52,204V168H75l18.14,18.14A19.86,19.86,0,0,0,107.31,192h41.38a19.86,19.86,0,0,0,14.14-5.86L181,168h23v36Z';
const CROSS = 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z';
const QUESTIONS = [
  { id: 'blur', ask: 'Is the page blurred behind this panel?', answers: ['Yes', 'No'], good: 'Yes', short: 'Blurred behind the panel' },
  { id: 'others', ask: 'Now close this panel. Is the page blurred behind the bar, the tab bar and the round button, all three?', answers: ['Yes', 'No'], good: 'Yes', short: 'Blurred behind the other three' },
  { id: 'flash', ask: 'Did the panel’s glass flash, go blank or show only in part?', answers: ['Yes', 'No'], good: 'No', short: 'Flashed, blank or in part' },
  { id: 'reduce', ask: 'With Reduce Transparency on, is the glass solid?', answers: ['Yes', 'No'], short: 'Solid with Reduce Transparency' },
  { id: 'contrast', ask: 'With Increase Contrast on, is the glass solid?', answers: ['Yes', 'No'], short: 'Solid with Increase Contrast' },
];

const root = document.documentElement;
const media = (q) => { try { return window.matchMedia(q); } catch { return { matches: false }; } };
const frame = () => new Promise((f) => requestAnimationFrame(f));

function el(tag, attrs, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  e.append(...children.filter((c) => c != null));
  return e;
}
function icon(d) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 256 256');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  svg.append(p);
  return svg;
}

// what has been found so far, kept in this tab, so a visit to Settings that reloads the page loses nothing
const found = { opened: 0, slowest: 0, answers: {}, told: {}, scroll: null, rows: null };
try { Object.assign(found, JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch { /* a fresh start */ }
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(found)); } catch { /* kept on this page only */ } };

// ---------- the bar and the panel ----------
const gt = el('div', { id: 'gt' });
const count = el('strong', {});
const bar = el('button', { type: 'button', class: 'bar', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'gt-panel' },
  el('span', { class: 'b', 'aria-hidden': 'true' }, el('i', { class: 'g' }), el('span', { class: 'in' }, icon(TRAY), count)));
const scrim = el('div', { class: 'scrim' });
const cross = el('button', { type: 'button', class: 'x', 'aria-label': 'Close' }, el('i', {}, icon(CROSS)));
const title = el('h2', { id: 'gt-title', tabindex: '-1' }, 'Glass trial');
const cards = el('ol', { class: 'list' });
const panel = el('section', { id: 'gt-panel', class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gt-title' },
  el('i', { class: 'g', 'aria-hidden': 'true' }), el('div', { class: 'head' }, title, el('p', {}, 'On the preview only'), cross), cards);
const note = el('p', { class: 'note', role: 'status', hidden: true });

let open = false;
let mine = false; // whether this opening is the owner's, so it counts
let running = false;
let keepY = 0;

/** The bar's number and name are the tab's own, as the desk has them. */
function label() {
  const tab = document.querySelector('.tl-tabbar [data-k="tl-tab-needs"]');
  const badge = tab && tab.querySelector('.tl-tbadge');
  const n = badge ? badge.textContent : '';
  if (count.textContent !== n) count.textContent = n;
  bar.setAttribute('aria-label', open ? 'Close the glass trial' : `Glass trial. ${(tab && tab.getAttribute('aria-label')) || 'Needs you'}`);
}

/** The longest wait between two frames while the panel slides. */
async function watchSlide(ms) {
  const from = performance.now();
  let last = await frame();
  let worst = 0;
  while (performance.now() - from < ms) {
    const t = await frame();
    worst = Math.max(worst, t - last);
    last = t;
  }
  if (document.visibilityState === 'visible' && worst > found.slowest) { found.slowest = worst; keep(); }
}

function show(counted) {
  if (open || running) return;
  open = true;
  mine = counted;
  keepY = window.scrollY;
  back(false);
  draw();
  document.getElementById('view').inert = true;
  panel.inert = false;
  gt.classList.add('on');
  root.classList.add('gt-open');
  bar.setAttribute('aria-expanded', 'true');
  label();
  title.focus({ preventScroll: true });
  if (counted) watchSlide(450).then(countRows, () => {});
  else countRows();
}
function hide() {
  if (!open) return;
  open = false;
  if (mine) { found.opened += 1; keep(); }
  panel.classList.remove('drag');
  panel.style.removeProperty('--dx');
  gt.classList.remove('on');
  root.classList.remove('gt-open');
  panel.inert = true;
  document.getElementById('view').inert = false;
  bar.setAttribute('aria-expanded', 'false');
  label();
  if (Math.abs(window.scrollY - keepY) > 0.5) window.scrollTo({ top: keepY, behavior: 'instant' });
  lastY = keepY;
  run = 0;
  bar.focus({ preventScroll: true });
  if (mine) watchSlide(300);
}

// the bar draws back as the page scrolls down, and comes back when it scrolls up or rests
let lastY = 0;
let run = 0;
let rest = 0;
const back = (v) => bar.classList.toggle('back', v);
window.addEventListener('scroll', () => {
  const y = Math.max(0, Math.min(root.scrollHeight - window.innerHeight, window.scrollY)); // iOS's bounce is not a scroll
  const d = y - lastY;
  lastY = y;
  if (open) return;
  if (d) run = Math.sign(d) === Math.sign(run) ? run + d : d;
  if (run > DOWN && !bar.matches(':focus-visible')) back(true);
  if (run < -UP || y < 4) back(false);
  clearTimeout(rest);
  rest = setTimeout(() => { run = 0; back(false); }, REST);
}, { passive: true });

bar.addEventListener('click', () => (open ? hide() : show(true)));
cross.addEventListener('click', hide);
scrim.addEventListener('click', hide);
scrim.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
document.addEventListener('keydown', (e) => {
  if (!open) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); return; }
  if (e.key !== 'Tab') return;
  const stops = [...panel.querySelectorAll('button:not([disabled])'), bar];
  const at = stops.indexOf(document.activeElement);
  e.preventDefault();
  stops[(at < 0 ? (e.shiftKey ? stops.length - 1 : 0) : at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
}, true);
// a swipe toward the edge it came from closes it
let s = null;
panel.addEventListener('touchstart', (e) => { const t = e.touches[0]; s = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: Date.now(), on: null, d: 0 } : null; }, { passive: true });
panel.addEventListener('touchmove', (e) => {
  if (!s) return;
  const dx = e.touches[0].clientX - s.x;
  const dy = e.touches[0].clientY - s.y;
  if (s.on === null && Math.hypot(dx, dy) > 8) s.on = dx > 0 && dx > Math.abs(dy) * 1.3;
  if (!s.on) return;
  if (e.cancelable) e.preventDefault();
  s.d = Math.max(0, dx);
  panel.classList.add('drag');
  panel.style.setProperty('--dx', `${s.d}px`);
}, { passive: false });
const swiped = () => {
  if (!s) return;
  const go = s.on && (s.d > panel.offsetWidth / 3 || (s.d > 30 && s.d / (Date.now() - s.at) > 0.45));
  s = null;
  panel.classList.remove('drag');
  if (go) hide(); else panel.style.removeProperty('--dx');
};
panel.addEventListener('touchend', swiped);
panel.addEventListener('touchcancel', swiped);

// ---------- the scrolling measure (AC8) ----------
const median = (xs) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : 0; };

const TOUCHED = 'The screen was touched, so this doesn’t count. Please start again.';
const LEFT = 'The page was left, so this doesn’t count. Please start again.';
const TOO_SHORT = 'The list is too short yet. Open a phase in it, then start again.';
const UNFAIR = 'Not a fair comparison: the list changed. Please scroll again.';
// the touch that stops a run is no tap on the page under it: its click goes nowhere. A later touch is the owner's own
let swallow = 0; // until when: a press with no touch before it (a keyboard's, VoiceOver's) is never taken for that click
document.addEventListener('pointerdown', () => { if (!running) swallow = 0; }, true);
window.addEventListener('click', (e) => {
  if (performance.now() > swallow || !e.isTrusted) return;
  swallow = 0;
  e.preventDefault();
  e.stopImmediatePropagation();
}, true);
/** Why there is no glass on the page to measure, or null where there is: then solid would be compared with solid. */
function noGlass() {
  if (CONTRAST.matches) return 'Increase Contrast is on, so there is no glass to measure. Turn it off and start again.';
  if (REDUCE.matches) return 'Reduce Transparency is on, so there is no glass to measure. Turn it off and start again.';
  if (!BLURS) return 'This browser can’t draw the blur, so there is no glass to measure here.';
  if (root.classList.contains('gt-solid')) return null; // the other half, solid as it should be
  const blur = (e) => { const css = getComputedStyle(e); return css.backdropFilter || css.webkitBackdropFilter || 'none'; };
  const solid = [...document.querySelectorAll('#gt .g, .tl-tabbar, .tl-round')].some((e) => blur(e) === 'none' && getComputedStyle(e).display !== 'none');
  return solid ? 'The glass is solid on this page, so there is none to measure. Open the page again and start again.' : null;
}
const OFF = 200; // where a named row stands on the screen as a run starts and ends
const wait = (ms) => new Promise((f) => setTimeout(f, ms));
const rowsOf = () => [...document.querySelectorAll('.tl-list [data-event]')].filter((e) => e.getClientRects().length).map((e) => ({ id: e.getAttribute('data-event'), y: e.getBoundingClientRect().top + window.scrollY }));
/** The rows drawn, and how far apart: the same for every run, or the runs can't be compared. */
const drawing = () => { const l = rowsOf(); return JSON.stringify([l.map((x) => x.id), l.length ? Math.round(l[l.length - 1].y - l[0].y) : 0]); };
/** The page at rest: nothing drawn, and nothing of it moved, for 0.8 s. */
async function atRest(still = () => true) {
  const until = performance.now() + 15_000;
  let was = '';
  let since = performance.now();
  while (performance.now() < until && still()) {
    const now = `${drawing()} ${root.scrollHeight} ${window.scrollY}`;
    if (now !== was) { was = now; since = performance.now(); } else if (performance.now() - since > 800) return true;
    await wait(50);
  }
  return false;
}
let stretch = null; // { from, to, drawing }: the two rows every run starts and ends on, and the rows drawn then
/**
 * Chooses the stretch: the list's last 10 seconds of scrolling, earlier rows loaded first where there are too few, and far
 * enough from the row that loads them that no run loads any. Null where the list is too short.
 */
async function choose(still) {
  for (let k = 0; k < 12 && still(); k++) {
    await atRest(still);
    const rows = rowsOf();
    const more = document.querySelector('[data-earlier]');
    const later = document.querySelector('[data-later]');
    const least = more ? more.getBoundingClientRect().bottom + window.scrollY + window.innerHeight : 0;
    const most = Math.min(root.scrollHeight - window.innerHeight, later ? later.getBoundingClientRect().top + window.scrollY - 2 * window.innerHeight : Infinity) + OFF;
    const to = rows.filter((x) => x.y <= most).pop();
    if (!to) return null;
    const far = (SPEED * PART_MS) / 1000;
    const can = rows.filter((x) => x.y >= least + OFF && x.y < to.y);
    const from = can.filter((x) => x.y <= to.y - far).pop();
    if (from) return { from: from.id, to: to.id, drawing: drawing() };
    if (!more) return can.length && to.y - can[0].y > 1000 ? { from: can[0].id, to: to.id, drawing: drawing() } : null;
    more.click();
    await wait(400);
  }
  return null;
}
/** One run down the stretch, 10 seconds: { gaps, back, frames, from, to, rows, px, fair }. */
async function scrollOnce(kind, still) {
  root.classList.toggle('gt-solid', kind === 'solid');
  const yOf = (id) => { const x = rowsOf().find((y) => y.id === id); return x ? Math.round(x.y - OFF) : null; };
  const go = yOf(stretch.from);
  if (go !== null) window.scrollTo({ top: go, behavior: 'instant' });
  await atRest(still); // the jump's own work is over, and the bar is full again
  const [top, end] = [yOf(stretch.from), yOf(stretch.to)];
  const before = drawing();
  const out = { kind, gaps: [], back: 0, frames: 0, rows: JSON.parse(before)[0].length, fair: false };
  if (top === null || end === null || before !== stretch.drawing || Math.abs(window.scrollY - top) > 2) return out;
  const near = (y) => { const l = rowsOf(); return l.reduce((a, x) => (Math.abs(x.y - OFF - y) < Math.abs(a.y - OFF - y) ? x : a), l[0]).id; };
  out.from = near(window.scrollY);
  const from = await frame();
  let last = from;
  while (still()) {
    const t = await frame();
    // the first tenth of a second is the start's own work
    if (t - from > 100) out.gaps.push(t - last);
    last = t;
    out.frames += 1;
    if (bar.classList.contains('back')) out.back += 1;
    const part = Math.min(1, (t - from) / PART_MS);
    window.scrollTo({ top: top + (end - top) * part, behavior: 'instant' });
    if (part === 1) break;
  }
  await frame();
  out.to = near(window.scrollY);
  out.px = Math.round(window.scrollY - top);
  out.fair = drawing() === before && out.from === stretch.from && out.to === stretch.to && Math.abs(yOf(stretch.from) - top) <= 1 && Math.abs(yOf(stretch.to) - end) <= 1;
  return out;
}

/**
 * Scrolls the same stretch of the list, 10 seconds a run, glass and solid, and counts the late frames. With one run
 * alone (`film`) it only scrolls, for the owner's own screen recording, and counts nothing.
 */
async function measure(order = ORDER, film = false) {
  if (running) return;
  const at = window.scrollY;
  hide();
  running = true;
  let stopped = null;
  const stop = (why) => { stopped = stopped || why; }; // the first reason is the one told
  const touched = (e) => { stop(TOUCHED); if (e.type === 'pointerdown') swallow = performance.now() + 1000; };
  const looks = () => { const why = noGlass(); if (why) stop(why); };
  const left = () => { if (document.visibilityState !== 'visible') stop(LEFT); };
  const reading = () => Boolean(document.querySelector('[data-k="tl-page-checking"]'));
  let read = reading();
  const runs = [];
  try {
    bar.blur();
    document.addEventListener('pointerdown', touched, true);
    document.addEventListener('wheel', touched, { capture: true, passive: true });
    document.addEventListener('visibilitychange', left);
    for (const m of [REDUCE, CONTRAST]) if (m.addEventListener) m.addEventListener('change', looks);
    left();
    looks();
    note.textContent = 'Getting ready. Don’t touch.';
    note.hidden = false;
    if (!stopped) await wait(700); // the panel's own slide is over
    if (!stopped && (!stretch || stretch.drawing !== drawing())) stretch = await choose(() => !stopped);
    if (!stretch) stop(TOO_SHORT);
    for (let i = 0; i < order.length && !stopped; i++) {
      note.textContent = `Scrolling ${i + 1} of ${order.length}. Don’t touch.`;
      note.hidden = film; // nothing over the page in a recording
      root.classList.toggle('gt-solid', order[i] === 'solid');
      looks();
      if (stopped) break;
      runs.push(await scrollOnce(order[i], () => !stopped));
      looks();
      read = read || reading();
      if (!runs[i].fair) stop(UNFAIR);
    }
  } finally {
    document.removeEventListener('pointerdown', touched, true);
    document.removeEventListener('wheel', touched, { capture: true });
    document.removeEventListener('visibilitychange', left);
    for (const m of [REDUCE, CONTRAST]) if (m.removeEventListener) m.removeEventListener('change', looks);
    note.hidden = true;
    root.classList.remove('gt-solid');
    running = false;
  }
  const figures = runs.map(({ gaps, ...x }) => x);
  if (film) {
    const had = (found.film && found.film.runs) || {};
    if (stopped === UNFAIR) { stretch = null; found.film = { cant: 'Not a fair comparison: the list changed. Please delete the recordings and scroll again with both.' }; }
    else if (stopped) found.film = { cant: `${stopped} Delete this recording.`, runs: had };
    else {
      const all = { ...had, [order[0]]: figures[0] };
      const [g, h] = [all.glass, all.solid];
      const same = !g || !h || ['from', 'to', 'rows'].every((k) => g[k] === h[k]) && Math.abs(g.px - h.px) <= 1;
      found.film = same ? { last: order[0], runs: all } : { cant: 'Not a fair comparison: the two went different ways. Please delete the recordings and scroll again with both.' };
    }
  } else {
    if (stopped === UNFAIR) stretch = null;
    const gaps = { glass: [], solid: [] };
    for (const x of runs) gaps[x.kind].push(...x.gaps);
    const usual = median([...gaps.glass, ...gaps.solid]);
    const late = (xs) => (xs.length ? (100 * xs.filter((g) => g > 1.5 * usual).length) / xs.length : 0);
    found.scroll = stopped ? { cant: stopped, runs: figures } : { glass: late(gaps.glass), solid: late(gaps.solid), usual, frames: gaps.glass.length + gaps.solid.length, read, runs: figures };
  }
  keep();
  window.scrollTo({ top: at, behavior: 'instant' });
  show(false);
}

// ---------- the coloured rows (AC7, J2) ----------
/** An event's row colour: 'wait' (amber), 'bad' (red) or null, from its record and what waits on the owner alone. */
function colourOf(e, waiting) {
  const pr = /\/(?:pull|actions\/runs)\/(\d+)/.exec(String(e.source));
  const listed = pr && ((e.kind === 'pull request' && waiting.has(`pr:${pr[1]}`)) || (e.kind === 'deploy' && waiting.has(`deploy:${pr[1]}`)));
  if (e.waits_on_owner === true || e.state === 'waiting on you' || listed) return 'wait';
  if (e.kind === 'check' && String(e.id).startsWith(`${e.project}/check/status-`) && /^owner-verdict(: |$)/.test(String(e.title))) return null;
  return (e.kind === 'check' || e.kind === 'deploy') && e.state === 'failed' ? 'bad' : null;
}
let counting = false;
/** Counts them in the list as this device keeps it: every row, folded or not. */
async function countRows() {
  if (counting) return;
  counting = true;
  try {
    const kept = await createPageStore().load(pageStoreName(REPO.split('/')[1]));
    const value = kept && ((kept.built && kept.built.value) || (kept.first && kept.first.value && kept.first.value.built && kept.first.value.built.value));
    if (!value || !Array.isArray(value.events)) return;
    const waiting = new Set([...document.querySelectorAll('.tl-pwait [data-wait]')].map((x) => (/^(?:pr|deploy):\d+/.exec(x.getAttribute('data-wait')) || [''])[0]));
    const events = listedEvents(value.events, value.sessions);
    const ids = new Set(events.map((e) => e.id));
    const n = { wait: 0, bad: 0, all: 0, under: 0 };
    for (const e of events) {
      const c = colourOf(e, waiting);
      // rolled up under another event's row (tl-page.js listTree): a row only once that line is opened
      if (e.rolls_into && ids.has(e.rolls_into) && e.kind !== 'pull request' && e.waits_on_owner !== true) { if (c) n.under += 1; continue; }
      n.all += 1;
      if (c) n[c] += 1;
    }
    found.rows = { ...n, so: Boolean(document.querySelector('[data-k="tl-page-checking"]')) };
    keep();
    if (open) draw();
  } catch {
    // not counted yet: the next opening counts again
  } finally {
    counting = false;
  }
}

// ---------- the cards ----------
const REDUCE = media('(prefers-reduced-transparency: reduce)');
const CONTRAST = media('(prefers-contrast: more)');
const BLURS = Boolean(window.CSS && CSS.supports && (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)')));
/** What the phone tells the page of the two settings, and whether the glass on the page is solid then. */
function look() {
  const css = getComputedStyle(panel.querySelector('.g'));
  const now = (css.backdropFilter || css.webkitBackdropFilter || 'none') === 'none'; // solid
  if (REDUCE.matches) found.told.reduce = now;
  if (CONTRAST.matches) found.told.contrast = now;
  keep();
  if (open) draw();
}
const told = (on, was, known) => (was !== undefined ? `seen on, ${was ? 'and the glass turned solid' : 'but the glass did not turn solid'}${on ? '' : ' (off now)'}` : known ? 'off, never seen on' : 'this phone doesn’t tell the page');
const p1 = (x) => `${x.toFixed(1)}`;
const phone = () => {
  const v = /Version\/([\d.]+)/.exec(navigator.userAgent) || /OS ([\d_]+) like/.exec(navigator.userAgent);
  return `${/iPhone/.test(navigator.userAgent) ? 'iPhone' : 'Not an iPhone'}, Safari ${v ? v[1].replaceAll('_', '.') : 'not told'}, ${window.innerWidth} by ${window.innerHeight} at ${window.devicePixelRatio}, ${media('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'}`;
};

let wasShort = false;
function draw() {
  const at = cards.scrollTop;
  const focus = document.activeElement && cards.contains(document.activeElement) ? document.activeElement.getAttribute('data-id') : null;
  const said = (ok, words) => el('p', { class: ok === null ? '' : ok ? 'good' : 'bad' }, words);
  const n = found.opened;
  const x = found.scroll;
  const go = el('button', { type: 'button', class: 'go', 'data-id': 'go' }, el('span', {}, x ? 'Scroll again' : 'Start the scrolling'));
  go.addEventListener('click', () => { measure().catch(() => { found.scroll = { cant: 'The scrolling failed. Please start again.' }; keep(); show(false); }); });
  const reel = (kind, words) => {
    const b = el('button', { type: 'button', class: 'go', 'data-id': `film ${kind}` }, el('span', {}, words));
    b.addEventListener('click', () => { measure([kind], true).catch(() => { found.film = { cant: 'The scrolling failed. Please start again.' }; keep(); show(false); }); });
    return b;
  };
  const reduceKnown = REDUCE.matches || media('(prefers-reduced-transparency: no-preference)').matches;
  const over = x && !x.cant ? x.glass - x.solid : 0;
  const r = found.rows;
  const ask = (q) => {
    const row = el('div', { class: 'q', role: 'group', 'aria-label': q.ask }, el('span', {}, q.ask));
    for (const a of q.answers) {
      const b = el('button', { type: 'button', 'data-id': `${q.id} ${a}`, 'aria-pressed': String(found.answers[q.id] === a) }, el('span', {}, a));
      b.addEventListener('click', () => { found.answers[q.id] = a; keep(); draw(); });
      row.append(b);
    }
    return row;
  };
  const done = n >= OPENINGS && x && !x.cant && r && QUESTIONS.every((q) => found.answers[q.id]);
  // all of it answered: short enough for one screenshot, until an answer is to be changed
  const short = done && !found.changing;
  const press = (id, words, f) => {
    const b = el('button', { type: 'button', class: 'go', 'data-id': id }, el('span', {}, words));
    b.addEventListener('click', () => { f(); keep(); draw(); });
    return b;
  };
  const f = found.film;
  let reeled = null;
  if (f && f.cant) reeled = said(false, f.cant);
  else if (f) reeled = said(true, `The scrolling with ${f.last} is over${f.runs.glass && f.runs.solid ? ', over the same rows as the other' : ''}. Stop the recording now.`);
  cards.classList.toggle('short', Boolean(short));
  cards.replaceChildren(...[
    ...(short ? [el('li', { class: 'c' }, said(true, 'Done. Take a screenshot, then see part 5.'))] : []),
    el('li', { class: 'c' }, el('h3', {}, '1. Open and close this panel ten times'),
      said(n >= OPENINGS ? true : null, n >= OPENINGS ? `Done: ${n} times.` : `${n} of ${OPENINGS}. Tap the bar at the right edge, and watch the glass.`),
      found.slowest ? el('p', { class: 'soft' }, `Longest wait for a frame while it slid: ${Math.round(found.slowest)} ms.`) : null),
    el('li', { class: 'c' }, el('h3', {}, '2. Scrolling, glass against solid'),
      !x ? el('p', {}, 'The list scrolls by itself for about a minute. Don’t touch the screen.') : x.cant ? said(false, x.cant)
        : said(over <= LIMIT, `Late frames: ${p1(x.glass)} in 100 with glass, ${p1(x.solid)} with solid. ${over <= LIMIT ? 'Within' : 'Over'} the limit of ${LIMIT} more.`),
      x && !x.cant ? el('p', { class: 'soft' }, `${x.frames} frames, usually ${p1(x.usual)} ms apart.${short ? '' : ' These are the page’s own frames; the screen’s can’t be seen from here.'}${x.read ? ' The list was still being read.' : ''}`) : null, short ? null : go),
    el('li', { class: 'c' }, el('h3', {}, '3. What you see'), ...(short ? QUESTIONS.map((q) => el('p', { class: q.good && q.good !== found.answers[q.id] ? 'bad' : '' }, `${q.short}: ${found.answers[q.id]}`)) : [...QUESTIONS.slice(0, 3).map(ask),
      el('p', { class: 'soft' }, 'The next two are in Settings, Accessibility, Display & Text Size. Turn each on by itself, come back, look, then turn it off.'), ...QUESTIONS.slice(3).map(ask)])),
    el('li', { class: 'c' }, el('h3', {}, '4. What the page can tell'),
      said(BLURS, BLURS ? 'Safari accepts the blur. Whether it draws it is part 3’s to say.' : 'This browser can’t draw the blur, so the glass is solid.'),
      el('p', {}, `Reduce Transparency: ${told(REDUCE.matches, found.told.reduce, reduceKnown)}. Increase Contrast: ${told(CONTRAST.matches, found.told.contrast, true)}.`),
      el('p', {}, !r ? 'Coloured rows: not counted yet. Open this panel again in a minute.' : `${short ? 'Coloured rows' : 'Coloured rows on Service-Desk’s list'}: ${r.wait + r.bad} of ${r.all}${r.so ? ' so far' : ''} (${r.wait} amber, ${r.bad} red), and ${r.under} more inside rolled-up lines.`),
      el('p', { class: 'soft' }, `${phone()}.`)),
    el('li', { class: 'c' }, el('h3', {}, '5. What to send'),
      el('p', {}, short ? 'The screenshot, and in your message:' : 'When parts 1 to 4 are filled in, the top of this panel says so. Then send one screenshot of it, and in your message:'),
      el('p', {}, el('b', {}, 'Your iPhone’s model and iOS version.'), ' The page can’t see them. They are in Settings, General, About.'),
      el('p', {}, el('b', {}, 'Two short screen recordings, one with glass and one with solid.'), ' They are the plan’s own measure of scrolling: only they show the frames your screen really drew. Part 2 is a first look, not that measure.'),
      el('p', { class: 'soft' }, 'For each one: open Control Center and tap Screen Recording (if it isn’t there, add it to Control Center first). Wait for its countdown, come back here, and tap one of the buttons below. After a moment the list scrolls by itself for 10 seconds, then this panel opens again. Stop the recording, then do the same with the other button. Don’t cut the videos.'),
      el('p', {}, 'Then close this panel and scroll back up the list a few times: does it stutter? Say so in your message.'),
      el('p', {}, 'Send these to your Chief of Staff’s chat. If it won’t take a video, keep both on your phone and say so.'),
      el('p', {}, 'Both settings from part 3 must be off.'),
      reeled,
      el('div', { class: 'two' }, reel('glass', 'Scroll with glass'), reel('solid', 'Scroll with solid'))),
    short ? el('li', {}, press('change', 'Change something', () => { found.changing = true; }))
      : done ? el('li', {}, press('done', 'Done', () => { found.changing = false; }))
        : null].filter(Boolean));
  cards.scrollTop = short === wasShort ? at : 0;
  wasShort = short;
  const again = focus && [...cards.querySelectorAll('[data-id]')].find((b) => b.getAttribute('data-id') === focus);
  if (again) again.focus({ preventScroll: true });
}

function start() {
  const host = location.hostname;
  if (host !== PREVIEW && !host.endsWith(`.${PREVIEW}`) && host !== 'localhost' && host !== '127.0.0.1') {
    document.getElementById('view').replaceChildren(el('p', {}, 'This page works on the preview only.'));
    return;
  }
  // the desk's own code draws the page, on Service-Desk's unless the address names another place
  if (!location.hash) history.replaceState(null, '', PLACE);
  root.classList.add('gt');
  gt.append(scrim, bar, panel, note);
  panel.inert = true;
  document.body.append(gt);
  label();
  setInterval(() => { if (!running) label(); }, 1000);
  for (const m of [REDUCE, CONTRAST]) if (m.addEventListener) m.addEventListener('change', look);
  look();
  import('./app.js').catch(() => { document.getElementById('view').replaceChildren(el('p', {}, 'The desk’s code did not load. Please open this page again.')); });
}
start();
