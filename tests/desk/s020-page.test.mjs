// A project's page on the timeline (S-020 M7, the sizing order's piece 10). The Builder's own tests; the locked checks are
// tests/acceptance/S-018/d2-ac11-paging, d2-ac47-numbers, d2-j3-screens, d2-j15-at-work and d2-ac12-13-53-56-words,
// run by tests/acceptance/S-023/ through tests/desk/S-018/adapter.mjs.
//  - AC11: the list folded unless opened, in pages from the newest, back to the first record; the earlier line;
//  - AC12: a commit naming `Spec:` feeds its spec's milestones, drawn under that milestone's row with its id in grey;
//  - AC47, S-022 AC1 to AC3: the rows' numbers are the reader's; a milestone not begun of a phase drawn is a row after the
//    begun ones, in its plan's order;
//  - AC49, J15: At work now, the sessions placed in the project (AC51), the runs at work, "unknown" on a failed read, and
//    "Checking" while a part the page needs is unread;
//  - the live page's wiring (src/public/timeline.js): a project's page drawn from the desk's state.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageModel, pageNode, sessionsNode, drawnRows, listTree, windowOf, earlierWords, writerWords, sessionName, planNames, PAGE_SIZE, NR } from '../../src/lib/tl-page.js';
import { textOf, toHtml, shellTree } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  recorded_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is · phase: Build\n- The third thing (M3) · done when it is · phase: Launch\n\n## 4. Next\n' };
const numbered = (events, files = PLAN) => {
  const levels = [];
  numberEvents(events, () => files, () => [], levels);
  return levels;
};
const model = (events, over = {}) => {
  const levels = numbered(events, over.files || PLAN);
  return pageModel({ now: NOW, project: REPO, events, levels, files: PLAN, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });
};

test('AC11: a project with 50 events draws the newest page first, with a line for the earlier ones; each page adds the one before it', () => {
  const events = Array.from({ length: 50 }, (_, k) => ev(k + 1));
  let m = model(events);
  let rows = drawnRows(m).filter((x) => x.item === 'event');
  assert.equal(rows.length, PAGE_SIZE);
  assert.equal(rows[rows.length - 1].event, events[49].id, 'the newest event is drawn, last, before Now');
  const first = drawnRows(m)[0];
  assert.equal(first.item, 'earlier');
  assert.match(first.title, /^Earlier this month: 30 more events, 1 Dec$/);
  m = model(events, { view: { pages: 2 } });
  assert.equal(drawnRows(m).filter((x) => x.item === 'event').length, 2 * PAGE_SIZE);
  m = model(events, { view: { pages: 3 } });
  assert.equal(drawnRows(m).filter((x) => x.item === 'event').length, 50);
  assert.ok(!drawnRows(m).some((x) => x.item === 'earlier'), 'no earlier line once the first record is drawn');
});

test('AC11, ProjectStates: on a quiet project whose earlier events are all this month, the line is the month\'s earlier work', () => {
  const events = Array.from({ length: 30 }, (_, k) => ev(k + 1));
  assert.match(earlierWords(model(events)), /^Earlier this month: 10 more events, 1 Dec$/);
  const busy = model(events, { waiting: [{ id: 'P-001-stop-1', project: REPO, kind: 'card', name: 'Stop card', due_at: NOW, holds_up: NR }] });
  assert.match(earlierWords(busy), /^Earlier: /, 'a project with something waiting is not quiet');
});

test('AC11: milestones are folded unless opened, but the one holding the newest event is open; "open folds" opens every one', () => {
  const events = [ev(1, { milestones: ['M1'] }), ev(2, { milestones: ['M1'] }), ev(3, { milestones: ['M2'] }), ev(4)];
  const m = model(events);
  const rows = drawnRows(m);
  const items = rows.map((x) => `${x.item} ${x.number}`);
  assert.deepEqual(items.slice(0, 4), ['phase 3', 'milestone 3.1', 'milestone 3.2', 'event 5'], 'the newest event is the project\'s own: no fold opens for it');
  const inM2 = drawnRows(model([ev(1, { milestones: ['M1'] }), ev(2, { milestones: ['M1'] }), ev(3), ev(4, { milestones: ['M2'] })])).map((x) => `${x.item} ${x.number}`);
  assert.deepEqual(inM2.slice(0, 5), ['phase 3', 'milestone 3.1', 'milestone 3.2', 'event 3.2.1', 'event 5'], 'the fold holding the newest event is open');
  const all = drawnRows(model(events, { view: { open: 'all' } })).map((x) => `${x.item} ${x.number}`);
  assert.deepEqual(all.slice(0, 6), ['phase 3', 'milestone 3.1', 'event 3.1.1', 'event 3.1.2', 'milestone 3.2', 'event 3.2.1']);
  assert.deepEqual(all.slice(-4), ['event 5', 'now null', 'at work null', 'ahead null']);
  // the folded milestone draws no rows of its own in the markup either, until it is opened
  const html = toHtml(pageNode(m));
  assert.ok(!html.includes(events[0].id), 'a folded milestone\'s events are not drawn');
  assert.ok(html.includes(events[3].id), 'the project\'s own event is drawn');
});

