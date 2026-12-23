// S-023 and S-022's builder items, taken into the timeline's built pieces (M7, piece 9's follow-on round). The Builder's
// own tests; the locked checks are tests/acceptance/S-023/ (S-023's copies of the J4 cases, AC14a's check, S-022's
// stall cases under tests/acceptance/S-018/cases/ac8, through tests/desk/S-018/adapter.mjs).
//  - S-023 AC1 to AC3: every due time from a record, a missing card's from its status file's history (AC2), the reads
//    across calls ("Checking <project>…" until the record is in, then the dated entry), and the reads the page asks for;
//  - S-023 AC14a: the Late banner on a first open, and the view's `opened_at` and `kept`;
//  - the Design reviewer's follow-up 1 of piece 9: the can't-read block names the kept read's time;
//  - S-022 AC4 and AC5 (the stall's clock), AC6 to AC8 and AC11 (the reader's corrections; AC9 is stopped, see the return), AC14 (the dark selected tab).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { waitingRead, projectWaiting, splitWaiting, waitsOnCard, logCards, deployDue, NR } from '../../src/lib/tl-waiting.js';
import { homeModel, homeNode, panelNodes, bannerNodes, badgeOf } from '../../src/lib/tl-home.js';
import { shellTree, textOf } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { uptakeIndex } from '../../src/lib/recordevents.js';
import { commitIndex } from '../../src/lib/eventbase.js';
import { keptRounds } from '../../src/lib/summaryrounds.js';
import { HISTORY_PATH_RE } from '../../src/lib/github.js';
import { neededReads } from '../../src/lib/model.js';
import { deskWorld } from '../../src/public/timeline.js';
import { run } from './S-018/adapter.mjs';

const A = new URL('../acceptance/', import.meta.url).pathname;
const load = (rel) => JSON.parse(readFileSync(A + rel, 'utf8'));
const SD = 'shumpmaster/Service-Desk';
const NOW = '2026-12-07T17:25:00Z';
const NOWMS = Date.parse(NOW);
const ago = (min) => new Date(NOWMS - min * 60000).toISOString().replace('.000Z', 'Z');
const drawHome = (m) => shellTree({ place: place('home'), notFound: null, desk: { banners: bannerNodes(m.status), badge: badgeOf(m) } }, { home: (pl, b) => homeNode(m, b) });
const commit = (sha, date, files, parents = []) => ({ sha, commit: { message: sha, author: { name: 'orchestrator', date }, committer: { name: 'orchestrator', date } },
  parents: parents.map((s) => ({ sha: s })), files });

// ---------- S-023 AC2: a missing card ----------
const MISSING = 'S-023/cases/S-020/j4/S020-J4-sd-missing-card.json';
test('S-023 AC2: a missing card is due at the first commit from which every later version of its status file shows the wait, read from its history and the version at that commit\'s first parent', () => {
  const c = load(MISSING);
  const e = waitingRead(c).waiting.find((x) => x.id === 'status:P-004');
  assert.equal(e.due_at, '2026-11-04T20:54:17Z', '2a09981a: its first parent a6c41854 reads `state = "dispatched"`');
  // the latest commit to change the file is not the due time unless both hold for it: without the earlier version, none
  const p = { ...c.projects[0], files_at: {} };
  const r = waitingRead({ ...c, projects: [p] });
  assert.equal(r.waiting.find((x) => x.id === 'status:P-004'), undefined);
  assert.deepEqual(r.checking[0].needs.find((x) => x.id === 'status:P-004').needs, ['status/P-004.toml as it stood at a6c41854']);
  // without the history: never the status file's adding commit or its latest change
  const q = { ...c.projects[0] };
  delete q.file_history;
  assert.deepEqual(waitingRead({ ...c, projects: [q] }).checking[0].needs.find((x) => x.id === 'status:P-004').needs, ['the history of status/P-004.toml on main']);
});

