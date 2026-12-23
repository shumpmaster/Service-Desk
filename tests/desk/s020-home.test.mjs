// S-020, M7 piece D: the timeline's home (AC9's home, AC14, AC15, AC16, AC18's rows and count, AC54), J4's list as home
// needs it (src/lib/tl-waiting.js), and what piece C's reviews carried here (a fresh open drops AC48's kept line, the
// kept line's shape check, the kept place's scroll put back once home is drawn). The Builder's own tests; the locked
// checks are tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs and s020-d2-j7-outside-check.test.mjs (through
// tests/desk/S-018/adapter.mjs's `view`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CONFIG } from './helpers.mjs';
import { repo } from './fake-desk.mjs';
import { loadOpened } from './opened-helpers.mjs';
import { loadSandbox, byClass, findAll } from './sandbox-helpers.mjs';
import { memStore } from './wa-fixtures.mjs';
import { openQuestionNames, waitingList, waitingRead, ranked, rankCompare, deployEntries, splitWaiting, NR } from '../../src/lib/tl-waiting.js';
import { homeModel, homeNode, bannerNodes, badgeOf, deskStatus, readStateOf, clockWords, spanWords, agoWords, holdsUpWords,
  phaseOfFiles, panelNodes, HOME_WORDS } from '../../src/lib/tl-home.js';
import { drawnWaiting } from './S-018/drawn.mjs';
import { shellTree, textOf, controlsOf, toHtml, SHELL_WORDS } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { saidLine, SAID_KEY, runsAtWork } from '../../src/public/timeline.js';
import { PLACE_KEY } from '../../src/lib/tl-place.js';
import { run } from './S-018/adapter.mjs';

const CASES = new URL('../acceptance/S-018/cases/d2/', import.meta.url).pathname;
const load = (rel) => JSON.parse(readFileSync(CASES + rel, 'utf8'));
const NOW = '2026-12-07T17:25:00Z';
const ago = (min) => new Date(Date.parse(NOW) - min * 60000).toISOString();
const SD = 'shumpmaster/Service-Desk';
const ML = 'shumpmaster/Model-Lab';
const PF = 'shumpmaster/portfolio';
const entry = (o) => ({ project: SD, kind: 'question', name: 'Question', title: 'A question', due_at: ago(60), changed_at: ago(60), open_key: 'k', holds_up: NR, ...o });
const drawHome = (m) => shellTree({ place: place('home'), notFound: null, desk: { banners: bannerNodes(m.status), badge: badgeOf(m) } }, { home: (pl, b) => homeNode(m, b) });
// S-028 AC4: what waits, in the panel
const drawPanel = (m) => ({ tag: 'section', attrs: {}, children: panelNodes(m) });

// ---------- J4's list, as home needs it ----------
test('J4\'s question rule: an open question is listed; one answered on main, a template and one answered by its owner-answer file in a project with no decisions/ are not', () => {
  const withDecisions = ['questions/P-005-a.md', 'questions/P-005-b.md', 'decisions/questions/P-005-b.md', 'questions/_TEMPLATE.md', 'decisions/P-005/dor-1.md'];
  assert.deepEqual(openQuestionNames(withDecisions).map((q) => q.name), ['P-005-a']);
  const noDecisions = ['questions/Q-033-approve-s041.md', 'questions/Q-034-x.md', 'reviews/S-041/_owner-answer-q033.md'];
  assert.deepEqual(openQuestionNames(noDecisions).map((q) => q.name), ['Q-034-x']);
  // in a project that keeps answer records, an owner-answer file is no answer: the question rule's path test is the answer record's
  assert.deepEqual(openQuestionNames([...noDecisions, 'decisions/P-001/dor-1.md']).map((q) => q.name), ['Q-033-approve-s041', 'Q-034-x']);
});

// S-023: the checks' real cases as S-023's runner hands them (its completed copies in place of the locked files), each
// entry dated from a record its read holds (AC1, AC2). An entry whose record the read does not hold is not on the list:
// its project is named under `checking` with that record (AC3); never a due time "not recorded".
const A = new URL('../acceptance/', import.meta.url).pathname;
const caseFiles = () => [[`${A}S-018/cases/d2/from-d3/`, `${A}S-023/cases/S-018/d2/from-d3/`], [`${A}S-020/cases/j4/`, `${A}S-023/cases/S-020/j4/`],
  [`${A}S-018/cases/d3-j4/`, `${A}S-023/cases/S-018/d3-j4/`]].flatMap(([d, copy]) => readdirSync(d).map((f) => {
  let p = d + f;
  try { readFileSync(copy + f); p = copy + f; } catch { /* no copy: the locked file */ }
  return [f, JSON.parse(readFileSync(p, 'utf8'))];
}));
test('J4 on the checks\' real cases (S-023\'s copies): every step each case expects is listed with its due time, none it says is not, and every due time is a time', () => {
  for (const [f, c] of caseFiles()) {
    if (c.kind !== 'waiting-list') continue;
    const r = waitingRead(c);
    const list = r.waiting;
    for (const x of c.expect_waiting || []) {
      const hits = list.filter((e) => Object.entries(x.match).every(([k, v]) => e[k] === v));
      if (x.match.id && x.match.id.startsWith('handover:')) continue; // AC59's handovers: M8's piece
      assert.equal(hits.length > 0, x.present, `${f}: ${JSON.stringify(x.match)} ${x.present ? 'not listed' : 'listed'} (${x.why || ''})`);
      if (!x.present) continue;
      for (const [k, v] of Object.entries(x.fields || {})) {
        if (v && typeof v === 'object' && 'instant' in v) assert.equal(Date.parse(hits[0][k]), Date.parse(v.instant), `${f}: ${x.match.id} ${k}`);
        else if (k !== 'holds_up') assert.deepEqual(hits[0][k], v, `${f}: ${x.match.id} ${k}`);
      }
      if (x.due_choice) assert.ok(x.due_choice.some((t) => Date.parse(t) === Date.parse(hits[0].due_at)), `${f}: ${x.match.id} due_at ${hits[0].due_at}`);
    }
    for (const e of list) {
      for (const k of ['id', 'project', 'kind', 'name', 'title', 'due_at', 'changed_at', 'open_key', 'holds_up', 'order', 'rank']) assert.ok(k in e, `${f}: ${e.id} has no ${k}`);
      assert.ok(Number.isFinite(Date.parse(e.due_at)) && Number.isFinite(Date.parse(e.changed_at)), `${f}: ${e.id} due_at ${e.due_at}, changed_at ${e.changed_at}`);
      assert.ok(!('needs' in e), `${f}: ${e.id} is listed while it needs a record`);
    }
  }
});

