// S-041 AC1, AC2 and AC3, join-test: S-041/J1: what a project's page ends with, and the pointer at its very end, beside the
// icons, which are no row. The Builder's own tests, over the fake document; every record here is MADE UP. Where the page
// lands and what stands clear of the bottom buttons is measured in a browser by the locked checks (tests/acceptance/S-041/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { centreY } from '../../src/lib/tl-map.js';
import { memoryStore, readKept, rowKeptAt } from '../../src/lib/tl-place.js';
import { installDom, FakeElement } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const NR = 'not recorded';
const PAGE = addressOf(place('project', { project: REPO }));
const ev = (k) => ({ id: `${REPO}/commit/${k}`, project: REPO, kind: 'commit', kind_name: null, title: `Work ${k}`, plain_title: NR, outcome: NR,
  state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: `2026-12-10T0${k}:00:00Z`, recorded_at: `2026-12-10T0${k}:00:00Z`,
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false,
  supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is · phase: Build\n\n## 4. Next\n' };
const NONE = { events: null, levels: [], files: {}, sessions: null, runsActive: null };
const world = (files, n = 3, page = {}) => ({ projects: [REPO], pages: { [REPO]: { events: [1, 2, 3, 4, 5, 6].slice(0, n).map(ev), levels: [], files, sessions: [], runsActive: [], ...page } },
  home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } });

/** The page over the fake document, its rows laid out for `scrollY`: 100 px each in the list, the plan `plan()` high, then 200 px of icons. */
async function live(store, run, { fresh = true } = {}) {
  const dom = installDom(PAGE);
  dom.document.documentElement.scrollHeight = 1e6;
  const saved = Object.getOwnPropertyDescriptor(FakeElement.prototype, 'getBoundingClientRect');
  const set = { plan: 900 };
  FakeElement.prototype.getBoundingClientRect = function rect() {
    const list = [...dom.document.querySelectorAll('.tl-list [data-row]')];
    const inPlan = [...dom.document.querySelectorAll('.tl-ahead [data-ahk]')];
    const plan = list.length - 1;
    const [i, j] = [list.indexOf(this), inPlan.indexOf(this)];
    let [top, height] = [0, 0];
    if (i >= 0) [top, height] = [i * 100, i === plan ? set.plan : 100];
    else if (j >= 0) [top, height] = [plan * 100 + (j * (set.plan - 60)) / inPlan.length, (set.plan - 60) / inPlan.length]; // the order's own line stands under its last row
    top += 1000 - (height ? dom.window.scrollY : 1000);
    return { top, bottom: top + height, height, left: 0, right: 400, width: 400 };
  };
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?s041=${Date.now()}${Math.random()}`);
    const tl = createTimeline(store, { fresh });
    const q = (s) => dom.document.querySelector(s);
    const open = (w) => { const { node } = tl.view(PAGE, w); const old = q('section.tl'); if (old) old.replaceWith(node); else dom.document.body.append(node); tl.restorePlace(PAGE); };
    /** How far under the plan's end the pointer stands. */
    const under = () => Math.round(centreY(dom.window, dom.document) - q('.tl-ahead').getBoundingClientRect().bottom);
    const scroll = (by) => { dom.document.dispatch('touchmove', { target: dom.document.body }); dom.window.scrollY += by; dom.window.dispatch('scroll'); };
    const marked = () => dom.document.querySelectorAll('.tl-list .is-centre').map((x) => x.getAttribute('data-ahk') || x.getAttribute('data-row'));
    await run({ dom, tl, q, open, under, scroll, marked, set });
  } finally {
    Object.defineProperty(FakeElement.prototype, 'getBoundingClientRect', saved);
    dom.restore();
  }
}

test('S-041 AC1: below the list stand Now, the box, the plan under its one line, then the icons; the plan ends with the order\'s own line, and the sentence about estimates is gone (L-0272)', async () => {
  await live(memoryStore(), ({ open, q }) => {
    const order = () => { const kids = [...q('.tl-list').children].map((x) => x.getAttribute('data-k')); return kids.slice(kids.indexOf('tl-at-work')); };
    const line = () => q('.tl-ahead .l').textContent;
    open(world(PLAN));
    assert.deepEqual(order(), ['tl-at-work', 'tl-ahead', 'tl-key']);
    assert.equal(line(), 'What’s planned from here, in your order.');
    const said = () => q('.tl-ahead').textContent.includes('No rough finish is estimated yet');
    const foot = q('.tl-ahead .tl-ah-foot');
    assert.match(foot.textContent, /^In the plan’s own order\. No rough finish is on record for these milestones\./);
    assert.ok(foot.previousElementSibling.classList.contains('tl-ah-acts') && !foot.nextElementSibling?.classList.contains('l'), 'the plan\'s last words, under its buttons');
    assert.equal(said(), false);
    open(world({}));
    assert.deepEqual([order(), line(), said()], [['tl-at-work', 'tl-ahead', 'tl-key'], 'What comes next for Desk.', false]);
    open(world({}, 0, NONE));
    assert.deepEqual([order(), line(), said()], [['tl-at-work', 'tl-ahead', 'tl-key'], 'What’s planned from here, in your order.', false]);
  });
});

test('S-041 AC3, J1: beside the plan\'s last line and the icons the pointer keeps the plan\'s last row: its two buttons, "Not milestones yet" with no plan, its heading while it is unread; a redraw there moves nothing', async () => {
  for (const [w, row] of [[world(PLAN), 'foot'], [world({}), 'notyet'], [world({}, 0, NONE), 'div']]) {
    await live(memoryStore(), ({ open, scroll, marked, under }) => {
      open(w);
      scroll(-30 - under()); // 30 px above the plan's end: on its last line
      assert.deepEqual([under(), marked()], [-30, [row]]);
      scroll(180); // beside the icons
      assert.deepEqual([under(), marked()], [150, [row]]);
      open(w);
      scroll(0);
      assert.deepEqual([under(), marked()], [150, [row]], 'drawn again');
    });
  }
});

test('S-041 J1: left beside the icons, the page is put back there by a reload: a list a line longer above it, and a plan still unread at first, move nothing in the end', async () => {
  const store = memoryStore();
  await live(store, ({ dom, tl, open, scroll, under }) => {
    open(world(PLAN));
    scroll(150 - under());
    tl.keepPlace(PAGE, dom.window.scrollY);
    assert.equal(rowKeptAt(readKept(store), PAGE).row, 'row ahead');
  });
  await live(store, ({ open, under, set }) => {
    set.plan = 100;
    open(world({}, 0, NONE));
    set.plan = 900;
    open(world(PLAN, 6));
    assert.equal(under(), 150);
  }, { fresh: false });
});

test('S-041 AC2: a redraw that takes a plan row away above the pointer, or the row at the pointer itself, moves nothing the owner is reading; one below it, or a new one above, no more', async () => {
  const plan = (ids) => world({ 'docs/projects/P-001.md': `# P-001\n\n## 3. The plan\n${ids.map((id) => `- The thing ${id} (${id}) · done when it is · phase: Build`).join('\n')}\n\n## 4. Next\n` });
  const row = (id) => `[data-ahk="ms:${id}"]`;
  for (const [what, first, then, at, holds] of [
    ['a row above it goes', ['M1', 'M2', 'M3', 'M4'], ['M2', 'M3', 'M4'], 'M3', 'M3'],
    ['two above it go', ['M1', 'M2', 'M3', 'M4'], ['M3', 'M4'], 'M4', 'M4'],
    ['one comes above it', ['M2', 'M3'], ['M1', 'M2', 'M3'], 'M3', 'M3'],
    ['one below it goes', ['M1', 'M2', 'M3', 'M4'], ['M1', 'M2', 'M3'], 'M2', 'M2'],
    ['its own row goes: the nearest that stands, here the one below', ['M1', 'M2', 'M3', 'M4'], ['M1', 'M2', 'M4'], 'M3', 'M4'],
    ['its own row and the one above it go', ['M1', 'M2', 'M3', 'M4'], ['M1', 'M4'], 'M3', 'M4'],
  ]) {
    await live(memoryStore(), ({ dom, open, q, scroll, set, marked }) => {
      Object.defineProperty(set, 'plan', { get: () => 60 + 100 * dom.document.querySelectorAll('.tl-ahead [data-ahk]').length }); // each of its rows 100 px, as many as it draws
      const top = (id) => Math.round(q(row(id)).getBoundingClientRect().top - centreY(dom.window, dom.document));
      open(plan(first));
      scroll(top(at) + 70); // the pointer 70 px down the row: nearer the one below it
      assert.deepEqual(marked(), [`ms:${at}`], what);
      const was = top(holds);
      open(plan(then));
      assert.equal(top(holds), was, `${what}: what the owner reads moved`);
    });
  }
});

