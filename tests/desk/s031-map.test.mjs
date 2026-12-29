// S-031: the map to the top of the screen. The Builder's own tests of the drawing (branchSvg), the names' places, the card's
// states and the buttons' rules; the locked checks (tests/acceptance/S-031/) see them on the real page in a browser.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installDom, FakeElement } from './fake-dom.mjs';
import { homeModel } from '../../src/lib/tl-home.js';
import { ranked, NR } from '../../src/lib/tl-waiting.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { pageModel, pageNode } from '../../src/lib/tl-page.js';
import { branchSvg, downOf, placeLabels, shownPlace, ROW_EDGE } from '../../src/lib/tl-map.js';
import { planLayout } from '../../src/lib/tl-planmap.js';
import { domOf } from '../../src/public/timeline.js';
import { createFloat } from '../../src/public/tl-float.js';

const NOW = '2026-12-10T18:00:00Z';
const REPO = 'shumpmaster/Service-Desk';
const CSS = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const all = (node, pred, out = []) => {
  if (!node || typeof node !== 'object') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const has = (c) => (x) => x.attrs && String(x.attrs.class || '').split(/\s+/).includes(c);
const byK = (k) => (x) => x.attrs && x.attrs['data-k'] === k;
const sha = (k) => String(k).padStart(40, '0');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${sha(k)}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR, outcome: NR, state: 'done', state_word: 'Done',
  who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: `2026-12-0${1 + Math.floor(k / 20)}T12:${String(k % 60).padStart(2, '0')}:00Z`, recorded_at: null, offset_known: true, piece: NR, milestones: NR, session: NR,
  number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const FILES = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is · phase: Build\n- The third thing (M3) · done when it is · phase: Build\n\n## 4. Next\n' };
const EVENTS = [1, 2, 3].map((k) => ev(k, { milestones: ['M1'] }));
const LEVELS = []; numberEvents(EVENTS, () => FILES, () => [], LEVELS);
const model = (over = {}) => pageModel({ now: NOW, project: REPO, events: EVENTS, levels: LEVELS, files: FILES, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });
const card = (m) => all(pageNode(m), byK('tl-map'))[0];

// ---------- the drawing's colours (AC4's table), read from the stylesheet as the browser would ----------
/** What a property is for an element of a tree: the last rule of the highest rank whose selector fits it and its line of parents. */
function styled(path, prop) {
  let best = null;
  const plain = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, sels, body] of plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const v = [...body.matchAll(/(?:^|;)\s*([\w-]+):\s*([^;]+)/g)].filter(([, k]) => k === prop).pop();
    if (!v) continue;
    for (const sel of sels.replace(/\([^()]*\)/g, '()').split(',').map((s) => s.trim())) {
      if (/[:>~+[*#@]/.test(sel)) continue; // only the drawing's own plain rules
      const parts = sel.split(/\s+/);
      const fits = (part, x) => { const [tag, ...cs] = part.split('.'); return (!tag || tag === x.tag) && cs.every((c) => has(c)(x)); };
      let i = path.length - 1;
      if (!fits(parts[parts.length - 1], path[i])) continue;
      let ok = true;
      for (let p = parts.length - 2; p >= 0 && ok; p -= 1) { i -= 1; while (i >= 0 && !fits(parts[p], path[i])) i -= 1; ok = i >= 0; }
      if (!ok) continue;
      const rank = (sel.match(/\./g) || []).length;
      if (!best || rank >= best.rank) best = { rank, value: v[2].trim() };
    }
  }
  return best && best.value;
}
const pathsTo = (node, pred, up = []) => {
  if (!node || typeof node !== 'object') return [];
  const here = [...up, node];
  return [...(pred(node) ? [here] : []), ...(node.children || []).flatMap((c) => pathsTo(c, pred, here))];
};
const colour = (token) => { const at = (css) => new RegExp(`--${token}: (#[0-9a-f]{6,8})\\b`).exec(css)[1]; return [at(CSS), at(CSS.slice(CSS.indexOf('@media (prefers-color-scheme: dark)')))]; };

test('S-031 AC4: a planned milestone\'s ring is drawn in text-2 and its name in map-card-word, on casings in the card\'s solid colour', () => {
  // a phase with no station yet, its events' times not on record: its milestones as rings on a dotted line (BranchMap v34)
  const timeless = ['M1', 'M2', 'M3'].map((code, k) => ev(k + 1, { milestones: [code], occurred_at: NR, recorded_at: NR }));
  const levels = []; numberEvents(timeless, () => FILES, () => [], levels);
  const drawn = branchSvg(model({ events: timeless, levels }).mm);
  const svg = Array.isArray(drawn) ? { tag: 'div', attrs: {}, children: drawn } : drawn;
  const rings = pathsTo(svg, has('ring'));
  assert.ok(rings.length >= 2, `${rings.length} planned rings drawn`);
  for (const p of rings) {
    assert.equal(styled(p, 'stroke'), 'var(--map-line)');
  }
  const names = pathsTo(svg, (x) => x.tag === 'text' && has('fl')(x));
  assert.ok(names.length >= 2 && names.some((p) => /The (first|second|third)/.test(textOf(p[p.length - 1]))), 'and their names');
  for (const p of names) {
    assert.equal(styled(p, 'fill'), 'var(--map-card-word)');
    assert.deepEqual([styled(p, 'paint-order'), styled(p, 'stroke'), styled(p, 'stroke-width')], ['stroke', 'var(--surface)', '6px'], '3 px all round');
  }
  assert.deepEqual(colour('map-line'), colour('text-2'), 'the lines\' grey is the words\' own');
  // each mark and line has its casing, in a drawing of its own under the map's, silent to a screen reader
  const inner = all(card(model()), has('tl-bm-in'))[0].children.filter((x) => x.tag === 'svg');
  assert.ok(has('tl-cs')(inner[0]) && inner[0].attrs['aria-hidden'] === 'true' && byK('tl-branch-map')(inner[1]));
  const marks = all(inner[1], (x) => x.tag === 'g' && has('st')(x)).length;
  assert.equal(all(inner[0], (x) => x.tag === 'circle' && !has('rg')(x)).length, marks, 'one for every mark');
  assert.equal(all(inner[0], (x) => x.tag === 'text' || (x.attrs && (x.attrs.title || x.attrs['data-n']))).length, 0);
});

test('S-031 AC4: a map of three rows of lanes or fewer starts 28 px lower; the gates\' names on the plan\'s map stand below the buttons on either', () => {
  assert.equal(downOf({ ym: 208 }), 0);
  assert.equal(downOf({ ym: 168 }), 28);
  for (const ym of [84, 128, 168, 208, 248]) {
    const down = downOf({ ym });
    const { cap } = planLayout([{ kind: 'ms' }, { kind: 'gate' }], ym, down);
    assert.ok(cap + down - 10 >= ROW_EDGE, `at ${ym}: letters from ${cap + down - 10}`);
  }
});

test('S-031 AC4: a name under its line takes the room the next lane\'s names leave, clear of the ring', () => {
  const view = { left: 0, right: 360 };
  const over = { x0: 60, x1: 200, w: 100, y: 80 };
  const under = { x0: 40, x1: 340, w: 90, y: 79, under: true };
  const [a, b] = placeLabels([over, under], view);
  assert.equal(a, 60, 'the next lane\'s keeps its place');
  const [x, w] = typeof b === 'object' ? [b.x, b.w] : [b, 90];
  assert.ok(x >= 168 || x + w <= 52, `${x} to ${x + w}: on the other's letters`);
  const [free] = placeLabels([under], view);
  assert.equal(free, 40);
  const [clear] = placeLabels([under], { ...view, marks: [{ x: 80, y: 60, r: 19 }] });
  const [cx, cw] = typeof clear === 'object' ? [clear.x, clear.w] : [clear, 90];
  assert.ok(cx >= 96 || cx + cw <= 64, `${cx} to ${cx + cw}: on the ring at 80`);
});

test('L-0197: a lower lane\'s title gives up only what the top lane\'s number needs, and nothing where both fit', () => {
  const view = { left: 0, right: 360 };
  const low = { x0: 0, x1: 300, w: 131, y: 80, num: 27 };
  const wide = (p, t) => (p && typeof p === 'object' ? p.w : p == null ? null : t.w);
  const from = (p) => (p && typeof p === 'object' ? p.x : p);
  // the top lane ends at 125: its number, 28 px, fits only if the title below ends 8 px before it
  const top = { x0: 20, x1: 125, w: 100, y: 79, under: true, num: 27.4 };
  const [a, b] = placeLabels([low, top], view);
  assert.deepEqual([from(b), wide(b, top)], [97, 28], 'the top lane\'s number, and no more');
  assert.deepEqual([from(a), wide(a, low)], [4, 85], 'one px wider and the number would have no room');
  // room for the number beside it, though not for the title: the lower one stays whole
  const beside = { ...top, x1: 172 };
  const [c, d] = placeLabels([low, beside], view);
  assert.deepEqual([wide(c, low), from(d), wide(d, beside)], [131, 143, 29]);
  // room for both names whole: neither is cut
  assert.deepEqual(placeLabels([low, { ...top, x1: 300 }], view), [4, 143]);
  // no room even for both numbers: the lower one is left whole
  assert.deepEqual(placeLabels([low, { ...top, x1: 55, w: 40 }], view), [4, null]);
  // the lower name never goes under its own number's width
  const [e, f] = placeLabels([low, { ...top, x1: 60, w: 47 }], view);
  assert.deepEqual([wide(e, low), wide(f, top)], [27, 28]);
  // a number longer than most ("PR #710") gets all of its room too
  const [g, h] = placeLabels([low, { ...top, num: 45 }], view);
  assert.deepEqual([wide(g, low), wide(h, top)], [68, 45]);
});

test('S-031 AC1: a button on its way out or in is counted at its own place, whatever its slip', () => {
  const el = { getBoundingClientRect: () => ({ left: 20, right: 90, top: 781, bottom: 843 }) };
  const win = (translate) => ({ getComputedStyle: () => ({ translate }) });
  assert.deepEqual([shownPlace(el, win('0px 7px')).top, shownPlace(el, win('none')).top, shownPlace(el, {}).top], [774, 781, 781]);
});

// ---------- the card's row, and a map that can't be drawn ----------
test('S-031 AC6: what is being read is said once, in the card\'s row; the phase pill keeps its name', () => {
  const m = model({ unreadParts: { records: true }, asOf: { at: '2026-12-10T17:00:00Z', cant: false } });
  const page = pageNode(m);
  const row = textOf(all(card(m), has('tl-mrow'))[0]);
  assert.match(row, /^As of .*, checking for anything newer/);
  assert.equal((textOf(page).match(/checking for anything newer/g) || []).length, 1);
  assert.doesNotMatch(textOf(all(page, has('phase'))[0]), /Checking/);
  const offline = textOf(all(card(model({ unreadParts: { records: true }, asOf: { at: '2026-12-10T17:00:00Z', cant: false }, net: 'offline' })), has('tl-mrow'))[0]);
  assert.match(offline, /^As of [^.]*\. There is no connection\. The desk goes on once there is one\./);
  assert.doesNotMatch(offline, /anything newer/);
});

test('S-031 AC8: a map that can\'t be drawn says so in its place, as tall as it was; the filter is dropped, and said to be; the list and the line stay', (t) => {
  const view = { open: new Set(), pages: 1, map: { cut: 'merged' } };
  const events = EVENTS.slice();
  const first = card(model({ view }));
  const h = all(first, byK('tl-branch-map'))[0].attrs.height;
  const said = [];
  t.mock.method(console, 'error', (...a) => said.push(a.join(' ')));
  const m = model({ view, events });
  Object.defineProperty(m.mm, 'base', { get() { throw new Error('the map is broken'); } });
  const page = pageNode(m);
  const broken = all(page, byK('tl-map'))[0];
  assert.match(textOf(broken), /Can[’']t show the map\. The list below still works\. The filter is off\./);
  assert.equal(all(broken, byK('tl-branch-map')).length, 0);
  assert.equal(all(broken, has('tl-bm-stand'))[0].attrs.height, h);
  assert.match(textOf(all(broken, has('tl-mrow'))[0]), /othing waits on you/);
  assert.ok(said.some((x) => /the map is broken/.test(x)), 'the error is in the browser\'s log');
  assert.ok(all(page, byK('tl-list')).length === 1 && /Commit 1/.test(toHtml(page)));
  assert.ok(all(card(model({ view })), byK('tl-branch-map')).length === 1, 'mended, the next drawing has it');
});

test('S-020 AC16, L-0195: while a project can\'t be read the card\'s row says since when, with the bad dot, its tap to About; the block above the list keeps its own words', () => {
  const kept = '2026-12-10T14:00:00Z';
  const cant = (over = {}) => model({ read: { ok: kept, failed: NOW, failing: true }, keptAt: kept, ...over });
  const line = (m) => all(all(card(m), has('tl-mrow'))[0], byK('tl-summary'))[0];
  const forms = (a) => ['long', 'short'].map((k) => textOf(all(a, has(k))[0]));
  for (const over of [{}, { asOf: { at: kept, cant: false } }, { net: 'slow', asOf: { at: kept, cant: false } }, { view: { open: new Set(), pages: 1, map: { folded: true } } }]) {
    const m = cant(over);
    const a = line(m);
    const [long, short] = forms(a);
    assert.match(long, /^Can.t read since 8:00 am · tap for what to do$/, JSON.stringify(over));
    assert.match(short, /^Can.t read since 8:00 am$/);
    assert.ok(has('bad')(a) && has('two')(a));
    assert.match(a.attrs.href, /\/s\/about\//);
    const block = textOf(all(pageNode(m), byK('tl-page-cant'))[0]);
    assert.match(block, /^Can.t read since 8:00 am .*even something that waits on you/);
    assert.match(block, /Try again.*Open on GitHub/);
  }
  // why a ready-made list stays grey, and no connection, are said first
  const row = (m) => textOf(all(card(m), has('tl-mrow'))[0]);
  assert.match(row(cant({ asOf: { at: kept, cant: true } })), /Can.t check whether this list was withdrawn, so it stays grey\./);
  assert.match(row(cant({ asOf: { at: kept, cant: false }, net: 'offline' })), /There is no connection\./);
  // with the map broken too, the same line at its foot
  brokenToo(cant, line, forms);
});

/** The map failing on a page that can't be read either: the line is there all the same. */
function brokenToo(cant, line, forms) {
  const error = mock.method(console, 'error', () => {});
  try {
    const m = cant();
    Object.defineProperty(m.mm, 'base', { get() { throw new Error('the map is broken'); } });
    assert.match(forms(line(m))[0], /^Can.t read since 8:00 am/);
  } finally { error.mock.restore(); }
}

test('S-031 AC4, AC6: the milestone\'s chip stands on the row at the card\'s foot, whatever the row\'s height, and adds nothing to the card\'s', () => {
  const kids = card(model({ view: { open: new Set(), pages: 1, map: { sel: '3.1' } } })).children;
  const at = (c) => kids.findIndex(has(c));
  assert.ok(at('tl-mchip') > at('tl-bm-vp') && at('tl-mchip') === at('tl-mrow') - 1, kids.map((k) => k.attrs.class).join(', '));
  const rule = /^\.tl-mchip \{([^}]*)\}/m.exec(CSS)[1];
  assert.match(rule, /position: relative;.* height: 18px; margin: -18px 0 0 46px;/);
  assert.doesNotMatch(rule, /bottom:/, 'never counted from the card\'s foot');
});

test('S-031 AC6: pull requests that can\'t be read are said once: in the card while a ready-made list stays grey for them, else above the list', () => {
  const times = (m) => (textOf(pageNode(m)).match(/Can[’']t read Service-Desk[’']s pull requests/g) || []).length;
  const grey = model({ pullsFailed: NOW, asOf: { at: '2026-12-10T17:00:00Z', cant: false } });
  assert.equal(times(grey), 1);
  assert.match(textOf(all(card(grey), has('tl-mrow'))[0]), /pull requests since .*, so it stays grey\./);
  const own = model({ pullsFailed: NOW });
  assert.equal(times(own), 1);
  assert.match(textOf(all(pageNode(own), byK('tl-page-pulls-cant'))[0]), /so some may not show here\./);
});

test('S-031 AC4: a project the desk can\'t show has no line, so the card has no row; with a filter on it has one, to take it off', () => {
  const error = (map) => model({ cantShow: true, view: { open: new Set(), pages: 1, map } });
  for (const map of [{}, { folded: true }]) {
    const c = card(error(map));
    assert.equal(all(c, has('tl-mrow')).length, 0);
    assert.ok(has('norow')(c));
  }
  const on = card(error({ cut: 'review' }));
  assert.ok(all(on, has('tl-mrow')).length === 1 && all(on, has('tl-fx')).length === 1 && !has('norow')(on));
});

// ---------- the buttons go and come with the bar ----------
const step = (id) => ({ project: REPO, id, kind: 'question', name: 'Question', title: `About ${id}`, due_at: NOW, changed_at: NOW, open_key: id, holds_up: NR });
const home = (ids) => homeModel({ now: NOW, projects: [{ project: REPO, read: { ok: NOW, failed: null }, events: [] }], waiting: ranked(ids.map(step)) });
function page() {
  const dom = installDom('#/t/p/Service-Desk');
  const { document: doc, window: win } = dom;
  const toggles = (el) => { el.classList.toggle = (c, on) => (on ? el.classList.add(c) : el.classList.remove(c)); };
  toggles(doc.documentElement); toggles(doc.body);
  Object.assign(doc.documentElement, { scrollHeight: 4000, clientWidth: 390 });
  Object.assign(doc, { visibilityState: 'visible', removeEventListener: () => {} });
  Object.assign(win, { innerWidth: 390, innerHeight: 844, matchMedia: () => ({ matches: false }) });
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'history');
  Object.defineProperty(globalThis, 'history', { value: { state: null, pushState() {}, go() {} }, configurable: true, writable: true });
  let clock = 1e6;
  const now = mock.method(performance, 'now', () => clock);
  mock.timers.enable({ apis: ['setTimeout'] });
  const live = (x) => { if (!(x instanceof FakeElement)) return; toggles(x); x.style = { setProperty() {}, removeProperty() {} }; x.childNodes.forEach(live); };
  const made = (node) => { const el = domOf(node); live(el); return el; };
  const float = createFloat({ domOf: made, sheetOf: () => null, sheetOff: () => {}, keep: () => {} });
  let y = 0;
  return { doc, win, float,
    draw: (m, o = {}) => float.drawn(m, { address: '#/t/p/Service-Desk', place: { screen: 'project' }, sheet: null, ...o }),
    gone: () => doc.documentElement.classList.contains('tl-gone'),
    wheel: () => win.dispatch('wheel', { target: doc.body }),
    to: (v, own = false) => { y = v; win.scrollY = y; float.scrolled(y, own); },
    rest: (ms) => { clock += ms; mock.timers.tick(ms); },
    end: () => { mock.timers.reset(); now.mock.restore(); if (saved) Object.defineProperty(globalThis, 'history', saved); else delete globalThis.history; dom.restore(); } };
}

test('S-031 AC1, AC2: the owner\'s scroll takes the buttons away past 14 px; 6 px back, the top, or 0.6 s at rest bring them back; a scroll that is not theirs never takes them', () => {
  const p = page();
  try {
    p.draw(home(['a']));
    p.to(300, true);
    p.wheel(); p.to(312);
    assert.equal(p.gone(), false, '12 px');
    p.to(330);
    assert.equal(p.gone(), true, 'past 14');
    p.to(322);
    assert.equal(p.gone(), false, '8 px back');
    p.to(360); assert.equal(p.gone(), true);
    p.rest(600);
    assert.equal(p.gone(), false, 'at rest');
    p.wheel(); p.to(420); assert.equal(p.gone(), true);
    p.to(0);
    assert.equal(p.gone(), false, 'at the top');
    p.rest(5000);
    p.to(400);
    assert.equal(p.gone(), false, 'no finger, wheel or key began it');
  } finally { p.end(); }
});

test('S-031 AC2: behind a sheet they stay as they were, and are shown when it closes; leaving the timeline shows them', () => {
  const p = page();
  try {
    p.draw(home(['a']));
    p.wheel(); p.to(300);
    assert.equal(p.gone(), true);
    const sheet = { kind: 'about', id: REPO };
    p.draw(home(['a']), { address: '#/t/p/Service-Desk/s/about', place: { screen: 'project', sheet }, sheet });
    p.rest(2000);
    assert.equal(p.gone(), true, 'held behind the sheet');
    p.draw(home(['a']));
    assert.equal(p.gone(), false, 'shown when it closes');
    p.wheel(); p.to(600);
    assert.equal(p.gone(), true);
    p.float.left();
    assert.equal(p.gone(), false);
  } finally { p.end(); }
});