test('S-023 AC3: the known short cases: hold cards and a question whose adding commit the read lacks are kept off the list and named, never dated', () => {
  const short = new Set();
  for (const [f, c] of caseFiles()) {
    if (c.kind !== 'waiting-list') continue;
    for (const ch of waitingRead(c).checking) for (const x of ch.needs) {
      assert.match(x.needs.join(' '), /^the main-line commit adding (queue|questions)\//, `${f}: ${x.id}`);
      short.add(x.id);
    }
  }
  assert.deepEqual([...short].sort(), ['ci-hold-36132341d06c', 'ci-hold-5c01bb4f4ce3', 'ci-hold-821406df0efa', 'question:P-003-baseline-proof']);
});

test('J4\'s rank: a phase first, then the most milestones, then gates and stop cards, then the earliest due, then the id', () => {
  const es = [
    entry({ id: 'question:z', due_at: ago(500) }),
    entry({ id: 'question:one', holds_up: { phase: null, milestones: ['M7'] } }),
    entry({ id: 'question:three', holds_up: { phase: null, milestones: ['M6', 'M7', 'M8'] } }),
    entry({ id: 'P-005-dor-3', kind: 'gate', name: 'Design gate', holds_up: { phase: 'Design', milestones: [] } }),
    entry({ id: 'P-005-stop-6', kind: 'card', name: 'Stop card', holds_up: { phase: null, milestones: ['M7'] } }),
    entry({ id: 'question:a', due_at: ago(500) }),
  ];
  assert.deepEqual(ranked(es).map((e) => e.id), ['P-005-dor-3', 'question:three', 'P-005-stop-6', 'question:one', 'question:a', 'question:z']);
  assert.deepEqual(ranked(es).map((e) => e.rank), [1, 2, 3, 4, 5, 6]);
  assert.equal(rankCompare(es[0], es[0]), 0);
});

test('J4\'s deploys: each run awaiting review and attempt is its own entry, due at its deployment\'s first waiting status (S-023 AC1), only in a project marked deploysNeedOwner', () => {
  const env = (name) => [{ environment: { name }, reviewers: [{ type: 'User' }] }];
  const read = {
    runs: [{ id: 5, status: 'waiting', run_attempt: 2, head_sha: 'abc', run_started_at: ago(30) }, { id: 5, status: 'completed', run_attempt: 1 },
      { id: 6, status: 'waiting', run_attempt: 1 }, { id: 7, status: 'waiting' }],
    pending_deployments: { 5: env('production'), 6: [], 7: env('production') },
    // an earlier attempt's deployment (before this attempt started) and this attempt's, in another environment than
    // the run's pending deployments name: the deployment's own record governs (S-023 J1)
    deployments: [{ id: 21, sha: 'abc', environment: 'preview', created_at: ago(20) }, { id: 20, sha: 'abc', environment: 'production', created_at: ago(60) }],
    deployment_statuses: { 21: [{ state: 'waiting', created_at: ago(19), target_url: 'https://github.com/o/r/actions/runs/5/job/1' },
      { state: 'waiting', created_at: ago(18) }], 20: [{ state: 'waiting', created_at: ago(59) }] },
  };
  const got = deployEntries(SD, read);
  // run 6 awaits no review (no environment pending); run 7's attempt is not in the read, so no id can be made from it
  assert.deepEqual(got.map((e) => e.id), ['deploy:5/2']);
  assert.deepEqual([got[0].due_at, got[0].changed_at].map(Date.parse), [ago(19), ago(19)].map(Date.parse), 'due at the review request: the first waiting status of the deployment this attempt made');
  assert.deepEqual(deployEntries(SD, { ...read, deployments: [] }).map((e) => [e.due_at, e.needs]), [[null, ['the deployment run 5 attempt 2 made']]]);
  assert.deepEqual(deployEntries(SD, { ...read, deployment_statuses: {} }).map((e) => e.needs), [['deployment 21\'s statuses']]);
  assert.deepEqual(splitWaiting(deployEntries(SD, { ...read, deployments: [] })).dated, [], 'never listed with no due time');
  assert.deepEqual(deployEntries(ML, read), []);
});

// ---------- home's model and words ----------
const projects = (reads) => [SD, ML, PF].map((project, i) => ({ project, read: reads[i], events: [] }));
const okAll = () => projects([{ ok: ago(1), failed: null }, { ok: ago(1), failed: null }, { ok: ago(1), failed: null }]);

test('AC14: a project\'s read is being read, can\'t be read, or read; the desk is Late after 4 minutes without a good read', () => {
  assert.equal(readStateOf({ ok: null, failed: null }), 'checking');
  assert.equal(readStateOf({ ok: ago(5), failed: ago(1) }), 'cant');
  assert.equal(readStateOf({ ok: null, failed: ago(1) }), 'cant');
  assert.equal(readStateOf({ ok: ago(1), failed: ago(5) }), 'ok');
  assert.equal(deskStatus({ now: NOW, projects: projects([{ ok: ago(5) }, { ok: ago(6) }, { ok: null }]) }).late.minutes, 5);
  assert.equal(deskStatus({ now: NOW, projects: projects([{ ok: ago(4) }, { ok: ago(6) }, { ok: null }]) }).late, null, 'exactly 4 minutes is not late');
  assert.equal(deskStatus({ now: NOW, projects: projects([{ ok: null }, { ok: null }, { ok: null }]) }).late, null, 'nothing read yet is not late');
});

test('the words of time: Chicago time, a date before today, spans and ages', () => {
  assert.equal(clockWords('2026-12-07T17:25:00Z', NOW), '11:25 am');
  assert.equal(clockWords('2026-12-04T20:53:00Z', NOW), '4 Dec, 2:53 pm');
  assert.equal(clockWords('2026-12-07T06:05:00Z', NOW), '12:05 am');
  assert.equal(spanWords(103 * 60000), '1 h 43 min');
  assert.equal(spanWords(9 * 86400000 + 5), '9 days');
  assert.equal(agoWords(ago(1), NOW), '1 min ago');
  assert.equal(agoWords(ago(0.2), NOW), 'just now');
  assert.equal(agoWords(null, NOW), 'age unknown');
  assert.equal(holdsUpWords({ phase: 'Design', milestones: [] }), 'Holds up the Design phase');
  assert.equal(holdsUpWords({ phase: null, milestones: ['M6', 'M7', 'M8'] }), 'Holds up 3 milestones (M6, M7, M8)');
  assert.equal(holdsUpWords(NR), 'What it holds up: not recorded');
});

test('AC54: nothing waits and every project read: the calm line, its as-of time and age, no badge, "Needs you, nothing waiting"', () => {
  const m = homeModel({ now: NOW, projects: okAll(), waiting: [], feed: { feed: 'desk-notify', state: 'up', since: ago(9) } });
  assert.ok(m.calm);
  const t = textOf(drawHome(m));
  assert.match(t, /Nothing needs you\. Nothing waits on you in any of your 3 projects\. Read 1 min ago, as of 11:24 am\./);
  // home reads no session and no run, so it calls no project quiet; before a read has worked it is not green "Live" either
  assert.doesNotMatch(t, /\bquiet\b/);
  const one = homeModel({ now: NOW, projects: projects([{ ok: ago(1), failed: null }]).slice(0, 1), waiting: [], feed: null });
  assert.match(textOf(drawHome(one)), /Nothing waits on you in your one project\. Read /);
  for (const x of [t, textOf(drawHome(one))]) assert.doesNotMatch(x, /page says|AI team/, 'no page tells all that is at work');
  const lab = (x) => byTag(drawHome(x), (y) => /^lab\b/.test(y.attrs.class || ''))[0].attrs.class;
  assert.equal(lab(m), 'lab');
  assert.equal(lab(homeModel({ now: NOW, projects: projects([{ ok: null }, { ok: null }, { ok: null }]), waiting: [], feed: null })), 'lab unread');
  assert.match(t, /Live · as of 11:24 am/);
  assert.doesNotMatch(t, /Your actions|Stopped since|Late:|cannot tell a stopped feed/);
  assert.deepEqual(badgeOf(m), { count: 0, label: 'Needs you, nothing waiting' });
  assert.ok(controlsOf(drawHome(m)).some((c) => c.label === 'Needs you, nothing waiting'));
  assert.equal(byTag(drawHome(m), (x) => x.attrs.class === 'tl-tbadge').length, 0, 'no badge');
});

test('AC14, AC54: a project not yet read is "Checking …", left out of the quiet line, and "Nothing needs you" is never shown', () => {
  const ps = okAll();
  ps[2].read = { ok: null, failed: null };
  const m = homeModel({ now: NOW, projects: ps, waiting: [entry({ project: PF, id: 'x', rank: 1 })] });
  const t = textOf(drawHome(m));
  assert.match(t, /Nothing waits on you in Service-Desk, Model-Lab\. Checking portfolio…/, 'the period ends the quiet line before "Checking …" (Design round 2, finding 3)');
  assert.doesNotMatch(t, /Nothing needs you/);
  assert.equal(m.rows.length, 0, 'a project not read yet holds no entries');
  assert.deepEqual(badgeOf(m), { count: 0, label: 'Needs you, not known yet' }, 'no badge, and no "nothing waiting" while a project is being read');
});

test('AC16: a project that can\'t be read leaves the quiet group for a line of its own; its steps stay as last read, marked; the sentence says it may hold more', () => {
  const ps = okAll();
  ps[1].read = { ok: ago(30), failed: ago(1) };
  const m = homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ project: ML, id: 'question:Q-1' }), entry({ id: 'question:Q-2' })]) });
  const tree = drawHome(m);
  const t = textOf(tree);
  assert.match(t, /2 things need you ?, in 2 projects\. Model-Lab can’t be read right now, so it may hold more\./);
  assert.match(t, /Model-Lab Can’t read since 10:55 am So nothing from Model-Lab after 10:55 am shows, even something that waits on you\. What waits on you there: Unknown while the desk can’t read it\. Try again Open on GitHub/);
  assert.match(t, /Nothing waits on you in portfolio\./);
  assert.doesNotMatch(t, /Nothing waits on you in [^.]*Model-Lab/);
  const w = drawnWaiting(drawPanel(m), m);
  assert.deepEqual(w.map((x) => [x.id, x.as_of]), [['question:Q-1', ago(30)], ['question:Q-2', null]]);
  assert.match(textOf(drawPanel(m)), /As last read, at 10:55 am: the desk can’t read Model-Lab now/);
  // with nothing waiting and a project unreadable, home still never says nothing needs you
  const none = homeModel({ now: NOW, projects: ps, waiting: [] });
  assert.doesNotMatch(textOf(drawHome(none)), /Nothing needs you/);
  assert.match(textOf(drawHome(none)), /Model-Lab can’t be read right now, so it may hold more\./);
});