test('S-023 AC2: a rewrite of a file already waiting (a sessions count) does not move the due time later', () => {
  const c = load(MISSING);
  const p = JSON.parse(JSON.stringify(c.projects[0]));
  const head = p.file_history['status/P-004.toml'][0];
  // a later commit rewrote the file (sessions = 2), still waiting on the same card
  const later = { ...JSON.parse(JSON.stringify(head)), sha: 'f'.repeat(40), parents: [{ sha: head.sha }] };
  later.commit.committer.date = '2026-11-20T10:00:00Z';
  p.file_history['status/P-004.toml'].unshift(later);
  p.files_at[head.sha] = { 'status/P-004.toml': p.files['status/P-004.toml'].replace('sessions = 1', 'sessions = 1') };
  assert.equal(waitingRead({ ...c, projects: [p] }).waiting.find((x) => x.id === 'status:P-004').due_at, '2026-11-04T20:54:17Z');
});

test('S-023 AC2: what "shows the item waiting on that card" reads in a status file', () => {
  const t = 'state = "waiting-owner"\ngate = "dor-fail"\ncard = 1\n';
  assert.equal(waitsOnCard(t, 'dor-fail', 1), true);
  assert.equal(waitsOnCard(t, 'dor-fail', 2), false);
  assert.equal(waitsOnCard(t.replace('waiting-owner', 'dispatched'), 'dor-fail', 1), false);
  assert.equal(waitsOnCard(undefined, 'dor-fail', 1), false);
});

// ---------- S-023 AC1: decision cards and deploys ----------
test('S-023 AC1: a decision card\'s `card` entry is read from whichever month holds it, the earliest of two', () => {
  const rec = (time) => ({ entries: [{ shape: 'card', item: 'P-005', gate: 'stop', card: 6, time }] });
  const records = new Map([['dispatch-log/2026-10.jsonl', rec('2026-10-30T00:00:00Z')], ['dispatch-log/2026-11.jsonl', rec('2026-11-02T00:00:00Z')]]);
  const got = logCards(['dispatch-log/2026-10.jsonl', 'dispatch-log/2026-11.jsonl', 'queue/x.md'], records);
  assert.deepEqual([got.unread, got.cards.get('P-005/stop-6')], [[], Date.parse('2026-10-30T00:00:00Z')]);
  assert.deepEqual(logCards(['dispatch-log/2026-09.jsonl', 'dispatch-log/2026-11.jsonl'], records).unread, ['dispatch-log/2026-09.jsonl']);
});

test('S-023 AC1: a deploy is due at its deployment\'s first `waiting` status; two at the same second give that time (deployment 8002602958)', () => {
  const c = load('S-023/cases/S-018/d3-j4/S018-D3-J4-deploy-waiting.json');
  const w = waitingRead(c).waiting;
  assert.deepEqual(w.map((e) => [e.id, e.due_at]).sort(), [['deploy:37686411421/2', '2026-10-07T21:18:47Z'], ['deploy:45202613953/1', '2026-11-23T15:12:33Z']]);
  // never the deployment's own created_at (the build reading S-023 AC4 changes)
  const r = { id: 1, run_attempt: 1, head_sha: 's', run_started_at: '2026-01-01T00:00:00Z' };
  const d = deployDue(r, [{ id: 9, sha: 's', created_at: '2026-01-01T00:00:01Z' }], { 9: [{ state: 'queued', created_at: '2026-01-01T00:00:03Z', target_url: 'https://github.com/o/r/actions/runs/1/job/2' }] });
  assert.deepEqual(d, { due: null, needs: ['deployment 9\'s review request (its `waiting` status)'] });
});

// ---------- S-023 AC3: the reads across calls ----------
test('S-023 AC3: a read whose record arrives in a later call shows "Checking <project>…" first, then the dated entry', () => {
  const c = load('S-023/cases/S-020/j4/S020-J4-sd-merge-by-hand.json');
  const full = c.projects[0];
  // the first call: the commit adding queue/P-005-dor-2.md (984f4bc7) not read yet
  const first = { ...full, commits: full.commits.filter((x) => !x.sha.startsWith('984f4bc7')) };
  const drawn = (p) => {
    const { waiting, checking } = waitingRead({ now: c.now, projects: [p] });
    const unfinished = new Set(checking.map((x) => x.project));
    return homeModel({ now: c.now, projects: [{ project: p.project, read: { ok: c.now, failed: null }, unfinished: unfinished.has(p.project), events: [] }], waiting });
  };
  const m1 = drawn(first);
  const t1 = textOf(drawHome(m1));
  assert.match(t1, /Checking Service-Desk…/);
  assert.equal(m1.count, 0, 'nothing of the project is shown, ranked or counted while its read is not finished');
  assert.doesNotMatch(t1, /waiting since: not recorded|Nothing needs you/);
  assert.deepEqual(badgeOf(m1), { count: 0, label: 'Needs you, not known yet' });
  // the later call brings it
  const m2 = drawn(full);
  assert.deepEqual(m2.rows.map((e) => [e.id, e.due_at]).find((x) => x[0] === 'P-005-dor-2'), ['P-005-dor-2', '2026-11-13T05:36:25Z']);
  assert.doesNotMatch(textOf(drawHome(m2)), /Checking Service-Desk…/);
});

