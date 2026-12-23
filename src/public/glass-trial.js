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
  { id: 'blur', ask: 'Is the page blurred behind the glass?', answers: ['Yes', 'No'], good: 'Yes', short: 'Blurred behind the glass' },
  { id: 'flash', ask: 'Did the panel’s glass flash, go blank or show only in part?', answers: ['No', 'Yes'], good: 'No', short: 'Flashed, blank or in part' },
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

/**
 * Scrolls the same stretch of the list, 10 seconds a part, glass and solid, and counts the late frames. With one part
 * alone (`film`) it only scrolls, for the owner's own screen recording, and counts nothing.
 */
async function measure(order = ORDER, film = false) {
  if (running) return;
  const list = document.querySelector('.tl-list');
  const at = window.scrollY;
  const top = list ? Math.max(0, list.getBoundingClientRect().top + window.scrollY - 200) : 0;
  const far = Math.min(top + (SPEED * PART_MS) / 1000, root.scrollHeight - window.innerHeight);
  if (!list || far - top < 1000) { found[film ? 'film' : 'scroll'] = { cant: 'The list is too short yet. Open a phase in it, then start again.' }; keep(); draw(); return; }
  if (film) delete found.film;
  hide();
  running = true;
  let stopped = null;
  const touched = () => { stopped = 'The screen was touched, so this doesn’t count. Please start again.'; };
  const left = () => { if (document.visibilityState !== 'visible') stopped = 'The page was left, so this doesn’t count. Please start again.'; };
  const gaps = { glass: [], solid: [] };
  const reading = () => Boolean(document.querySelector('[data-k="tl-page-checking"]'));
  let read = reading();
  try {
    bar.blur();
    await new Promise((f) => setTimeout(f, 700)); // the panel's own slide is over, and the tap that began this
    document.addEventListener('pointerdown', touched, true);
    document.addEventListener('wheel', touched, { capture: true, passive: true });
    document.addEventListener('visibilitychange', left);
    left();
    note.hidden = film; // nothing over the page in a recording
    for (let i = 0; i < order.length && !stopped; i++) {
      note.textContent = `Scrolling ${i + 1} of ${order.length}. Don’t touch.`;
      root.classList.toggle('gt-solid', order[i] === 'solid');
      window.scrollTo({ top, behavior: 'instant' });
      await new Promise((f) => setTimeout(f, film ? 1000 : 500));
      const from = await frame();
      let last = from;
      while (!stopped) {
        const t = await frame();
        if (t - from > PART_MS) break;
        // the first tenth of a second is the start's own work
        if (t - from > 100) gaps[order[i]].push(t - last);
        last = t;
        const gone = (SPEED * (t - from)) / 1000;
        const span = far - top;
        const lap = gone % (2 * span);
        window.scrollTo({ top: top + (lap > span ? 2 * span - lap : lap), behavior: 'instant' });
      }
      read = read || reading();
    }
  } finally {
    document.removeEventListener('pointerdown', touched, true);
    document.removeEventListener('wheel', touched, { capture: true });
    document.removeEventListener('visibilitychange', left);
    note.hidden = true;
    root.classList.remove('gt-solid');
    running = false;
  }
  if (film) {
    found.film = stopped ? { cant: stopped } : { last: order[0] };
    keep();
    window.scrollTo({ top: at, behavior: 'instant' });
    show(false);
    return;
  }
  const usual = median([...gaps.glass, ...gaps.solid]);
  const late = (xs) => (xs.length ? (100 * xs.filter((g) => g > 1.5 * usual).length) / xs.length : 0);
  found.scroll = stopped ? { cant: stopped } : { glass: late(gaps.glass), solid: late(gaps.solid), usual, frames: gaps.glass.length + gaps.solid.length, read };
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
  const supported = Boolean(window.CSS && CSS.supports && (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)')));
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
  cards.classList.toggle('short', Boolean(short));
  cards.replaceChildren(...[
    ...(short ? [el('li', { class: 'c' }, said(true, 'Done. Take a screenshot, then see part 5.'))] : []),
    el('li', { class: 'c' }, el('h3', {}, '1. Open and close this panel ten times'),
      said(n >= OPENINGS ? true : null, n >= OPENINGS ? `Done: ${n} times.` : `${n} of ${OPENINGS}. Tap the bar at the right edge, and watch the glass.`),
      found.slowest ? el('p', { class: 'soft' }, `Longest wait for a frame while it slid: ${Math.round(found.slowest)} ms.`) : null),
    el('li', { class: 'c' }, el('h3', {}, '2. Scrolling, glass against solid'),
      !x ? el('p', {}, 'The list scrolls by itself for about 45 seconds. Don’t touch the screen.') : x.cant ? said(false, x.cant)
        : said(over <= LIMIT, `Late frames: ${p1(x.glass)} in 100 with glass, ${p1(x.solid)} with solid. ${over <= LIMIT ? 'Within' : 'Over'} the limit of ${LIMIT} more.`),
      x && !x.cant ? el('p', { class: 'soft' }, `${x.frames} frames, usually ${p1(x.usual)} ms apart.${short ? '' : ' These are the page’s own frames; the screen’s can’t be seen from here.'}${x.read ? ' The list was still being read.' : ''}`) : null, short ? null : go),
    el('li', { class: 'c' }, el('h3', {}, '3. What you see'), ...(short ? QUESTIONS.map((q) => el('p', { class: q.good && q.good !== found.answers[q.id] ? 'bad' : '' }, `${q.short}: ${found.answers[q.id]}`)) : [...QUESTIONS.slice(0, 2).map(ask),
      el('p', { class: 'soft' }, 'The next two are in Settings, Accessibility, Display & Text Size. Turn each on by itself, come back, look, then turn it off.'), ...QUESTIONS.slice(2).map(ask)])),
    el('li', { class: 'c' }, el('h3', {}, '4. What the page can tell'),
      said(supported, supported ? 'Safari takes the blur.' : 'This browser can’t draw the blur, so the glass is solid.'),
      el('p', {}, `Reduce Transparency: ${told(REDUCE.matches, found.told.reduce, reduceKnown)}. Increase Contrast: ${told(CONTRAST.matches, found.told.contrast, true)}.`),
      el('p', {}, !r ? 'Coloured rows: not counted yet. Open this panel again in a minute.' : `${short ? 'Coloured rows' : 'Coloured rows on Service-Desk’s list'}: ${r.wait + r.bad} of ${r.all}${r.so ? ' so far' : ''} (${r.wait} amber, ${r.bad} red), and ${r.under} more inside rolled-up lines.`),
      el('p', { class: 'soft' }, `${phone()}.`)),
    el('li', { class: 'c' }, el('h3', {}, '5. What to send'),
      el('p', {}, short ? 'The screenshot, and in your message:' : 'When parts 1 to 4 are filled in, the top of this panel says so. Then send one screenshot of it, and in your message:'),
      el('p', {}, el('b', {}, 'Your iPhone’s model and iOS version.'), ' The page can’t see them. They are in Settings, General, About.'),
      el('p', {}, el('b', {}, 'Two short screen recordings, one with glass and one with solid.'), ' They are the plan’s own measure of scrolling: only they show the frames your screen really drew. Part 2 is a first look, not that measure.'),
      el('p', { class: 'soft' }, 'For each one: open Control Center and tap Screen Recording (if it isn’t there, add it to Control Center first). Wait for its countdown, come back here, and tap one of the buttons below. The list scrolls by itself for 10 seconds, then this panel opens again. Stop the recording, then do the same with the other button. Don’t cut the videos.'),
      found.film ? said(!found.film.cant, found.film.cant || `The scrolling with ${found.film.last} is over. Stop the recording now.`) : null,
      el('div', { class: 'two' }, reel('glass', 'Scroll with glass'), reel('solid', 'Scroll with solid'))),
    short ? el('li', {}, press('change', 'Change something', () => { found.changing = true; }))
      : done ? el('li', {}, press('done', 'Done', () => { found.changing = false; }))
        : null].filter(Boolean));
  cards.scrollTop = short === wasShort ? at : 0;
  wasShort = short;
  if (focus) { const f = [...cards.querySelectorAll('[data-id]')].find((b) => b.getAttribute('data-id') === focus); if (f) f.focus({ preventScroll: true }); }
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
