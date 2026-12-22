// Piece 13 round 8 (J14, AC50, with piece 11's cut): the count "N new since you looked" is drawn exactly once on a
// project's page, whatever the map's cut hides. Where the cut empties the current phase, its heading is not drawn, so
// the count heads the list on a line of its own, as on a project with no plan. Piece 15 (N7-1): "Nothing open matches…"
// comes first on every project, as v56 puts it before every row, so the count follows it whether it is on its own line or
// on the phase's heading. Every record here is MADE UP (the map card's own fixture, tests/desk/s020-map.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, pageNode, NR } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { bellModel } from '../../src/lib/tl-bell.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const at = (k) => new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: at(k), recorded_at: at(k), offset_known: true, piece: NR, milestones: NR, session: NR, number: null,
  source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false,
  follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build · sprints: PR #10, PR #11\n- Ship it (M2) · done when it ships · phase: Build\n\n## 4. Next\n' };
// two sprints of M1: PR #10's events and PR #11's, each found by its pull request link
const SPRINTS = [
  { code: 'PR #10', milestone: 'M1', pull: '10', holds: (e) => e.links.some((l) => /\/pull\/10$/.test(l)) },
  { code: 'PR #11', milestone: 'M1', pull: '11', holds: (e) => e.links.some((l) => /\/pull\/11$/.test(l)) },
];
const pr = (k) => [`https://github.com/${REPO}/pull/${k}`];
function world() {
  const events = [
    ev(1, { milestones: ['M1'], links: pr(10) }),
    ev(2, { milestones: ['M1'], links: pr(10), kind: 'review', id: `${REPO}/review/2`, title: 'Spec review, round 1', state: 'failed', state_word: 'Failed' }),
    ev(3, { milestones: ['M1'], links: pr(10), kind: 'merge', id: `${REPO}/merge/3`, title: 'First spec', state_word: 'Merged' }),
    ev(4, { milestones: ['M1'], links: pr(11) }),
    ev(5, { milestones: ['M1'], links: pr(11), kind: 'check', id: `${REPO}/check/5`, title: 'Tests' }),
    ev(6, { milestones: ['M1'], kind: 'decision', id: `${REPO}/decision/6`, title: 'Proceed', who: 'owner' }),
    ev(7, { milestones: ['M1'], links: pr(11), kind: 'stop', id: `${REPO}/stop/7`, title: 'Stopped: the plan', state: 'waiting on you', state_word: 'Waiting on you', waits_on_owner: true }),
  ];
  const levels = [];
  numberEvents(events, () => PLAN, () => SPRINTS, levels);
  return { events, levels };
}
const pulls = new Map([[10, 'build/builder/first-spec'], [11, 'build/builder/second-spec']]);
const base = (over = {}) => {
  const w = world();
  return { now: NOW, project: REPO, events: w.events, levels: w.levels, files: PLAN, sessions: [], runsActive: [], read: { ok: NOW, failed: null },
    waiting: [], pullHead: (k) => pulls.get(k) || null, ...over };
};
const find = (node, pred) => {
  if (!node || typeof node !== 'object') return null;
  if (pred(node)) return node;
  for (const c of node.children || []) { const f = find(c, pred); if (f) return f; }
  return null;
};
const all = (node, pred, out = []) => {
  if (!node || typeof node !== 'object') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const byK = (k) => (x) => x.attrs && x.attrs['data-k'] === k;
const cls = (c) => (x) => x.attrs && String(x.attrs.class || '').split(/\s+/).includes(c);
// the last look after event 4: events 5 and 6 are new (7 waits on the owner, so it is left out)
const LOOK = at(4.5);
const page = (map, view = {}) => {
  const w = world();
  const bell = bellModel({ now: NOW, looks: { [REPO]: LOOK }, projects: [{ project: REPO, events: w.events, listAt: NOW }] });
  return pageNode(pageModel(base({ bell, view: { ...view, map } })));
};
/** Each node in document order, with its parent chain. */
const walk = (node, up = [], out = []) => {
  if (!node || typeof node !== 'object') return out;
  out.push({ node, up });
  for (const c of node.children || []) walk(c, [...up, node], out);
  return out;
};
const counts = (nd) => walk(nd).filter((x) => cls('tl-newc')(x.node));
const order = (nd) => walk(nd).map((x) => x.node);

test('J14 with the cut: a cut that empties the current phase draws the count once, on a line of its own, after "Nothing open matches"', () => {
  const nd = page({ cut: 'research' });
  assert.ok(find(nd, (x) => cls('tl-lv')(x) && cls('phase')(x)) === null, 'the cut hides the current phase\'s heading');
  const c = counts(nd);
  assert.equal(c.length, 1, 'the count is drawn exactly once');
  assert.equal(textOf(c[0].node), '2 new since you looked');
  assert.ok(c[0].up.some(byK('tl-list')), 'in the list');
  assert.ok(!c[0].up.some(cls('tl-lv')), 'on a line of its own, under no heading');
  const empty = find(nd, byK('tl-map-empty'));
  assert.ok(empty, '"Nothing open matches" is said');
  const o = order(nd);
  assert.ok(o.indexOf(empty) < o.indexOf(c[0].node), '"Nothing open matches" comes first, then the count (v56; N7-1)');
});

test('J14 with the cut: the same cut with a branch switched off still draws the count once, after "Nothing open matches"', () => {
  const key = pageModel(base({ view: { open: 'all' } })).mm.base.lanes[0].key;
  const nd = page({ cut: 'research', off: new Set([key]) });
  assert.ok(find(nd, (x) => cls('tl-lv')(x) && cls('phase')(x)) === null, 'drawn, and it should not be: find(nd, (x) => cls(\'tl-lv\')(x) && cls(\'phase\')(x))');
  const c = counts(nd);
  assert.equal(c.length, 1, 'the count is drawn exactly once');
  assert.equal(textOf(c[0].node), '2 new since you looked');
  assert.ok(!c[0].up.some(cls('tl-lv')));
  const empty = find(nd, byK('tl-map-empty'));
  assert.match(textOf(empty), /^Nothing open matches “Research · 1 branch hidden”\./);
  const o = order(nd);
  assert.ok(o.indexOf(empty) < o.indexOf(c[0].node));
});

test('J14 with the cut: a cut that keeps the current phase draws the count once, in that phase\'s heading; with no cut, the same', () => {
  for (const map of [{ cut: 'review' }, {}]) {
    const nd = page(map);
    const c = counts(nd);
    assert.equal(c.length, 1, `the count is drawn exactly once (${JSON.stringify(map)})`);
    assert.equal(textOf(c[0].node), '2 new since you looked');
    const hd = c[0].up[c[0].up.length - 1];
    assert.ok(cls('hd')(hd), 'in the heading row');
    assert.ok(cls('phase')(c[0].up[c[0].up.length - 2]), 'of the current phase');
    assert.ok(find(nd, byK('tl-map-empty')) === null, 'drawn, and it should not be: find(nd, byK(\'tl-map-empty\'))');
  }
});
