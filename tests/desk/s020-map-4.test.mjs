// A project's map card, piece 11 of M7, round 4 (docs/briefs/P-005-S-020-builder-map-4.md). The Builder's own tests.
// Every record here is MADE UP.
//  - 2 (Reviewer round 3, finding 1): a "Show all" tap that changes nothing keeps the focus on "Show all", on the screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NR } from '../../src/public/lib/tl-page.js';
import { addressOf, place } from '../../src/public/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { installDom } from './fake-dom.mjs';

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
    const { createTimeline } = await import(`../../src/public/timeline.js?r4=${Date.now()}-${Math.random()}`);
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


// the focused control is on the screen: its document holds it (an element taken out of the page loses the focus)
const onScreen = (dom, el) => Boolean(el && el.closest && el.closest('html') && dom.document.querySelectorAll('[data-map-lanes]').includes(el));

// ---------- 2: the focus after a tap that changes nothing ----------
test('2 (Reviewer round 3, finding 1): "Show all" tapped with no branch hidden keeps the focus on "Show all", on the screen', async () => {
  await page(async ({ dom, draw }) => {
    dom.document.body.append(draw(NOW));
    await tick();
    const d = dom.document.querySelector('details[data-map-panel]');
    d.open = true;
    dom.window.dispatch('toggle', { target: d });
    const all = dom.document.querySelector('[data-map-lanes="all"]');
    const sig = dom.document.querySelector('.tl-fpanel').getAttribute('data-sig');
    all.focus();
    all.click();
    // at once, in the same task as the tap: before the observer runs
    assert.equal(dom.document.querySelector('.tl-fpanel').getAttribute('data-sig'), sig, 'nothing changed: the panel is drawn as it was');
    const f = dom.document.activeElement;
    assert.equal(f && f.getAttribute('data-map-lanes'), 'all', 'the focus is on "Show all"');
    assert.ok(onScreen(dom, f), 'and "Show all" is on the screen, not left in the panel the redraw took out');
    await tick();
    assert.ok(onScreen(dom, dom.document.activeElement), 'still, once the observer has run');
  });
});

test('2: a switch tapped (the panel drawn anew) still gives the focus back to that switch, on the screen', async () => {
  await page(async ({ dom, draw }) => {
    dom.document.body.append(draw(NOW));
    await tick();
    const d = dom.document.querySelector('details[data-map-panel]');
    d.open = true;
    dom.window.dispatch('toggle', { target: d });
    const sw = dom.document.querySelector('[data-map-lane="main"]');
    sw.focus();
    sw.click();
    const f = dom.document.activeElement;
    assert.equal(f && f.getAttribute('data-map-lane'), 'main');
    assert.equal(f.getAttribute('aria-checked'), 'false');
    assert.ok(f.closest('html'), 'on the screen');
    // then "Show all", which now changes the panel, and once more with nothing hidden
    const all = dom.document.querySelector('[data-map-lanes="all"]');
    all.focus();
    all.click();
    assert.equal(dom.document.activeElement.getAttribute('data-map-lanes'), 'all');
    assert.ok(dom.document.activeElement.closest('html'));
    dom.document.activeElement.click();
    assert.equal(dom.document.activeElement.getAttribute('data-map-lanes'), 'all');
    assert.ok(dom.document.activeElement.closest('html'));
  });
});
