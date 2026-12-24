// A project's map card, piece 11 of M7, round 3 (docs/briefs/P-005-S-020-builder-map-3.md). The Builder's own tests.
// Every record here is MADE UP.
//  - 1 (Design N-B1): the open filter panel draws above the band's fade, clean across the card's edge;
//  - 2 (Design 2): a lane name beside a wide filter button steps left and, where it still has no room, is cut with "…",
//    its whole name in its title; hidden only when even a cut name has no room;
//  - 3 (Reviewer 1): two redraws that replace the place in one task leave the map on the screen, not an empty stand-in;
//  - 4 (Reviewer 2): the filter's panel is keyed like the frame: a minute with no change leaves its switch rows as they are.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NR } from '../../src/public/lib/tl-page.js';
import { addressOf, place } from '../../src/public/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { placeLabels, cutName, nameWidth, CUT_MIN } from '../../src/lib/tl-map.js';
import { installDom, FakeElement } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const at = (k) => new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: at(k), recorded_at: at(k), offset_known: true, piece: NR, milestones: NR, session: NR, number: null,
  source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false,
  follows: [], rolls_into: null, ...over });
const pr = (k) => [`https://github.com/${REPO}/pull/${k}`];
const SESS = [];
const RUNS = [];
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build · sprints: PR #10, PR #11\n- Ship it (M2) · done when it ships · phase: Build\n\n## 4. Next\n' };
const SPRINTS = [
  { code: 'PR #10', milestone: 'M1', pull: '10', holds: (e) => e.links.some((l) => /\/pull\/10$/.test(l)) },
  { code: 'PR #11', milestone: 'M1', pull: '11', holds: (e) => e.links.some((l) => /\/pull\/11$/.test(l)) },
];
function world() {
  const events = [
    ev(1, { milestones: ['M1'], links: pr(10) }),
    ev(2, { milestones: ['M1'], links: pr(10), kind: 'review', id: `${REPO}/review/2`, title: 'Spec review, round 1', state: 'failed', state_word: 'Failed' }),
    ev(3, { milestones: ['M1'], links: pr(10), kind: 'merge', id: `${REPO}/merge/3`, title: 'First spec', state_word: 'Merged' }),
    ev(4, { milestones: ['M1'], links: pr(11) }),
    ev(5, { milestones: ['M1'], links: pr(11), kind: 'check', id: `${REPO}/check/5`, title: 'Tests' }),
    ev(6, { milestones: ['M1'], kind: 'decision', id: `${REPO}/decision/6`, title: 'Proceed', who: 'owner' }),
  ];
  const levels = [];
  numberEvents(events, () => PLAN, () => SPRINTS, levels);
  return { events, levels };
}
const tick = async () => { for (let i = 0; i < 4; i++) await Promise.resolve(); };