test('AC12, PlainTitle: a milestone\'s row draws its plan\'s name with its own id in grey; a standard milestone\'s id is hidden', () => {
  const events = [ev(1, { milestones: ['M1'] }), ev(2, { milestones: ['Build-2'] })];
  const rows = drawnRows(model(events, { view: { open: 'all' } })).filter((x) => x.item === 'milestone');
  const m1 = rows.find((x) => x.code === 'M1');
  assert.equal(m1.title, 'The first thing');
  const std = rows.find((x) => x.title === 'The work is built');
  assert.ok(std, 'the standard milestone is drawn by its plain name');
  assert.equal(std.code, null);
  const t = textOf(pageNode(model(events, { view: { open: 'all' } })));
  assert.ok(!t.includes('Build-2'));
});

test('AC11, AC47: a milestone not begun of a phase drawn is a row after the begun ones, in its plan\'s order; a phase with no events is not drawn (S-022 AC1)', () => {
  const events = [ev(1, { milestones: ['M2'] })];
  const rows = drawnRows(model(events, { view: { open: 'all' } }));
  const lv = rows.filter((x) => ['phase', 'milestone'].includes(x.item)).map((x) => `${x.item} ${x.number} ${x.code || x.title}`);
  assert.deepEqual(lv, ['phase 3 Build', 'milestone 3.1 M2', 'milestone 3.2 M1']);
  assert.ok(!rows.some((x) => x.item === 'phase' && x.title === 'Launch'), 'Launch has no events: it stays in Ahead');
});

test('AC12: a commit naming `Spec:` feeds the milestones its spec\'s header names, and its own `Milestone:` line comes first', () => {
  const spec = '# Spec S-007 — A thing\n\nwork-type: feature   design_id: P-001   milestones: M2\n';
  const c = (sha, msg) => ({ sha, parents: [{ sha: 'p' }], commit: { message: msg, author: { name: 'builder', date: '2026-12-02T00:00:00Z' }, committer: { date: '2026-12-02T00:00:00Z' } } });
  const r = readTimeline({ now: NOW, projects: [{ project: REPO, main: 'a'.repeat(40), files: { ...PLAN, 'specs/S-007.md': spec },
    commits: [c('a'.repeat(40), 'Build it\n\nAgent-Session: s1\nSpec: S-007'), c('b'.repeat(40), 'Own line\n\nMilestone: M1\nSpec: S-007'), c('c'.repeat(40), 'No spec')] }] });
  const byMsg = (t) => r.events.find((e) => e.kind === 'commit' && e.title === t);
  assert.deepEqual(byMsg('Build it').milestones, ['M2']);
  assert.deepEqual(byMsg('Own line').milestones, ['M1']);
  assert.equal(byMsg('No spec').milestones, NR);
});

// join-test: S-020/J3
test('J3: each row draws its record\'s fields; the writer in the card map\'s words; the marks; a rolled-up line on its host', () => {
  const host = ev(2, { kind: 'other', title: 'Spec S-007 written', state_word: 'Done' });
  const events = [ev(1, { rolls_into: host.id, title: 'its commit' }), host, ev(3, { occurred_at: NR, writer: 'the Orchestrator' })];
  numbered(events);
  const m = model(events);
  const rows = drawnRows(m).filter((x) => x.item === 'event');
  assert.deepEqual(rows.map((x) => x.event), [host.id, events[2].id]);
  assert.deepEqual(rows[0].rolled_up, [events[0].id]);
  assert.deepEqual(rows[1].marks, ['recorded at']);
  const t = textOf(pageNode(m));
  assert.ok(t.includes('the scheduler') && !/Orchestrator/.test(t), 'the Orchestrator is the scheduler on screen (AC53)');
  assert.ok(t.includes('1 change: its commit'));
  assert.equal(writerWords('agent chief-of-staff'), 'the Chief of Staff');
  assert.equal(writerWords('agent definer'), 'the spec writer');
});

const SESSION = { session: 'session_A', role: 'Chief of Staff', started_at: '2026-12-10T15:00:00Z', ended_at: null, doing: 'Building the page', name: NR, projects: NR, handover_needed: NR };
const startOf = (s, over = {}) => ev(0, { id: `${REPO}/session start/${s.session}`, kind: 'session start', title: s.doing, number: null, occurred_at: s.started_at, recorded_at: s.started_at,
  session: { id: s.session, from: 'session lines' }, reconstructed: true, supported_by: ['x'], ...over });