const CHECKS = { checks: { value: null, first: null, state: 'waiting', tipOf: () => null } }; // so the icons' line is there
/** `live`, with the icons' line measured: 18 px for each line its words take (`draw`), or the least its own style says. `go` opens an address as the desk does. */
async function measured(run) {
  const saved = ['style', 'getBoundingClientRect'].map((k) => [k, Object.getOwnPropertyDescriptor(FakeElement.prototype, k)]);
  const wasStyle = globalThis.getComputedStyle;
  try {
    await live(memoryStore(), ({ dom, tl, q }) => {
      const now = { width: 400, font: '13px' };
      const isNote = (x) => x.getAttribute('data-k') === 'tl-key-note';
      const rect = FakeElement.prototype.getBoundingClientRect;
      const [styles, lines] = [new WeakMap(), new WeakMap()]; // each drawn line's own style, and how many lines its words take
      Object.defineProperty(FakeElement.prototype, 'style', { configurable: true, get() { if (!isNote(this)) return undefined; if (!styles.has(this)) styles.set(this, {}); return styles.get(this); } });
      FakeElement.prototype.getBoundingClientRect = function noteRect() {
        if (!isNote(this)) return rect.call(this);
        return { ...rect.call(this), width: now.width, height: Math.max((lines.get(this) || 0) * 18, parseFloat(this.style.minHeight) || 0) };
      };
      globalThis.getComputedStyle = () => ({ fontSize: now.font });
      const note = () => q('[data-k="tl-key-note"]');
      const high = () => note().getBoundingClientRect().height;
      const go = (address, w) => {
        let v = tl.view(address, w);
        if (v.address !== address) v = tl.view(v.address, w); // written right, and drawn anew over the page still shown
        const old = q('section.tl');
        if (old) old.replaceWith(v.node); else dom.document.body.append(v.node);
        tl.restorePlace(v.address);
      };
      const draw = (n, address = PAGE, w = world(PLAN, 3, CHECKS)) => { go(address, w); lines.set(note(), n); return high(); };
      return run({ dom, tl, q, now, note, high, lines, go, draw });
    });
  } finally {
    globalThis.getComputedStyle = wasStyle;
    for (const [k, d] of saved) if (d) Object.defineProperty(FakeElement.prototype, k, d); else delete FakeElement.prototype[k];
  }
}

