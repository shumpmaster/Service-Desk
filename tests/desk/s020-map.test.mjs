// A project's map card, piece 11 of M7 (S-020 AC9's map card, AC12's MilestoneSelect and filters, FixedCentre's station
// on the map, J3; docs/briefs/P-005-S-020-builder-map.md). The Builder's own tests. Every record here is MADE UP.
//  - ProjectSummary's line: the page's own phase and what waits on the owner (AC52 until piece 14's words), or the
//    states of AC14 and AC16 (L-0093's held time), "Checking" while the desk's own read or the list is unread (round 2,
//    Design B4), never "Checking <project>…" twice (S-025 AC6);
//  - BranchMap: the current phase's events as stations keyed by their numbers (no folded row's record in the markup,
//    AC11), sprints as lanes with their number, plain name and code, merges on main; a project with no plan: main and
//    its recent branches, each lane named by its branch;
//  - MilestoneSelect: the milestone the page opened on outlined, its chip and its cross; the list never filtered by it;
//  - MapFilter and BranchToggle: the six cuts with their counts, the list's rows left out hidden with each heading's
//    count, "Nothing open matches", the button's words; MapFold's one line;
//  - the DOM path through src/public/timeline.js: a cut picked, Escape and a tap outside closing the panel, a branch
//    switched off, the fold handle, the chip's cross, a milestone opened in the list selected and folded clear;
//  - the stylesheet: tokens only, every word 4.5:1 or better on the card and the panel in both themes, every control
//    44 by 44.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pageModel, pageNode, drawnRows, pagePlaces, NR } from '../../src/lib/tl-page.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { DRAWN_CUTS, MAP_SIZES, cutOf } from '../../src/lib/tl-map.js';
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
// ProjectSummary's line as the map card carries it (piece 14's row, tl-ahead.js summaryNode): its long form, or null
const sumRow = (m) => find(find(pageNode(m), byK('tl-map')) || {}, byK('tl-summary'));
const summary = (m) => { const r = sumRow(m); return r ? textOf(find(r, cls('long'))).trim() : null; };
const WAIT = (n) => Array.from({ length: n }, (_, i) => ({ id: `w${i}`, project: REPO, kind: 'question', name: 'Question', holds_up: NR }));

// ---------- ProjectSummary's line ----------
test('ProjectSummary (AC52): the map card carries piece 14\'s line: the page\'s own phase (the phase pill\'s) and what waits on the owner', () => {
  // the phase is the page's own, as its phase pill names it, whatever a status file says (round 2, Reviewer N3, Design N1)
  const status = { 'status/P-001.toml': 'kind = "project"\nstate = "open"\n', 'decisions/P-001/dor-1.md': 'Decision: proceed\n' };
  const m0 = pageModel(base({ files: { ...PLAN, ...status } }));
  assert.equal(m0.phase.current, 'Build');
  assert.equal(summary(m0), 'Build · nothing waits on you');
  assert.equal(summary(pageModel(base({ waiting: WAIT(1) }))), 'Build · 1 thing waits on you');
  assert.equal(summary(pageModel(base({ waiting: WAIT(3) }))), 'Build · 3 things wait on you');
  // drawn once: in the card, not again in the page's own slot under the top row
  assert.equal(all(pageNode(m0), byK('tl-summary')).length, 1);
  assert.match(String(sumRow(m0).attrs.href), /about/, 'it opens About this project');
  const np = world().events.map((e) => ({ ...e, number: null }));
  numberEvents(np, () => ({}), () => [], []);
  const m = pageModel(base({ events: np, files: {}, levels: [] }));
  assert.equal(summary(m), 'Nothing waits on you', 'a project with no plan: piece 14\'s words, no wording of the card\'s own');
  assert.equal(pagePlaces(m)['project summary'], 'Nothing waits on you', 'the place the checks read');
  assert.ok(!summary(m).includes(NR));
});

test('ProjectSummary: its row\'s state as piece 14 gives it: waiting, else quiet', () => {
  const state = (m) => sumRow(m).attrs.class;
  assert.equal(state(pageModel(base())), 'tl-sum quiet');
  assert.equal(state(pageModel(base({ waiting: WAIT(1) }))), 'tl-sum wait');
  assert.equal(state(pageModel(base({ files: {}, levels: [] }))), 'tl-sum quiet');
});

