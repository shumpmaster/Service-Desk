// A project's map card, piece 11 of M7, round 2 (docs/briefs/P-005-S-020-builder-map-2.md). The Builder's own tests.
// Every record here is MADE UP.
//  - 1 (Reviewer B1): through the desk's own path (createDesk → deskWorld → pageOf), a minute with no change keeps the
//    map's base and its drawing, though the desk hands a new pull-request lookup each time; a lookup that answers
//    differently makes it again;
//  - 2 (Reviewer B2): a minute's redraw through src/public/timeline.js makes the map's frame from the one on the screen,
//    with the same name and markup for the page's morph to leave as it is, and a changed choice draws it anew;
//  - 3 (Design B1): lanes take a row only where their names have room; on the page each name is in sight, inside the
//    frame, stepped left of the filter button, never on another;
//  - 4, 5 (Design B2, B3): the panel's height, its own scroll, and its opaque ground;
//  - 6 (Design B4): "Checking" while the desk's own read or the list is unread;
//  - the non-blocking ones: Main's switch hides every event on main's line; the chip hidden while the map is greyed;
//    the filter button kept with no events in the phase; main's word inside the frame.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { deskWorld, pageOf } from '../../src/public/timeline.js';
import { homeModel } from '../../src/public/lib/tl-home.js';
import { pageModel, pageNode, drawnRows, NR } from '../../src/public/lib/tl-page.js';
import { textOf } from '../../src/public/lib/tl-shell.js';
import { resolvePlace, addressOf, place } from '../../src/public/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { mapBase, placeLabels, nameWidth, MAP_SIZES } from '../../src/lib/tl-map.js';
import { installDom } from './fake-dom.mjs';
import { CONFIG, fakeClock } from './helpers.mjs';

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

// ---------- 1: through the desk's own path ----------
const SD = CONFIG.projects.find((p) => p.model === 'v3');
const T0 = Date.parse('2026-12-10T18:00:00Z');
const H = 'a'.repeat(40);
const ROOT = 'c'.repeat(40);
const TREE = 'b'.repeat(40);
const PLAN_PATH = 'docs/projects/P-001.md';
const PLAN_BLOB = 'e'.repeat(40);
const PLAN_TEXT = '# P-001\n\n## 3. The plan\n- Build it (M2) · done when it is · phase: Build\n- Ship it (M3) · done when it is · phase: Build\n\n## 4. Next\n';
const SPEC_PATH = 'specs/S-001.md';
const SPEC_BLOB = 'f'.repeat(40);
const SPEC = '# S-001 — Build it\n\nmilestones: M2\nstatus: draft\n\n## Acceptance criteria\n- AC1 — it works\n';
const TEXTS = { [PLAN_BLOB]: PLAN_TEXT, [SPEC_BLOB]: SPEC };
const C = (sha, date, parents = []) => ({ sha, parents: parents.map((s) => ({ sha: s })),
  commit: { message: 'A commit\n\nAgent-Session: session_X', author: { name: 'builder', date }, committer: { date } } });
const MAIN = [C(H, '2026-12-10T17:00:00Z', [ROOT]), C(ROOT, '2026-12-09T00:00:00Z')];

