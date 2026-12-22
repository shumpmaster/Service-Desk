// The sweep, piece 15 of M7 (S-020; docs/briefs/P-005-S-020-builder-sweep.md). The Builder's own tests. Every record
// here is MADE UP.
//  - section 1, the words: the phase pill's menu never says the pill's own word twice ("Checking Checking", piece 10's
//    N5) and takes piece 14's words with no plan; At work now and the sessions sheet name the sessions the list's own
//    commits carry, never "No AI session has worked here" beside them; "Nothing open matches" says where the cut's rows
//    are (in folded milestones only where a folded heading holds one).
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, pageNode, sessionsNode, pageLabelPhase, NR } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const at = (k) => new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: at(k), recorded_at: at(k), offset_known: true, piece: NR, milestones: NR, session: NR, number: null,
  source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false,
  follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build · sprints: PR #10\n- Ship it (M2) · done when it ships · phase: Build\n\n## 4. Next\n' };
const SPRINTS = [{ code: 'PR #10', milestone: 'M1', pull: '10', holds: (e) => e.links.some((l) => /\/pull\/10$/.test(l)) }];
const pr = (k) => [`https://github.com/${REPO}/pull/${k}`];
const withLevels = (events, files) => { const levels = []; if (!events) return levels; numberEvents(events, () => files, () => (files === PLAN ? SPRINTS : []), levels); return levels; };
const base = (events, files = PLAN, over = {}) => ({ now: NOW, project: REPO, events, levels: withLevels(events, files), files, sessions: [], runsActive: [],
  read: { ok: NOW, failed: null }, waiting: [], ...over });
const find = (node, f) => {
  if (!node || typeof node === 'string') return null;
  if (f(node)) return node;
  for (const c of node.children || []) { const x = find(c, f); if (x) return x; }
  return null;
};
const byK = (k) => (x) => x.attrs && x.attrs['data-k'] === k;
const planned = () => [
  ev(1, { milestones: ['M1'], links: pr(10) }),
  ev(2, { milestones: ['M1'], links: pr(10), kind: 'review', id: `${REPO}/review/2`, title: 'Spec review, round 1', state: 'failed', state_word: 'Failed' }),
  ev(3, { milestones: ['M1'], links: pr(10), kind: 'merge', id: `${REPO}/merge/3`, title: 'First spec', state_word: 'Merged' }),
];

// ---------- the phase pill's menu ----------
test('the phase pill says "Checking" once: its menu says in its own words that the phases are being read (piece 10, N5)', () => {
  const reading = pageNode(pageModel(base(null)));
  const pill = find(reading, (x) => x.tag === 'details' && /tl-pill phase/.test(x.attrs.class || ''));
  assert.equal((textOf(pill).match(/Checking/g) || []).length, 1, textOf(pill));
  assert.ok(!/Checking\s*Checking/.test(textOf(reading)), 'nowhere on the page');
});

test('with no plan, the pill says "No phases yet" and its menu v56\'s line; with a plan and no work in a phase, it names the plan\'s first phase', () => {
  const none = textOf(pageNode(pageModel(base([ev(1)], {}))));
  assert.ok(none.includes('No phases yet') && none.includes('None on record yet. When the AI team files a plan for this project, its phases and gates show here.'), none);
  assert.ok(!none.includes('None is on record'), 'the old words are gone');
  const plan = textOf(pageNode(pageModel(base([], PLAN))));
  assert.ok(plan.includes('the plan begins with Build'), plan);
});