test('AC18: the priority list, in rank, each row numbered with its chip, its name and id, what is asked, what it holds up and its wait, and its two buttons', () => {
  const es = ranked([
    entry({ id: 'question:P-005-q', title: 'Which colour?', holds_up: { phase: null, milestones: ['M7'] }, due_at: ago(103) }),
    entry({ id: 'P-005-stop-6', kind: 'card', name: 'Stop card', title: 'What next?', holds_up: { phase: null, milestones: ['M6', 'M7'] }, due_at: ago(9 * 1440) }),
  ]);
  const m = homeModel({ now: NOW, projects: okAll(), waiting: es });
  const tree = drawHome(m);
  const t = textOf(tree);
  // S-028 AC6: home keeps one line and no card, then goes straight on to Projects; the cards are the panel's
  assert.match(t, /2 things need you ?, in 1 project\. Projects Service-Desk /);
  assert.equal(drawnWaiting(tree, m).length, 0);
  assert.match(textOf(drawPanel(m)), /^Needs you 2 Your actions, most important first Service-Desk Stop card What next\? Holds up 2 milestones \(M6, M7\) waiting 9 days Can’t be undone P-005-stop-6 Decide what’s next Show on timeline Service-Desk Question Which colour\? Holds up 1 milestone \(M7\) waiting 1 h 43 min question:P-005-q Answer Show on timeline/);
  // S-028 AC1: a line whose only value is "not recorded" is left off the card, and only that one
  const bare = textOf(byTag(drawPanel(homeModel({ now: NOW, projects: okAll(), waiting: ranked([entry({ id: 'P-005-stop-7', kind: 'card', name: 'Stop card', title: 'And now?', due_at: null })]) })), (x) => x.attrs.class === 'tl-prl-row')[0]);
  assert.equal(bare, 'Service-Desk Stop card And now? Can’t be undone P-005-stop-7 Decide what’s next Show on timeline');
  const html = toHtml(drawPanel(m));
  assert.ok(html.includes(`href="#/t/p/${encodeURIComponent(SD)}/s/card/P-005-stop-6"`), 'Decide what’s next opens the step\'s sheet');
  assert.ok(html.includes(`href="#/t/p/${encodeURIComponent(SD)}/s/question/question%3AP-005-q"`), 'Answer opens the question\'s sheet');
  assert.deepEqual(badgeOf(m), { count: 2, label: 'Needs you, 2 waiting' });
  assert.equal(byTag(tree, (x) => x.attrs.class === 'tl-tbadge')[0].children[0], '2');
  assert.equal(byTag(tree, (x) => x.attrs.class === 'tl-badge')[0].children[0], '2', 'the project\'s card counts its own');
  // the project with something waiting has its own card, before the quiet group
  assert.ok(t.indexOf('Projects Service-Desk') > 0 && t.indexOf('Service-Desk') < t.indexOf('Nothing waits on you in Model-Lab, portfolio'));
});