function makeCall(clock) {
  return async (path, body) => {
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(),
        head: body.head ? null : { sha: H, treeSha: TREE, committedAt: '2026-12-10T17:00:00Z' }, etags: {},
        pulls: [{ number: 12, head: 'build/builder/card' }], pullUrls: [], pullNext: [], checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
        tree: body.head ? null : JSON.stringify({ sha: TREE, truncated: false, tree: [{ path: PLAN_PATH, mode: '100644', type: 'blob', sha: PLAN_BLOB, size: PLAN_TEXT.length },
          { path: SPEC_PATH, mode: '100644', type: 'blob', sha: SPEC_BLOB, size: SPEC.length }] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => {
      if (it.k === 'list') return { ok: true, last: 1, commits: it.page === 1 ? MAIN : [] };
      if (it.k === 'branches') return { ok: true, next: null, list: [{ name: 'main', commit: MAIN[0] }] };
      if (it.k === 'history') return { ok: true, last: 1, oldest: MAIN[1], ...(it.path === 'docs/LEDGER.md' ? { shas: [] } : {}) };
      if (it.k === 'blob') return TEXTS[it.sha] ? { ok: true, text: TEXTS[it.sha] } : { ok: false, status: 404 };
      return { ok: false, status: 404 };
    };
    const blobs = Object.fromEntries((body.blobs || []).filter((s) => TEXTS[s]).map((s) => [s, TEXTS[s]]));
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs, history: {}, compare: {},
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
}
const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };

test('1 (Reviewer B1): through createDesk → deskWorld → pageOf, a minute with no change keeps the map\'s base and its drawing, though the lookup is new each time', async () => {
  const clock = fakeClock(T0);
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call: makeCall(clock), clock, store: createStore(null), pageStore: memoryPageStore({}),
    isVisible: () => true, onChange: () => {}, j11: true });
  desk.wantPage(SD.name);
  desk.start();
  const view = { open: new Set(), closed: new Set(), pages: 1, reach: null };
  const seen = [];
  try {
    for (let m = 0; m < 7; m++) {
      await clock.runUntil(T0 + m * 60_000 + 1000);
      await settle();
      const world = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
      const home = homeModel(world.home);
      const r = resolvePlace(`#/t/p/${encodeURIComponent(SD.repo)}`, world);
      const page = pageOf(r.place, world, home, view);
      const node = pageNode(page, []);
      seen.push({ m, done: desk.pageReads(SD.name).done, events: world.pages[SD.repo].events, lookup: world.pages[SD.repo].pullHead, base: page.mm && page.mm.base,
        svg: find(node, byK('tl-branch-map')), vp: find(node, cls('tl-bm-vp')) });
    }
  } finally {
    desk.stop();
    await settle();
  }
  const read = seen.filter((s) => s.done && s.svg);
  assert.ok(read.length >= 3, `the list is read and the map drawn for at least three minutes (${read.length})`);
  for (let i = 1; i < read.length; i++) {
    const [a, b] = [read[i - 1], read[i]];
    assert.equal(b.events, a.events, `minute ${b.m}: the list is the same read`);
    assert.notEqual(b.lookup, a.lookup, `minute ${b.m}: the desk hands a new lookup (so the check below can fail)`);
    assert.equal(b.base, a.base, `minute ${b.m}: the map's base is kept`);
    assert.ok(b.svg === a.svg, `minute ${b.m}: the map's drawing is kept`);
    assert.equal(b.vp.attrs['data-sig'], a.vp.attrs['data-sig'], `minute ${b.m}: its frame keeps its name`);
  }
});

// a project with no plan: its lanes are named by the lookup's answers, so a different answer draws them again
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
// the desk hands the same sessions and runs for as long as their read is the same (the list is kept on them)
const SESS = [];
const RUNS = [];

test('1: a project with no plan keeps its map for a new lookup that answers the same, and draws it again for one that answers differently', () => {
  const events = [ev(1, { links: pr(20) }), ev(2, { kind: 'pull request', id: `${REPO}/pull request/20`, source: `https://github.com/${REPO}/pull/20`, title: 'Add the card' }), ev(3), ev(4, { kind: 'merge', id: `${REPO}/merge/4`, links: pr(20) })];
  numberEvents(events, () => ({}), () => [], []);
  const LEVELS = [];
  const FILES = {};
  const input = (head) => ({ now: NOW, project: REPO, events, levels: LEVELS, files: FILES, sessions: SESS, runsActive: RUNS, read: { ok: NOW, failed: null }, waiting: [],
    pullHead: (k) => (k === 20 ? head : null) });
  const a = pageModel(input('build/builder/card'));
  const b = pageModel(input('build/builder/card'));
  assert.equal(b.mm.base, a.mm.base, 'the same answers: the same base');
  const c = pageModel(input('build/builder/other'));
  assert.notEqual(c.mm.base, a.mm.base, 'a different answer: drawn again');
  assert.equal(c.mm.base.lanes[0].title, 'build/builder/other');
});