test('S-023 AC3: the adapter\'s waiting-list names the projects still being read and what each needs, and lists no entry without a due time', () => {
  const r = run(load('S-018/cases/d3-j4/S018-D3-J4-sd-main.json'));
  assert.ok(r.waiting.every((e) => Number.isFinite(Date.parse(e.due_at))));
  assert.deepEqual(r.checking.map((x) => x.needs.map((n) => n.id)), [['ci-hold-36132341d06c', 'ci-hold-5c01bb4f4ce3', 'ci-hold-821406df0efa']]);
});

test('S-023 AC3 on the page: an entry whose record the page has not read leaves its project being read, and its kept rows are the last read\'s that dated them all', () => {
  const desk = { states: new Map([['Service-Desk', { lastSuccessAt: NOWMS - 60000, failure: null }]]), openedAt: NOWMS - 30 * 60000, portfolio: () => null };
  const gate = { kind: 'card', key: 'card:queue/P-005-dor-3.md', title: 'P-005 dor-3: Design gate', raisedAt: null,
    card: { path: 'queue/P-005-dor-3.md', item: 'P-005', gate: 'dor', n: 3, parsed: { title: 'Design gate' } } };
  const snap = (history) => ({ tree: new Map([['queue/P-005-dor-3.md', {}]]), records: new Map(), history, headAt: ago(10) });
  const built = (history) => [{ project: { name: 'Service-Desk', repo: SD, model: 'v3' }, model: { flagged: [gate] }, snap: snap(history) }];
  const w1 = deskWorld(built(new Map()), desk, NOWMS).home;
  assert.equal(w1.projects[0].unfinished, true);
  assert.deepEqual(w1.waiting, []);
  assert.match(textOf(drawHome(homeModel(w1))), /Checking Service-Desk…/);
  const w2 = deskWorld(built(new Map([['queue/P-005-dor-3.md', { oldest: ago(90), newest: ago(90) }]])), desk, NOWMS).home;
  assert.deepEqual(w2.waiting.map((e) => [e.id, e.due_at]), [['P-005-dor-3', ago(90)]]);
});

test('S-023 J1: the page asks for the reads the due times need: each open card\'s and merge card\'s history, a status file waiting on a missing card, every log month while a decision card is open; the function accepts those paths', () => {
  const tree = new Map([['queue/P-005-dor-3.md', { sha: 'a' }], ['queue/P-005-stop-6.md', { sha: 'b' }], ['queue/Q-028-merge-by-hand.md', { sha: 'c' }],
    ['status/P-004.toml', { sha: 'd' }], ['dispatch-log/2026-09.jsonl', { sha: 'e' }], ['dispatch-log/2026-12.jsonl', { sha: 'f' }]]);
  const records = new Map([['status/P-004.toml', { ok: true, fields: { state: 'waiting-owner', gate: 'dor-fail', card: 1 } }]]);
  const need = neededReads({ name: 'Service-Desk', repo: SD, model: 'v3', defaultBranch: 'main' }, tree, records, new Date(NOW), { history: new Map() });
  for (const p of ['queue/P-005-dor-3.md', 'queue/P-005-stop-6.md', 'queue/Q-028-merge-by-hand.md', 'status/P-004.toml']) {
    assert.ok(need.optional.history.includes(p) || need.history.includes(p), `${p} not asked for`);
    assert.ok(HISTORY_PATH_RE.test(p), `${p} refused by the function`);
  }
  assert.ok(need.optional.blobs.some((b) => b.path === 'dispatch-log/2026-09.jsonl'), 'an older log month not asked for');
  // read once per device: a path whose history is held is not asked again
  const again = neededReads({ name: 'Service-Desk', repo: SD, model: 'v3', defaultBranch: 'main' }, tree, records, new Date(NOW),
    { history: new Map([['queue/P-005-dor-3.md', { oldest: ago(9), newest: ago(9) }]]) });
  assert.ok(!again.optional.history.includes('queue/P-005-dor-3.md'));
});