/** The timeline drawn in the fake DOM, with the world of s020-map.test.mjs; `draw(now)` makes the place's node. */
async function page(fn) {
  const dom = installDom(addressOf(place('project', { project: REPO })));
  const errors = [];
  const ce = console.error;
  console.error = (...a) => errors.push(a.map(String).join(' '));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?r3=${Date.now()}-${Math.random()}`);
    const w = world();
    const data = (now) => ({ projects: [REPO], pages: { [REPO]: { events: w.events, levels: w.levels, files: PLAN, sessions: SESS, runsActive: RUNS, pullHead: (k) => (k === 10 ? 'build/builder/first' : null) } },
      home: { now, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: now, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } });
    const tl = createTimeline(null, { fresh: true });
    await fn({ dom, draw: (now) => tl.view(dom.location.hash, data(now)).node });
    assert.deepEqual(errors, []);
  } finally {
    console.error = ce;
    dom.restore();
  }
}

// ---------- 1: the panel over the band's fade ----------
const CSS = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const MAP_CSS = CSS.slice(CSS.indexOf('/* Piece 11: the map card'));
test('1 (Design N-B1): while its panel is open the card, a stacking context of its own, is lifted above the band\'s fade', () => {
  // the fade: positioned, no z-index of its own, so it paints over the band's later positioned children at level 0
  const fade = MAP_CSS.slice(MAP_CSS.indexOf('.tl-band::after {'), MAP_CSS.indexOf('}', MAP_CSS.indexOf('.tl-band::after {')));
  assert.match(fade, /position: absolute;/);
  assert.doesNotMatch(fade, /z-index/);
  const m = /\.tl-mc:has\(\.tl-mfd\[open\]\) \{ z-index: (\d+); \}/.exec(MAP_CSS);
  assert.ok(m && Number(m[1]) >= 1, 'the card with its panel open is drawn above the fade');
  assert.match(MAP_CSS, /\.tl-mc \{ position: relative;/, 'positioned, so its z-index applies');
  // the card's own rule leaves the order alone while the panel is closed: nothing else of the card moves over the fade
  const card = MAP_CSS.slice(MAP_CSS.indexOf('.tl-mc { position'), MAP_CSS.indexOf('}', MAP_CSS.indexOf('.tl-mc { position')));
  assert.doesNotMatch(card, /z-index/);
});

// ---------- 2: names beside a wide filter button ----------
test('2 (Design 2): beside a wide filter button a name steps left and is cut to the room left; hidden only when even a cut name has none', () => {
  // a 360-wide frame, the button "Big moments · 2 branches hidden" reaching from 150 to its right
  const view = { left: 0, right: 330, button: { left: 150, bottom: 30 } };
  // a lane fully in view, its name 160 wide on the button's line: stepped to the frame's left and cut to the room before the button
  const [a] = placeLabels([{ x0: 0, x1: 300, w: 160, y: 35, top: 24 }], view);
  assert.ok(a && typeof a === 'object', `cut, not hidden: ${JSON.stringify(a)}`);
  assert.equal(a.x, 4);
  assert.equal(a.w, 150 - 8 - 4, 'cut to the room left of the button');
  // a name that fits beside it is only stepped, never cut
  const [b] = placeLabels([{ x0: 30, x1: 300, w: 100, y: 35, top: 24 }], view);
  assert.equal(typeof b, 'number');
  assert.ok(b + 100 <= 142);
  // a button so wide that a cut name would be narrower than CUT_MIN: hidden
  assert.deepEqual(placeLabels([{ x0: 0, x1: 300, w: 160, y: 35, top: 24 }], { ...view, button: { left: 4 + CUT_MIN + 8 - 1, bottom: 30 } }), [null]);
  assert.ok(placeLabels([{ x0: 0, x1: 300, w: 160, y: 35, top: 24 }], { ...view, button: { left: 4 + CUT_MIN + 8, bottom: 30 } })[0].w >= CUT_MIN);
  // below the button's line too a name is cut to its room, inside the frame's edge (S-030 AC4)
  assert.deepEqual(placeLabels([{ x0: 0, x1: 900, w: 400, y: 75, top: 64 }], view), [{ x: 4, w: 320 }]);
  // two on the button's line: the second, after the first, takes what is left, cut
  const two = placeLabels([{ x0: 0, x1: 300, w: 60, y: 35, top: 24 }, { x0: 20, x1: 300, w: 120, y: 35, top: 24 }], view);
  assert.equal(two[0], 4);
  assert.ok(two[1] && two[1].x >= 4 + 60 + 8 && two[1].x + two[1].w <= 142, JSON.stringify(two));
});

test('2 (Design 2): cutName cuts the drawn name with "…", the words first and the number last (S-030 AC3), keeps the title, and draws it whole again', () => {
  const dom = installDom();
  try {
    const t = new FakeElement('text', dom.document);
    const title = new FakeElement('title', dom.document);
    title.append('3.1.2 Draw the map card PR #11');
    const no = new FakeElement('tspan', dom.document);
    no.setAttribute('class', 'no');
    no.append('3.1.2 ');
    const cd = new FakeElement('tspan', dom.document);
    cd.setAttribute('class', 'cd');
    cd.append(' PR #11');
    t.append(title, no, 'Draw the map card', cd);
    const whole = t.textContent;
    const at = (w) => { cutName(t, w); return t.childNodes.filter((c) => c !== title).map((c) => c.textContent).join(''); };
    const drawn = at(150);
    assert.match(drawn, /^3\.1\.2 Draw[^…]*… PR #11$/, drawn);
    assert.ok(nameWidth(drawn) <= 154, `${drawn}: within the room`);
    assert.equal(at(90).replace(/\s+/g, ' '), '3.1.2 PR #11', 'the words are gone before either number');
    assert.equal(at(60).trim(), 'PR #11', 'then the sprint\'s, and the pull request\'s number is the last to go');
    assert.equal(at(40).trim(), 'PR…');
    assert.equal(title.textContent, '3.1.2 Draw the map card PR #11', 'the whole name stays in its title');
    assert.equal(t.getAttribute('data-cut'), '40');
    cutName(t, null);
    assert.equal(t.textContent, whole, 'drawn whole again');
    assert.equal(t.hasAttribute('data-cut'), false);
  } finally {
    dom.restore();
  }
});

// ---------- 3: two replaces in one task ----------
test('3 (Reviewer 1): two redraws that replace the place in one task leave the very same map on the screen, never an empty stand-in', async () => {
  await page(async ({ dom, draw }) => {
    const first = draw(NOW);
    dom.document.body.append(first);
    await tick();
    const svg = dom.document.querySelector('svg.tl-bm');
    assert.ok(svg);
    // two redraws in one task: the second is made while the first's stand-in, not yet filled, is on the screen
    const a = draw('2026-12-10T18:01:00Z');
    first.replaceWith(a);
    const b = draw('2026-12-10T18:01:00Z');
    a.replaceWith(b);
    await tick();
    assert.ok(dom.document.querySelector('svg.tl-bm') === svg, 'the very same map, moved in');
    assert.ok(dom.document.querySelector('svg.tl-bm-stand') === null, 'no stand-in left on the screen');
    assert.equal(dom.document.querySelectorAll('.tl-bm-vp').length, 1);
    // and a third, a task later, still finds it
    const c = draw('2026-12-10T18:02:00Z');
    b.replaceWith(c);
    await tick();
    assert.ok(dom.document.querySelector('svg.tl-bm') === svg);
  });
});

// ---------- 4: the panel keyed ----------
test('4 (Reviewer 2): the filter\'s panel is keyed like the frame: a minute with no change keeps its switch rows; a switch tapped draws it anew', async () => {
  await page(async ({ dom, draw }) => {
    const first = draw(NOW);
    dom.document.body.append(first);
    await tick();
    const panel = dom.document.querySelector('.tl-fpanel');
    const rows = panel.querySelectorAll('li');
    assert.ok(rows.length >= 3, 'main and two sprints');
    assert.match(String(panel.getAttribute('data-sig')), /^p\d+-[\w-]+$/);
    assert.ok(typeof panel._html === 'string' && panel._html.includes('data-map-lane="main"'));
    // a minute later: a stand-in under the same name and with the same markup (the page's morph leaves it as it is)
    const next = draw('2026-12-10T18:01:00Z');
    const np = next.querySelector('.tl-fpanel');
    assert.equal(np.getAttribute('data-sig'), panel.getAttribute('data-sig'));
    assert.ok(np._html === panel._html, 'the very same markup string');
    assert.equal(np.querySelectorAll('li').length, 0, 'no switch row made again');
    // a redraw that replaces the place: the rows move in before the screen is painted
    first.replaceWith(next);
    await tick();
    const kept = dom.document.querySelector('.tl-fpanel');
    assert.ok(kept === np);
    assert.ok(kept.querySelectorAll('li').length === rows.length && [...kept.querySelectorAll('li')].every((li, i) => li === rows[i]), 'the very same switch rows');
    // a switch tapped: the panel is drawn anew under a new name
    const d = dom.document.querySelector('details[data-map-panel]');
    d.open = true;
    dom.window.dispatch('toggle', { target: d });
    dom.document.querySelector('[data-map-lane="main"]').click();
    const after = dom.document.querySelector('.tl-fpanel');
    assert.notEqual(after.getAttribute('data-sig'), panel.getAttribute('data-sig'));
    assert.equal(after.querySelector('[data-map-lane="main"]').getAttribute('aria-checked'), 'false');
  });
});