// ---------- the sessions the list's own commits carry ----------
test('At work now and the sessions sheet name the last session the list\'s commits carry, never "No AI session has worked here" beside them', () => {
  const events = [ev(1, { session: { id: 'session_A', from: 'trailer' } }), ev(2, { session: { id: 'session_B', from: 'trailer' }, writer: 'agent chief-of-staff' }), ev(3)];
  const m = pageModel(base(events, {}, { sheet: { kind: 'sessions', id: 'x' } }));
  const page = textOf(pageNode(m));
  assert.ok(page.includes('At work now · no AI session here'), page);
  assert.ok(page.includes('The last: a commit by the Chief of Staff, '), page);
  assert.ok(!page.includes('No AI session has worked here'), page);
  const sheet = textOf(sessionsNode(m));
  assert.ok(sheet.includes('No AI session’s lines are read for Desk, so none is listed here.'), sheet);
  assert.ok(sheet.includes('The list’s commits name 2 AI sessions; the newest of their commits is by the Chief of Staff, '), sheet);
  assert.ok(!sheet.includes('No AI session has worked here'), sheet);
  // round 2 (Design, pack item 19): sessions' lines read whose project is not recorded are said to be so, plainly; the
  // scheduler (the glossary's automatic process) is named as a commit's maker, never as "a session"
  const unsaid = (k) => Array.from({ length: k }, (_, i) => ({ session: `session_L${i}`, role: 'Builder', started_at: '2026-12-09T10:00:00Z', ended_at: '2026-12-09T11:00:00Z', doing: NR, name: NR, projects: NR, handover_needed: NR }));
  const byScheduler = [ev(1, { session: { id: 'session_A', from: 'trailer' } }), ev(2, { session: { id: 'session_B', from: 'trailer' }, writer: 'agent orchestrator' })];
  const many = pageModel(base(byScheduler, {}, { sheet: { kind: 'sessions', id: 'x' }, sessions: unsaid(74) }));
  const t74 = textOf(sessionsNode(many));
  assert.ok(t74.includes('74 AI sessions’ lines are read, but none of them records which project it worked on, so none is listed here.'), t74);
  assert.ok(t74.includes('the newest of their commits is by the scheduler, '), t74);
  assert.ok(!/a session of|own lines place/.test(t74), t74);
  const p74 = textOf(pageNode(many));
  assert.ok(p74.includes('The last: a commit by the scheduler, ') && !/a session of/.test(p74), p74);
  assert.ok(textOf(sessionsNode(pageModel(base(byScheduler, {}, { sheet: { kind: 'sessions', id: 'x' }, sessions: unsaid(1) }))))
    .includes('One AI session’s lines are read, but they do not record which project it worked on, so it is not listed here.'));
  const elsewhere = [{ ...unsaid(1)[0], projects: ['acme/Other'] }];
  assert.ok(textOf(sessionsNode(pageModel(base(byScheduler, {}, { sheet: { kind: 'sessions', id: 'x' }, sessions: elsewhere }))))
    .includes('No AI session’s lines name Desk as a project it worked on, so none is listed here.'));
  // with no commit carrying a session, the words stand
  const bare = pageModel(base([ev(1), ev(2)], {}, { sheet: { kind: 'sessions', id: 'x' } }));
  assert.ok(textOf(pageNode(bare)).includes('No AI session has worked here in the records read'));
  assert.ok(textOf(sessionsNode(bare)).includes('No AI session has worked here in the records read.'));
});

// ---------- "Nothing open matches" ----------
test('"Nothing open matches" says the rows sit in folded milestones only where a folded heading holds one; else that nothing read matches', () => {
  const folded = pageModel(base(planned(), PLAN, { view: { closed: new Set(['3.1']), map: { cut: 'review' } } }));
  const f = textOf(find(pageNode(folded), byK('tl-map-empty')) || { tag: 'p', attrs: {}, children: [''] });
  assert.match(f, /sits in folded milestones: open one/, f);
  const nothing = pageModel(base(planned(), PLAN, { view: { open: 'all', map: { cut: 'review', off: new Set(['main', '3.1.1']) } } }));
  const t = textOf(find(pageNode(nothing), byK('tl-map-empty')));
  assert.match(t, /^Nothing open matches “Reviews and checks · 2 branches hidden”\. Nothing in Desk’s records read matches it; clear the cut to see everything\.$/, t);
  assert.ok(!/folded milestones/.test(t), t);
});

test('"Nothing open matches" on a project with no milestones, whose only match is earlier than the list draws, says so', () => {
  const events = Array.from({ length: 25 }, (_, i) => ev(i + 1, i === 0 ? { kind: 'review', id: `${REPO}/review/1`, title: 'A review', state: 'failed', state_word: 'Failed' } : {}));
  const m = pageModel(base(events, {}, { view: { map: { cut: 'review' } } }));
  const t = textOf(find(pageNode(m), byK('tl-map-empty')));
  assert.match(t, /is earlier than the list shows/, t);
  assert.ok(!/folded milestones/.test(t), t);
});

// ---------- L-0097: the page label's phase ----------
test('L-0097: pageLabelPhase gives the phase the page\'s own pill names, and none while the list is unread', () => {
  const input = base(planned(), PLAN);
  assert.deepEqual(pageLabelPhase(input), { current: pageModel(input).phase.current });
  assert.equal(pageLabelPhase(base(null)), null);
  assert.equal(pageLabelPhase(base([ev(1)], {})), null);
});