// ---------- round 2 (rulings-2, the Reviewer's findings 1, 2, 3 and 6, with the Reviewer's probes as cases) ----------
test('Round 2, finding 1: a deploy is never dated from another run\'s deployment, nor from any deployment when the run has no commit (probe rev1/dep.mjs)', () => {
  const runA = { id: 111, run_attempt: 1, head_sha: 'abc', run_started_at: '2026-12-01T10:00:00Z' };
  const B = { id: 2, sha: 'abc', environment: 'production', created_at: '2026-12-01T11:00:00Z' };
  const bStatus = { 2: [{ state: 'waiting', created_at: '2026-12-01T11:00:02Z', target_url: 'https://github.com/o/r/actions/runs/222/job/9' }] };
  assert.deepEqual(deployDue(runA, [B], bStatus), { due: null, needs: ['the deployment run 111 attempt 1 made'] });
  const z = deployDue({ ...runA, head_sha: undefined }, [{ id: 3, sha: 'zzz', created_at: '2026-12-01T12:00:00Z' }], { 3: [{ state: 'waiting', created_at: '2026-12-01T12:00:01Z' }] });
  assert.equal(z.due, null);
  // a candidate whose statuses are not read yet is asked for, never passed over for a later one
  const own = { id: 4, sha: 'abc', created_at: '2026-12-01T10:30:00Z' };
  assert.deepEqual(deployDue(runA, [own, B], bStatus).needs, ['deployment 4\'s statuses']);
  // a status naming no run is not the run's own
  assert.equal(deployDue(runA, [own], { 4: [{ state: 'waiting', created_at: '2026-12-01T10:30:02Z' }] }).due, null);
  // with its own deployment read beside B's, the run's own waiting status gives the time
  const ownStatus = { ...bStatus, 4: [{ state: 'waiting', created_at: '2026-12-01T10:30:02Z', target_url: 'https://github.com/o/r/actions/runs/111/job/7' }] };
  assert.deepEqual(deployDue(runA, [B, own], ownStatus), { due: '2026-12-01T10:30:02Z', needs: null });
});

const stopCard = (cosWord) => ({ kind: 'card', key: 'card:queue/P-001-stop-3.md', title: 'P-001 stop-3: What next?', raisedAt: null,
  card: { path: 'queue/P-001-stop-3.md', item: 'P-001', gate: 'stop', n: 3, parsed: { title: 'What next?' }, cos: { word: cosWord } } });
test('Round 2, finding 2: the page asks for a decision card\'s notes history, the function accepts its path, and the notes\' adding commit dates the card (probe rev1/notes.mjs)', () => {
  const sha = 'a'.repeat(40);
  const tree = new Map([['queue/P-001-stop-3.md', { sha }], ['decisions/P-001/stop-3-notes.md', { sha }], ['dispatch-log/2026-12.jsonl', { sha }]]);
  const r = neededReads({ repo: 'o/r', model: 'v3' }, tree, new Map(), new Date('2026-12-10T00:00:00Z'), {});
  assert.ok(r.optional.history.includes('decisions/P-001/stop-3-notes.md'));
  assert.ok(HISTORY_PATH_RE.test('decisions/P-001/stop-3-notes.md'));
  assert.ok(!HISTORY_PATH_RE.test('decisions/P-001/../x-3-notes.md') && !HISTORY_PATH_RE.test('decisions/p-001/stop-3-notes.md'));
  // read once: a held history is not asked again
  const again = neededReads({ repo: 'o/r', model: 'v3' }, tree, new Map(), new Date('2026-12-10T00:00:00Z'),
    { history: new Map([['decisions/P-001/stop-3-notes.md', { oldest: ago(9), newest: ago(9) }]]) });
  assert.ok(!again.optional.history.includes('decisions/P-001/stop-3-notes.md'));
  // on the page: card entry 48 h ago (due 24 h ago); notes with a recommended word added 30 h ago, untouched since
  const LOG = 'dispatch-log/2026-12.jsonl';
  const desk = { states: new Map([['Service-Desk', { lastSuccessAt: NOWMS - 60000, failure: null }]]), openedAt: NOWMS - 30 * 60000, portfolio: () => null };
  const snap = (history) => ({ tree: new Map([['queue/P-001-stop-3.md', {}], ['decisions/P-001/stop-3-notes.md', {}], [LOG, {}]]), headAt: ago(10), history,
    records: new Map([[LOG, { entries: [{ shape: 'card', item: 'P-001', gate: 'stop', card: 3, time: ago(48 * 60) }] }]]) });
  const world = (history) => deskWorld([{ project: { name: 'Service-Desk', repo: SD, model: 'v3' }, model: { flagged: [stopCard('Approve')] }, snap: snap(history) }], desk, NOWMS).home;
  const unread = world(new Map());
  assert.equal(unread.projects[0].unfinished, true, 'until the notes\' adding commit is read, the project is being read');
  const read = world(new Map([['decisions/P-001/stop-3-notes.md', { oldest: ago(30 * 60), newest: ago(30 * 60) }]]));
  assert.deepEqual(read.waiting.map((e) => [e.id, e.due_at]), [['P-001-stop-3', ago(30 * 60)]]);
  // notes changed after they reached main: their earlier version is no read S-020:553 allows, so the entry stays undated (a stop)
  const changed = world(new Map([['decisions/P-001/stop-3-notes.md', { oldest: ago(30 * 60), newest: ago(60) }]]));
  assert.equal(changed.projects[0].unfinished, true);
  // S-027 AC6: read whole once in this opening, its steps stand as that read had them until it is whole again
  assert.deepEqual(changed.waiting.map((e) => [e.id, e.due_at]), [['P-001-stop-3', ago(30 * 60)]]);
});