// ---------- the planned world of s020-map.test.mjs ----------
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
    ev(7, { milestones: ['M1'], links: pr(11), kind: 'stop', id: `${REPO}/stop/7`, title: 'Stopped: the plan', state: 'waiting on you', state_word: 'Waiting on you', waits_on_owner: true }),
  ];
  const levels = [];
  numberEvents(events, () => PLAN, () => SPRINTS, levels);
  return { events, levels };
}
const base = (over = {}) => {
  const w = world();
  return { now: NOW, project: REPO, events: w.events, levels: w.levels, files: PLAN, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over };
};

// ---------- 2: a minute's redraw keeps the map's elements ----------
test('2 (Reviewer B2): a minute\'s redraw through timeline.js makes the map\'s frame from the one on the screen, with the same name and markup; a cut picked draws it anew', async () => {
  const dom = installDom(addressOf(place('project', { project: REPO })));
  const errors = [];
  const ce = console.error;
  console.error = (...a) => errors.push(a.map(String).join(' '));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?keep=${Date.now()}`);
    const w = world();
    const data = (now) => ({ projects: [REPO], pages: { [REPO]: { events: w.events, levels: w.levels, files: PLAN, sessions: SESS, runsActive: RUNS, pullHead: (k) => (k === 10 ? 'build/builder/first' : null) } },
      home: { now, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: now, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } });
    const tl = createTimeline(null, { fresh: true });
    const first = tl.view(dom.location.hash, data(NOW)).node;
    dom.document.body.append(first);
    const vp = dom.document.querySelector('.tl-bm-vp');
    const svg = dom.document.querySelector('svg.tl-bm');
    assert.ok(vp && svg);
    // the page's own placing marks a station in view and sets the pan: a redraw that keeps the frame keeps them
    svg.querySelector('g.st').classList.add('vis');
    // a minute later: the place drawn again, as the desk draws it. Its frame, drawn under the same name as the one on
    // the screen, is a stand-in as big as the map, with the same markup: the page's morph (sandbox.js morphNode leaves an
    // element whose `_html` is unchanged as it is) neither makes nor walks the map
    const next = tl.view(dom.location.hash, data('2026-12-10T18:01:00Z')).node;
    const nv = next.querySelector('.tl-bm-vp');
    assert.ok(nv !== vp && nv.getAttribute('data-sig') === vp.getAttribute('data-sig'), 'the same name');
    assert.ok(typeof vp._html === 'string' && nv._html === vp._html, 'the same markup, the very same string: compared at once');
    assert.ok(nv.querySelector('svg.tl-bm') === null, 'no map made again');
    const stand = nv.querySelector('svg.tl-bm-stand');
    assert.ok(stand && stand.getAttribute('width') === svg.getAttribute('width') && stand.getAttribute('height') === svg.getAttribute('height'), 'a stand-in as big as the map');
    // a redraw that replaces the place (timeline.js redrawHere): the map moves into the stand-in before the screen is painted
    first.replaceWith(next);
    await Promise.resolve();
    await Promise.resolve();
    assert.ok(dom.document.querySelector('svg.tl-bm') === svg, 'the very same map, moved in');
    assert.ok(dom.document.querySelector('svg.tl-bm g.st').classList.contains('vis'), 'with what the page placed on it');
    assert.ok(dom.document.querySelector('svg.tl-bm-stand') === null, 'the stand-in gone');
    assert.equal(dom.document.querySelectorAll('.tl-bm-vp').length, 1);
    const svg2 = svg;
    // a cut picked: the map is drawn anew
    const panel = dom.document.querySelector('details[data-map-panel]');
    panel.open = true;
    dom.window.dispatch('toggle', { target: panel });
    dom.document.querySelector('[data-map-cut="review"]').click();
    const nv2 = dom.document.querySelector('.tl-bm-vp');
    assert.ok(nv2.getAttribute('data-sig') !== vp.getAttribute('data-sig') && nv2._html !== vp._html, 'a choice changed: drawn anew, under a new name and markup');
    assert.ok(dom.document.querySelector('svg.tl-bm') !== svg2);
    assert.deepEqual(errors, []);
  } finally {
    console.error = ce;
    dom.restore();
  }
});

// ---------- 3: the lanes' names ----------
test('3 (Design B1): lanes take a row only where their names have room; the map is as wide as its last name', () => {
  // many short sprints in turn, each with a long name: none of their names may run into the next on its row
  const N = 12;
  const plan = { 'docs/projects/P-001.md': `# P-001\n\n## 3. The plan\n- Build the whole of the project page at once (M1) · done when it is · phase: Build · sprints: ${Array.from({ length: N }, (_, i) => `PR #${i + 30}`).join(', ')}\n\n## 4. Next\n` };
  const sprints = Array.from({ length: N }, (_, i) => ({ code: `PR #${i + 30}`, milestone: 'M1', pull: String(i + 30), holds: (e) => e.links.some((l) => l.endsWith(`/pull/${i + 30}`)) }));
  const events = [];
  for (let i = 0; i < N; i++) {
    events.push(ev(2 * i + 1, { milestones: ['M1'], links: pr(i + 30) }));
    events.push(ev(2 * i + 2, { milestones: ['M1'], links: pr(i + 30), kind: 'pull request', id: `${REPO}/pull request/${i + 30}`, source: `https://github.com/${REPO}/pull/${i + 30}`, title: `Draw the project page's map card, its summary line and its filter, part ${i + 1}` }));
  }
  const levels = [];
  numberEvents(events, () => plan, () => sprints, levels);
  const m = pageModel({ now: NOW, project: REPO, events, levels, files: plan, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [] });
  const lanes = m.mm.base.lanes;
  assert.equal(lanes.length, N);
  for (const a of lanes) for (const b of lanes) {
    if (a === b || a.row !== b.row || a.x0 > b.x0) continue;
    assert.ok(a.x0 + a.wName <= b.x0 - 8, `${a.label} and ${b.label} share row ${a.row}: the first's name (to ${a.x0 + a.wName}) reaches the second (${b.x0})`);
  }
  assert.ok(lanes.every((l) => l.short.length <= 22), 'a long name is cut to fit beside the button on a 360-wide screen, its whole name in its title');
  assert.ok(lanes.every((l) => l.wName <= 262), 'with its number and code, within the room beside the button at 360');
  const svg = find(pageNode(m), byK('tl-branch-map'));
  const W = Number(svg.attrs.width);
  for (const t of all(svg, (x) => x.tag === 'text' && x.attrs['data-x0'])) assert.ok(Number(t.attrs['data-x0']) + Number(t.attrs['data-w']) <= W, 'every name fits the map');
  // a name sits over its own lane, clear of its stations' discs (10.5 round its line) and of the lane above
  const st = all(svg, cls('st'));
  for (const t of all(svg, (x) => x.tag === 'text' && x.attrs['data-x0'])) {
    const y = Number(t.attrs.y);
    for (const g of st) {
      const gy = Number(g.attrs['data-y']);
      const gx = Number(g.attrs['data-x']);
      const x0 = Number(t.attrs['data-x0']);
      if (gx + 10.5 < x0 || gx - 10.5 > x0 + Number(t.attrs['data-w'])) continue;
      assert.ok(gy - 10.5 >= y + 2 || gy + 10.5 <= y - 11, `the name at y ${y} on the station at (${gx}, ${gy})`);
    }
  }
});