// join-test: S-020/J7
test('AC14, AC15: the banners on every page, under home\'s band and above what waits; the no-check line beside the as-of time', () => {
  const ps = projects([{ ok: ago(5) }, { ok: ago(6) }, { ok: ago(7) }]);
  const feed = { feed: 'desk-notify', state: 'stopped', since: ago(9) };
  const m = homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ id: 'question:q' })]), feed });
  const t = textOf(drawHome(m));
  assert.match(t, /^Stopped · as of 11:18 am Timeline Stopped since 11:16 am\. The outside check has not heard from the desk for 9 minutes\. Nothing here is new, and waiting items may already be done\. Late: the last read was 5 minutes ago\. The desk reads every 2 minutes, so this is from 11:20 am and may have changed\. 1 thing needs you/);
  for (const screen of ['needs', 'bell', 'more', 'words']) {
    const other = textOf(shellTree({ place: place(screen), notFound: null, desk: { banners: bannerNodes(m.status), badge: badgeOf(m) } }));
    assert.match(other, /^Stopped since 11:16 am\. .* Late: the last read was 5 minutes ago\./, screen);
  }
  const unknown = homeModel({ now: NOW, projects: okAll(), waiting: [], feed: { state: 'unknown' } });
  assert.match(textOf(drawHome(unknown)), /^Live · as of 11:24 am This view cannot tell a stopped feed from a quiet one Timeline Nothing needs you\./);
  assert.match(textOf(drawHome(homeModel({ now: NOW, projects: okAll(), waiting: [] }))), /cannot tell a stopped feed/, 'no outside check handed: the fallback');
  assert.doesNotMatch(textOf(drawHome(homeModel({ now: NOW, projects: okAll(), waiting: [], feed: { state: 'late', since: ago(9) } }))), /Stopped since|cannot tell/);
});

test('AC9: home keeps the core home\'s one link at its foot, after the drawn screen', () => {
  const m = homeModel({ now: NOW, projects: okAll(), waiting: [] });
  const tree = drawHome(m);
  const frame = byTag(tree, (x) => x.attrs.class === 'tl-frame')[0];
  const last = frame.children[frame.children.length - 1];
  assert.equal(last.attrs.class, 'tl-core');
  assert.equal(textOf(last), SHELL_WORDS.coreHome);
  assert.equal(frame.children[frame.children.length - 2].attrs.class, 'tl-home');
});

test('PhaseSeries: the phase after the last gate passed of the open project item; none on record, "No phases yet"', () => {
  const files = { 'status/P-005.toml': 'kind = "project"\nstate = "dispatched"\n', 'decisions/P-005/dor-3.md': 'Decision: proceed\n',
    'decisions/P-005/criteria-1.md': 'Decision: proceed\n', 'status/P-001.toml': 'kind = "project"\nstate = "closed"\n' };
  assert.deepEqual(phaseOfFiles(files), { item: 'P-005', current: 'Build' });
  assert.deepEqual(phaseOfFiles({ ...files, 'decisions/P-005/criteria-1.md': 'Decision: hold\n' }), { item: 'P-005', current: 'Design' });
  assert.equal(phaseOfFiles({ 'status/Q-001.toml': 'kind = "research"\nstate = "ready"\n' }), null);
  const ps = okAll();
  ps[0].phase = { item: 'P-005', current: 'Build' };
  const t = textOf(drawHome(homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ id: 'P-005-stop-6', kind: 'card', name: 'Stop card' })]) })));
  assert.match(t, /Build · stopped, your call/);
  assert.match(t, /No phases yet/);
});

// ---------- through the adapter (the checks' contract) ----------
test('the adapter: view draws home on the checks\' four projects, and waiting-list answers J4', () => {
  const d = load('S018-D2-four-projects.json');
  const r = run({ ...d, kind: 'view', address: '#/t/' });
  assert.equal(r.screen, 'home');
  assert.match(r.text, /Nothing needs you\./);
  assert.deepEqual(r.waiting, []);
  const q = load('from-d3/S018-D3-J4-po-q033-open.json');
  const j4 = run(q);
  assert.deepEqual(j4.waiting.map((e) => [e.id, e.kind, e.name]), [['question:Q-033-approve-s041', 'question', 'Question']]);
  const v = run({ ...q, kind: 'view', address: '#/t/' });
  assert.deepEqual(v.waiting.map((e) => e.id), ['question:Q-033-approve-s041']);
  assert.match(v.text, /1 thing needs you ?, in 1 project\./);
});

// ---------- on the page ----------
test('the page: home draws from the desk\'s reads, Checking first, then each project read, with the tab\'s label', async () => {
  const repos = () => ({ 'Service-Desk': repo({ 'questions/P-005-open.md': '# Ruling needed: pick a colour\n' }), 'Personal-Org-Operating-Model': repo({}), 'Model-Lab': repo({}) });
  const app = await loadSandbox({ config: CONFIG, repos: repos(), hash: '#/t/' });
  try {
    await app.advance(1000);
    const t = byClass(app.view, 'tl-home')[0].textContent;
    assert.match(t, /Timeline/);
    assert.match(t, /as of/);
    assert.match(t, /1 thing needs you ?, in 1 project/, 'the open question is counted on home');
    assert.doesNotMatch(t, /pick a colour/, 'its card is in the panel and on Needs you (S-028 AC6)');
    assert.doesNotMatch(t, /Nothing needs you/);
    const tab = findAll(app.view, (e) => e.tag === 'a' && /^Needs you/.test(e.attrs['aria-label'] || ''))[0];
    assert.equal(tab.attrs['aria-label'], 'Needs you, 1 waiting');
  } finally {
    app.restore();
  }
});