test('Round 2, finding 3: a single hold card\'s adding commit is asked for, as for several, in a project of either model (probe rev1/hold.mjs)', () => {
  const sha = 'a'.repeat(40);
  const tree = new Map([['queue/ci-hold-0123456789ab.md', { sha }], ['status/P-001.toml', { sha }]]);
  for (const model of ['v3', 'v2']) {
    const r = neededReads({ repo: 'o/r', model }, tree, new Map(), new Date('2026-12-01T00:00:00Z'), {});
    assert.ok([...r.history, ...r.optional.history].includes('queue/ci-hold-0123456789ab.md'), model);
    const held = neededReads({ repo: 'o/r', model }, tree, new Map(), new Date('2026-12-01T00:00:00Z'),
      { history: new Map([['queue/ci-hold-0123456789ab.md', { oldest: ago(9), newest: ago(9) }]]) });
    assert.ok(![...held.history, ...held.optional.history].includes('queue/ci-hold-0123456789ab.md'), `${model}: read once`);
  }
});

// ---------- S-023 AC14a and the view ----------
const FOUR = 'S-018/cases/d2/S018-D2-four-projects.json';
test('S-023 AC14a in the view: `opened_at` reaches home; no read ever worked: AC14a\'s words, each project being read; a kept read: AC14\'s words with its time', () => {
  const c = load(FOUR);
  c.projects.forEach((p) => { p.read_at = { ok: null, failed: '2026-12-03T17:59:00Z' }; });
  const v = run({ ...c, kind: 'view', address: '#/t/', opened_at: '2026-12-03T17:55:00Z', now: '2026-12-03T18:00:00Z' });
  assert.match(v.text, /Late: no read has worked in the 5 minutes since the desk opened\. The desk reads every 2 minutes, so nothing here is known yet\./);
  for (const p of c.projects) assert.match(v.text, new RegExp(`Checking ${p.project.split('/').pop()}…`));
  // exactly 4 minutes: no banner ("more than 4 minutes")
  const v4 = run({ ...c, kind: 'view', address: '#/t/', opened_at: '2026-12-03T17:56:00Z', now: '2026-12-03T18:00:00Z' });
  assert.doesNotMatch(v4.text, /Late:/);
  c.projects[0].read_at = { ok: '2026-12-03T17:55:00Z', failed: '2026-12-03T17:59:00Z' };
  c.projects[0].kept = true;
  const k = run({ ...c, kind: 'view', address: '#/t/', opened_at: '2026-12-03T17:55:00Z', now: '2026-12-03T18:00:00Z' });
  assert.match(k.text, /Late: the last read was 5 minutes ago\. The desk reads every 2 minutes, so this is from 11:55 am and may have changed\./);
  assert.doesNotMatch(k.text, /no read has worked/);
});