test('ProjectSummary: being read, the card\'s row says so in the line\'s place, once; unreadable, it says since when (S-025 AC6, S-031 AC6, L-0093, L-0195)', () => {
  const r = pageModel(base({ events: null, levels: [], runsActive: null }));
  assert.ok(sumRow(r) === null, 'drawn, and it should not be: sumRow(r)');
  assert.equal((textOf(pageNode(r)).match(/Checking Desk…/g) || []).length, 1);
  const card = find(pageNode(r), byK('tl-map'));
  assert.match(textOf(find(card, cls('tl-mrow'))), /^Checking Desk…/, 'in the row at the card\'s foot');
  assert.ok(find(card, byK('tl-branch-map')) === null, 'no map to grey on a first open');
  // the page's own reads failing while the desk's read finishes: the time the list was last read whole, held
  const kept = '2026-12-10T14:00:00Z';
  for (const now of ['2026-12-10T14:05:00Z', '2026-12-10T14:09:00Z']) {
    const c = pageModel(base({ now, read: { ok: now, failed: kept, failing: true }, keptAt: kept }));
    assert.ok(sumRow(c) !== null, `at ${now}`);
    assert.equal(pagePlaces(c)['project summary'], 'Can’t read since 8:00 am · tap for what to do');
    assert.match(textOf(find(pageNode(c), byK('tl-page-cant'))), /^Can’t read since 8:00 am/, 'the block above the list keeps its own words');
  }
  assert.ok(sumRow(pageModel(base({ cantShow: true }))) === null, 'drawn, and it should not be: sumRow(pageModel(base({ cantShow: true })))');
});

// ---------- BranchMap ----------
test('BranchMap: the current phase\'s events as stations by their numbers, oldest on the left; sprints as lanes; a merge on main', () => {
  const m = pageModel(base());
  const node = pageNode(m);
  const svg = find(node, byK('tl-branch-map'));
  assert.ok(svg, 'the branch map is drawn');
  assert.equal(svg.attrs['aria-label'], 'Branch map of the Build phase');
  const st = all(svg, cls('st'));
  assert.deepEqual(st.map((g) => g.attrs['data-n']), m.events.map((e) => e.number), 'every event of the phase, in time order, keyed by its number');
  const xs = st.map((g) => Number(g.attrs['data-x']));
  assert.deepEqual(xs, xs.map((_, i) => MAP_SIZES.pad + i * MAP_SIZES.dx), '30 apart, 26 from the start');
  const merge = st.find((g) => g.attrs['data-n'] === m.events[2].number);
  assert.match(merge.attrs.class, /\bmain\b/, 'the merge sits on main');
  const ym = Number(merge.attrs['data-y']);
  const onLane = st.filter((g) => !/\bmain\b/.test(g.attrs.class) && Number(g.attrs['data-y']) < ym);
  assert.equal(onLane.length, 5, 'the sprints\' other events sit on their lanes, above main');
  assert.equal(st.filter((g) => Number(g.attrs['data-y']) === ym).length, 2, 'the merge, and the decision no sprint holds, on main\'s line');
  // the two sprints overlap in time (PR #11 begins before PR #10 merged? no: it begins after), so one lane serves both
  const labels = all(svg, cls('lb')).filter((t) => t.attrs['data-lane']);
  assert.deepEqual(labels.map((t) => textOf(t).replace(/^.*?\n/, '')), labels.map((t) => textOf(t)));
  assert.ok(labels.every((t) => /^3\.1\.\d$/.test(textOf(find(t, cls('no'))).trim())), 'each lane is named by its sprint\'s number first');
  assert.ok(labels.some((t) => textOf(t).includes('PR #10')), 'and its code after its name');
  // its states: the failed review red, the stop that waits on you yellow (no Now with nothing on the waiting list)
  assert.match(st[1].attrs.class, /\bbad\b/);
  assert.match(st[6].attrs.class, /\bwait\b/);
  const n2 = pageNode(pageModel(base({ waiting: WAIT(1) })));
  assert.match(all(find(n2, byK('tl-branch-map')), cls('st'))[6].attrs.class, /\bnow\b/, 'with something waiting, the newest waiting station is Now');
  // a folded milestone's records are never named by the map (AC11; S-025 AC5): its stations carry numbers only
  const html = toHtml(node);
  const folded = pageModel(base({ view: { closed: new Set(['3.1']) } }));
  assert.ok(!toHtml(pageNode(folded)).includes(m.events[0].id), 'no record id of a folded row');
  assert.ok(html.includes('aria-label="Branch map of the Build phase"'));
});