test('carried from piece C: the kept line is checked for shape, and a fresh open (not a reload) drops it', async () => {
  assert.deepEqual(saidLine({ words: 'Not found', code: 'x' }), { words: 'Not found', code: 'x' });
  assert.deepEqual(saidLine({ words: 'Not found' }), { words: 'Not found', code: null });
  for (const bad of [null, 'Not found', { words: 3 }, { words: '' }, { words: 'a', code: 4 }, { words: 'a', extra: '<b>' }, [1]]) assert.equal(saidLine(bad), null, JSON.stringify(bad));
  const repos = () => ({ 'Service-Desk': repo({}) });
  const gone = `#/t/p/${encodeURIComponent('shumpmaster/not-connected')}`;
  const cant = (app) => byClass(app.view, 'tl-cant').length;
  const device = memStore();
  let app = await loadSandbox({ config: CONFIG, repos: repos(), hash: gone, store: device });
  try {
    await app.advance(1000);
    assert.equal(cant(app), 1);
  } finally {
    app.restore();
  }
  app = await loadOpened({ config: CONFIG, repos: repos(), hash: '', store: device, navigation: 'navigate' });
  try {
    await app.advance(1000);
    assert.equal(app.loc.hash, '#/t/');
    assert.equal(cant(app), 0, 'a fresh open is moving on');
    assert.equal(device.getItem ? device.getItem(SAID_KEY) : null, null, 'and the kept line is gone from the device');
  } finally {
    app.restore();
  }
  const bad = memStore();
  bad.setItem(SAID_KEY, JSON.stringify({ address: '#/t/', line: { words: 'x', html: '<img>' } }));
  app = await loadOpened({ config: CONFIG, repos: repos(), hash: '#/t/', store: bad, navigation: 'reload' });
  try {
    await app.advance(1000);
    assert.equal(cant(app), 0, 'a kept line of another shape is never drawn');
  } finally {
    app.restore();
  }
});

test('carried from piece C: the kept place\'s scroll is put back at each drawing until it is there, as the core does', async () => {
  const repos = () => ({ 'Service-Desk': repo({}) });
  const device = memStore();
  device.setItem(PLACE_KEY, JSON.stringify({ address: '#/t/', at: { '#/t/': { y: 640 } }, typed: {} }));
  const app = await loadOpened({ config: CONFIG, repos: repos(), hash: '#/t/', store: device, navigation: 'reload' });
  try {
    await app.advance(1000);
    const tries = app.scrolls.filter(([, y]) => y === 640).length;
    assert.ok(tries >= 2, `the scroll is asked for again while it is not there (${tries})`);
    await app.advance(900_000);
    const later = app.scrolls.filter(([, y]) => y === 640).length;
    assert.ok(later <= tries + 8, `a bounded number of tries (${later})`);
    await app.advance(900_000);
    assert.equal(app.scrolls.filter(([, y]) => y === 640).length, later, 'and stops a few drawings after every project was read');
  } finally {
    app.restore();
  }
});

function byTag(node, pred, out = []) {
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) byTag(c, pred, out);
  return out;
}


// ---------- round 2 (both reviews of round 1) ----------
import { deskWorld } from '../../src/public/timeline.js';
import { projectWaiting, entriesOfModel, portfolioEntries, questionEntries } from '../../src/lib/tl-waiting.js';

const NOWMS = Date.parse(NOW);
const project = (name, repo = `shumpmaster/${name}`) => ({ name, repo, model: 'v3' });
const stopFlag = { kind: 'card', key: 'card:queue/P-005-stop-6.md', title: 'P-005 stop-6: What next?', raisedAt: new Date(ago(48 * 60)),
  card: { path: 'queue/P-005-stop-6.md', item: 'P-005', gate: 'stop', n: 6, parsed: { title: 'What next?' }, cos: { word: null } } };
// The dispatch log's one month on main, holding the stop card's `card` entry (S-023 AC1: a decision card is due 24 hours
// after it, or at its notes, read from whichever month holds it)
const LOG = 'dispatch-log/2026-12.jsonl';
const logRecords = () => new Map([[LOG, { entries: [{ shape: 'card', item: 'P-005', gate: 'stop', card: 6, time: ago(48 * 60) }] }]]);
const snapOf = () => ({ tree: new Map([['queue/P-005-stop-6.md', {}], [LOG, {}]]), records: logRecords(), history: new Map(), headAt: ago(10) });
const deskOf = (states, extra = {}) => ({ states: new Map(Object.entries(states)), openedAt: NOWMS - 30 * 60000, portfolio: () => null, ...extra });

test('Reviewer 2: a project the page could not draw is "Can\'t show this project", never quiet, never calm, and the badge never says nothing waits', () => {
  const desk = deskOf({ 'Service-Desk': { lastSuccessAt: NOWMS - 60000, failure: null } });
  const built = [{ project: project('Service-Desk'), box: {}, error: new Error('boom') }];
  const m = homeModel(deskWorld(built, desk, NOWMS).home);
  assert.equal(m.calm, false);
  assert.deepEqual(m.quiet, []);
  const t = textOf(drawHome(m));
  assert.match(t, /Service-Desk can’t be shown right now, so it may hold more\./);
  assert.match(t, /Service-Desk Can’t show this project So nothing from Service-Desk shows, even something that waits on you\. What waits on you there: Unknown while the desk can’t show it\./);
  assert.doesNotMatch(t, /Nothing needs you|Nothing waits on you in/);
  assert.deepEqual(badgeOf(m), { count: 0, label: 'Needs you, not known yet' });
});