// ---------- piece 9's Design follow-up 1 ----------
test('Design follow-up 1 (piece 9 round 3): a project first not shown, then not read: the can\'t-read block uses the kept read\'s time, as its rows do', () => {
  const states = { 'Service-Desk': { lastSuccessAt: NOWMS - 20 * 60000, failure: null } };
  const desk = { states: new Map(Object.entries(states)), openedAt: NOWMS - 60 * 60000, portfolio: () => null };
  const LOG = 'dispatch-log/2026-12.jsonl';
  const stop = { kind: 'card', key: 'card:queue/P-005-stop-6.md', title: 'P-005 stop-6: What next?', raisedAt: null,
    card: { path: 'queue/P-005-stop-6.md', item: 'P-005', gate: 'stop', n: 6, parsed: { title: 'What next?' }, cos: { word: null } } };
  const snap = { tree: new Map([['queue/P-005-stop-6.md', {}], [LOG, {}]]), history: new Map(), headAt: ago(30),
    records: new Map([[LOG, { entries: [{ shape: 'card', item: 'P-005', gate: 'stop', card: 6, time: ago(48 * 60) }] }]]) };
  const P = { name: 'Service-Desk', repo: SD, model: 'v3' };
  deskWorld([{ project: P, model: { flagged: [stop] }, snap }], desk, NOWMS - 20 * 60000); // the read the rows come from (11:05 am)
  states['Service-Desk'].lastSuccessAt = NOWMS - 10 * 60000; // a newer read the page could not draw (11:15 am)
  deskWorld([{ project: P, box: {}, error: new Error('boom') }], desk, NOWMS - 10 * 60000);
  states['Service-Desk'].failure = { reason: 'network', since: NOWMS - 5 * 60000 }; // then its reads fail
  const m = homeModel(deskWorld([{ project: P, model: { flagged: [] }, snap }], desk, NOWMS).home);
  const t = textOf(drawHome(m));
  const panel = textOf({ tag: 'section', attrs: {}, children: panelNodes(m) });
  assert.match(panel, /As last read, at 11:05 am: the desk can’t read Service-Desk now/);
  assert.match(t, /Can’t read since 11:05 am So nothing from Service-Desk after 11:05 am shows/);
  // the page-wide Late banner tells the desk's newest read (11:15 am); the project's rows and block never do
  assert.doesNotMatch(panel.slice(panel.indexOf('Your actions')), /11:15 am/);
  assert.doesNotMatch(t.slice(t.indexOf('Projects')), /11:15 am/);
});

// ---------- S-022 AC4, AC5: the stall ----------
// join-test: S-022/J2
const ac8 = (name) => load(`S-018/cases/ac8/${name}.json`);
const stepOf = (c, source) => readTimeline(c).events.filter((e) => String(e.source).startsWith(source));
test('S-022 AC4: the clock restarts at a later record: running 1 h 43 min after it, stalled 2 h 13 min after it, though the dispatch is older', () => {
  assert.deepEqual(stepOf(ac8('S022-AC8-step-restarted'), 'dispatch-log/2026-11.jsonl:88@').map((e) => e.state), ['running']);
  assert.deepEqual(stepOf(ac8('S022-AC8-step-restarted-stalled'), 'dispatch-log/2026-11.jsonl:88@').map((e) => [e.state, e.title]), [['stalled', 'A step stalls']]);
  // a record after the moment of the read is not in it: the clock does not restart for it
  const c = ac8('S022-AC8-step-restarted');
  assert.deepEqual(stepOf({ ...c, now: '2026-11-03T21:47:00Z' }, 'dispatch-log/2026-11.jsonl:88@').map((e) => e.state), ['stalled']);
});

test('S-022 AC4: a step is ended by the first outcome line naming its item and route with its role, the session\'s time need not match (Q-006\'s source check)', () => {
  assert.deepEqual(stepOf(ac8('S022-AC8-ended-session-time'), 'dispatch-log/2026-10.jsonl:119@'), []);
});