// join-test: S-020/J15
test('AC49, J15: At work now names the open session with its "Set out to:" line and each run at work by its workflow and since when', () => {
  const runs = [{ id: 1, name: 'deploy', status: 'waiting', run_started_at: '2026-12-10T17:00:00Z', html_url: 'https://github.com/acme/Desk/actions/runs/1' },
    { id: 2, name: 'ci', status: 'completed', run_started_at: '2026-12-10T16:00:00Z', html_url: 'u2' }];
  const m = model([startOf(SESSION)], { sessions: [SESSION], runsActive: runs });
  assert.deepEqual(m.atWork, { project: REPO, runs: [{ workflow: 'deploy', status: 'waiting', since: '2026-12-10T17:00:00Z', html_url: runs[0].html_url }], sessions: ['session_A'], pipeline: null });
  const t = textOf(pageNode(m));
  assert.ok(t.includes('Set out to: Building the page'));
  assert.ok(t.includes('deploy · waiting since 11:00 am'));
  assert.ok(!/no AI session (here|at work)/i.test(t));
});

test('AC5, AC49: with every run held for the owner\'s approval and no session, At work now\'s dot is amber and still, its words the same; anything moving keeps it green', () => {
  const desk = 'shumpmaster/Service-Desk';
  const run = (id, status) => ({ id, name: 'desk-deploy', status, run_started_at: '2026-12-10T17:00:00Z', html_url: `u${id}` });
  const page = ({ events = [], ...over } = {}) => pageNode(model(events, { project: desk, runsActive: [run(1, 'waiting')], ...over }));
  const dot = (over) => /data-k="tl-at-work"[^>]*><i class="([^"]*)"/.exec(toHtml(page(over)))[1];
  assert.equal(dot(), 'd held');
  assert.ok(textOf(page()).includes('desk-deploy · waiting since 11:00 am'));
  assert.equal(dot({ runsActive: [run(1, 'waiting'), run(2, 'in_progress')] }), 'd');
  assert.equal(dot({ events: [startOf(SESSION, { project: desk })], sessions: [{ ...SESSION, projects: [desk] }] }), 'd', 'a session is at work');
  assert.equal(dot({ project: 'shumpmaster/Model-Lab' }), 'd', 'a project whose deploys do not need the owner');
  assert.equal(dot({ runsActive: [] }), 'd idle');
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-work \.d\.held \{ background: var\(--status-wait-dot\); \}/);
  assert.match(css, /\.tl-work \.d:not\(\.idle, \.unknown, \.held\) \{ animation: tl-pulse/);
});

test('AC49, L-0163: with no run and no open session, "No AI session at work", and under it the last one there by its plain name, and when it ended', () => {
  const row = (sessions) => { const find = (x) => (!x || typeof x !== 'object' ? null : Array.isArray(x) ? x.map(find).find(Boolean) : x.attrs && x.attrs['data-k'] === 'tl-at-work' ? x : find(x.children)); return find(pageNode(model(sessions.map((x) => startOf(x)), { sessions }))); };
  const work = (...sessions) => textOf(row(sessions)).trim();
  const ended = { ...SESSION, ended_at: '2026-12-10T16:00:00Z' };
  assert.match(work(ended), /No AI session at work\s*Last one: the Chief of Staff, ended 10:00 am$/);
  assert.ok(!/At work now|no AI session here/.test(work(ended)), work(ended));
  assert.match(work({ ...ended, name: 'Spec reviews' }), /Last one: Spec reviews, ended 10:00 am$/);
  assert.match(work({ ...ended, role: NR }), /Last one: an AI session, ended 10:00 am$/);
  // only what is known: an end line with no time says when it began, and with neither time its name alone
  assert.match(work({ ...ended, ended_at: NR }), /Last one: the Chief of Staff, began /);
  assert.match(work({ ...ended, ended_at: NR, started_at: NR }), /Last one: the Chief of Staff$/);
  // the last at work is the one that ended last, not the one that began last
  const long = { ...ended, session: 'session_long', name: 'The long one', started_at: '2026-12-08T10:00:00Z', ended_at: '2026-12-10T17:00:00Z' };
  assert.match(work(ended, long), /Last one: The long one, ended 11:00 am$/);
  assert.match(decodeURIComponent(row([ended, long]).attrs.href), /session_long/, 'the row opens the sheet at the one it names');
  assert.equal(sessionName({ ...SESSION, name: 'Spec reviews' }, { tz: 'America/Chicago' }), 'Spec reviews');
});