test('Design 1: a read that fails keeps its project\'s waiting steps as last read, marked with their as-of time, and the badge keeps its count', () => {
  const states = { 'Service-Desk': { lastSuccessAt: NOWMS - 5 * 60000, failure: null } };
  const desk = deskOf(states);
  const good = [{ project: project('Service-Desk'), model: { flagged: [stopFlag] }, snap: snapOf() }];
  assert.deepEqual(homeModel(deskWorld(good, desk, NOWMS).home).rows.map((r) => r.id), ['P-005-stop-6']);
  states['Service-Desk'].failure = { reason: 'network', since: NOWMS - 3 * 60000 };
  const failed = [{ project: project('Service-Desk'), model: { flagged: [] }, snap: snapOf() }]; // the core empties its model
  const m = homeModel(deskWorld(failed, desk, NOWMS).home);
  assert.deepEqual(m.rows.map((r) => [r.id, r.as_of]), [['P-005-stop-6', new Date(NOWMS - 5 * 60000).toISOString()]]);
  // S-027 AC6: with its project not to be read or shown, there may be more
  assert.deepEqual(badgeOf(m), { count: 1, more: true, label: 'Needs you, 1 so far, may be more' });
  assert.match(textOf(drawPanel(m)), /As last read, at 11:20 am: the desk can’t read Service-Desk now/);
});

test('Reviewer 5 / Design 2, as S-025 AC9 and AC11 settle it: "Can\'t read since" is the device\'s read of the project, never the moment drawn; a project never read stays being read', () => {
  // another project read in this opening; Service-Desk itself never was, so it keeps its being-read state (S-025 AC9)
  const desk = deskOf({ 'Service-Desk': { lastSuccessAt: null, failure: { reason: 'network', since: NOWMS - 12 * 60000 } },
    'Model-Lab': { lastSuccessAt: NOWMS - 60000, failure: null } });
  const built = [{ project: project('Service-Desk'), model: { flagged: [] }, snap: snapOf() }, { project: project('Model-Lab'), model: { flagged: [] }, snap: snapOf() }];
  for (const later of [0, 4 * 60000]) {
    const t = textOf(drawHome(homeModel(deskWorld(built, desk, NOWMS + later).home)));
    assert.match(t, /Checking Service-Desk…/, `at +${later / 60000} min`);
    assert.doesNotMatch(t, /Can’t read since/, `at +${later / 60000} min`);
  }
  // read once at 11:20 am, failing since 11:13 am's later reads: the block names the read the device holds (AC11)
  const read = deskOf({ 'Service-Desk': { lastSuccessAt: NOWMS - 20 * 60000, failure: { reason: 'network', since: NOWMS - 12 * 60000 } } });
  for (const later of [0, 4 * 60000]) {
    const t = textOf(drawHome(homeModel(deskWorld(built.slice(0, 1), read, NOWMS + later).home)));
    assert.match(t, /Can’t read since 11:05 am/, `at +${later / 60000} min`);
  }
});

test('S-023 AC14a: a first open whose reads have all failed for more than 4 minutes: AC14a\'s banner on every page, and every project keeps its being-read state', () => {
  const desk = deskOf({ 'Service-Desk': { lastSuccessAt: null, failure: { reason: 'network', since: NOWMS - 12 * 60000 } } });
  const built = [{ project: project('Service-Desk'), model: { flagged: [] }, snap: snapOf() }];
  const t = textOf(drawHome(homeModel(deskWorld(built, desk, NOWMS).home)));
  assert.match(t, /Late: no read has worked in the 30 minutes since the desk opened\. The desk reads every 2 minutes, so nothing here is known yet\./);
  assert.match(t, /Checking Service-Desk…/);
  assert.doesNotMatch(t, /Can’t read since|Late: the last read was/);
  // at 4 minutes since the desk opened: no banner, and the failing read is AC16's (no AC14a state yet)
  const early = deskOf({ 'Service-Desk': { lastSuccessAt: null, failure: { reason: 'network', since: NOWMS - 3 * 60000 } } }, { openedAt: NOWMS - 4 * 60000 });
  const t4 = textOf(drawHome(homeModel(deskWorld(built, early, NOWMS).home)));
  assert.doesNotMatch(t4, /Late:/);
  assert.match(t4, /Checking Service-Desk…/, 'S-025 AC9: before 4 minutes too, a project never read is being read');
  assert.doesNotMatch(t4, /Can’t read since/);
});

test('Reviewer 7: with no project read in this opening, the Late banner shows once the desk has been open more than 4 minutes', () => {
  const ps = projects([{ ok: null }, { ok: null }, { ok: null }]);
  assert.equal(deskStatus({ now: NOW, projects: ps, openedAt: ago(4) }).late, null);
  const s = deskStatus({ now: NOW, projects: ps, openedAt: ago(5) });
  assert.deepEqual(s.late, { minutes: 5, at: null });
  assert.match(textOf({ tag: 'div', attrs: {}, children: bannerNodes(s) }), /^Late: no read has worked in the 5 minutes since the desk opened\./);
});

test('Reviewer 8: J1\'s read lets a read model failure show: projectWaiting throws, waitingRead names the project, waitingList refuses a short list', () => {
  const broken = { project: SD, main: 'x', files: { 'status/P-001.toml': 'kind = "project"\n' }, commits: [] };
  const real = load('from-d3/S018-D3-J4-po-q033-open.json');
  let threw = false;
  try { projectWaiting({ ...broken, files: { get x() { throw new Error('unreadable'); } } }, NOW); } catch { threw = true; }
  assert.ok(threw);
  const r = waitingRead({ now: NOW, projects: [real.projects[0], { project: SD, files: { get 'queue/x.md'() { throw new Error('unreadable'); } } }] });
  assert.deepEqual(r.cantShow.map((x) => x.project), [SD]);
  assert.ok(r.waiting.length > 0, 'the other project\'s list is still made');
  assert.throws(() => waitingList({ now: NOW, projects: [{ project: SD, files: { get 'queue/x.md'() { throw new Error('unreadable'); } } }] }), /could not be made for shumpmaster\/Service-Desk/);
});