// ---------- section 3: the bell's follow-ups ----------
import { bellModel, newSteps, bellSheetNode, markSeen } from '../../src/lib/tl-bell.js';
import { memoryStore } from '../../src/lib/tl-place.js';

test('N-3: an event dated after its list\'s read is taken at that read: new before Mark as seen, seen after it', () => {
  const look = at(1);
  const listAt = at(3);
  const later = ev(5); // dated after the list's read (a clock ahead)
  const steps = newSteps([ev(2), later], look, listAt).get(REPO);
  assert.ok(steps.has(later.id), 'new while the look is before the list\'s read');
  assert.equal(steps.get(later.id).at, Date.parse(listAt), 'its time is the list\'s read');
  // Mark as seen writes up to the list's read: the event is then not new
  const store = memoryStore({});
  const { looks } = markSeen(store, at(10), [{ project: REPO, upTo: listAt }], { [REPO]: look });
  const b = bellModel({ now: at(10), looks, projects: [{ project: REPO, events: [ev(2), later], listAt }] });
  assert.equal(b.total, 0, 'nothing is new once Mark as seen has written up to the list\'s read');
  // without a list's time, the event's own time stands
  assert.equal(newSteps([later], look).get(REPO).get(later.id).at, Date.parse(later.occurred_at));
});