test('S-022 AC5: a step of the automatic checks with no ending record is a `check` event, running then stalled; with its outcome on main, that line\'s event is the step\'s', () => {
  const run1 = stepOf(ac8('S022-AC8-checks-running'), 'dispatch-log/2026-11.jsonl:263@');
  assert.deepEqual(run1.map((e) => [e.kind, e.state, e.title, e.who, e.writer, e.recorded_at, e.occurred_at, e.piece]),
    [['check', 'running', 'The automatic checks on the builder\'s work', 'the automatic checks', 'the Orchestrator', '2026-11-11T07:14:54Z', NR, 'P-003']]);
  assert.deepEqual(stepOf(ac8('S022-AC8-checks-stalled'), 'dispatch-log/2026-11.jsonl:263@').map((e) => e.state), ['stalled']);
  const ended = readTimeline(ac8('S022-AC8-checks-ended')).events.filter((e) => e.kind === 'check' && e.piece === 'P-003');
  assert.deepEqual(ended.map((e) => String(e.source).split('@')[0]), ['dispatch-log/2026-11.jsonl:264']);
});

// ---------- S-022 AC6 to AC8, AC11: the reader's corrections (AC9 stopped: the locked J1 case S018-J1-experiment-checks-and-x expects its frozen event without the files AC9 needs) ----------
const spec = (l3) => `# Spec S-031 — A thing\n\n${l3}\nwork-type: feature\n`;
const crafted = (extra = {}) => readTimeline({ kind: 'read', now: '2026-12-10T00:00:00Z', projects: [{ project: SD, main: 'c3',
  files: { 'specs/S-031.md': spec('status: superseded   frozen_at: 2026-12-01'), 'research/Q-040.md': 'MEMO: not a title\nno heading here\n',
    'research/Q-041-memo.md': 'Intro\n# What the sources say\n' },
  files_at: { c1: { 'specs/S-031.md': spec('status: draft') }, c2: { 'specs/S-031.md': spec('status: frozen   frozen_at: 2026-12-09') } },
  commits: [commit('c1', '2026-12-01T00:00:00Z', [{ filename: 'specs/S-031.md', status: 'added' }, { filename: 'research/Q-040.md', status: 'added' }, { filename: 'research/Q-041-memo.md', status: 'added' }]),
    commit('c2', '2026-12-02T00:00:00Z', [{ filename: 'specs/S-031.md', status: 'modified' }], ['c1']),
    commit('c3', '2026-12-03T00:00:00Z', [{ filename: 'specs/S-031.md', status: 'modified' }], ['c2'])], ...extra }] }).events;

test('S-022 AC6: a research event\'s title is the file\'s first `# ` line, else not recorded; never the row\'s name or a `MEMO:` line', () => {
  const ev = crafted();
  assert.equal(ev.find((e) => e.source.startsWith('research/Q-040.md@')).title, NR);
  assert.equal(ev.find((e) => e.source.startsWith('research/Q-041-memo.md@')).title, 'What the sources say');
});

test('S-022 AC7: `Agent-Session: <session id>/<role>-<brief>` names the session before the first `/`, for a commit as for a merge', () => {
  const c = commit('m1', '2026-12-01T00:00:00Z', [{ filename: 'x.md', status: 'added' }]);
  c.commit.message = 'Work\n\nAgent-Session: session_01ABC/builder-90\nSpec: S-031';
  c.commit.author.name = 'builder';
  const ev = readTimeline({ kind: 'read', now: '2026-12-10T00:00:00Z', projects: [{ project: SD, main: 'm1', files: { 'x.md': 'x' }, commits: [c] }] }).events;
  const sessions = ev.map((e) => e.session).filter((s) => s && s !== NR);
  assert.ok(sessions.length > 0);
  assert.deepEqual([...new Set(sessions.map((s) => s.id))], ['session_01ABC']);
});

test('S-022 AC8: a plan.md heading of any level naming ", round <k>", inside brackets too, matches round <k>', () => {
  const files = { 'reviews/S-015/plan.md': '# Plan review\n\n### Verdict (the Critic\'s, for the plan review of S-015, round 2)\n\nVerdict: PASS\n' };
  const kept = keptRounds(files, Object.keys(files), { rounds: () => [], isCold: () => false });
  assert.deepEqual(kept.map((k) => k.key), ['S-015 plan 2']);
});