test('Reviewer 3, as S-023 AC1 to AC3 settle it: an entry is dated from a record the read holds, or kept off the list with the record it needs; no head-commit time, no read moment, no name guess', () => {
  // a question whose adding commit is not in the read: not dated, its record named
  const q = questionEntries(SD, ['questions/P-005-colour.md'], { files: { 'questions/P-005-colour.md': '# Which colour?\n' } });
  assert.deepEqual([q[0].due_at, q[0].needs], [null, ['the main-line commit adding questions/P-005-colour.md']]);
  // a question carried by a pull request: due at the main-line commit holding its file, not the pull request's opening
  const read = { project: SD, main: 'h', files: { 'questions/P-005-colour.md': '# Which colour?\n' },
    commits: [{ sha: 'h', commit: { message: 'Ask the colour (#12)', committer: { date: ago(30) } }, files: [{ filename: 'questions/P-005-colour.md', status: 'added' }] }],
    pulls: [{ number: 12, state: 'closed', created_at: ago(90) }] };
  const got = projectWaiting(read, NOW).find((e) => e.id === 'question:P-005-colour');
  assert.deepEqual([got.due_at, got.changed_at].map(Date.parse), [ago(30), ago(30)].map(Date.parse));
  // a portfolio card whose file name is not in S-009's form, and whose adding commit is not read
  const pf = portfolioEntries(PF, ['queue/some-idea.md'], {});
  assert.deepEqual([pf[0].kind, pf[0].name, pf[0].due_at], ['card', NR, null]);
  // two hold cards, neither added in the read: neither is dated, so neither is an entry, and the project is being read
  const holds = ['queue/ci-hold-aaaaaaaaaaaa.md', 'queue/ci-hold-bbbbbbbbbbbb.md'];
  const r = waitingRead({ now: NOW, projects: [{ project: SD, main: 'h', files: Object.fromEntries(holds.map((x) => [x, '# Hold\n'])), commits: [], runs: [] }] });
  assert.deepEqual(r.waiting.filter((e) => e.kind === 'hold'), []);
  assert.deepEqual(r.checking.map((c) => [c.project, c.needs.map((x) => x.id)]), [[SD, ['ci-hold-aaaaaaaaaaaa', 'ci-hold-bbbbbbbbbbbb']]]);
  // with one of the two adding commits read, still none (J1's awkward case: no hold entry dated until both are read)
  const one = waitingRead({ now: NOW, projects: [{ project: SD, main: 'h', files: Object.fromEntries(holds.map((x) => [x, '# Hold\n'])), runs: [],
    commits: [{ sha: 'h', commit: { message: 'hold', committer: { date: ago(30) } }, files: [{ filename: holds[1], status: 'added' }] }] }] });
  assert.deepEqual(one.waiting.filter((e) => e.kind === 'hold'), []);
  assert.equal(one.checking.length, 1);
});

test('Reviewer 3, as S-023 AC1 settles it: a pull request holds up its Spec: trailer\'s milestones; a decision card is due from its `card` entry in any month; a gate at the commit adding its card to queue/', () => {
  const spec = 'id: S-031\nmilestones: M6, M7\n\n## Intent\n';
  const prFlag = { kind: 'pr', title: 'A pull request', raisedAt: new Date(ago(60)), pr: { number: 9, body: 'Does a thing.\n\nSpec: S-031\n' } };
  const [pr] = entriesOfModel(SD, { flagged: [prFlag] }, { files: { 'specs/S-031-x.md': spec } });
  assert.deepEqual(pr.holds_up, { phase: null, milestones: ['M6', 'M7'] });
  assert.equal(pr.changed_at, NR, 'its spell\'s start is not in a read without its events');
  const [pr2] = entriesOfModel(SD, { flagged: [prFlag] }, { pullEvents: { 9: [{ event: 'ready_for_review', created_at: ago(20) }] } });
  assert.equal(Date.parse(pr2.changed_at), Date.parse(ago(20)));
  // on the page: no file text, the spec's parsed record
  const records = new Map([['status/P-005.toml', { ok: true, fields: { spec: 'S-031' } }], ['specs/S-031-x.md', { milestones: { state: 'ok', ids: ['M6', 'M7'] } }], ['queue/P-005-stop-6.md', { text: '# P-005 stop-6\n' }], ...logRecords()]);
  const tree = new Map([['queue/P-005-stop-6.md', {}], [LOG, {}]]);
  const [card] = entriesOfModel(SD, { flagged: [stopFlag] }, { records, tree });
  assert.deepEqual(card.holds_up, { phase: null, milestones: ['M6', 'M7'] });
  assert.equal(card.due_at, new Date(Date.parse(ago(48 * 60)) + 86400000).toISOString().replace('.000Z', 'Z'), 'no word: its card entry plus a day');
  // an older month not read yet: not dated until it is (its `card` entry could be earlier)
  const older = new Map([...tree, ['dispatch-log/2026-10.jsonl', {}]]);
  assert.deepEqual(entriesOfModel(SD, { flagged: [stopFlag] }, { records, tree: older })[0].needs, ['dispatch-log/2026-10.jsonl']);
  // every month read and none holds its `card` entry: raised before the log, shown at once, at the commit adding its card
  const noEntry = new Map([[LOG, { entries: [] }]]);
  const h0 = new Map([['queue/P-005-stop-6.md', { oldest: ago(100), newest: ago(100) }]]);
  assert.equal(entriesOfModel(SD, { flagged: [stopFlag] }, { records: noEntry, tree, history: h0 })[0].due_at, ago(100));
  // a gate: the commit adding its card to queue/ (the owner's "When first listed"), never its gate case's
  const gate = { ...stopFlag, card: { ...stopFlag.card, path: 'queue/P-005-dor-3.md', gate: 'dor', n: 3 } };
  assert.deepEqual(entriesOfModel(SD, { flagged: [gate] }, {})[0].needs, ['the main-line commit adding queue/P-005-dor-3.md']);
  const h = new Map([['docs/gates/P-005/design-gate-3-case.md', { oldest: ago(70), newest: ago(70) }], ['queue/P-005-dor-3.md', { oldest: ago(60), newest: ago(60) }]]);
  assert.deepEqual([entriesOfModel(SD, { flagged: [gate] }, { history: h })[0].due_at], [ago(60)]);
});

test('Design 3, 4, 5: the PhaseSeries bar has no fill of its own, the tab badge is the ink disc, the strip\'s axis words and a wait with no time read text-2', async () => {
  const { readFileSync: rf } = await import('node:fs');
  const css = rf(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-ps \.bar \{[^}]*background: none;/);
  assert.match(css, /\.tl-tbadge \{[^}]*color: var\(--ink-button-text\); background: var\(--ink-dot\); box-shadow: 0 0 0 2px var\(--surface\);/);
  assert.match(css, /\.tl-strip \.ax \{ font: 600 11px var\(--font-sans\); fill: var\(--text-2\); \}/);
  assert.match(css, /\.tl-wait \{[^}]*color: var\(--text-2\); \}/);
  assert.match(css, /\.tl-ktag \{[^}]*color: var\(--text-2-on-field\);/);
  assert.match(css, /\.tl-npcant \.hr \{[^}]*min-height: 44px;/);
});