test('BranchMap v56: one lane keeps main 64 below it; the filter button\'s corner is clear (the map starts below it)', () => {
  const m = pageModel(base({ events: world().events.slice(0, 2), levels: (() => { const e = world().events.slice(0, 2); const l = []; numberEvents(e, () => PLAN, () => SPRINTS, l); return l; })() }));
  const st = all(find(pageNode(m), byK('tl-branch-map')), cls('st'));
  const ys = st.map((g) => Number(g.attrs['data-y']));
  assert.equal(m.mm.base.ym - ys[0], MAP_SIZES.oneLane);
  assert.ok(Math.min(...ys) - 10.5 >= 30, 'no station reaches into the button\'s 30');
});

test('BranchMap v50: a project with no plan maps main and its recent branches, each lane named by its branch alone', () => {
  const events = [
    ev(1, { links: pr(20) }),
    ev(2, { kind: 'pull request', id: `${REPO}/pull request/20`, source: `https://github.com/${REPO}/pull/20`, title: 'Add the card', state: 'other', state_word: 'open' }),
    ev(3, { kind: 'branch', id: `${REPO}/branch/${encodeURIComponent('build/builder/card')}`, title: 'Card' }),
    ev(4),
    ev(5, { kind: 'merge', id: `${REPO}/merge/5`, links: pr(20) }),
  ];
  numberEvents(events, () => ({}), () => [], []);
  const m = pageModel({ now: NOW, project: REPO, events, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [],
    pullHead: (k) => (k === 20 ? 'build/builder/card' : null) });
  const svg = find(pageNode(m), byK('tl-branch-map'));
  assert.equal(svg.attrs['aria-label'], 'Branch map of main and its recent branches');
  const lanes = all(svg, cls('lb')).filter((t) => t.attrs['data-lane']);
  assert.equal(lanes.length, 1, 'the branch and its pull request share one lane');
  assert.match(textOf(lanes[0]), /^build\/builder\/card #20/);
  const st = all(svg, cls('st'));
  const ym = m.mm.base.ym;
  assert.equal(Number(st[3].attrs['data-y']), ym, 'a commit of no pull request is on main');
  assert.equal(Number(st[4].attrs['data-y']), ym, 'the merge is on main');
  assert.ok(st.slice(0, 3).every((g) => Number(g.attrs['data-y']) < ym));
});

// ---------- MilestoneSelect ----------
test('MilestoneSelect (AC12): the milestone the page opened on is outlined, its chip names it; the cross clears it; the list is not filtered', () => {
  const m = pageModel(base());
  const node = pageNode(m);
  const sel = find(find(node, byK('tl-branch-map')), cls('sel'));
  assert.ok(sel, 'the outline');
  const chip = find(node, cls('tl-mchip'));
  assert.equal(textOf(find(chip, cls('cw'))).trim(), '3.1 M1', 'v56: "2.2 M6 ×", the number and the code');
  assert.equal(chip.attrs.title, '3.1 Build it M1', 'its whole name in its title');
  assert.equal(find(chip, (x) => x.tag === 'button').attrs['data-map-sel'], 'none');
  assert.deepEqual(drawnRows(m).map((r) => r.item), drawnRows(pageModel(base({ view: { map: { sel: null } } }))).map((r) => r.item), 'selecting filters nothing');
  const cleared = pageNode(pageModel(base({ view: { map: { sel: null } } })));
  assert.ok(find(find(cleared, byK('tl-branch-map')), cls('sel')) === null, 'drawn, and it should not be: find(find(cleared, byK(\'tl-branch-map\')), cls(\'sel\'))');
  assert.ok(find(cleared, cls('tl-mchip')) === null, 'drawn, and it should not be: find(cleared, cls(\'tl-mchip\'))');
  // a milestone with no station of the phase drawn has no outline and no chip
  assert.equal(find(pageNode(pageModel(base({ view: { map: { sel: '3.2' } } }))), cls('tl-mchip')), null);
});

// ---------- MapFilter, BranchToggle ----------
test('MapFilter: six cuts with their counts (Research among them, round 2); a cut hides the rows it leaves out, each heading says how many, the map fades them', () => {
  const m = pageModel(base({ view: { open: 'all' } }));
  const panel = find(pageNode(m), cls('tl-fpanel'));
  const chips = all(panel, (x) => x.attrs && x.attrs['data-map-cut']);
  assert.deepEqual(chips.map((c) => c.attrs['data-map-cut']), DRAWN_CUTS.map(([id]) => id));
  assert.deepEqual(chips.map((c) => textOf(c)), ['Everything', 'Your decisions 2', 'Big moments 3', 'Reviews and checks 2', 'Research 0', 'Only what was merged 1']);
  const r = pageModel(base({ view: { open: 'all', map: { cut: 'review' } } }));
  const rows = drawnRows(r).filter((x) => x.item === 'event').map((x) => x.kind);
  assert.deepEqual(rows, ['review', 'check']);
  const nd = pageNode(r);
  const hid = all(nd, cls('tl-hid')).map((x) => textOf(x));
  assert.deepEqual(hid, ['1 hidden', '2 hidden', '2 hidden'], 'said once, on the nearest heading that holds them');
  assert.equal(textOf(find(nd, cls('tl-fbtn'))).trim(), 'Reviews and checks');
  assert.ok(find(nd, (x) => x.attrs && x.attrs['data-map-clear']), 'the cross that clears it');
  const out = all(find(nd, byK('tl-branch-map')), cls('st')).filter((g) => /\bout\b/.test(g.attrs.class));
  assert.equal(out.length, 5, 'what is left out goes faint on the map');
  // nothing open matches: one line says so
  const none = pageNode(pageModel(base({ view: { map: { cut: 'review', off: new Set(['main', '3.1.1', '3.1.2']) } } })));
  assert.match(textOf(find(none, byK('tl-map-empty'))), /^Nothing open matches “Reviews and checks · 3 branches hidden”\./);
  assert.equal(cutOf('main', ev(1), true), true);
  assert.equal(cutOf('you', { ...ev(1), kind: 'session start' }), false);
});

test('BranchToggle: a branch switched off hides its rows and strikes its name; the button says what is hidden; Show all', () => {
  const m = pageModel(base({ view: { open: 'all' } }));
  const key = m.mm.base.lanes[0].key;
  const r = pageModel(base({ view: { open: 'all', map: { off: new Set([key]) } } }));
  const nd = pageNode(r);
  const evs = drawnRows(r).filter((x) => x.item === 'event').map((x) => x.number);
  assert.deepEqual(evs, ['3.1.1.3', '3.1.2.1', '3.1.2.2', '3.1.2.3', '3.1.3'], 'its rows leave the list; its merge stays, on main');
  assert.equal(textOf(find(nd, cls('tl-fbtn'))).trim(), '1 branch hidden');
  assert.match(find(find(nd, byK('tl-branch-map')), (x) => x.attrs && x.attrs['data-lane'] === key).attrs.class, /\boff\b/);
  const sw = find(nd, (x) => x.attrs && x.attrs['data-map-lane'] === key);
  assert.equal(sw.attrs['aria-checked'], 'false');
  assert.equal(sw.attrs.role, 'switch');
  assert.ok(find(nd, (x) => x.attrs && x.attrs['data-map-lanes'] === 'all'), 'Show all');
  const both = pageNode(pageModel(base({ view: { open: 'all', map: { cut: 'turn', off: new Set([key, 'main']) } } })));
  assert.equal(textOf(find(both, cls('tl-fbtn'))).trim(), 'Big moments · 2 branches hidden');
});

test('MapFold: folded, the card is one line: the row at the pointer\'s number, the phase, a square per milestone; the handle opens it', () => {
  const m = pageModel(base({ event: world().events[6].id, view: { map: { folded: true } } }));
  const card = find(pageNode(m), byK('tl-map'));
  assert.match(card.attrs.class, /\bfolded\b/);
  assert.ok(find(card, byK('tl-branch-map')) === null, 'drawn, and it should not be: find(card, byK(\'tl-branch-map\'))');
  const line = find(card, cls('tl-mfold'));
  assert.equal(textOf(find(line, byK('tl-map-at'))), m.events[6].number);
  assert.match(textOf(line), /· Build$/);
  assert.deepEqual(all(line, (x) => x.tag === 'i').map((x) => x.attrs.class), ['wait', 'plan']);
  const h = find(card, (x) => x.attrs && x.attrs['data-map-fold']);
  assert.equal(h.attrs['aria-expanded'], 'false');
  assert.equal(h.attrs['aria-label'], 'Show or hide the map');
});

// ---------- the DOM path ----------
test('DOM: a cut picked redraws the list; a tap outside and Escape close the panel; a branch switch, the fold handle, the chip\'s cross', async () => {
  const dom = installDom(addressOf(place('project', { project: REPO })));
  const errors = [];
  const ce = console.error;
  console.error = (...a) => errors.push(a.map(String).join(' '));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?map=${Date.now()}`);
    const w = world();
    const data = { projects: [REPO], pages: { [REPO]: { events: w.events, levels: w.levels, files: PLAN, sessions: [], runsActive: [], pullHead: (k) => pulls.get(k) || null } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    const tl = createTimeline(null, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, data).node);
    const q = (s) => dom.document.querySelector(s);
    const events = () => dom.document.querySelectorAll('.tl-list [data-event]').length;
    const before = events();
    assert.ok(before > 2);
    // open the panel (its summary), pick "Reviews and checks": the list redraws with its two rows, the panel closed
    const panel = q('details[data-map-panel]');
    panel.open = true;
    dom.window.dispatch('toggle', { target: panel });
    q('[data-map-cut="review"]').click();
    // only what the cut keeps: the check in the open sprint (the review sits in sprint 3.1.1, folded as the page opened)
    assert.deepEqual(dom.document.querySelectorAll('.tl-list [data-event]').map((x) => x.getAttribute('data-event')), [`${REPO}/check/5`], 'only what the cut keeps');
    assert.equal(q('details[data-map-panel]').open, false, 'picking one closes the panel');
    assert.match(q('summary.tl-fbtn').textContent, /Reviews and checks/);
    // Escape closes an open panel
    const p2 = q('details[data-map-panel]');
    p2.open = true;
    dom.window.dispatch('toggle', { target: p2 });
    dom.document.dispatch('keydown', { key: 'Escape' });
    assert.equal(p2.open, false, 'Escape closes it');
    // a tap outside closes it
    p2.open = true;
    q('.tl-list').click();
    assert.equal(p2.open, false, 'a tap outside closes it');
    // the cross clears the cut: every row back
    q('[data-map-clear]').click();
    assert.equal(events(), before, 'the cross brings the whole list back');
    // a branch switched off (sprint 3.1.2's, open as the page opened): its rows leave the list, the panel stays open to switch more
    const sw = q('[data-map-lane="3.1.2"]');
    sw.click();
    assert.ok(events() < before);
    assert.equal(q('details[data-map-panel]').open, true, 'the panel stays open');
    q('[data-map-lanes="all"]').click();
    assert.equal(events(), before, 'Show all');
    // the chip's cross clears the selection; the fold handle folds the card and opens it again
    assert.ok(q('rect.sel'));
    q('[data-map-sel]').click();
    assert.ok(q('rect.sel') === null, 'drawn, and it should not be: q(\'rect.sel\')');
    assert.ok(q('.tl-mchip') === null, 'drawn, and it should not be: q(\'.tl-mchip\')');
    q('[data-map-fold]').click();
    assert.ok(q('section.tl-mc.folded'), 'folded');
    assert.ok(q('svg.tl-bm') === null, 'drawn, and it should not be: q(\'svg.tl-bm\')');
    q('[data-map-fold]').click();
    assert.ok(q('svg.tl-bm'), 'open again');
    assert.deepEqual(errors, [], 'no drawing failed');
  } finally {
    console.error = ce;
    dom.restore();
  }
});

test('DOM: a milestone opened in the list is the selected one; folding it clears the outline; a redraw selects nothing by itself', async () => {
  const dom = installDom(addressOf(place('project', { project: REPO })));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?sel=${Date.now()}`);
    const w = world();
    const data = { projects: [REPO], pages: { [REPO]: { events: w.events, levels: w.levels, files: PLAN, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    const tl = createTimeline(null, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, data).node);
    const q = (s) => dom.document.querySelector(s);
    const toggle = (d) => { dom.window.dispatch('toggle', { target: d }); dom.document.dispatch('toggle', { target: d }); };
    assert.match(q('.tl-mchip').textContent, /^3\.1 /, 'the page opens on 3.1, the milestone in progress');
    // a redraw of 3.1 as it is selects nothing new
    toggle(q('details[data-fold="acme/Desk 3.1"]'));
    assert.match(q('.tl-mchip').textContent, /^3\.1 /);
    // folding the selected one clears it
    const f = q('details[data-fold="acme/Desk 3.1"]');
    f.open = false;
    toggle(f);
    assert.ok(q('.tl-mchip') === null, 'folded: the selection is cleared (MilestoneSelect v34)');
    // opening it again selects it again
    const g = q('details[data-fold="acme/Desk 3.1"]');
    g.open = true;
    toggle(g);
    assert.match(q('.tl-mchip').textContent, /^3\.1 /);
  } finally {
    dom.restore();
  }
});

// ---------- the stylesheet ----------
const CSS = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const MAP_CSS = CSS.slice(CSS.indexOf('/* Piece 11: the map card'));
const blocks = [...CSS.matchAll(/html\.tl-page, \.tl \{([^}]*)\}/g)].map((m) => m[1]);
const tok = (b) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6,8})/g)].map((m) => [m[1], m[2]]));
const LIGHT = tok(blocks[0]);
const DARK = { ...LIGHT, ...tok(blocks[1]) };
const rgb = (h) => [1, 3, 5, 7].map((i) => (h.length > i ? parseInt(h.slice(i, i + 2), 16) : 255));
const over = (fg, bg) => { const a = fg[3] / 255; return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(255); };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
function ratio(T, text, ...grounds) {
  let bg = rgb(T[grounds[0]]);
  for (const g of grounds.slice(1)) bg = over(rgb(T[g]), bg);
  const [x, y] = [lum(over(rgb(T[text]), bg)), lum(bg)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

test('Stylesheet: the map card uses tokens only, and every word on the card, its panel and its chip is 4.5:1 or better, light and dark', () => {
  assert.doesNotMatch(MAP_CSS, /#[0-9a-f]{3,8}\b|rgba?\(/i, 'no literal colour');
  // the card sits on the band's solid ground; the panel on its own popover surface over the card or the list
  const pairs = [
    ['text-1', 'ground', 'map-card'], ['map-card-word', 'ground', 'map-card'], ['text-2', 'ground', 'map-card'] /* the chip's code */, ['text-1', 'ground', 'map-card', 'accent-tint'],
    ['accent-text', 'ground', 'map-card', 'accent-tint'], ['text-1', 'surface', 'surface-popover'], ['text-2', 'ground', 'surface-popover'],
    ['text-1', 'ground', 'surface-popover', 'fill'], ['text-2-on-field', 'ground', 'surface-popover', 'fill'], ['accent-text', 'ground', 'surface-popover', 'accent-tint'],
    ['accent-text', 'ground', 'surface-popover'], ['accent-text', 'surface'], ['text-2', 'surface'], ['text-2', 'ground'],
  ];
  for (const T of [LIGHT, DARK]) for (const p of pairs) assert.ok(ratio(T, ...p) >= 4.5, `${p.join(' on ')}: ${ratio(T, ...p).toFixed(2)}`);
  // the words drawn on the glass take map-card-word or text-1 (MapCard), never a lighter grey
  for (const sel of ['.tl-bm .lb { font', '.tl-mfold {', '.tl-bm .fl { font']) assert.match(MAP_CSS.slice(MAP_CSS.indexOf(sel)).split('\n')[0], /map-card-word|text-1/, sel);
});

test('Stylesheet: every control of the card is 44 by 44 to tap: the fold handle, the chip\'s cross, the cuts, the switches; the filter button by its hit area', () => {
  const rule = (sel) => { const i = MAP_CSS.indexOf(`${sel} {`); assert.ok(i >= 0, sel); return MAP_CSS.slice(i, MAP_CSS.indexOf('}', i)); };
  assert.match(rule('html.tl-page .tl .tl-mhd'), /width: var\(--size-hit\); height: var\(--size-hit\)/);
  assert.match(rule('html.tl-page .tl .tl-mchip button'), /width: var\(--size-hit\); height: var\(--size-hit\)/);
  assert.match(rule('html.tl-page .tl .tl-fpanel .chips button'), /min-height: var\(--size-hit\)/);
  assert.match(rule('html.tl-page .tl .tl-br .sw'), /height: var\(--size-hit\)/);
  assert.match(rule('html.tl-page .tl .tl-br h4 .all'), /min-height: var\(--size-hit\)/);
  // the filter's button and its cross are 44 themselves, what is drawn of them 30 (S-031 AC4)
  assert.match(rule('.tl-fbtn'), /min-width: 44px; min-height: 44px/);
  assert.match(rule('html.tl-page .tl .tl-fx'), /width: 44px; height: 44px/);
});
