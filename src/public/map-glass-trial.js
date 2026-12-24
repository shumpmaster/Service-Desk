// The map glass trial (spec S-031, the Builder's first step): a page linked from nowhere, for the owner's iPhone; S-031's
// build takes it away. It is the desk's own project page, S-030's map card included, over a made-up project: it reads
// nothing and keeps nothing. Two versions one tap apart: the map's card as glass with S-031's values, or solid. The bar,
// the tab bar and the round button are glass in both, and the buttons fade by S-031 AC1.

import { createTimeline, isTimeline } from './timeline.js';
import { numberEvents } from './lib/eventnumbers.js';

export const REPO = 'example/Garden-Shop';
const PLACE = '#/t/p/Garden-Shop';
const BASE = `https://github.com/${REPO}`;
export const NOW = '2026-12-10T18:00:00Z';
const HOUR = 3600_000;

// ---------- the made-up project ----------
const PLAN = { 'docs/projects/P-001.md': `# P-001

## 3. The plan
- Say what the shop sells (M1) · done when the list is agreed · phase: Discovery
- Open the garden shop online (M2) · done when a visitor can order · phase: Build
- Show what is in season (M3) · done when each month has its page · phase: Build
- Open the doors (M4) · done when the first order is sent · phase: Launch

## 4. Next
` };
const THINGS = ['Seed packets', 'Watering cans', 'Raised beds', 'Climbing roses', 'Herb pots', 'Bird feeders', 'Garden gloves', 'Tulip bulbs', 'Bean poles', 'Compost bins', 'Apple trees', 'Plant labels', 'Greenhouse shelves', 'Hand trowels'];
const DOES = ['have a page of their own', 'show their price in the list', 'can be put in the basket', 'say when they are in season', 'keep their place as the list grows', 'open with one tap'];
const STEPS = [['commit', 'Start on it'], ['commit', 'Draw the first version'], ['check', 'All tests pass'], ['commit', 'Make the words plainer'], ['review', 'Reads well, one small change asked'], ['commit', 'Mend what the review found'], ['check', 'Colours checked in light and dark'], ['commit', 'Tidy up before it goes in']];
export const PULLS = 34;

/** The made-up events: 34 pull requests, up to five at once, two of them waiting and a few checks failed. */
export function sample() {
  const evs = [];
  let k = 0;
  const add = (h, kind, title, over = {}) => {
    k += 1;
    const sha = k.toString(16).padStart(40, '0');
    const at = new Date(Date.parse(NOW) - 330 * HOUR + h * HOUR).toISOString().replace('.000Z', 'Z');
    evs.push({ id: `${REPO}/${kind}/${sha}`, project: REPO, kind, kind_name: null, title, plain_title: 'not recorded', outcome: 'not recorded', state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
      occurred_at: at, recorded_at: at, offset_known: true, piece: 'not recorded', milestones: ['M2'], session: 'not recorded', number: null, source: `${BASE}/commit/${sha}`, links: [], reconstructed: false, supported_by: [], kept: 'kept',
      waits_on_owner: false, follows: [], rolls_into: null, ...over });
  };
  for (let i = 0; i < 6; i += 1) add(i, 'commit', `${THINGS[i]}: write down what we know`, { milestones: ['M1'] });
  for (let p = 0; p < PULLS; p += 1) {
    const n = 101 + p;
    const from = 10 + p * 9;
    const long = [18, 30, 24, 46, 20, 34][p % 6];
    const over = { links: [`${BASE}/pull/${n}`], milestones: [p < PULLS / 2 ? 'M2' : 'M3'] };
    const what = `${THINGS[p % THINGS.length]} ${DOES[p % DOES.length]}`;
    const open = p >= PULLS - 2;
    STEPS.forEach(([kind, words], i) => {
      const bad = kind === 'check' && p % 7 === 3 && i === 2;
      const h = from + ((i + 1) * long) / (STEPS.length + 2) + p / 100;
      if (h < 326) add(h, kind, bad ? `${THINGS[p % THINGS.length]}: one test fails` : `${THINGS[p % THINGS.length]}: ${words[0].toLowerCase()}${words.slice(1)}`, bad ? { ...over, state: 'failed', state_word: 'Failed' } : over);
    });
    add(Math.min(from + long / 3, 326), 'pull request', what, { ...over, id: `${REPO}/pull request/${n}`, source: `${BASE}/pull/${n}`, ...(open ? { state: 'waiting on you', state_word: 'Open', waits_on_owner: true } : { state_word: 'Merged' }) });
    if (!open) add(Math.min(from + long, 325) + p / 100, 'merge', what, over);
  }
  evs.sort((a, b) => Date.parse(a.occurred_at) - Date.parse(b.occurred_at));
  return evs;
}

