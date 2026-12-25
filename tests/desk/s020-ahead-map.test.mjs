// The map past Now, the phase pill and the push (S-020 AC52's PlanAheadMap, AC9's TopPills, FixedCentre and Motion, AC17;
// docs/briefs/P-005-m7-ahead-map-builder.md). The Builder's own tests; every record here is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pageModel, pageNode, mapCardNode } from '../../src/lib/tl-page.js';
import { aheadNode } from '../../src/lib/tl-ahead.js';
import { planStations, planLayout, planFrame, shortNames } from '../../src/lib/tl-planmap.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { installDom, FakeElement } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NR = 'not recorded';
const NOW = '2026-12-19T15:00:00Z';
const PLAN = `# P-001

## 3. The plan
- The first thing works (M1) · done when it works · phase: Design
- The second thing works (M2) · done when it is shown · phase: Design
- The third thing is built (M3) · done when it is built · phase: Build
- Already there (M4) · done when it is · phase: Build · reached: 2026-12-01
- Design-2 (standard) · taken on

## 4. Owners
`;
const FILES = { 'docs/projects/P-001.md': PLAN };
const ev = (id, number, at) => ({ id: `${REPO}/commit/${id}`, project: REPO, kind: 'commit', number, occurred_at: at, recorded_at: at, title: `Commit ${id}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'done', writer: 'agent builder', source: `https://github.com/${REPO}/commit/${id}`, links: [], rolls_into: null, waits_on_owner: false });
const EVENTS = [ev('a0', '1.1.1', '2026-12-17T10:00:00Z'), ev('a1', '2.1.1', '2026-12-18T10:00:00Z'), ev('a2', '2.1.2', '2026-12-19T10:00:00Z')];
const LEVELS = [{ project: REPO, item: 'phase', number: '1', phase: 'Discovery' }, { project: REPO, item: 'milestone', number: '1.1', code: 'Discovery-1' },
  { project: REPO, item: 'phase', number: '2', phase: 'Design' }, { project: REPO, item: 'milestone', number: '2.1', code: 'M1' }];
const model = (extra = {}) => pageModel({ now: NOW, project: REPO, events: EVENTS, levels: LEVELS, files: FILES, sessions: [], runsActive: [], read: { ok: NOW, failed: null },
  waiting: [], status: null, projects: [], view: { open: new Set(), pages: 1 }, ...extra });
const all = (node, pred, out = []) => {
  if (!node || typeof node !== 'object') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const cls = (c) => (x) => String((x.attrs && x.attrs.class) || '').split(/\s+/).includes(c);

test('PlanAheadMap: the stations are Ahead\'s own milestones and gates in its order; a phase with none is one ring, Launch\'s "It’s live"', () => {
  const s = planStations(aheadNode(model()).model);
  assert.deepEqual(s.map((x) => [x.t, x.code || x.name || null, x.st || (x.mine ? 'mine' : null)]), [
    ['now', null, null], ['ms', 'M1', 'now'], ['ms', 'M2', 'planned'], ['gate', 'Build gate', 'mine'],
    ['ms', 'M3', 'planned'], ['ms', 'M4', 'reached'], ['gate', 'Launch gate', null], ['ms', 'It’s live', 'planned']]);
  // Change the order reorders the rings (AheadSheets)
  const o = planStations(aheadNode(model({ view: { open: new Set(), pages: 1, order: ['M1', 'M2', 'M4', 'M3'] } })).model);
  assert.deepEqual(o.filter((x) => x.t === 'ms').map((x) => x.code), ['M1', 'M2', 'M4', 'M3', '']);
});

test('PlanAheadMap: every row of Ahead the pointer can mark has a station, and no station names a row that is not drawn', () => {
  for (const m of [model(), model({ files: {}, levels: [] })]) {
    const ah = aheadNode(m);
    const rows = new Set(all(ah.node, (x) => x.attrs && x.attrs['data-ahk']).map((x) => x.attrs['data-ahk']));
    const named = new Set(planStations(ah.model).flatMap((s) => s.keys));
    assert.ok(rows.size >= 3);
    assert.deepEqual([...rows].filter((k) => !named.has(k)), []);
    assert.deepEqual([...named].filter((k) => !rows.has(k)), []);
  }
});

test('PlanAheadMap: no name sits on another, whether the branch map it stands in for has lanes or none', () => {
  const stations = planStations(aheadNode(model()).model);
  for (const ym of [68, 112, 128, 248]) {
    const { stations: p, y, w } = planLayout(stations, ym);
    const caps = p.filter((s) => s.t === 'gate').map((s) => [s.x - s.cap.length * 2.9, s.x + s.cap.length * 2.9]);
    assert.ok(caps.every((c, i) => c[0] >= 0 && (i === 0 || c[0] > caps[i - 1][1])), `the gates' names, main at ${ym}`);
    for (const up of [true, false]) {
      const ms = p.filter((s) => s.t === 'ms' && s.up === up);
      const half = (s) => s.label.length * 2.9;
      assert.ok(ms.every((s, i) => i === 0 || s.x - half(s) > ms[i - 1].x + half(ms[i - 1])), `the rings' names, main at ${ym}`);
    }
    for (const g of p.filter((s) => s.t === 'gate')) for (const m of p.filter((s) => s.t === 'ms')) assert.ok(Math.abs(m.x - g.x) > m.label.length * 2.9, `${m.label} is clear of the ${g.name}'s line`);
    const first = p.find((s) => s.t === 'ms');
    assert.ok(first.x - first.label.length * 2.9 > 34 + 12, 'clear of Now\'s word');
    assert.ok(y - 28 >= 13 || p.every((s) => !s.up), 'a name above its ring is clear of the gates\' names');
    assert.ok(w > p[p.length - 1].x);
  }
});

test('AC17, PlanAheadMap: a ring\'s short name is the name\'s own words, cut between them, without a leading "The"; two names that differ never read the same', () => {
  assert.deepEqual(shortNames(['The related work brought into the timeline', 'It works', 'The first method has the owner\'s ruling', 'The timeline is the desk', 'Extraordinarily-long-word first']),
    ['Related work…', 'It works', 'First method…', 'Timeline…', 'Extraordinarily-long-word…']);
  assert.deepEqual(shortNames(['The check runs on its rhythm', 'The check runs from the model', 'The check runs']), ['Check runs on…', 'Check runs from…', 'Check runs']);
  assert.deepEqual(shortNames(['The desk', 'Desk', 'Desk']), ['The desk', 'Desk', 'Desk']);
  // long names push the rings apart, so none sits on another or on Now's word
  const names = ['The check runs on its rhythm', 'The first method works', 'The check runs from the model', 'What the reader kept is there', 'The check runs from a phone'];
  for (const ym of [68, 112]) {
    const { stations, w } = planLayout([{ t: 'now', keys: [] }, ...names.map((name) => ({ t: 'ms', name, keys: [] }))], ym);
    const ms = stations.slice(1);
    for (const up of [true, false]) {
      let end = up ? 0 : 34 + 10;
      for (const s of ms.filter((x) => x.up === up)) { const half = s.label.length * 2.9; assert.ok(s.x - half > end, s.label); end = s.x + half; assert.ok(end <= w); }
    }
    assert.equal(new Set(ms.map((s) => s.label)).size, names.length);
  }
});

test('PlanAheadMap: a project with no plan draws done so far to Now and the design\'s own words, no ring and no gate', () => {
  const m = model({ files: {}, levels: [] });
  const html = toHtml(planFrame(aheadNode(m).model, m.mm.base, 'Desk'));
  for (const w of ['done so far', 'Now', 'No plan on record yet', 'its plans are in its own records']) assert.ok(html.includes(w), w);
  assert.ok(!/class="(ring|gl)"/.test(html));
});

test('PlanAheadMap: the card keeps the branch map\'s height, and a minute\'s redraw makes the drawing no second time', () => {
  const m = model();
  const frame = (x) => all(pageNode(x), cls('tl-pm-vp'))[0];
  const a = frame(m);
  assert.equal(all(a, cls('tl-pm'))[0].attrs.height, String(m.mm.base.h));
  const b = frame(model({ now: '2026-12-19T15:01:00Z' }));
  assert.equal(b.keep.html, a.keep.html, 'the same markup, so the page leaves it as it is');
  // while the list is being read the card is greyed, and no plan is drawn from half a read
  assert.equal(all(pageNode(model({ unreadParts: { records: true } })), cls('tl-pm-vp')).length, 0);
});

test('TopPills: the phase pill\'s menu has the gates between the phases; a phase after the current one goes to its heading in Ahead (v53)', () => {
  const page = pageNode(model());
  const pill = all(page, (x) => cls('tl-pill')(x) && cls('phase')(x))[0];
  assert.equal(pill.attrs['data-phase'], 'Design');
  assert.deepEqual(all(pill, cls('tl-menu-row')).map((x) => [textOf(x), x.attrs['data-goto']]),
    [['1 Discovery', 'row-1'], ['2 Design now', 'row-2'], ['3 Build', 'tl-ahph-Build'], ['4 Launch', 'tl-ahph-Launch']]);
  assert.deepEqual(all(pill, cls('tl-menu-gate')).map(textOf), ['Design gate · passed', 'Build gate · yours', 'Launch gate']);
  for (const id of ['tl-ahph-Build', 'tl-ahph-Launch']) assert.equal(all(page, (x) => x.attrs && x.attrs.id === id).length, 1);
});

// ---------- on the page ----------
const world = (events = EVENTS, levels = LEVELS) => ({ projects: [REPO], hasSheet: () => null, hasEvent: () => true,
  pages: { [REPO]: { events, levels, files: FILES, sessions: [], runsActive: [] } },
  home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } });
const PAGE = addressOf(place('project', { project: REPO }));
const settle = () => new Promise((ok) => { setTimeout(ok, 40); });

/** Runs `fn` over a page in the fake DOM whose rows stand where `tops` puts them: [selector, top, height]. */
async function onPage({ hash = PAGE, reduce = null, events, levels }, fn) {
  const dom = installDom(hash);
  const saved = Object.getOwnPropertyDescriptor(FakeElement.prototype, 'getBoundingClientRect');
  const errors = [];
  const ce = console.error;
  console.error = (...a) => errors.push(a.map(String).join(' '));
  const at = { tops: [] };
  FakeElement.prototype.getBoundingClientRect = function rect() {
    const hit = at.tops.find(([sel]) => this.closest('html') && [...dom.document.querySelectorAll(sel)].includes(this));
    const [top, height] = hit ? [hit[1], hit[2]] : [5000, 0];
    return { top, bottom: top + height, height, left: 0, right: 400, width: 400 };
  };
  Object.defineProperty(FakeElement.prototype, 'clientWidth', { configurable: true, get: () => 336 });
  const moves = [];
  if (reduce !== null) {
    Object.defineProperty(FakeElement.prototype, 'style', { configurable: true, get() { this._style = this._style || {}; return this._style; } });
    Object.defineProperty(FakeElement.prototype, 'className', { configurable: true, get() { return this.getAttribute('class') || ''; }, set(v) { this.setAttribute('class', v); } });
    FakeElement.prototype.remove = function remove() { if (this.parentNode) this.parentNode.removeChild(this); };
    FakeElement.prototype.animate = function animate(frames, opts) { const a = { el: this, frames, opts, currentTime: 0, cancel() { a.cancelled = true; } }; moves.push(a); return a; };
    globalThis.matchMedia = () => ({ matches: reduce });
  }
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?am=${Date.now()}-${Math.random()}`);
    const tl = createTimeline(null, { fresh: true });
    const show = (h) => {
      dom.location.hash = h;
      const { node, address } = tl.view(h, world(events, levels));
      for (const c of dom.document.body.children) if (c.tagName === 'SECTION') dom.document.body.removeChild(c);
      dom.document.body.append(node);
      tl.restorePlace(address);
    };
    await fn({ dom, tl, show, at, moves, q: (s) => dom.document.querySelector(s) });
    assert.deepEqual(errors, []);
  } finally {
    console.error = ce;
    Object.defineProperty(FakeElement.prototype, 'getBoundingClientRect', saved);
    for (const k of ['style', 'className', 'clientWidth', 'remove', 'animate']) delete FakeElement.prototype[k];
    delete globalThis.matchMedia;
    dom.restore();
  }
}

// the window of the list is 200 to 700, so the pointer stands at 450
const FRAME = [['.tl-band', 0, 200], ['.tl-tabbar', 700, 60]];
test('FixedCentre, PlanAheadMap: the card turns as Ahead\'s divider passes the pointer and turns back above it; the window and the arrow follow Ahead\'s rows', async () => {
  await onPage({}, async ({ dom, show, at, q }) => {
    show(PAGE);
    const turned = () => dom.document.documentElement.classList.contains('tl-ahead-on');
    at.tops = [...FRAME, ['.tl-ahead', 460, 900], ['.tl-ahead .dv', 460, 20], ['[data-row="2"]', 210, 240]];
    dom.window.dispatch('scroll');
    await settle();
    assert.equal(turned(), false, 'the divider is still below the pointer');
    at.tops = [...FRAME, ['.tl-ahead', 210, 900], ['.tl-ahead .dv', 210, 20], ['[data-ahk="ms:M2"]', 400, 100], ['[data-ahk="gate:Build-gate"]', 520, 60]];
    dom.window.dispatch('scroll');
    await settle();
    assert.equal(turned(), true);
    assert.equal(q('.tl-list .is-centre').getAttribute('data-ahk'), 'ms:M2', 'the wash is on Ahead\'s own row, not on all of Ahead');
    const x = (k) => Number([...dom.document.querySelectorAll('.tl-pm .ps')].find((g) => g.getAttribute('data-in').split(' ').includes(k)).getAttribute('data-x'));
    assert.ok(q('.tl-pm .arw').getAttribute('transform').startsWith(`translate(${x('ms:M2')} `), 'the arrow at its station');
    const w = q('.tl-pm .win');
    assert.equal(Number(w.getAttribute('x')), x('div') - 16, 'the window from the divider, in view');
    assert.equal(Number(w.getAttribute('x')) + Number(w.getAttribute('width')), x('gate:Build-gate') + 16, 'to the gate');
    // a redraw takes the mark off the row; it is put back, and the card stays turned
    show(PAGE);
    await settle();
    assert.equal(turned(), true);
    assert.equal(q('.tl-list .is-centre').getAttribute('data-ahk'), 'ms:M2');
  });
});

test('TopPills: the phase pill names the phase of the row at the pointer, after a redraw too, and the project\'s own in Ahead (v54)', async () => {
  await onPage({}, async ({ dom, show, at, q }) => {
    show(PAGE);
    const pill = () => [q('.tl-pill.phase summary .nm').textContent, q('.tl-pill.phase summary .pn').textContent, q('.tl-pill.phase summary').getAttribute('aria-label')];
    assert.equal(pill()[0], 'Design');
    at.tops = [...FRAME, ['[data-row="1"]', 400, 100]];
    dom.window.dispatch('scroll');
    await settle();
    assert.deepEqual(pill(), ['Discovery', '1', 'Phase 1, Discovery: go to a phase']);
    show(PAGE);
    await settle();
    assert.equal(pill()[0], 'Discovery', 'a minute\'s redraw leaves it');
    at.tops = [...FRAME, ['.tl-ahead', 100, 900], ['.tl-ahead .dv', 100, 20], ['[data-ahk="ph:Launch"]', 440, 40]];
    dom.window.dispatch('scroll');
    await settle();
    assert.equal(pill()[0], 'Design', 'in Ahead\'s later phases it keeps the current phase');
  });
});

// Discovery with a sprint and a merge, so its map is taller than Design's own
const LANED = [...EVENTS, ev('b0', '1.1.1.1', '2026-12-16T10:00:00Z'), { ...ev('b1', '1.1.1.2', '2026-12-16T11:00:00Z'), kind: 'merge' }];
const LANED_LEVELS = [...LEVELS, { project: REPO, item: 'sprint', number: '1.1.1' }];

test('TopPills, MilestoneSelect: every phase has its whole map, all of one height, and a cut or a hidden branch keeps the same rows whichever is shown', () => {
  const lane = { cut: 'all', off: new Set(['1.1.1']) };
  for (const map of [{}, lane, { cut: 'main' }]) {
    const m = model({ events: LANED, levels: LANED_LEVELS, view: { open: new Set(), pages: 1, map } });
    const other = m.mm.at(1);
    assert.deepEqual([m.mm.base.phase, other.base.phase], ['Design', 'Discovery']);
    assert.deepEqual([other.base.h, other.base.ym], [m.mm.base.h, m.mm.base.ym], 'the card never changes its height');
    assert.ok(other.base.lanes.length === 1 && m.mm.base.lanes.length === 0);
    assert.ok(m.mm.base.stations.every((s) => s.y === m.mm.base.ym) && other.base.lanes[0].y > 30, 'each on its own lines');
    assert.deepEqual(LANED.filter((e) => other.keep(e)).map((e) => e.id), LANED.filter((e) => m.mm.keep(e)).map((e) => e.id));
    if (map === lane) assert.deepEqual(LANED.filter((e) => !m.mm.keep(e)).map((e) => e.number), ['1.1.1.1']);
    if (map.cut === 'main') assert.deepEqual(LANED.filter((e) => m.mm.keep(e)).map((e) => e.number), ['1.1.1.2']);
    // a phase with no map of its own leaves the project's
    assert.equal(m.mm.at(4).base, m.mm.base);
  }
});

test('TopPills: the map follows the phase at the pointer as the pill does: drawn again only as the phase changes, kept by a redraw, and the project\'s own in Ahead', async () => {
  await onPage({}, async ({ dom, show, at, q }) => {
    show(PAGE);
    const label = () => q('svg.tl-bm').getAttribute('aria-label');
    const to = async (...tops) => { at.tops = [...FRAME, ...tops]; dom.window.dispatch('scroll'); await settle(); };
    assert.equal(label(), 'Branch map of the Design phase');
    await to(['[data-row="1"]', 210, 300], ['[data-row="1.1.1"]', 440, 40]);
    assert.equal(label(), 'Branch map of the Discovery phase');
    const x = [...dom.document.querySelectorAll('svg.tl-bm g.st')].find((g) => g.getAttribute('data-n') === '1.1.1').getAttribute('data-x');
    assert.ok(q('svg.tl-bm .arw').getAttribute('transform').startsWith(`translate(${x} `), 'the arrow at the row\'s own station');
    const drawn = q('svg.tl-bm');
    await to(['[data-row="1"]', 200, 300]);
    await to(['[data-row="1"]', 100, 250], ['[data-row="2"]', 550, 250]); // between two rows
    assert.equal(q('svg.tl-bm'), drawn, 'the same drawing while the phase is the same');
    show(PAGE);
    assert.equal(q('svg.tl-bm') !== null || q('.tl-bm-vp') !== null, true);
    await settle();
    assert.equal(label(), 'Branch map of the Discovery phase', 'a redraw keeps it');
    await to(['.tl-ahead', 100, 900], ['.tl-ahead .dv', 100, 20], ['[data-ahk="ph:Launch"]', 440, 40]);
    assert.equal(label(), 'Branch map of the Design phase');
    assert.equal(q('.tl-pill.phase summary .nm').textContent, 'Design');
  });
});

test('TopPills: a row with no number (a session\'s start, a handover) names the phase whose section holds it, and Now the project\'s own', async () => {
  // a session whose commits stand in two of phase 1's milestones, so its rows stand in the phase itself, in no fold
  const of = (e, extra = {}) => ({ ...e, session: 'session_A', ...extra });
  const own = [of(ev('c0', '1.1.1', '2026-12-17T10:00:00Z')), of(ev('c1', '1.2.1', '2026-12-17T11:00:00Z'))];
  const told = { reconstructed: true, supported_by: own.map((e) => e.source) };
  const events = [...LANED.filter((e) => e.number !== '1.1.1'), ...own,
    of(ev('s', null, '2026-12-17T09:00:00Z'), { kind: 'session start', ...told }), of(ev('h', null, '2026-12-17T12:00:00Z'), { kind: 'handover', ...told })];
  await onPage({ events, levels: LANED_LEVELS }, async ({ dom, show, at, q }) => {
    show(PAGE);
    const said = () => [q('.tl-pill.phase summary .nm').textContent, q('svg.tl-bm').getAttribute('aria-label')];
    const to = async (...tops) => { at.tops = [...FRAME, ...tops]; dom.window.dispatch('scroll'); await settle(); };
    const rows = [...dom.document.querySelectorAll('.tl-ev.session')];
    assert.equal(rows.length, 2, 'both rows are drawn');
    for (const el of rows) {
      const id = el.getAttribute('data-row');
      assert.ok(el.closest('.tl-lv.phase').getAttribute('data-row') === '1' && !/^[\d.]+$/.test(id));
      await to(['[data-row="1"]', 210, 400], [`[data-row="${id}"]`, 440, 40]);
      assert.equal(q('.tl-list .is-centre'), el);
      assert.deepEqual(said(), ['Discovery', 'Branch map of the Discovery phase']);
      await to(['[data-row="now"]', 440, 40]);
      assert.deepEqual(said(), ['Design', 'Branch map of the Design phase'], 'no phase holds Now');
    }
  });
});

test('MilestoneSelect, FixedCentre: at a phase\'s edge with a milestone selected the card keeps its height, so the pointer rests: one redraw for one crossing', async () => {
  // what comes and goes with the phase, the selection or the filter adds nothing to the card's height: the panel is laid over it,
  // the chip pulled up by its own height
  const css = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const laidOver = (sel) => new RegExp(`^\\${sel} \\{ position: absolute;`, 'm').test(css) || new RegExp(`^\\${sel} \\{ position: relative; [^}]*height: 18px; margin: -18px 0 0 46px;`, 'm').test(css);
  for (const sel of ['.tl-mchip', '.tl-fpanel']) assert.ok(laidOver(sel), sel);
  assert.match(css, /^\.tl-mrow \{ position: relative; display: flex; align-items: center; gap: var\(--space-8\); min-height: 44px;/m, 'the filter stands in the row at the card\'s foot, 44 high with or without it (S-031 AC4)');
  const m = model({ events: LANED, levels: LANED_LEVELS, view: { open: new Set(), pages: 1, map: { sel: '1.1' } } });
  const flow = (card) => card.children.filter((c) => !cls('tl-mchip')(c) && !cls('tl-mf')(c)).map((c) => [c.attrs.class, (all(c, (x) => x.tag === 'svg' && x.attrs.height)[0] || { attrs: {} }).attrs.height]);
  const [own, other] = [mapCardNode(m), mapCardNode(m, 1)];
  assert.deepEqual([own, other].map((c) => all(c, cls('tl-mchip')).length), [0, 1], 'the chip shows in its milestone\'s own phase');
  assert.deepEqual(flow(own), flow(other), 'and all that stands in the card\'s flow is as tall in both');
  await onPage({}, async ({ dom, show, at, q }) => {
    show(PAGE);
    let swaps = 0;
    const step = async (y) => {
      // the band as the browser lays it out: taller by the chip's row only if the chip stands in the flow
      const band = () => 200 + (q('.tl-mchip') && !laidOver('.tl-mchip') ? 26 : 0);
      at.tops = [['.tl-band', 0, band()], ['.tl-tabbar', 700, 60], ['[data-row="1"]', y - 300, 300], ['[data-row="1.1.1"]', y - 40, 40], ['[data-row="2"]', y, 300]];
      const was = q('svg.tl-bm');
      dom.window.dispatch('scroll');
      await settle();
      if (q('svg.tl-bm') !== was) swaps += 1;
    };
    for (const y of [440, 452, 452, 452, 452]) await step(y);
    assert.equal(swaps, 1);
  });
});

test('Motion M4: opening a project from home pushes it in from the right, drawn first; Back reverses it from where it stands; the layer left is no place of its own', async () => {
  await onPage({ hash: '#/t/', reduce: false }, async ({ dom, show, moves, q }) => {
    show('#/t/');
    assert.equal(moves.length, 0, 'opening the desk moves nothing');
    show(PAGE);
    assert.equal(Boolean(q('section.tl [data-k="tl-page"]')), true, 'the page is drawn before it moves');
    const layer = () => dom.document.querySelectorAll('.tl-leaving');
    assert.equal(layer().length, 1);
    assert.equal(layer()[0].querySelectorAll('[data-k], [data-row], [id]').length, 0);
    assert.equal(layer()[0].hasAttribute('inert'), true);
    const x = (a, i) => Number(/translateX\((-?[\d.e-]+)%\)/.exec(a.frames[i].transform)[1]);
    const [head, frame, left] = moves;
    assert.deepEqual([x(head, 0), x(frame, 0), x(left, 0)], [100, 100, 0]);
    assert.deepEqual([x(frame, 21), x(left, 21)], [0, -100]);
    assert.equal(frame.opts.duration, 420);
    // Back while it runs: the page goes back from where it stands
    head.currentTime = 80;
    show('#/t/');
    assert.equal(layer().length, 1, 'one layer at a time');
    assert.ok(moves.slice(0, 3).every((a) => a.cancelled));
    const [home, page] = moves.slice(3);
    assert.ok(x(page, 0) > 5 && x(page, 0) < 95, 'the page from where it stood');
    assert.ok(Math.abs(x(page, 0) - x(home, 0) - 100) < 1e-6, 'home beside it');
    assert.equal(x(page, 21), 100);
    home.onfinish();
    assert.equal(layer().length, 0, 'and it is gone when it stands');
  });
});

test('Motion M4: a redraw while the page slides in goes on from where it stood; a sheet or a reader opened meanwhile ends the slide at once', async () => {
  await onPage({ hash: '#/t/', reduce: false }, async ({ dom, show, moves, q }) => {
    const layer = () => dom.document.querySelectorAll('.tl-leaving').length;
    show('#/t/');
    show(PAGE);
    moves[0].currentTime = 120;
    show(PAGE); // the page drawn anew, its elements replaced
    assert.equal(moves.length, 6);
    assert.ok(moves.slice(0, 3).every((a) => a.cancelled));
    assert.ok(moves.slice(3).every((a) => a.currentTime === 120 && a.opts.duration === 420), 'the same movement, from where it stood');
    assert.equal(moves[3].el, q('section.tl > .tl-top'), 'on the new elements');
    assert.equal(layer(), 1);
    moves[3].onfinish();
    assert.equal(layer(), 0);
    for (const over of [{ sheet: { kind: 'about', id: REPO } }, { reader: 'docs/projects/P-001.md' }]) {
      show('#/t/');
      show(PAGE);
      assert.equal(layer(), 1);
      const n = moves.length;
      show(addressOf(place('project', { project: REPO, ...over })));
      assert.equal(layer(), 0, JSON.stringify(over));
      assert.ok(moves.every((a) => a.cancelled) && moves.length === n, 'nothing still moves under it');
      show(PAGE);
    }
  });
});

test('Motion: with reduced motion nothing moves and no layer is made', async () => {
  await onPage({ hash: '#/t/', reduce: true }, async ({ dom, show, moves }) => {
    show('#/t/');
    show(PAGE);
    show('#/t/');
    assert.equal(moves.length, 0);
    assert.equal(dom.document.querySelectorAll('.tl-leaving').length, 0);
  });
});

test('AC17: a menu\'s row, the summary line and an event\'s title take a finger over 44 px without being drawn larger', () => {
  const css = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const rule = /\.tl-menu-row::after, \.tl a\.tl-sum::after, \.tl-ev a\.t::after \{([^}]*)\}/.exec(css);
  assert.ok(rule && /top: min\(0px, calc\(\(100% - var\(--size-hit\)\) \/ 2\)\)/.test(rule[1]) && /bottom: min\(0px/.test(rule[1]));
  // the words under a session's title fade out under a mask, which paints over what stands before it: the title's area stays above
  assert.ok(/\.tl-long\.cut \{[^}]*mask-image/.test(css) && /html\.tl-page \.tl \.tl-ev a\.t \{ z-index: 1; \}/.test(css));
  assert.ok(/\.tl-ev a\.t:has\(\+ button\)::after \{ top: min\(0px, calc\(100% - var\(--size-hit\)\)\); bottom: 0; \}/.test(css), 'a button right under a title keeps its own area');
  assert.ok(/--size-row-menu: 42px/.test(css), 'the row is drawn as the library has it');
});