test('S-022 AC11: with the files at each commit in the read, the uptake is the commit whose ledger first names model S-042 while its first parent\'s does not, with the version at 3.9.0 or later', () => {
  const ledger = (withEntry) => `# Ledger\n\n## L-0001 — start\ntype: ruling\ndate: 2026-11-01\ndecided_by: owner\n${withEntry ? '\n## L-0062 — take model S-042\ntype: note\ndate: 2026-11-04\n' : ''}`;
  const both = (status) => [{ filename: 'docs/LEDGER.md', status }, { filename: 'governance/OPERATING_MODEL_VERSION', status }];
  const cs = [commit('u0', '2026-11-01T00:00:00Z', both('added')), commit('u1', '2026-11-05T00:00:00Z', both('modified'), ['u0']),
    commit('u2', '2026-11-10T00:00:00Z', both('modified'), ['u1'])];
  const p = { project: SD, main: 'u2', files: { 'docs/LEDGER.md': ledger(true), 'governance/OPERATING_MODEL_VERSION': '3.10.0\n' }, commits: cs,
    files_at: { u0: { 'docs/LEDGER.md': ledger(false), 'governance/OPERATING_MODEL_VERSION': '3.8.0\n' },
      u1: { 'docs/LEDGER.md': ledger(false), 'governance/OPERATING_MODEL_VERSION': '3.9.0\n' },
      u2: { 'docs/LEDGER.md': ledger(true), 'governance/OPERATING_MODEL_VERSION': '3.10.0\n' } } };
  const idx = commitIndex(p);
  // the entry's date (4 November) would point at u1; the files show u2 first holds the entry
  assert.equal(idx.mainLine[uptakeIndex(p, idx)].sha, 'u2');
});

test('Round 2, finding 6: S-022 AC11 includes the root commit: a root whose ledger names model S-042 at 3.9.0 or later is the uptake', () => {
  const ledger = '# Ledger\n\n## L-0001 — take model S-042\ntype: ruling\ndate: 2026-12-01\ndecided_by: owner\n';
  const both = [{ filename: 'docs/LEDGER.md', status: 'added' }, { filename: 'governance/OPERATING_MODEL_VERSION', status: 'added' }];
  const cs = [commit('r0', '2026-11-01T00:00:00Z', both), commit('r1', '2026-11-05T00:00:00Z', [{ filename: 'README.md', status: 'added' }], ['r0'])];
  const p = { project: SD, main: 'r1', files: { 'docs/LEDGER.md': ledger, 'governance/OPERATING_MODEL_VERSION': '3.9.0\n' }, commits: cs,
    files_at: { r0: { 'docs/LEDGER.md': ledger, 'governance/OPERATING_MODEL_VERSION': '3.9.0\n' } } };
  const idx = commitIndex(p);
  // the entry's date (1 December) names no commit on or after it: the old reading finds none
  assert.equal(idx.mainLine[uptakeIndex(p, idx)].sha, 'r0');
  // a root at 3.8.0 is not the uptake
  const old = { ...p, files_at: { r0: { 'docs/LEDGER.md': ledger, 'governance/OPERATING_MODEL_VERSION': '3.8.0\n' } } };
  assert.equal(uptakeIndex(old, commitIndex(old)), null);
});

// ---------- S-022 AC14 ----------
test('S-022 AC14: in dark the selected tab\'s icon is accent-text (#6cb4ff) on fill-selected (#3a3a3c); light stays accent', () => {
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-tab\[aria-current="page"\] \{ width: 74px; background: var\(--fill-selected\); color: var\(--accent\); \}/);
  assert.match(css, /@media \(prefers-color-scheme: dark\) \{ \.tl-tab\[aria-current="page"\] \{ color: var\(--accent-text\); \} \}/);
  const dark = css.slice(css.indexOf('@media (prefers-color-scheme: dark) {\nhtml.tl-page, .tl {'));
  assert.match(dark, /--accent-text: #6cb4ff;/);
  assert.match(dark, /--fill-selected: #3a3a3c;/);
});

test('splitWaiting keeps an entry with a due time and sets aside one with what it needs', () => {
  const got = splitWaiting([{ id: 'a', kind: 'gate', due_at: '2026-01-01T00:00:00Z' }, { id: 'b', kind: 'hold', due_at: null, needs: ['x'] }]);
  assert.deepEqual([got.dated.map((e) => e.id), got.needs], [['a'], [{ id: 'b', kind: 'hold', needs: ['x'] }]]);
  assert.equal(projectWaiting({ project: SD, main: 'h', files: {}, commits: [] }, NOW).length, 0);
});
