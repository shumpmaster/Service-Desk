// S-049 J2, "the row held as new rows arrive": earlier steps come in above and between the parts of the list; the row being
// read stays where it was on the screen, a heading too. Until then the first step drawn was held, which stands below every
// heading where the newest steps belong to no milestone.
// join-test: S-049/J2
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const [OTHER, THIRD] = ['acme/Other', 'acme/Third'];
const NOW = '2026-12-10T18:00:00Z';
const NR = 'not recorded';
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Shape it (M1) · done when it is · phase: Design\n- Build it (M2) · done when it is · phase: Build\n\n## 4. Next\n' };
const ev = (k, over = {}) => {
  const at = new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1_800_000).toISOString().replace('.000Z', 'Z');
  return { id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
    outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at, recorded_at: at, offset_known: true,
    piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept',
    waits_on_owner: false, follows: [], rolls_into: null, ...over };
};

/** The page of the first of `repos`, opened afresh, with what the checks look at and do. */
async function opened(repos) {
  const listOf = (repo, l) => {
    const events = l.map((e) => ({ ...e, id: e.id.replace(REPO, repo), project: repo }));
    const levels = [];
    numberEvents(events, () => PLAN, () => [], levels);
    return { events, levels, files: PLAN, sessions: [], runsActive: [] };
  };
  const long = [...Array.from({ length: 30 }, (_, k) => ev(k + 1, { milestones: ['M1'] })), ...Array.from({ length: 150 }, (_, k) => ev(100 + k))];
  const lists = Object.fromEntries(repos.map((repo) => [repo, listOf(repo, repo === OTHER ? long.slice(30, 120) : long)]));
  const address = addressOf(place('project', { project: REPO }));
  const dom = installDom(address);
  const { createTimeline } = await import(`../../src/public/timeline.js?earlier=${Math.random()}`);
  const world = { projects: Object.keys(lists), pages: lists,
    home: { now: NOW, openedAt: NOW, projects: Object.keys(lists).map((project) => ({ project, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null })), waiting: [], feed: null } };
  const tl = createTimeline(memoryStore(), { fresh: true });
  dom.document.body.append(tl.view(address, world).node);
  tl.restorePlace(address);
  const { document, window } = dom;
  const drawn = () => document.querySelectorAll('.tl-list [data-event]').length;
  const headings = () => [...document.querySelectorAll('.tl-list .tl-lv')];
  const reads = () => { const e = document.querySelector('.tl-list .is-centre'); return { row: e && e.getAttribute('data-row'), top: e && Math.round(e.getBoundingClientRect().top) }; };
  const scroll = (by) => { document.dispatch('pointerdown', { target: document.body }); window.dispatch('wheel', { deltaY: by }); window.scrollY += by; window.dispatch('scroll'); };
  const topOf = (row) => { const e = document.querySelector(`.tl-list [data-row="${row}"]`); return e && Math.round(e.getBoundingClientRect().top); };
  assert.ok(headings().length > 1 && headings().every((e) => !e.querySelector('[data-event]')), 'the setting: every step drawn stands below the headings');
  return { dom, world, tl, drawn, headings, reads, scroll, topOf };
}

