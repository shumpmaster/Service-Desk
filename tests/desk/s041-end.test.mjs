// S-041 AC1 and AC3, join-test: S-041/J1: what a project's page ends with, and the pointer at its very end, beside the
// icons, which are no row. The Builder's own tests, over the fake document; every record here is MADE UP. Where the page
// lands and what stands clear of the bottom buttons is measured in a browser by the locked checks (tests/acceptance/S-041/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AHEAD_WORDS } from '../../src/lib/tl-ahead.js';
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
    else if (j >= 0) [top, height] = [plan * 100 + (j * (set.plan - 60)) / inPlan.length, (set.plan - 60) / inPlan.length]; // the sentence stands under its last row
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

test('S-041 AC1: below the list stand Now, the box, the plan under its one line, the sentence about estimates, then the icons; without a plan, or before it is read, no sentence', async () => {
  await live(memoryStore(), ({ open, q }) => {
    const order = () => { const kids = [...q('.tl-list').children].map((x) => x.getAttribute('data-k')); return kids.slice(kids.indexOf('tl-at-work')); };
    const line = () => q('.tl-ahead .l').textContent;
    open(world(PLAN));
    assert.deepEqual(order(), ['tl-at-work', 'tl-ahead', 'tl-key']);
    assert.equal(line(), 'What’s planned from here, in your order.');
    const end = q('[data-k="tl-ah-nofinish"]');
    assert.equal(end.textContent, AHEAD_WORDS.noFinish);
    assert.ok(end.previousElementSibling.classList.contains('tl-ah-foot'), 'at the plan\'s end');
    open(world({}));
    assert.deepEqual([order(), line(), Boolean(q('[data-k="tl-ah-nofinish"]'))], [['tl-at-work', 'tl-ahead', 'tl-key'], 'What comes next for Desk.', false]);
    open(world({}, 0, NONE));
    assert.deepEqual([order(), line(), Boolean(q('[data-k="tl-ah-nofinish"]'))], [['tl-at-work', 'tl-ahead', 'tl-key'], 'What’s planned from here, in your order.', false]);
  });
});

test('S-041 AC3, J1: beside the sentence and the icons the pointer keeps the plan\'s last row: its two buttons, "Not milestones yet" with no plan, its heading while it is unread; a redraw there moves nothing', async () => {
  for (const [w, row] of [[world(PLAN), 'foot'], [world({}), 'notyet'], [world({}, 0, NONE), 'div']]) {
    await live(memoryStore(), ({ open, scroll, marked, under }) => {
      open(w);
      scroll(-30 - under()); // 30 px above the plan's end: on the sentence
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