test('N5-2: times are grouped by the instant they name, not by how the string writes it', () => {
  const look = '2026-12-02T12:00:00Z';
  const same = '2026-12-02T12:00:00+00:00';
  const b = bellModel({ now: at(20), looks: { [REPO]: look, 'acme/Other': same }, projects: [
    { project: REPO, name: 'Desk', events: [ev(1)], listAt: '2026-12-02T10:00:00Z' },
    { project: 'acme/Other', name: 'Other', events: [{ ...ev(1), project: 'acme/Other' }], listAt: '2026-12-02T10:00:00+00:00' }] });
  const t = textOf({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
  assert.match(t, /The lists of Desk and Other were read at/, t);
});

// N7-2, N7-3 with the map card's fixture (tests/desk/s020-bell-cut.test.mjs): a look after event 4 leaves 5 and 6 new
const world2 = () => {
  const events = [
    ev(1, { milestones: ['M1'], links: pr(10) }),
    ev(2, { milestones: ['M1'], links: pr(10), kind: 'review', id: `${REPO}/review/2`, title: 'Spec review, round 1', state: 'failed', state_word: 'Failed' }),
    ev(3, { milestones: ['M1'], links: pr(10), kind: 'merge', id: `${REPO}/merge/3`, title: 'First spec', state_word: 'Merged' }),
    ev(4, { milestones: ['M1'] }), ev(5, { milestones: ['M1'] }), ev(6, { milestones: ['M1'], kind: 'decision', id: `${REPO}/decision/6`, title: 'Proceed', who: 'owner' })];
  return events;
};
const bellOf = (events, look) => bellModel({ now: NOW, looks: { [REPO]: look }, projects: [{ project: REPO, events, listAt: NOW }] });
const dots = (node, out = []) => { if (!node || typeof node !== 'object') return out; if (/tl-newdot/.test(node.attrs.class || '')) out.push(node); for (const c of node.children || []) dots(c, out); return out; };
const headDot = (nd, num) => { const h = find(nd, (x) => x.attrs && x.attrs['data-row'] === num && /tl-lv/.test(x.attrs.class || '')); return h ? dots(find(h, (x) => x.tag === 'summary')).length : null; };

test('N7-2: under a cut, a folded heading carries the new dot only where a new row the cut keeps is under it', () => {
  const events = world2();
  const bell = bellOf(events, at(4.5));
  const folded = (map) => pageNode(pageModel(base(events, PLAN, { bell, view: { closed: new Set(['3.1']), map } })));
  assert.equal(headDot(folded(undefined), '3.1'), 1, 'no cut: the fold holds new rows');
  // the reviews cut keeps only event 2, which is not new: no dot, though the fold holds new rows the cut hides
  assert.equal(headDot(folded({ cut: 'review' }), '3.1'), 0);
  // the count on the phase heading stays the bell's
  assert.ok(textOf(folded({ cut: 'review' })).includes('2 new since you looked'));
});

test('N7-1: "Nothing open matches" comes before the phase heading that carries the count, as before the count on its own line', () => {
  const events = world2();
  const bell = bellOf(events, at(4.5));
  const nd = pageNode(pageModel(base(events, PLAN, { bell, view: { closed: new Set(['3.1']), map: { cut: 'review' } } })));
  const order = [];
  const walk = (x) => { if (!x || typeof x !== 'object') return; order.push(x); for (const c of x.children || []) walk(c); };
  walk(nd);
  const empty = order.find((x) => x.attrs && x.attrs['data-k'] === 'tl-map-empty');
  const count = order.find((x) => x.attrs && x.attrs['data-k'] === 'tl-new-count');
  assert.ok(empty && count, 'both are drawn');
  assert.ok(order.indexOf(empty) < order.indexOf(count), 'v56: the empty line first');
});

test('N7-3: new rows the 20-row window leaves out are said on the Earlier row, and no open heading has a dot with no new row drawn', () => {
  const events = Array.from({ length: 26 }, (_, i) => ev(i + 1));
  const bell = bellOf(events, at(2.5)); // 3 to 26 new: 24, the window draws the newest 20
  const m = pageModel(base(events, {}, { bell }));
  const t = textOf(find(pageNode(m), byK('tl-earlier')));
  assert.match(t, /, 4 new since you looked$/, t);
  // a planned project with every fold open: the milestone's dot only with a new row drawn in it
  const ev2 = Array.from({ length: 26 }, (_, i) => ev(i + 1, { milestones: ['M1'] }));
  const b2 = bellOf(ev2, at(2.5));
  const open = pageNode(pageModel(base(ev2, PLAN, { bell: b2, view: { open: 'all' } })));
  const drawnNew = dots(find(open, byK('tl-list'))).length;
  assert.ok(drawnNew > 0);
  const old = bellOf(ev2, at(0.5)); // only events 1 and 2 are... all new; make only the hidden ones new instead
  void old;
  const onlyHidden = bellModel({ now: NOW, looks: { [REPO]: at(0.5) }, projects: [{ project: REPO, events: ev2.slice(0, 3), listAt: NOW }] });
  const page = pageModel(base(ev2, PLAN, { bell: { ...onlyHidden }, view: { open: 'all' } }));
  const nd = pageNode(page);
  assert.equal(headDot(nd, '3.1'), 0, 'the open heading has no dot: its new rows are not drawn');
  assert.match(textOf(find(nd, byK('tl-earlier'))), /new since you looked/);
});

// ---------- section 3: the page left, the bell over a frame ----------
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { CONFIG, fakeClock } from './helpers.mjs';

test('the page left is no longer wanted: no runs at work and no later branches round are asked for it; shown again, they are', async () => {
  const SD = CONFIG.projects.find((p) => p.model === 'v3');
  const H = 'a'.repeat(40);
  const C = (sha, date, parents = []) => ({ sha, parents: parents.map((s) => ({ sha: s })), commit: { message: 'm', author: { name: 'a', date }, committer: { date } } });
  const clock = fakeClock(Date.parse(NOW));
  const bodies = [];
  const call = async (path, body) => {
    bodies.push({ path, body, at: clock.now() });
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: NOW,
        head: body.head ? null : { sha: H, treeSha: 'b'.repeat(40), committedAt: '2026-12-10T17:00:00Z' }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: body.head ? null : JSON.stringify({ sha: 'b'.repeat(40), truncated: false, tree: [] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => (it.k === 'list' ? { ok: true, last: 1, commits: it.page === 1 ? [C(H, '2026-12-10T17:00:00Z')] : [] }
      : it.k === 'branches' ? { ok: true, next: null, list: [] } : it.k === 'tree' ? { ok: true, truncated: false, blobs: [] } : { ok: false, status: 404 });
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs: {}, history: {}, compare: {}, ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), isVisible: () => true, onChange: () => {}, j11: true });
  desk.start();
  await clock.runUntil(Date.parse(NOW) + 1000);
  const { deskWorld } = await import('../../src/public/timeline.js');
  const world = () => deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  world().shown(SD.repo);
  await clock.runUntil(Date.parse(NOW) + 5000);
  assert.ok(desk.pageReads(SD.name).done, 'the page\'s list is read');
  assert.ok(bodies.some((b) => b.body.active), 'the runs at work ride the poll while the page is shown');
  world().left(SD.repo);
  const since = clock.now();
  await clock.runUntil(since + 12 * 60_000);
  const after = bodies.filter((b) => b.at > since);
  assert.ok(after.some((b) => b.path === '/api/poll'), 'the desk still reads');
  assert.ok(!after.some((b) => b.body.active), 'no runs at work once the page is left');
  assert.ok(!after.some((b) => Array.isArray(b.body.page) && b.body.page.some((it) => it.k === 'branches')), 'no later branches round once the page is left');
  world().shown(SD.repo);
  const again = clock.now();
  await clock.runUntil(again + 3 * 60_000);
  assert.ok(bodies.some((b) => b.at > again && b.body.active), 'shown again, the runs at work are read again');
  desk.stop();
});

// round 2, the Reviewer's finding 1: N-2 (scheduler.js, `st.pageAsOf = start`)
test('N-2: the list\'s time is the time its cycle began, not when it ended; Mark as seen never writes past an event made while that cycle ran', async () => {
  const SD = CONFIG.projects.find((p) => p.model === 'v3');
  const H = 'a'.repeat(40);
  const C = (sha, date, parents = []) => ({ sha, parents: parents.map((s) => ({ sha: s })), commit: { message: 'm', author: { name: 'a', date }, committer: { date } } });
  const clock = fakeClock(Date.parse(NOW));
  const SLOW = 4000; // each poll answers 4 seconds after it was asked
  const polls = [];
  const call = async (path, body) => {
    if (path === '/api/poll') {
      polls.push(clock.now());
      await new Promise((r) => clock.setTimeout(r, SLOW));
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: NOW,
        head: body.head ? null : { sha: H, treeSha: 'b'.repeat(40), committedAt: '2026-12-10T17:00:00Z' }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: body.head ? null : JSON.stringify({ sha: 'b'.repeat(40), truncated: false, tree: [] }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => (it.k === 'list' ? { ok: true, last: 1, commits: it.page === 1 ? [C(H, '2026-12-10T17:00:00Z')] : [] }
      : it.k === 'branches' ? { ok: true, next: null, list: [] } : it.k === 'tree' ? { ok: true, truncated: false, blobs: [] } : { ok: false, status: 404 });
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs: {}, history: {}, compare: {}, ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), isVisible: () => true, onChange: () => {}, j11: true });
  // the clock moves in small steps, so a cycle's own promises settle near the moment it began
  const runTo = async (t) => { while (clock.now() < t) await clock.runUntil(Math.min(t, clock.now() + 250)); };
  desk.start();
  await runTo(Date.parse(NOW) + 6000);
  const { deskWorld } = await import('../../src/public/timeline.js');
  const world = () => deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  world().shown(SD.repo);
  await runTo(Date.parse(NOW) + 60_000);
  const pr = desk.pageReads(SD.name);
  assert.ok(pr.done && Number.isFinite(pr.at), 'the page\'s list is read whole');
  const okAt = Date.parse(world().home.projects[0].read.ok);
  // the list's time is its cycle's start: at or just before the moment that cycle's poll was asked (and read main's
  // head), never the moment the read ended
  const asked = polls.find((t) => t >= pr.at && t - pr.at < 1000);
  assert.ok(asked != null, `the list's time ${new Date(pr.at).toISOString()} is a cycle's start, at its poll (${polls.map((t) => new Date(t).toISOString()).join(', ')})`);
  assert.ok(pr.at <= okAt - SLOW, `the list's time ${new Date(pr.at).toISOString()} is before the end of the read it comes from (${new Date(okAt).toISOString()})`);
  const listAt = world().pages[SD.repo].listAt;
  assert.equal(Date.parse(listAt), pr.at, 'the page and the bell take that time');
  // an event made while that cycle ran (after its poll read main's head) is not in the list the owner saw: Mark as seen,
  // tapped now, writes up to the list's time, never past the event, so the event is new at the next read
  const made = new Date(asked + SLOW / 2).toISOString();
  const store = memoryStore({});
  const tap = new Date(clock.now()).toISOString();
  const { looks } = markSeen(store, tap, [{ project: REPO, upTo: listAt }], {});
  assert.ok(Date.parse(looks[REPO]) < Date.parse(made), `the look ${looks[REPO]} is before the event made at ${made}`);
  const later = bellModel({ now: tap, looks, projects: [{ project: REPO, events: [ev(1, { occurred_at: made, recorded_at: made })], listAt: tap }] });
  assert.equal(later.total, 1, 'the event made while the cycle ran is new after Mark as seen');
  desk.stop();
});

// round 2, the Reviewer's finding 2: the Now row's "Read …" (tl-page.js nowWords, piece 10's N2)
test('the Now row: its time and its "Read …" both name the read the list is drawn from, never a newer desk read', () => {
  const nowRow = (m) => textOf(find(pageNode(m), byK('tl-now')));
  // the desk read a minute ago; the list the page draws is from two hours before
  const listAt = '2026-12-10T16:00:00Z';
  const m = pageModel(base(planned(), PLAN, { listAt, read: { ok: '2026-12-10T17:59:00Z', failed: null } }));
  const t = nowRow(m);
  assert.match(t, /Read 2 h ago\./, t);
  assert.ok(!/Read (just now|1 min ago)/.test(t), `never the desk's newer read under the list's older time: ${t}`);
  // with no list time, the desk's own read
  const own = nowRow(pageModel(base(planned(), PLAN, { read: { ok: '2026-12-10T17:30:00Z', failed: null } })));
  assert.match(own, /Read 30 min ago\./, own);
});

// round 2 (L-0070): leaving the page for a core screen leaves it, as going home does
test('a core screen leaves the page: the timeline calls it left once, and a timeline place drawn again over it asks for it again', async () => {
  const { installDom } = await import('./fake-dom.mjs');
  const dom = installDom(`#/t/p/${encodeURIComponent(REPO)}`);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?core=${Date.now()}`);
    const tl = createTimeline(memoryStore({}), { fresh: true });
    const calls = [];
    const w = { projects: [REPO], pages: { [REPO]: { events: [ev(1)], levels: [], files: {}, sessions: [], runsActive: [] } },
      home: { now: NOW, projects: [{ project: REPO, url: '', read: { ok: NOW, failed: null }, events: [], phase: null }], waiting: [] },
      hasSheet: () => true, hasEvent: () => true, earlier: () => null, shown: (r) => calls.push(['shown', r]), left: (r) => calls.push(['left', r]) };
    tl.view(`#/t/p/${encodeURIComponent(REPO)}`, w);
    tl.leftTimeline();
    assert.deepEqual(calls.filter((c) => c[0] === 'left'), [['left', REPO]], 'the page is left for the core screen');
    tl.leftTimeline();
    assert.equal(calls.filter((c) => c[0] === 'left').length, 1, 'left once');
    // back on the timeline's home, nothing more is left; the page shown again is wanted again, and left again
    tl.view('#/t/', w);
    assert.equal(calls.filter((c) => c[0] === 'left').length, 1);
    tl.view(`#/t/p/${encodeURIComponent(REPO)}`, w);
    tl.leftTimeline();
    assert.deepEqual(calls.filter((c) => c[0] === 'left'), [['left', REPO], ['left', REPO]]);
  } finally {
    if (dom && typeof dom.restore === 'function') dom.restore();
  }
});

test('the page left for a core screen through the page itself (sandbox.js): the desk stops wanting it, and wants it again when it is opened again', async () => {
  const { loadSandbox } = await import('./sandbox-helpers.mjs');
  const { repo } = await import('./fake-desk.mjs');
  const app = await loadSandbox({ config: CONFIG, repos: { 'Service-Desk': repo({}) }, hash: '#/t/' });
  try {
    await app.advance(1000);
    const calls = [];
    const want = app.desk.wantPage;
    const leave = app.desk.leavePage;
    app.desk.wantPage = (n) => { calls.push(['want', n]); return want(n); };
    app.desk.leavePage = (n) => { calls.push(['leave', n]); return leave(n); };
    await app.go(`#/t/p/${encodeURIComponent('shumpmaster/Service-Desk')}`);
    await app.advance(1000);
    assert.ok(calls.some((c) => c[0] === 'want'), JSON.stringify(calls));
    assert.ok(!calls.some((c) => c[0] === 'leave'), 'not left while shown');
    // a core screen (the core home, then Waiting): the page is left, once
    await app.go('#/');
    assert.deepEqual(calls.filter((c) => c[0] === 'leave'), [['leave', 'Service-Desk']], JSON.stringify(calls));
    await app.go('#/waiting');
    await app.advance(1000);
    assert.equal(calls.filter((c) => c[0] === 'leave').length, 1, 'left once');
    // opened again: wanted again
    const n = calls.filter((c) => c[0] === 'want').length;
    await app.go(`#/t/p/${encodeURIComponent('shumpmaster/Service-Desk')}`);
    await app.advance(1000);
    assert.ok(calls.filter((c) => c[0] === 'want').length > n, 'wanted again');
  } finally {
    app.restore();
  }
});

test('the timeline calls the page left when the owner goes home, never for the bell or the Words sheet drawn over it', async () => {
  const { installDom } = await import('./fake-dom.mjs');
  const dom = installDom(`#/t/p/${encodeURIComponent(REPO)}`);
  const { createTimeline } = await import('../../src/public/timeline.js');
  const tl = createTimeline(memoryStore({}), { fresh: true });
  const calls = [];
  const w = { projects: [REPO], pages: { [REPO]: { events: [ev(1)], levels: [], files: {}, sessions: [], runsActive: [] } },
    home: { now: NOW, projects: [{ project: REPO, url: '', read: { ok: NOW, failed: null }, events: [], phase: null }], waiting: [] },
    hasSheet: () => true, hasEvent: () => true, earlier: () => null, shown: (r) => calls.push(['shown', r]), left: (r) => calls.push(['left', r]) };
  tl.view(`#/t/p/${encodeURIComponent(REPO)}`, w);
  tl.view('#/t/bell', w);
  tl.view('#/t/words', w);
  assert.deepEqual(calls.filter((c) => c[0] === 'left'), [], 'the bell and Words are drawn over the page');
  tl.view('#/t/', w);
  assert.deepEqual(calls.filter((c) => c[0] === 'left'), [['left', REPO]]);
  tl.view('#/t/needs', w);
  assert.equal(calls.filter((c) => c[0] === 'left').length, 1, 'left once');
  // the bell opened by its address is drawn over home, never over an empty frame
  const bell = tl.view('#/t/bell', w);
  const t = bell.node.textContent || '';
  assert.ok(/Since you last looked/.test(t), t.slice(0, 200));
  assert.ok(bell.node.querySelector ? bell.node.querySelector('.tl-behind') : /tl-behind/.test(JSON.stringify(bell.node)), 'home is drawn behind the sheet');
  if (dom && typeof dom.restore === 'function') dom.restore();
});

// ---------- section 3: the page's reads at a later open; the summary line before the desk's first read ----------
import { homeModel } from '../../src/lib/tl-home.js';
import { summaryLine } from '../../src/lib/tl-ahead.js';

test('piece 10 round 11: a later open whose kept page read was never whole, and whose desk read fails, stays "Checking", never "Can\'t read since" (S-025 AC9, AC11; L-0093)', async () => {
  const { deskWorld, pageOf } = await import('../../src/public/timeline.js');
  const NOWMS = Date.parse(NOW);
  // the device keeps a page read from the first opening that was never whole (no keptAt, nothing drawable); this
  // opening's desk read has failed and none has finished
  const desk = { states: new Map([['Desk', { lastSuccessAt: null, failure: { since: NOWMS - 5 * 60000, reason: 'github' } }]]), openedAt: NOWMS - 10 * 60000,
    pageReads: () => ({ head: null, done: false, drawable: false, version: 0, form: () => ({ files: {} }), commits: new Map(), active: null, activeFailed: false,
      keptAt: null, at: null, failing: null, built: null, setBuilt: () => {}, more: false }) };
  const w = deskWorld([{ project: { name: 'Desk', repo: REPO, model: 'v3' }, model: null, snap: {} }], desk, NOWMS);
  const home = homeModel(w.home);
  assert.equal(home.projects[0].state, 'checking', 'no read held on the device: being read (AC9)');
  const m = pageOf({ screen: 'project', project: REPO, event: null, sheet: null, reader: null }, w, home, {});
  const t = textOf(pageNode(m));
  assert.ok(t.includes('Checking Desk…'), t.slice(0, 300));
  assert.ok(!/Can’t read since/.test(t), 'never "Can\'t read since": the device holds no read to show as last read (AC9, AC11)');
  // the device holding a whole read (keptAt) makes it "Can't read since" that read's time (AC11), before AC14a's banner
  const kept = { ...desk, openedAt: NOWMS - 2 * 60000, states: new Map([['Desk', { lastSuccessAt: null, failure: { since: NOWMS - 60000, reason: 'github' } }]]),
    pageReads: () => ({ ...desk.pageReads(), keptAt: NOWMS - 60 * 60000 }) };
  const w2 = deskWorld([{ project: { name: 'Desk', repo: REPO, model: 'v3' }, model: null, snap: {} }], kept, NOWMS);
  assert.equal(homeModel(w2.home).projects[0].state, 'cant');
});

// round 2, the Reviewer's finding 7: the moment before 4 minutes, and AC14a's banner after
test('piece 10 round 11, before 4 minutes and after: a kept read never whole, its desk read failing, is "Checking"; after 4 minutes AC14a\'s banner joins it (S-025 AC9; S-023 AC14a)', async () => {
  const { deskWorld, pageOf } = await import('../../src/public/timeline.js');
  const { bannerNodes } = await import('../../src/lib/tl-home.js');
  const NOWMS = Date.parse(NOW);
  const neverWhole = () => ({ head: null, done: false, drawable: false, version: 0, form: () => ({ files: {} }), commits: new Map(), active: null, activeFailed: false,
    keptAt: null, at: null, failing: null, built: null, setBuilt: () => {}, more: false });
  const at = (openedMin, failedMin) => {
    const desk = { states: new Map([['Desk', { lastSuccessAt: null, failure: { since: NOWMS - failedMin * 60000, reason: 'github' } }]]), openedAt: NOWMS - openedMin * 60000, pageReads: neverWhole };
    const w = deskWorld([{ project: { name: 'Desk', repo: REPO, model: 'v3' }, model: null, snap: {} }], desk, NOWMS);
    const home = homeModel(w.home);
    const banners = bannerNodes(home.status);
    const m = pageOf({ screen: 'project', project: REPO, event: null, sheet: null, reader: null }, w, home, {});
    return { home, banners: banners.map(textOf), page: textOf(pageNode(m, bannerNodes(home.status))) };
  };
  // 2 minutes after the desk opened, its read failing for 1: "Checking", no banner, never "Can't read since"
  const early = at(2, 1);
  assert.equal(early.home.projects[0].state, 'checking', 'being read before 4 minutes');
  assert.deepEqual(early.banners, [], 'no banner before 4 minutes');
  assert.ok(early.page.includes('Checking Desk…'), early.page.slice(0, 300));
  assert.ok(!/Can’t read since|Late:/.test(early.page), early.page.slice(0, 300));
  // just under 4 minutes: the same
  const edge = at(3.9, 3);
  assert.equal(edge.home.projects[0].state, 'checking');
  assert.deepEqual(edge.banners, []);
  // past 4 minutes: still "Checking", and AC14a's banner joins it
  const late = at(5, 4);
  assert.equal(late.home.projects[0].state, 'checking', 'still being read after 4 minutes');
  assert.equal(late.banners.length, 1);
  assert.match(late.banners[0], /^Late: no read has worked in the 5 minutes since the desk opened\./);
  assert.ok(late.page.includes('Late: no read has worked') && late.page.includes('Checking Desk…'), late.page.slice(0, 400));
  assert.ok(!/Can’t read since/.test(late.page));
});

test('Reviewer, map round 4: before the desk\'s first read finishes, the summary line never says "nothing waits on you", though the page\'s list is read', async () => {
  const { deskWorld, pageOf } = await import('../../src/public/timeline.js');
  const NOWMS = Date.parse(NOW);
  const events = planned();
  const levels = withLevels(events, PLAN);
  // the page's list is read whole (a kept list at a later open), and the desk's own first read is under way: no
  // success yet, no failure
  const desk = { states: new Map([['Desk', { lastSuccessAt: null, failure: null }]]), openedAt: NOWMS - 60000,
    pageReads: () => ({ head: 'a'.repeat(40), done: true, drawable: true, version: 1, form: () => ({ files: PLAN }), commits: new Map(), active: [], activeFailed: false,
      keptAt: NOWMS - 3600000, at: NOWMS - 3600000, failing: null, more: false, setBuilt: () => {},
      built: { form: 0, key: 'k', value: { events, levels, sessions: [], plans: PLAN } } }) };
  const w = deskWorld([{ project: { name: 'Desk', repo: REPO, model: 'v3' }, model: null, snap: {} }], desk, NOWMS);
  const home = homeModel(w.home);
  assert.equal(home.projects[0].state, 'checking', 'home\'s project is being read');
  const m = pageOf({ screen: 'project', project: REPO, event: null, sheet: null, reader: null }, w, home, {});
  const s = summaryLine(m);
  assert.equal(s.state, 'checking', JSON.stringify(s));
  assert.ok(!/nothing waits on you/i.test(s.long) && !/nothing waits on you/i.test(textOf(pageNode(m))), s.long);
});