/** What the desk's page is drawn from, all of it made up. */
export function world() {
  const events = sample();
  const levels = [];
  numberEvents(events, () => PLAN, () => [], levels);
  const waiting = events.filter((e) => e.waits_on_owner).map((e) => {
    const n = e.id.slice(e.id.lastIndexOf('/') + 1);
    return { project: REPO, id: `pr:${n}`, event: e.id, kind: 'pull request', name: 'Pull request', title: e.title, due_at: e.occurred_at, changed_at: e.occurred_at, open_key: `pr:${n}`, holds_up: 'not recorded' };
  });
  const read = { ok: NOW, failed: null };
  return { projects: [REPO], pages: { [REPO]: { events, levels, files: PLAN, sessions: [], runsActive: [] } },
    home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: BASE, read, events: [], newest: null, phase: 'Build' }], waiting, feed: null } };
}

// ---------- the count of late frames (S-028 AC8's rule) ----------
export const COUNT_MS = 10_000;
export const MOVED_MS = 6_000; // of the ten seconds, at least this long with the page moving
export const LEAST = 150; // frames
export const TOO_FEW = 'Too few frames, scroll for longer';
/**
 * Of `frames` ({ t, y }: each frame's time and where the page stood), those that came while the page moved, and how many
 * in 100 of them came more than 1.5 times the usual gap after the one before; null where there are too few to tell.
 */
export function lateOf(frames) {
  const gaps = [];
  let movedAt = -Infinity;
  for (let i = 1; i < frames.length; i += 1) {
    if (frames[i].y !== frames[i - 1].y) movedAt = frames[i].t;
    if (frames[i].t - movedAt < 100) gaps.push(frames[i].t - frames[i - 1].t);
  }
  if (gaps.length < LEAST || gaps.reduce((a, b) => a + b, 0) < MOVED_MS) return null;
  const usual = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
  return { late: (100 * gaps.filter((g) => g > 1.5 * usual).length) / gaps.length, usual, frames: gaps.length };
}
/** How many frames a second a run usually drew: a run drawn steadily at half the rate has no late frame of its own. */
export const rateOf = (v) => Math.round(1000 / v.usual);
const said = (k, v) => `${k === 'glass' ? 'Glass' : 'Solid'}: ${v.late.toFixed(1)} in 100 frames late, at ${rateOf(v)} frames a second`;
/** Both versions' figures, once both have one; where their rates are more than a tenth apart, that is said first. */
export function bothOf({ glass, solid }) {
  if (!glass || !solid) return '';
  const [g, s] = [rateOf(glass), rateOf(solid)];
  const apart = Math.abs(g - s) > Math.max(g, s) / 10 ? `${g < s ? 'Glass' : 'Solid'} drew fewer frames: ${Math.min(g, s)} a second, not ${Math.max(g, s)}. That counts for more than the late frames. ` : '';
  return `${apart}${said('glass', glass)}. ${said('solid', solid)}.`;
}