test('AC51: a session start that is neither placed by its commits nor named by its own record is in no project\'s list, and not at work here', () => {
  const free = startOf(SESSION, { reconstructed: false, supported_by: [] });
  const m = model([free, ev(1)], { sessions: [SESSION] });
  assert.ok(!drawnRows(m).some((x) => x.item === 'session start'));
  assert.deepEqual(m.atWork.sessions, []);
  const named = model([free, ev(1)], { sessions: [{ ...SESSION, projects: [REPO] }] });
  assert.ok(drawnRows(named).some((x) => x.item === 'session start'), 'a session whose own record names the project is placed there');
});

test('J15: a failed read makes the pipeline "unknown", shows the can\'t-read block, and never "no AI session here"', () => {
  const m = model([ev(1)], { read: { ok: '2026-12-10T17:40:00Z', failed: '2026-12-10T17:58:00Z' }, runsActive: [{ name: 'x', status: 'queued', created_at: NOW }] });
  assert.equal(m.atWork.pipeline, 'unknown');
  assert.deepEqual(m.atWork.runs, []);
  const t = textOf(pageNode(m));
  assert.match(t, /Can’t read since 11:40 am/);
  // AC5: no green dot beside what can't be read; it stays where a session is known to be at work
  const dot = (x) => /class="(d[^"]*)"/.exec(toHtml(pageNode(x)).split('data-k="tl-at-work"')[1])[1];
  assert.equal(dot(m), 'd unknown');
  assert.equal(dot(model([ev(1)], { sessions: [{ ...SESSION, projects: [REPO] }], runsActive: null, runsFailed: true })), 'd');
  assert.ok(!/no AI session (here|at work)/i.test(t));
});

test('S-020:553, AC14: a page whose events or runs are unread says "Checking <project>…", never quiet or "no AI session here"', () => {
  for (const over of [{ events: null }, { runsActive: null }]) {
    const m = pageModel({ now: NOW, project: REPO, events: [], levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });
    assert.equal(m.state, 'checking');
    const t = textOf(pageNode(m));
    assert.ok(t.includes('Checking Desk…'));
    assert.ok(t.includes('Checking for anything newer…'));
    assert.ok(!/no AI session (here|at work)/i.test(t));
  }
});

test('AC14: Now carries the page\'s as-of time; the sessions sheet lists the project\'s sessions newest first with the pipeline and Handover needed', () => {
  const older = { ...SESSION, session: 'session_B', started_at: '2026-12-09T15:00:00Z', ended_at: '2026-12-09T18:00:00Z', doing: 'An earlier day' };
  const m = model([startOf(SESSION), startOf(older)], { sessions: [older, SESSION], read: { ok: '2026-12-10T17:59:00Z', failed: null }, sheet: { kind: 'sessions', id: 'session_A' } });
  const t = textOf(pageNode(m));
  assert.ok(t.includes('Now · 11:59 am'), 'Now: the as-of time in blue, then the read line (Design 5)');
  const sheet = textOf(sessionsNode(m));
  assert.ok(sheet.indexOf('Building the page') < sheet.indexOf('An earlier day'), 'newest first');
  assert.ok(t.includes('At work now · all sessions'));
  assert.ok(t.includes('The pipeline') && t.includes('Handover needed'));
});

test('windowOf: rows with no time are always in the window; a fold opened reaches back as far as it needs', () => {
  const rows = [{ row: { time: null } }, ...Array.from({ length: 25 }, (_, k) => ({ row: { time: k } }))];
  const w = windowOf(rows, 1);
  assert.equal(w.hidden.length, 5);
  assert.equal(windowOf(rows, 1, 2).hidden.length, 2);
});

test('planNames: a plan\'s own milestones by name, phase and order; a dropped one is left out', () => {
  const p = planNames({ 'docs/projects/P-002.md': '## 3. Plan\n- One (M1) · done when x · phase: Design\n- Two (M2) · done when y · phase: Design · dropped\n## 4.' });
  assert.deepEqual([...p.keys()], ['M1']);
  assert.deepEqual(p.get('M1'), { name: 'One', phase: 'Design', order: 1 });
});

test('the shell draws the page inside the frame on a project\'s address, with Back', () => {
  const m = model([ev(1)]);
  const t = shellTree({ place: place('project', { project: REPO }), notFound: null, desk: null }, { project: (pl, banners) => pageNode(m, banners) });
  const html = toHtml(t);
  assert.ok(html.includes('data-k="tl-page"') && html.includes('data-k="tl-back"'));
  assert.ok(!html.includes('tl-empty'));
});

test('listTree: the session items take their place among the project\'s own rows by time', () => {
  const s = startOf({ ...SESSION, started_at: '2026-12-02T00:00:00Z' });
  const tree = listTree({ events: [ev(1, { number: '5' }), s, ev(100, { number: '6' })] });
  assert.deepEqual(tree.map((r) => r.item), ['event', 'session start', 'event']);
});
