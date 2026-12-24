// S-030: each pull request of a phase on a lane of its own, and each merge into another branch on the lane of the one that
// carried it to main. The drawn page is the locked checks'; here are the rules and their awkward cases.
// join-test: S-030/J1
// join-test: S-030/J2
import test from 'node:test';
import assert from 'node:assert/strict';
import { NR, mapCardNode, pageModel } from '../../src/lib/tl-page.js';
import { carriersOf } from '../../src/lib/pullcommits.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { readGithubEvents } from '../../src/lib/events.js';
import fs from 'node:fs';
import { centreY, cutCounts, keepCentre, mapNode, placeLabels } from '../../src/lib/tl-map.js';
import { toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { centreY as centreOnPage, keepCentre as keepOnPage } from '../../src/public/lib/tl-map.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const BASE = `https://github.com/${REPO}`;
const NOW = '2026-12-10T18:00:00Z';
const at = (k) => new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z');
const sha = (k) => String(k).padStart(40, '0');
const pull = (...ks) => ks.map((k) => `${BASE}/pull/${k}`);
const commit = (k) => `${BASE}/commit/${sha(k)}`;
const ev = (k, kind, over = {}) => ({ id: `${REPO}/${kind}/${sha(k)}`, project: REPO, kind, kind_name: null, title: `${kind} ${k}`, plain_title: NR, outcome: NR, state: 'done', state_word: 'Done',
  who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at(k), recorded_at: at(k), offset_known: true, piece: NR, milestones: ['M1'], session: NR, number: null,
  source: commit(k), links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const opened = (k, n, over = {}) => ev(k, 'pull request', { id: `${REPO}/pull request/${n}`, source: pull(n)[0], title: `Title of ${n}`, state_word: 'Merged', ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build · sprints: PR #10\n- Ship it (M2) · done when it ships · phase: Launch\n\n## 4. Next\n' };
const SPRINTS = [{ code: 'PR #10', milestone: 'M1', pull: '10', holds: (e) => e.links.includes(pull(10)[0]) || e.source === pull(10)[0] }];
function modelOf(events, over = {}) {
  const levels = [];
  numberEvents(events, () => PLAN, () => SPRINTS, levels);
  const input = { now: NOW, project: REPO, events, levels, files: PLAN, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], view: { open: 'all' }, ...over };
  return Object.assign(pageModel(input), { input });
}
const mapOf = (m, phase) => (m.mm.base.all || [m.mm.base]).find((b) => b.phaseNumber === phase);
/** Where a phase's map puts each event: its lane's pull request ("main" for main's line), by the event's title. */
const placesOf = (b) => Object.fromEntries(b.stations.map((s) => {
  const l = b.lanes.find((x) => x.key === s.lane);
  return [s.e.title, s.y === b.ym ? 'main' : l && s.y === l.y ? l.pull ?? l.key : 'nowhere'];
}));

test('J1: a mark stands on the lane of the one pull request its record names, or a commit of; what names none or two, on main', () => {
  const m = modelOf([
    ev(1, 'commit', { links: pull(20) }), ev(2, 'commit', { links: pull(21) }), opened(3, 20), opened(4, 21),
    ev(5, 'review', { source: `${BASE}/blob/${sha(90)}/reviews/20/reviewer.md`, links: pull(20) }),
    ev(6, 'other', { title: 'a spec', source: `${BASE}/blob/${sha(1)}/specs/S-001.md`, links: [commit(1)] }),
    ev(7, 'research', { title: 'names two', links: pull(20, 21) }),
    ev(8, 'research', { title: 'names a commit of each', links: [commit(1), commit(2)] }),
    ev(9, 'decision', { title: 'names none', source: `${BASE}/blob/${sha(90)}/docs/LEDGER.md` }),
    ev(10, 'commit', { title: 'in no pull request' }),
    ev(11, 'research', { title: 'another repository\'s', links: ['https://github.com/acme/Other/pull/20'] }),
    ev(12, 'merge', { title: 'merge of 20', links: pull(20), supported_by: [commit(12)] }),
    ev(13, 'deploy', { title: 'deploys the merge', source: `${BASE}/deployments/production`, links: [commit(12)] }),
    ev(14, 'check', { title: 'checks the merge', source: `${BASE}/actions/runs/1`, links: [commit(12)] }),
    ev(15, 'check', { title: 'checks a commit', source: `${BASE}/actions/runs/2`, links: [commit(2)] }),
    ev(16, 'review', { title: 'filed after the merge', source: `${BASE}/blob/${sha(90)}/reviews/20/critic.md`, links: pull(20) }),
  ]);
  const b = mapOf(m, 3);
  assert.deepEqual(placesOf(b), { 'commit 1': 20, 'commit 2': 21, 'Title of 20': 20, 'Title of 21': 21, 'review 5': 20, 'a spec': 20, 'names two': 'main', 'names a commit of each': 'main', 'names none': 'main',
    'in no pull request': 'main', 'another repository\'s': 'main', 'merge of 20': 'main', 'deploys the merge': 'main', 'checks the merge': 'main', 'checks a commit': 21, 'filed after the merge': 20 });
  assert.deepEqual(b.lanes.map((l) => [l.pull, l.x0, l.x1]), [[20, b.stations[0].x, b.stations[15].x], [21, b.stations[1].x, b.stations[14].x]], 'from the first mark to the last');
});

test('J1: a sprint the plan names is its pull request\'s one lane, with its number; the same pull request in another phase has a lane there', () => {
  const m = modelOf([ev(1, 'commit', { links: pull(10) }), opened(2, 10), ev(3, 'merge', { links: pull(10) }), ev(4, 'commit', { links: pull(22) }), opened(5, 22, { milestones: ['M2'] }), ev(6, 'merge', { links: pull(22), milestones: ['M2'] })]);
  const [build, launch] = [mapOf(m, 3), mapOf(m, 4)];
  assert.deepEqual(build.lanes.map((l) => [l.label, l.pull, l.title]), [['3.1.1', 10, 'Title of 10'], [null, 22, 'Title of 22']]);
  assert.deepEqual(launch.lanes.map((l) => [l.pull, l.ss.length]), [[22, 2]]);
  assert.deepEqual([build.h, build.ym], [launch.h, launch.ym], 'one height');
});

test('J1: with its merge alone in the phase, a pull request has a lane that comes down to it; its name is its merge\'s where no row of its own is here', () => {
  const m = modelOf([ev(1, 'commit'), ev(2, 'merge', { title: 'Squashed', links: pull(23) })]);
  const [l] = mapOf(m, 3).lanes;
  assert.deepEqual([l.pull, l.title, l.code, l.word], [23, 'Squashed', '#23', null]);
  assert.ok(l.x0 < l.x1 && l.x1 < l.ss[0].x, 'a line before its curve');
  // and as the first mark of the map, still inside its frame
  const first = mapOf(modelOf([ev(1, 'merge', { links: pull(23) })]), 3).lanes[0];
  assert.ok(first.x0 >= 10 && first.x1 >= first.x0);
});

test('AC3: a lane\'s name is the title cut to 22 letters, the number, and GitHub\'s word for one not merged; the whole title for a screen reader', () => {
  const m = modelOf([opened(1, 30, { title: 'The job that makes Service-Desk lists', state: 'other', state_word: 'open' }), opened(2, 31, { state: 'other', state_word: 'closed' }), opened(3, 32, { state: 'other', state_word: NR })]);
  const html = toHtml(mapNode(m, m.mm, cutCounts(m.mm, m.lpRows)));
  assert.match(html, /<title>The job that makes Service-Desk lists #30 open<\/title>The job that makes Se…<tspan class="cd"> #30<\/tspan><tspan class="cd w"> open<\/tspan>/);
  assert.match(html, /Title of 31<tspan class="cd"> #31<\/tspan><tspan class="cd w"> closed<\/tspan>/);
  const drafts = toHtml(mapNode(...((d) => [d, d.mm, cutCounts(d.mm, d.lpRows)])(pageModel({ ...m.input, drafts: [30, 31] }))));
  assert.match(drafts, /#30<\/tspan><tspan class="cd w"> draft<\/tspan>/, 'an open one GitHub calls a draft');
  assert.match(drafts, /#31<\/tspan><tspan class="cd w"> closed<\/tspan>/, 'and no other');
  assert.match(html, /Title of 32<tspan class="cd"> #32<\/tspan><\/text>/, 'a state no record gives is not made up');
});

// main: root - A(merge of 40, by its message) - B(merge of 41) - D(a merge by hand) - E(a squash)
const C = (k, parents, message = `commit ${k}`) => ({ sha: sha(k), parents: parents.map((p) => ({ sha: sha(p) })), commit: { message } });
const LINE = [C(1, []), C(2, [1]), C(3, [2]), C(4, [2, 3], 'Merge branch build/builder/x'), C(5, [1, 4], 'Merge pull request #40 from acme/work\n\nWork'),
  C(6, [4]), C(7, [6, 5], 'Merge branch main into work'), C(8, [5, 7], 'Work, again'), C(9, [8]), C(10, [9]), C(11, [9, 10], 'Merge branch build/builder/y'), C(12, [8, 11], 'Merge branch by-hand'), C(13, [12], 'Squashed (#42)')];
test('J2: main\'s commits say which pull request carried a merge to main: the first to bring it; none by a hand\'s merge; nothing while they don\'t reach the first commit', () => {
  const by = (cs, numberOf) => Object.fromEntries([...carriersOf(cs, sha(13), numberOf).of].map(([k, v]) => [Number(k), v]));
  const known = (k) => (k === sha(8) ? 41 : null);
  assert.deepEqual(by(LINE, known), { 4: 40, 7: 41 }, 'the merge both brought is the first one\'s; the hand\'s merge and what it brought are no pull request\'s');
  assert.deepEqual(by(LINE), { 4: 40 }, 'a merge no pull request is known for says nothing');
  assert.equal(carriersOf(LINE, sha(13)).whole, true);
  const short = carriersOf(LINE.slice(1), sha(13), known);
  assert.deepEqual([short.of.size, short.whole], [0, false]);
  assert.deepEqual([carriersOf([], sha(13)).of.size, carriersOf([], sha(13)).whole], [0, false]);
});

const inner = [ev(1, 'commit', { links: pull(20) }), ev(2, 'merge', { title: 'inner' }), ev(3, 'merge', { title: 'inner, of none' }), ev(4, 'merge', { title: 'merge of 20', links: pull(20) }), ev(5, 'merge', { title: 'inner, of 24', links: pull(25) })];
const OFF = [2, 3, 5].map((k) => `${REPO}/merge/${sha(k)}`);
test('J2: an inner merge stands on main until it is known who carried it, then on that lane; the cuts keep the same rows and counts before and after', () => {
  const a = modelOf(inner, { offMain: OFF, view: { open: 'all', map: { cut: 'main' } } });
  const b = pageModel({ ...a.input, carriers: new Map([[sha(2), 20], [sha(5), 24]]) });
  assert.deepEqual(placesOf(mapOf(a, 3)), { 'commit 1': 20, inner: 'main', 'inner, of none': 'main', 'merge of 20': 'main', 'inner, of 24': 'main' });
  assert.ok(!mapOf(a, 3).lanes.some((l) => l.pull === 25), 'one merged into another branch never comes down to main');
  assert.deepEqual(placesOf(mapOf(b, 3)), { 'commit 1': 20, inner: 20, 'inner, of none': 'main', 'merge of 20': 'main', 'inner, of 24': 24 });
  assert.notEqual(a.mm.base, b.mm.base, 'drawn again');
  assert.deepEqual(cutCounts(b.mm, b.lpRows), cutCounts(a.mm, a.lpRows));
  const kept = (m) => m.events.filter((e) => m.mm.keep(e)).map((e) => e.title);
  assert.deepEqual(kept(b), kept(a));
  assert.equal(kept(b).length, 4);
  // the same answer from another reading of the commits draws nothing again
  assert.equal(pageModel({ ...a.input, carriers: new Map([[sha(5), 24], [sha(2), 20]]) }).mm.base, b.mm.base);
});

test('J2: the move that needs one more row makes every phase\'s map 40 taller', () => {
  const evs = [ev(1, 'commit', { links: pull(20) }), ev(2, 'commit', { links: pull(21) }), ev(3, 'merge', { title: 'inner' }), ev(4, 'merge', { links: pull(20) }), ev(5, 'merge', { links: pull(21) }), ev(6, 'commit', { links: pull(26), milestones: ['M2'] })];
  const a = modelOf(evs, { offMain: [`${REPO}/merge/${sha(3)}`] });
  const b = pageModel({ ...a.input, carriers: new Map([[sha(3), 27]]) });
  assert.deepEqual([3, 4].map((p) => mapOf(b, p).h - mapOf(a, p).h), [40, 40]);
});

test('AC5: Main, then every branch newest first, those off the screen hidden until "List all"; one switched off is always listed, another phase\'s too', () => {
  const evs = [ev(1, 'commit', { links: pull(20) }), ev(2, 'commit', { links: pull(21) }), ev(3, 'commit', { links: pull(22) }), opened(4, 28, { milestones: NR }), opened(5, 29, { milestones: NR }), ev(6, 'commit', { links: pull(26), milestones: ['M2'] })];
  const switches = (map) => {
    const m = modelOf(evs, { view: { open: 'all', map: { look: 3, ...map } } });
    const html = toHtml(mapNode(m, m.mm, cutCounts(m.mm, m.lpRows)));
    return { list: [...html.matchAll(/<li([^>]*)>.*?data-map-lane="([^"]+)"/g)].map((x) => `${x[2]}${/ hidden/.test(x[1]) ? ' hidden' : ''}`), more: /<button(?![^>]* hidden)[^>]*>List all (\d+) branches/.exec(html), note: /2 more pull requests belong to no milestone\. Their rows are in the list\./.test(html) };
  };
  const a = switches({});
  assert.deepEqual(a.list, ['main', 'pr:22 hidden', 'pr:21 hidden', 'pr:20 hidden']);
  assert.equal(a.more[1], '3');
  assert.ok(a.note);
  assert.deepEqual(switches({ off: new Set(['pr:20', 'pr:26']) }).list, ['main', 'pr:22 hidden', 'pr:21 hidden', 'pr:20', 'pr:26']);
  const all = switches({ listed: true });
  assert.deepEqual([all.list, all.more], [['main', 'pr:22', 'pr:21', 'pr:20'], null]);
});

test('AC5: a switch hides its lane\'s rows and marks alone; Main\'s what sits on main\'s line', () => {
  const evs = inner.concat(ev(6, 'commit', { links: pull(21) }));
  const kept = (off) => { const m = modelOf(evs, { offMain: OFF, carriers: new Map([[sha(2), 20]]), view: { open: 'all', map: { off: new Set(off) } } }); return m.events.filter((e) => m.mm.keep(e)).map((e) => e.title).sort(); };
  assert.deepEqual(kept(['pr:20']), ['commit 6', 'inner, of 24', 'inner, of none', 'merge of 20']);
  assert.deepEqual(kept(['main']), ['commit 1', 'commit 6', 'inner']);
});

test('AC4: the pointer\'s line is the middle of the list\'s window, or where it is kept while that is inside it', () => {
  const at = (sel) => ({ '.tl-band': { bottom: 400 }, '.tl-tabbar': { top: 700 } })[sel];
  const doc = { querySelector: (sel) => (at(sel) ? { getBoundingClientRect: () => at(sel) } : null) };
  const y = () => centreY({ innerHeight: 800 }, doc);
  try {
    assert.equal(y(), 550);
    keepCentre(530);
    assert.equal(y(), 530, 'the map grew by a row under it: the pointer stays');
    keepCentre(390);
    assert.equal(y(), 550, 'a line the card now covers is no place for it');
    keepCentre(null);
    assert.equal(y(), 550);
  } finally { keepCentre(null); }
});

test('J1: a deployment or check that names the merge of a sprint the plan names is on main\'s line, as main\'s own; a check of the sprint\'s commit on its lane', () => {
  const events = [
    ev(1, 'commit', { links: pull(10) }), opened(2, 10), ev(3, 'merge', { links: pull(10), supported_by: [commit(3)] }),
    ev(4, 'deploy', { title: 'deploys the merge', source: `${BASE}/deployments/production`, links: [commit(3)] }),
    ev(5, 'check', { title: 'checks the merge', source: `${BASE}/actions/runs/1`, links: [commit(3)] }),
    ev(6, 'check', { title: 'checks a commit', source: `${BASE}/actions/runs/2`, links: [commit(1)] }),
  ];
  const levels = [];
  // the plan's sprint holds its merge's deployment and check too, as the desk's own sprints do
  const sprints = [{ ...SPRINTS[0], holds: () => true }];
  numberEvents(events, () => PLAN, () => sprints, levels);
  assert.ok(events.every((e) => /^3\.1\.1\./.test(e.number)), `all in sprint 3.1.1: ${events.map((e) => e.number)}`);
  const m = pageModel({ now: NOW, project: REPO, events, levels, files: PLAN, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], view: { open: 'all' } });
  assert.deepEqual(placesOf(mapOf(m, 3)), { 'commit 1': 10, 'Title of 10': 10, 'merge 3': 'main', 'deploys the merge': 'main', 'checks the merge': 'main', 'checks a commit': 10 });
});

test('J1: a commit status, whose address is the commit\'s with its own part after it, is on the lane of that commit\'s pull request; one on a merge on main', () => {
  const status = (k, of, title) => ev(k, 'check', { id: `${REPO}/check/status-${k}`, title, source: `${commit(of)}#status-9${k}` });
  const m = modelOf([ev(1, 'commit', { links: pull(20) }), opened(2, 20), ev(3, 'merge', { links: pull(20) }), status(4, 1, 'on its commit'), status(5, 3, 'on its merge'), status(6, 77, 'on a commit of none')]);
  assert.deepEqual(placesOf(mapOf(m, 3)), { 'commit 1': 20, 'Title of 20': 20, 'merge 3': 'main', 'on its commit': 20, 'on its merge': 'main', 'on a commit of none': 'main' });
});

test('AC1: made-up deployments, commit statuses and runs, read as the desk reads GitHub\'s own, stand on main\'s line where they are of main, a pull request\'s merge too; one of its own commit on its lane', () => {
  // no locked check can show this: today's timeline draws neither a deployment nor a commit status
  const by = (k, parents, message) => ({ sha: sha(k), parents: parents.map((x) => ({ sha: sha(x) })), commit: { message, author: { name: 'builder', date: at(k) }, committer: { name: 'builder', date: at(k) } } });
  const work = by(1, [90], 'Work of 20\n\nAgent-Session: session_1');
  const merge = by(2, [90, 1], 'Merge pull request #20 from acme/work\n\nAgent-Session: session_1');
  const direct = by(3, [2], 'Straight to main');
  const status = (id, k, context) => [sha(k), [{ id, state: 'success', context, created_at: at(id), updated_at: at(id), target_url: 'https://ci.example/run' }]];
  const run = (id, k, name) => ({ id, name, path: '.github/workflows/check.yml', status: 'completed', conclusion: 'success', head_sha: sha(k), run_started_at: at(id), updated_at: at(id) });
  const events = readGithubEvents({ now: NOW, projects: [{ project: REPO, commits: [direct, merge],
    pulls: [{ number: 20, title: 'Title of 20', state: 'closed', body: 'Milestone: M1', created_at: at(1), updated_at: at(2), merged_at: at(2), merge_commit_sha: sha(2), head: { ref: 'work', sha: sha(1) }, base: { ref: 'main' }, user: { login: 'x' } }],
    pull_commits: { 20: [work] },
    deployments: [[10, 2, 'deploys the merge'], [11, 3, 'deploys the commit after it'], [12, 1, 'deploys its own commit']].map(([id, k, description]) => ({ id, sha: sha(k), environment: 'production', description, created_at: at(id), updated_at: at(id) })),
    deployment_statuses: { 10: [{ id: 1, state: 'success', created_at: at(10), target_url: `${BASE}/actions/runs/77/job/1` }] },
    statuses: Object.fromEntries([status(13, 2, 'status of the merge'), status(14, 3, 'status of the commit after it'), status(15, 1, 'status of its own commit')]),
    runs: [run(16, 2, 'checks the merge'), run(17, 1, 'checks its own commit')] }] }).map((e) => ({ ...e, milestones: ['M1'] }));
  const kinds = (k) => events.filter((e) => e.kind === k).length;
  assert.deepEqual([kinds('deploy'), kinds('check'), kinds('merge')], [3, 5, 1], 'the setting');
  const b = mapOf(modelOf(events), 3);
  const places = placesOf(b);
  for (const t of ['deploys the merge', 'deploys the commit after it', 'status of the merge', 'status of the commit after it', 'checks the merge']) assert.equal(places[t], 'main', t);
  for (const t of ['deploys its own commit', 'status of its own commit', 'checks its own commit']) assert.equal(places[t], 20, t);
  assert.deepEqual(b.lanes.map((l) => l.pull), [20], 'and none of them makes a lane');
});

test('AC5: a branch alone on the map has its switch shown, with no "List all" to press', () => {
  const m = modelOf([ev(1, 'commit', { links: pull(20) }), opened(2, 20)]);
  const html = toHtml(mapNode(m, m.mm, cutCounts(m.mm, m.lpRows)));
  assert.deepEqual([...html.matchAll(/<li([^>]*)>.*?data-map-lane="([^"]+)"/g)].map((x) => [x[2], / hidden/.test(x[1])]), [['main', false], ['pr:20', false]]);
  assert.doesNotMatch(html, /List all/);
});

/** Service-Desk's page live over a stand-in DOM, with `events`. */
async function live(events, fn) {
  const dom = installDom(addressOf(place('project', { project: REPO })));
  const seen = [];
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');
  globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; seen.push(cb); } observe() {} disconnect() {} };
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?s030=${Math.random()}`);
    const { input } = modelOf(events);
    const data = { projects: [REPO], pages: { [REPO]: { events: input.events, levels: input.levels, files: PLAN, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: BASE, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    const tl = createTimeline(null, { fresh: true });
    dom.document.documentElement.scrollHeight = 1e6;
    dom.document.body.append(tl.view(dom.location.hash, data).node);
    tl.restorePlace(dom.location.hash);
    await fn({ dom, q: (s) => dom.document.querySelector(s), qa: (s) => dom.document.querySelectorAll(s), sized: () => { for (const cb of seen) cb(); }, sync: () => new Promise((k) => setTimeout(k, 40)) });
  } finally {
    keepOnPage(null);
    if (saved) Object.defineProperty(globalThis, 'ResizeObserver', saved); else delete globalThis.ResizeObserver;
    dom.restore();
  }
}
const THREE = () => [ev(1, 'commit', { links: pull(20) }), ev(2, 'commit', { links: pull(21) }), ev(3, 'commit', { links: pull(22) })];

test('AC5: once the panel closes, by any way, it opens again with the short list, and "List all" works again', async () => {
  const ways = [
    ['its own button', ({ dom, q }) => { const d = q('details[data-map-panel]'); d.open = false; dom.window.dispatch('toggle', { target: d }); }],
    ['a tap outside', ({ q }) => q('.tl-list').click()],
    ['Escape', ({ dom }) => dom.document.dispatch('keydown', { key: 'Escape' })],
    ['a cut', ({ q }) => q('[data-map-cut="all"]').click()],
  ];
  for (const [what, close] of ways) {
    await live(THREE(), async (w) => {
      const { dom, q, qa } = w;
      const open = () => { const d = q('details[data-map-panel]'); d.open = true; dom.window.dispatch('toggle', { target: d }); };
      const left = () => qa('.tl-br li[data-a]').filter((x) => x.hidden).length;
      open();
      assert.equal(left(), 3, `${what}: as drawn, before the page shows those on the screen`);
      q('[data-map-list]').click();
      assert.deepEqual([left(), q('[data-map-list]').hidden], [0, true], `${what}: every branch listed`);
      q('[data-map-lane="pr:20"]').click();
      assert.equal(left(), 0, `${what}: a switch leaves the panel open and the list whole`);
      q('[data-map-lane="pr:20"]').click();
      close(w);
      assert.equal(q('details[data-map-panel]').open, false, what);
      open();
      assert.deepEqual([left(), q('[data-map-list]').hidden], [3, false], `${what}: the short list again`);
      q('[data-map-lanes]').click();
      assert.equal(left(), 3, `${what}: and short still once the page is drawn again`);
      q('[data-map-list]').click();
      assert.deepEqual([left(), q('[data-map-list]').hidden], [0, true], `${what}: "List all" again`);
    });
  }
});

test('AC4: the window\'s size changes just after a drawing: the pointer goes to the new middle and stays there as the page settles', async () => {
  await live(THREE(), async ({ dom, sized }) => {
    dom.document.dispatch('pointerdown', { target: dom.document.body });
    dom.window.scrollY += 40; // the owner reads on
    dom.window.dispatch('scroll');
    const middle = () => centreOnPage(dom.window, dom.document);
    const before = middle();
    dom.window.innerHeight = 500;
    dom.window.dispatch('resize');
    assert.notEqual(middle(), before, 'the new middle is another line');
    sized();
    const now = middle();
    keepOnPage(null);
    assert.equal(now, middle(), 'not put back at the line it had in the old window');
  });
});

test('S-031 AC6: the greyed map is the same map, its lanes and its filter with its counts', () => {
  const events = [ev(1, 'commit', { links: pull(20) }), opened(2, 20), ev(3, 'review', { links: pull(20) })];
  const card = (over) => {
    const m = modelOf(events, over);
    const rows = m.lpRows;
    let counted = 0;
    m.lpRows = { [Symbol.iterator]() { counted += 1; return rows[Symbol.iterator](); } };
    return { html: toHtml(mapCardNode(m)), counted };
  };
  const grey = card({ unreadParts: { plan: true, records: true, branches: true } });
  const drawn = card({});
  const map = (html) => /<svg[^>]*data-k="tl-branch-map"[\s\S]*?<\/svg>/.exec(html)[0];
  assert.equal(map(grey.html), map(drawn.html));
  assert.match(grey.html, /Reviews and checks<span> 1<\/span>/);
  assert.match(drawn.html, /Reviews and checks<span> 1<\/span>/);
  assert.ok(drawn.counted > 0);
});

test('AC4: a branch\'s name goes from the map with its line, however long the name; with any of the line in sight, it is there', () => {
  // a project with no plan at 360 px: the frame is 304 wide, and its branches are often shorter than their names
  const width = 304;
  const build = { x0: 60, x1: 106, w: 148, y: 75, top: 64 };
  const claude = { x0: 220, x1: 235, w: 190, y: 75, top: 64 };
  for (const lane of [build, claude]) {
    for (let left = 0; left <= 460; left += 1) {
      const [p] = placeLabels([lane], { left, right: left + width });
      const x = p && typeof p === 'object' ? p.x : p;
      if (left >= lane.x1) assert.equal(p, null, `its line ended ${left - lane.x1} px left of the map`);
      else if (left <= lane.x1 - 4 && lane.x0 <= left + width - 50) assert.ok(x >= left + 4 && x >= lane.x0, `${lane.x1 - left} px of its line in sight`);
    }
  }
  // the reviewer's two: a line ended 28 to 32 px, and one 65 px, left of the map
  for (const [lane, off] of [[build, 28], [build, 32], [claude, 65]]) assert.deepEqual(placeLabels([lane], { left: lane.x1 + off, right: lane.x1 + off + width }), [null]);
  // one whose line has gone holds no room from the next on its line
  assert.deepEqual(placeLabels([build, { x0: 140, x1: 300, w: 80, y: 75, top: 64 }], { left: 110, right: 110 + width }), [null, 140]);
});

test('AC5: the filter\'s panel stays where it was scrolled as "List all", a switch or a drawing of the page draws it anew', async () => {
  await live(THREE(), async ({ dom, q, sync }) => {
    const panel = () => q('details[open] .tl-fpanel');
    const scroll = (to) => { const p = panel(); p.scrollTop = to; dom.document.dispatch('scroll', { target: p }); };
    const open = () => { const d = q('details[data-map-panel]'); d.open = true; dom.window.dispatch('toggle', { target: d }); };
    open();
    await sync();
    scroll(528);
    for (const [what, sel, to] of [['"List all"', '[data-map-list]', 528], ['a switch off', '[data-map-lane="pr:20"]', 2500], ['and on', '[data-map-lane="pr:20"]', 2500], ['"Show all"', '[data-map-lanes]', 900]]) {
      scroll(to);
      const was = panel();
      q(sel).click();
      await sync();
      if (sel !== '[data-map-lanes]') assert.notEqual(panel(), was, `${what}: drawn anew`);
      assert.equal(panel().scrollTop, to, what);
    }
  });
});

test('S-031 AC4, L-0196: the filter\'s panel has a close button in its first line, which stays while it scrolls; it closes the panel, and the focus goes back to the filter\'s button, as with Escape', async () => {
  await live(THREE(), async ({ dom, q, sync }) => {
    const box = () => q('details[data-map-panel]');
    for (const how of ['its button', 'Escape']) {
      const d = box(); d.open = true; dom.window.dispatch('toggle', { target: d });
      await sync();
      const x = q('.tl-fpanel').children[0].querySelector('[data-map-close]');
      assert.equal(x.getAttribute('aria-label'), 'Close');
      assert.match(q('.tl-fpanel').children[0].textContent, /^Show on the map and in the list/);
      if (how === 'its button') x.click(); else dom.document.dispatch('keydown', { key: 'Escape', preventDefault() {} });
      await sync();
      assert.equal(box().open, false, how);
      assert.equal(dom.document.activeElement, q('details.tl-mfd > summary'), how);
    }
  });
  const rule = (re) => (re.exec(fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8')) || [''])[0];
  assert.match(rule(/^\.tl-fpanel > \.hd \{[^}]*\}/m), /position: sticky; z-index: 1; top: calc\(-1 \* var\(--space-12\)\);[^}]*background: [^}]*var\(--surface\)/);
  assert.match(rule(/^\.tl :is\(\.tl-npanel, \.tl-fpanel\) \.x \{[^}]*\}/m), /width: var\(--size-hit\); height: var\(--size-hit\)/, 'the side panel\'s own');
});

test('AC5: where the panel was scrolled is forgotten as it closes, and on another project\'s page', async () => {
  await live(THREE(), async ({ dom, q, sync }) => {
    const box = () => q('details[data-map-panel]');
    const panel = () => q('details[open] .tl-fpanel');
    const turn = (open) => { const d = box(); d.open = open; dom.window.dispatch('toggle', { target: d }); };
    const scroll = (to) => { const p = panel(); p.scrollTop = to; dom.document.dispatch('scroll', { target: p }); };
    // the page draws the panel anew, as another project's page would: a panel of its own, at its top
    const anew = async () => { const p = panel(); p.replaceWith(p.cloneNode(true)); assert.notEqual(panel(), p); panel().scrollTop = 0; await sync(); };
    turn(true);
    await sync();
    // closed, and opened at once or after the map was placed: the same panel, which this browser leaves scrolled
    for (const wait of [false, true]) {
      scroll(528);
      turn(false);
      if (wait) await sync();
      assert.equal(q('.tl-fpanel').scrollTop, 528);
      turn(true);
      await sync();
      assert.equal(panel().scrollTop, 0, `opened again${wait ? '' : ' at once'}`);
    }
    scroll(528);
    await anew();
    assert.equal(panel().scrollTop, 528, 'the same project: kept');
    q('[data-k="tl-page"]').setAttribute('data-project', 'acme/Other');
    await anew();
    assert.equal(panel().scrollTop, 0, 'another project: at its top');
    q('[data-k="tl-page"]').setAttribute('data-project', REPO);
    await anew();
    assert.equal(panel().scrollTop, 0, 'and back: forgotten');
  });
});

test('AC3: a lane\'s number and GitHub\'s word read at 4.5:1 or more in the casing round them, in light and dark, and are greyer than the name', () => {
  const css = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const cut = css.indexOf('@media (prefers-color-scheme: dark)');
  const name = (text, v) => new RegExp(`--${v}: (#[0-9a-f]{6,8})\\b`).exec(text)[1];
  const rgba = (h) => [1, 3, 5, 7].map((i) => (h.length > i ? parseInt(h.slice(i, i + 2), 16) : 255));
  const lum = (c) => c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, r) => r - p); return (x + 0.05) / (y + 0.05); };
  const [[, ink], ...more] = css.matchAll(/^\.tl-bm \.lb \.cd:not\(\.w\) \{[^}]*?fill: var\(--([\w-]+)\)/gm);
  assert.equal(more.length, 0, 'one rule for both');
  // every name stands in a solid casing of its own, in the card's colour (S-031 AC4)
  const grounds = (v) => [rgba(v('surface')).slice(0, 3)];
  for (const [theme, text] of [['light', css.slice(0, cut)], ['dark', css.slice(cut)]]) {
    const v = (x) => name(text, x);
    const c = rgba(v(ink)).slice(0, 3);
    for (const g of grounds(v)) assert.ok(ratio(c, g) >= 4.5, `${theme}: ${ratio(c, g).toFixed(2)} on ${g.map(Math.round)}`);
    const words = rgba(v('map-card-word')).slice(0, 3);
    assert.ok(Math.max(...c.map((x, i) => Math.abs(x - words[i]))) >= 20, `${theme}: told from the name`);
    assert.ok(ratio(c, grounds(v)[0]) < ratio(words, grounds(v)[0]), `${theme}: quieter than the name`);
  }
});