/** Lays the casings under the map's drawing: its lines and dots alone, no words, hidden from a screen reader (AC4). */
export function casings(doc) {
  const svg = doc.querySelector('svg.tl-bm');
  const inner = svg && svg.parentNode;
  if (!inner || inner.querySelector('.mt-cs')) return;
  const make = (tag, attrs) => { const e = doc.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
  const under = make('svg', { class: 'mt-cs', 'aria-hidden': 'true', width: svg.getAttribute('width'), height: svg.getAttribute('height') });
  for (const p of svg.querySelectorAll('path.g')) under.append(make('path', { d: p.getAttribute('d'), class: p.classList.contains('main') ? 'main' : 'lane' }));
  const dots = new Map();
  // 2.5 px more than what it stands under: the icon's disc where the icon shows, else the dot
  const size = (g) => { const r = g.matches('.vis, .now') ? '13' : '6.5'; const c = dots.get(g); if (c && c.getAttribute('r') !== r) c.setAttribute('r', r); };
  for (const g of svg.querySelectorAll('g.st[data-x]')) {
    const c = make('circle', { cx: g.getAttribute('data-x'), cy: g.getAttribute('data-y') });
    dots.set(g, c);
    size(g);
    under.append(c);
  }
  inner.insertBefore(under, svg);
  new doc.defaultView.MutationObserver((seen) => { for (const m of seen) size(m.target); }).observe(svg, { subtree: true, attributes: true, attributeFilter: ['class'] });
}

// ---------- the page ----------
export function start(doc = document, win = window) {
  const root = doc.documentElement;
  const $ = (id) => doc.getElementById(id);
  const media = (q) => win.matchMedia(q).matches;
  root.classList.add('mt', 'tl-page');

  // the whole list is drawn at once, so that no run loads rows; what the desk would keep on the device stays in this page
  const kept = new Map([['desk-tl-view-v1', { pages: { [REPO]: { pages: 99, open: ['3.1', '3.2', '2.1', '1.1'], foldPages: [['3.1', 99], ['3.2', 99]] } } }]]);
  const store = { getJSON: (k, d = null) => (kept.has(k) ? kept.get(k) : d), setJSON: (k, v) => { kept.set(k, v); return true; }, remove: (k) => { kept.delete(k); } };
  const tl = createTimeline(store, { fresh: false });
  const data = world();
  let shown = null;
  const draw = () => {
    if (!isTimeline(win.location.hash)) win.history.replaceState(null, '', PLACE);
    const v = tl.view(win.location.hash, data);
    if (v.address !== win.location.hash) win.history.replaceState(null, '', v.address);
    if (shown && shown !== v.address) tl.leftPlace(shown);
    shown = v.address;
    $('view').replaceChildren(v.node);
    tl.restorePlace(v.address);
  };

  // the buttons are away just while the bar is drawn back: one reading of the scroll, the desk's own (J1)
  let bar = null;
  const fade = () => {
    const held = doc.querySelector('.tl-pill[open], .tl-mfd[open], .tl-tabbar :focus-visible, .tl-round:focus-visible, .tl-pills :focus-visible, .tl-nbar:focus-visible');
    root.classList.toggle('mt-away', Boolean(bar && bar.classList.contains('back') && !held));
  };
  const watch = new win.MutationObserver(fade);
  const drawn = () => {
    casings(doc);
    const now = doc.querySelector('.tl > .tl-nbar');
    if (now === bar) return;
    bar = now;
    watch.disconnect();
    if (bar) watch.observe(bar, { attributes: true, attributeFilter: ['class'] });
    fade();
  };
  new win.MutationObserver(drawn).observe($('view'), { childList: true, subtree: true });
  for (const k of ['toggle', 'focusin', 'focusout']) doc.addEventListener(k, fade, true);
  // nothing here leads off the trial: its records are made up
  doc.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (a && !a.getAttribute('href').startsWith('#')) e.preventDefault(); }, true);
  win.addEventListener('hashchange', draw);
  draw();

  // the two versions
  const found = {};
  let kind = 'glass';
  const name = () => {
    root.classList.toggle('mt-solid', kind === 'solid');
    $('kind').textContent = kind === 'glass' ? 'Glass' : 'Solid';
    $('kind').setAttribute('aria-pressed', String(kind === 'glass'));
    $('kind').setAttribute('aria-label', kind === 'glass' ? 'The map is glass: make it solid' : 'The map is solid: make it glass');
  };
  $('kind').addEventListener('click', () => { kind = kind === 'glass' ? 'solid' : 'glass'; name(); });
  name();
  const tell = (words) => { $('answer').textContent = words; $('both').textContent = bothOf(found); $('ask').hidden = !(found.glass && found.solid); $('told').hidden = false; };
  $('begin').addEventListener('click', () => { $('steps').hidden = true; });
  $('close').addEventListener('click', () => { $('told').hidden = true; });
  for (const id of ['again', 'help']) $(id).addEventListener('click', () => { $('told').hidden = true; $('steps').hidden = false; });

  /** Why there is no glass to compare, or null. */
  const noGlass = () => (media('(prefers-reduced-transparency: reduce)') ? 'Reduce Transparency is on, so there is no glass to try. Turn it off and count again.'
    : media('(prefers-contrast: more)') ? 'Increase Contrast is on, so there is no glass to try. Turn it off and count again.'
      : win.CSS.supports('backdrop-filter', 'blur(1px)') || win.CSS.supports('-webkit-backdrop-filter', 'blur(1px)') ? null : 'This browser can’t draw the glass.');
  // every count starts from the list's first rows, so both versions pass the same ones
  const home = () => { const top = doc.querySelector('.tl-list'); win.scrollTo({ top: top ? Math.max(0, top.getBoundingClientRect().top + win.scrollY) : 0, behavior: 'instant' }); };
  $('count').addEventListener('click', () => {
    const why = noGlass();
    $('told').hidden = $('steps').hidden = true;
    if (why) { tell(why); return; }
    if (!doc.querySelector('.tl-list')) { win.location.hash = PLACE; return; }
    home();
    const mine = kind;
    $('count').disabled = $('kind').disabled = $('help').disabled = true;
    $('count').textContent = 'Scroll';
    const frames = [];
    // no frame is drawn while the page is hidden, so leaving it is heard here and told in the first frame back
    let left = doc.visibilityState !== 'visible';
    const leave = () => { if (doc.visibilityState !== 'visible') left = true; };
    doc.addEventListener('visibilitychange', leave);
    let from = null;
    const y0 = win.scrollY;
    const step = (t) => {
      const y = win.scrollY;
      if (from === null && Math.abs(y - y0) > 2) from = t; // the ten seconds begin as the scroll does
      if (from !== null) frames.push({ t, y });
      if (!left && (from === null || t - from < COUNT_MS)) { win.requestAnimationFrame(step); return; }
      doc.removeEventListener('visibilitychange', leave);
      $('count').disabled = $('kind').disabled = $('help').disabled = false;
      $('count').textContent = 'Count';
      const v = left ? null : lateOf(frames);
      if (v) found[mine] = v;
      tell(left ? 'The page was left, so this doesn’t count. Try again.' : v ? said(mine, v) : `${TOO_FEW}.`);
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(step));
  });
}
if (typeof document !== 'undefined' && document.getElementById && document.getElementById('mt')) start();