test('3 (Design B1): on the page a name is in sight while its lane is, inside the frame, stepped left of the filter button, never on another', () => {
  const view = { left: 300, right: 660, button: { left: 600, bottom: 30 } };
  // a lane from 100 to 900, its name 120 wide, on the button's line: in sight from the frame's left
  const [x1] = placeLabels([{ x0: 100, x1: 900, w: 120, y: 35, top: 24 }], view);
  assert.equal(x1, 304);
  // a lane in sight from the frame's left, beside the button: its name clear of the button
  const [x2] = placeLabels([{ x0: 304, x1: 640, w: 120, y: 35, top: 24 }], view);
  assert.ok(x2 + 120 <= 600 - 8 && x2 >= 304, `${x2}: clear of the button`);
  // below the button's line, only the frame's edge holds it
  const [x3] = placeLabels([{ x0: 304, x1: 700, w: 120, y: 75, top: 64 }], view);
  assert.ok(x3 + 120 <= 660 - 6 && x3 >= 304, `${x3}: inside the frame`);
  // never stepped before its lane's first station (sweep): it is cut to the room from there (S-030 AC4: as much of each as
  // fits), else hidden while even a cut name has none
  assert.deepEqual(placeLabels([{ x0: 500, x1: 900, w: 120, y: 35, top: 24 }], view), [{ x: 500, w: 92 }]);
  assert.deepEqual(placeLabels([{ x0: 560, x1: 900, w: 120, y: 35, top: 24 }], view), [null]);
  assert.deepEqual(placeLabels([{ x0: 600, x1: 900, w: 120, y: 75, top: 64 }], view), [{ x: 600, w: 54 }]);
  assert.deepEqual(placeLabels([{ x0: 620, x1: 900, w: 120, y: 75, top: 64 }], view), [null]);
  // two on one line that would touch: the second steps right of the first
  const [a, b] = placeLabels([{ x0: 304, x1: 900, w: 120, y: 75, top: 64 }, { x0: 330, x1: 900, w: 80, y: 75, top: 64 }], view);
  assert.ok(b >= a + 120 + 8, `${a}, ${b}: not on each other`);
  // a name wider than the frame is cut inside its edge, never by it
  assert.deepEqual(placeLabels([{ x0: 304, x1: 900, w: 400, y: 75, top: 64 }], view), [{ x: 304, w: 350 }]);
  // as its lane leaves at the left, the name is cut to what is left of the lane, then hidden, and never without its lane
  const leaving = (x1) => placeLabels([{ x0: 0, x1, w: 120, y: 75, top: 64 }], view)[0];
  assert.deepEqual([leaving(500), leaving(380), leaving(330), leaving(250)], [304, { x: 304, w: 76 }, null, null]);
  // the width before the page measures it
  assert.equal(nameWidth('3.1.2 Sprint PR #11'), Math.ceil(19 * 6.6) + 4);
});