test('Design 4b: the strip\'s wait label ends 30 before now where centring would reach the axis words, and the strip says what it shows', () => {
  const ps = okAll();
  const m = homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ id: 'question:q', due_at: ago(1440) })]) });
  const strip = byTag(drawHome(m), (x) => x.attrs.class === 'tl-strip')[0];
  const wt = byTag(strip, (x) => x.attrs.class === 'wt')[0];
  assert.deepEqual([wt.attrs['text-anchor'], wt.attrs.x], ['end', String((260 - 8 - 30).toFixed(1))]);
  assert.equal(strip.attrs.role, 'img');
  assert.match(strip.attrs['aria-label'], /^From \d+ \w+ to now; waiting 1 day since /);
});

test('Design round 2, 1: a row kept on a project the desk can\'t show is as of the read it came from, says "can\'t show", and the block squares with it', () => {
  const states = { 'Service-Desk': { lastSuccessAt: NOWMS - 20 * 60000, failure: null } };
  const desk = deskOf(states);
  deskWorld([{ project: project('Service-Desk'), model: { flagged: [stopFlag] }, snap: snapOf() }], desk, NOWMS - 20 * 60000);
  states['Service-Desk'].lastSuccessAt = NOWMS - 60000; // a newer read, which the page could not draw
  const m = homeModel(deskWorld([{ project: project('Service-Desk'), box: {}, error: new Error('boom') }], desk, NOWMS).home);
  assert.deepEqual(m.rows.map((r) => [r.id, r.as_of]), [['P-005-stop-6', new Date(NOWMS - 20 * 60000).toISOString()]]);
  const t = textOf(drawHome(m));
  assert.match(textOf(drawPanel(m)), /As last read, at 11:05 am: the desk can’t show Service-Desk now/);
  assert.match(t, /Can’t show this project So nothing from Service-Desk after 11:05 am shows, even something that waits on you\./);
  assert.doesNotMatch(t, /can’t read Service-Desk/);
  // S-027 AC6: with its project not to be read or shown, there may be more
  assert.deepEqual(badgeOf(m), { count: 1, more: true, label: 'Needs you, 1 so far, may be more' });
});

test('Reviewer round 2, 1: changed_at is due_at when no record in the read changed the entry, a later commit when one did; an entry with no due time is not listed', () => {
  const ctx = { records: logRecords(), tree: new Map([['queue/P-005-stop-6.md', {}], [LOG, {}]]) };
  const [card] = entriesOfModel(SD, { flagged: [stopFlag] }, ctx);
  assert.equal(card.changed_at, card.due_at);
  const h = new Map([['queue/P-005-stop-6.md', { oldest: ago(48 * 60), newest: ago(5) }]]);
  assert.equal(Date.parse(entriesOfModel(SD, { flagged: [stopFlag] }, { ...ctx, history: h })[0].changed_at), Date.parse(ago(5)));
  const q = questionEntries(SD, ['questions/P-005-colour.md'], {});
  assert.deepEqual([q[0].due_at, q[0].changed_at, splitWaiting(q).dated], [null, null, []]);
});

test('Design round 2, 2: the dark Needs-you badge is the library\'s (bundle.css:846)', async () => {
  const { readFileSync: rf } = await import('node:fs');
  const css = rf(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(prefers-color-scheme: dark\) \{\n  \.tl-tbadge \{ color: #1c1c1e; background: #e5e5ea; box-shadow: 0 0 0 2px #2c2c2e; \}/);
});

test('AC5: on home\'s strip a stop or a gate that waits on the owner is amber, as a question is, never the red of failed', () => {
  const ps = okAll();
  const at = (kind) => ({ id: `e-${kind}`, project: ps[0].project, kind, waits_on_owner: true, state: 'waiting on you', occurred_at: ago(600), recorded_at: ago(600) });
  ps[0].strip = { events: ['stop', 'gate', 'question'].map(at), at: ago(1) };
  const h = toHtml(drawHome(homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ id: 'question:q', due_at: ago(600) })]) })));
  assert.equal(h.split('class="ev wait"').length, 4);
  assert.doesNotMatch(h, /class="ev bad"/);
  assert.match(readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8'), /\.tl-strip \.ev\.wait \{ fill: var\(--status-wait-dot\); \}/);
});

test('AC54: the calm line names a run at work by its workflow and project, several as a count, from what the desk has read, and calls nothing quiet', () => {
  const line = (...runs) => { const ps = okAll(); runs.forEach((r, i) => { ps[i].runs = r; }); return textOf(drawHome(homeModel({ now: NOW, projects: ps, waiting: [], feed: null }))); };
  const [a, b] = okAll().map((p) => p.project.split('/')[1]);
  assert.match(line(['Governance']), new RegExp(`any of your 3 projects\\. The pipeline is at work in ${a}: Governance\\. Read `));
  assert.match(line(['Governance', 'Build'], ['Tests']), new RegExp(`at work in ${a}: 2 runs; in ${b}: Tests\\. Read `));
  assert.doesNotMatch(line(), /pipeline|(is|are) quiet/);
  // the runs on main's head, which every poll reads; J15's list only where the newest poll brought it
  const run_ = (id, name, status) => ({ id, name, status, path: `.github/workflows/${name}.yml`, run_number: id, event: 'push', head_sha: 'a' });
  const snap = { lastSuccessAt: NOWMS, checkPages: [JSON.stringify({ workflow_runs: [run_(1, 'Governance', 'in_progress'), run_(2, 'Build', 'completed'), run_(3, 'desk-deploy', 'waiting')] })] };
  assert.deepEqual(runsAtWork(snap, null), ['Governance'], 'desk-deploy is held for approval: not at work');
  const active = [run_(9, 'Orchestrator', 'queued'), run_(10, 'desk-deploy', 'waiting')];
  assert.deepEqual(runsAtWork(snap, { active, activeNewest: true }), ['Orchestrator']);
  assert.deepEqual(runsAtWork(snap, { active, activeNewest: false }), ['Governance'], 'a page left since: its runs may have ended');
  assert.deepEqual(runsAtWork({ lastSuccessAt: NOWMS, checkPages: null }, null), []);
});