test('J2: earlier steps load as the owner scrolls up or taps "Earlier": the heading being read stays where it was, and the focus is never lost', async () => {
  const { dom, world, tl, drawn, headings, reads, scroll, topOf } = await opened([REPO, OTHER, THIRD]);
  const { document, window } = dom;
  try {
    // up the list by the owner's own scrolling, to the headings, until earlier steps load
    let loads = 0;
    for (let i = 0; i < 2000 && loads === 0; i += 1) {
      const [{ row, top }, n] = [reads(), drawn()];
      scroll(-20);
      if (drawn() !== n) loads += 1;
      if (row) assert.equal(topOf(row), top + 20, `row ${row}, being read, moved by more than the scroll as ${drawn() - n} steps came in`);
    }
    assert.equal(loads, 1, 'the setting: no earlier steps loaded on the way');
    assert.match(String(reads().row), /^2/, 'the setting: a heading is at the pointer');
    // it brings one batch for each time the owner comes to it, however slowly they scroll on there
    const batch = drawn();
    for (let i = 0; i < 5; i += 1) scroll(-4);
    assert.equal(drawn(), batch, 'more steps came in with every scroll');
    for (const by of [600, -600]) scroll(by);
    assert.ok(drawn() > batch, 'back at the top, no more came in');
    for (const how of ['a tap', 'the next tap']) {
      const button = document.querySelector('[data-earlier]');
      if (!button) break;
      const [was, n] = [reads(), drawn()];
      assert.ok(was.row, 'the setting: a row is at the pointer');
      button.click();
      assert.ok(drawn() > n, `the setting: ${how} loads earlier steps`);
      assert.deepEqual(reads(), was, `after ${how}`);
      assert.ok(document.activeElement !== document.body, `after ${how} the focus is on the page's body`);
    }
    // another project's page, opened while this one's button is in view, brings its own at the first scroll up
    const page = (repo) => { const at = addressOf(place('project', { project: repo })); dom.location.hash = at; document.querySelector('section.tl').replaceWith(tl.view(at, world).node); tl.restorePlace(at); };
    const near = () => { window.scrollY += Math.round(document.querySelector('[data-earlier]').getBoundingClientRect().top) - 60; };
    page(OTHER);
    near();
    for (const by of [2000, -2000]) scroll(by);
    page(THIRD);
    near();
    window.dispatch('scroll'); // the page's own move to where it opens
    const had = drawn();
    scroll(-4);
    assert.ok(drawn() > had, 'the first scroll up on the other page brought none');
  } finally {
    dom.restore();
  }
});

test('J2: one scroll that carries the page from the loose steps into the headings holds the heading it comes to, not the step it left', async () => {
  const { dom, drawn, headings, reads, scroll, topOf } = await opened([REPO]);
  const { document } = dom;
  try {
    const first = () => document.querySelector('.tl-list [data-event]').getAttribute('data-row');
    for (let i = 0; i < 2000 && !(parseInt(reads().row, 10) <= Number(first()) + 1); i += 1) scroll(topOf(first()) < -200 ? -200 : -20);
    assert.ok(document.querySelector('.is-centre[data-event]'), `the setting: a step is at the pointer, not ${reads().row}`);
    const far = 60 - Math.round(document.querySelector('[data-earlier]').getBoundingClientRect().top); // to where the button stands near the screen's top
    const [rows, stood] = [drawn(), new Map(headings().map((e) => [e.getAttribute('data-row'), Math.round(e.getBoundingClientRect().top)]))];
    scroll(-far);
    const { row, top } = reads();
    assert.ok(drawn() > rows, `the setting: ${far} px in one scroll loads none`);
    assert.ok(stood.has(row), `${far} px in one scroll: a heading is where the pointer came to, not ${row}`);
    assert.equal(top, stood.get(row) + far, `${far} px in one scroll: heading ${row} moved by more than the scroll`);
  } finally {
    dom.restore();
  }
});

test('J2: near the top, one scroll brings one batch of earlier steps; the next scroll up, after a rest, brings the next', async () => {
  const frames = [];
  const had = Object.getOwnPropertyDescriptor(globalThis, 'requestAnimationFrame');
  const { dom, drawn, scroll } = await opened([REPO]);
  try {
    globalThis.requestAnimationFrame = (f) => frames.push(f);
    const rest = () => { for (let i = 0; i < 12; i += 1) for (const f of frames.splice(0)) f(0); };
    const button = () => dom.document.querySelector('[data-earlier]');
    scroll(-4); // its first word of where the page stands
    const n = drawn();
    scroll(Math.round(button().getBoundingClientRect().top) - 100);
    const one = drawn();
    assert.ok(one > n, 'the setting: near the top, a batch comes in');
    for (let i = 0; i < 4; i += 1) scroll(-4);
    assert.equal(drawn(), one, 'the same scroll brought more');
    rest();
    const top = Math.round(button().getBoundingClientRect().top);
    assert.ok(top > -40 && top < 260, `the setting: the button is still in view, at ${top}`);
    scroll(-4);
    assert.ok(drawn() > one, 'the next scroll brought none');
  } finally {
    if (had) Object.defineProperty(globalThis, 'requestAnimationFrame', had); else delete globalThis.requestAnimationFrame;
    dom.restore();
  }
});