// ---------- 4, 5: the panel ----------
const CSS = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const MAP_CSS = CSS.slice(CSS.indexOf('/* Piece 11: the map card'));
const rule = (sel) => { const i = MAP_CSS.indexOf(`${sel} {`); assert.ok(i >= 0, sel); return MAP_CSS.slice(i, MAP_CSS.indexOf('}', i)); };
test('4, 5 (Design B2, B3): the panel scrolls within the screen above the tab bar and is opaque; the names have a halo in the card\'s colour', () => {
  const p = rule('.tl-fpanel');
  assert.match(p, /max-height: 60vh; overflow-y: auto; overscroll-behavior: contain;/, 'its own scroll, and a height the page sets above the tab bar');
  assert.match(p, /background: linear-gradient\(var\(--surface-popover\), var\(--surface-popover\)\), var\(--surface\);/, 'the popover\'s colour over the solid surface');
  assert.doesNotMatch(p, /backdrop-filter/, 'no blur that sees only the card');
  assert.match(rule('.tl-bm .lb'), /paint-order: stroke; stroke: var\(--map-card\); stroke-width: 3px; stroke-linejoin: round;/);
  // the pan eases only once placed: it never slides in from the start
  assert.match(MAP_CSS, /\.tl-bm-in\[data-placed\] \{ transition: transform/);
  assert.doesNotMatch(MAP_CSS, /\.tl-bm-in \{ transition/);
  assert.doesNotMatch(MAP_CSS, /\.tl-mf\.none/, 'the filter button is never hidden');
});

// ---------- 6: the summary line ----------
test('6 (Design B4): the card draws no summary line while the desk\'s own read of the project has never come back, though the list is read', () => {
  const row = (m) => find(find(pageNode(m), byK('tl-map')), byK('tl-summary'));
  const m = pageModel(base({ read: { ok: null, failed: null }, unfinished: true }));
  assert.equal(m.parts.events, true, 'the list is read');
  assert.ok(row(m) === null, 'piece 14\'s line is "Checking", which ProjectStates says once');
  assert.equal(textOf(find(row(pageModel(base())), (x) => x.attrs && /\blong\b/.test(x.attrs.class || ''))).trim(), 'Build · nothing waits on you', 'once both are read: the page\'s phase');
});

// ---------- the non-blocking ones ----------
test('Main\'s switch hides every event drawn on main\'s line: a merge and an event no sprint holds', () => {
  const r = pageModel(base({ view: { open: 'all', map: { off: new Set(['main']) } } }));
  const evs = drawnRows(r).filter((x) => x.item === 'event').map((x) => x.kind);
  assert.ok(!evs.includes('merge'), 'the merge');
  assert.ok(!evs.includes('decision'), 'the decision no sprint holds');
  assert.ok(evs.includes('review') && evs.includes('stop'), 'the sprints\' own stay');
});

test('The chip is hidden while the map is greyed; the filter button stays with no event in the phase; main\'s word sits in the frame', () => {
  const reading = pageNode(pageModel(base({ unreadParts: { plan: true } })));
  assert.ok(find(reading, cls('tl-mchip')) === null, 'no chip over the greyed map');
  const node = pageNode(pageModel(base()));
  const vp = find(node, cls('tl-bm-vp'));
  assert.equal(textOf(find(vp, cls('tl-bm-main'))) || find(vp, cls('tl-bm-main')).children[0], 'main');
  assert.ok(find(find(node, byK('tl-branch-map')), (x) => x.tag === 'text' && x.children.includes('main')) === null, 'not in the panned map');
  // the svg reaches below main's line far enough for the word, clear of the selection's outline
  const m = pageModel(base());
  const sel = find(find(node, byK('tl-branch-map')), cls('sel'));
  assert.ok(Number(sel.attrs.y) + Number(sel.attrs.height) <= m.mm.base.ym + 14);
  assert.equal(m.mm.base.h - m.mm.base.ym, MAP_SIZES.below);
  // a phase with no events yet: its rings, and the filter button in its place
  const plan2 = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build\n\n## 4. Next\n' };
  const none = pageNode(pageModel({ now: NOW, project: REPO, events: [], levels: [], files: plan2, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [] }));
  const mf = find(none, byK('tl-map-filter'));
  assert.ok(mf && !/\bnone\b/.test(mf.attrs.class), 'the filter button kept');
  // mapBase is the same for the same list whatever lookup a phase is handed (it does not use one)
  const w = world();
  const a = pageModel({ ...base(), events: w.events, levels: w.levels, sessions: SESS, pullHead: () => 'x' });
  const b = pageModel({ ...base(), events: w.events, levels: w.levels, sessions: SESS, pullHead: () => 'y' });
  assert.equal(a.mm.base, b.mm.base);
  assert.equal(typeof mapBase, 'function');
});