test('S-041 AC2: the icons\' line, drawn shorter, keeps its height while its project\'s page is open; another width or text size, and the page opened afresh, start again', async () => {
  await measured(({ dom, tl, q, now, note, high, lines, draw }) => {
    assert.equal(draw(5), 90, 'opened: no room but its own');
    const old = note();
    assert.equal(draw(3), 90, 'shorter');
    // the desk patches the line on the screen by its attributes, and a style can't be set that way: it must have it already
    assert.equal(old.style.minHeight, note().style.minHeight);
    assert.equal(draw(3), 90, 'drawn twice');
    assert.deepEqual([draw(6), draw(4)], [108, 108], 'longer, then shorter');
    now.width = 800;
    lines.set(note(), 2);
    dom.window.dispatch('resize');
    assert.equal(high(), 36, 'the phone turned');
    now.font = '19.5px';
    lines.set(note(), 3);
    assert.deepEqual([draw(3), draw(2)], [54, 54], 'another text size, then shorter');
    tl.leftTimeline();
    q('section.tl').remove();
    assert.equal(draw(1), 18, 'opened afresh');
  });
});

test('S-041 AC2: another project\'s icons\' line never has the height of the last one\'s: opened straight from it, by an address the desk writes anew, and over home', async () => {
  const LAMP = 'acme/Lamp';
  const both = { ...world(PLAN, 3, CHECKS), hasEvent: (p) => p !== LAMP };
  both.projects.push(LAMP);
  both.pages[LAMP] = { ...both.pages[REPO], events: [] };
  both.home.projects.push({ ...both.home.projects[0], project: LAMP, url: `https://github.com/${LAMP}` });
  const lamp = addressOf(place('project', { project: LAMP }));
  const gone = addressOf(place('project', { project: LAMP, event: `${LAMP}/commit/9` })); // a step it doesn't have
  for (const [way, steps, to] of [['straight', [], lamp], ['by a step it lacks', [], gone], ['over home', ['#/t/'], lamp], ['over home at #/t', ['#/t'], lamp], ['the same again, over home at #/t', ['#/t'], PAGE]]) {
    await measured(({ q, go, draw }) => {
      assert.equal(draw(5, PAGE, both), 90);
      for (const x of steps) go(x, both);
      assert.equal(draw(1, to, both), 18, way);
      assert.equal(q('[data-k="tl-page"]').getAttribute('data-project'), to === PAGE ? REPO : LAMP);
    });
  }
});
