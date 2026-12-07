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
import { openQuestionNames, waitingList, ranked, rankCompare, deployEntries, NR } from '../../src/lib/tl-waiting.js';
import { homeModel, homeNode, bannerNodes, badgeOf, deskStatus, readStateOf, clockWords, spanWords, agoWords, holdsUpWords,
  phaseOfFiles, drawnWaiting, HOME_WORDS } from '../../src/lib/tl-home.js';
import { shellTree, textOf, controlsOf, toHtml, SHELL_WORDS } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { saidLine, SAID_KEY } from '../../src/public/timeline.js';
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

// ---------- J4's list, as home needs it ----------
test('J4\'s question rule: an open question is listed; one answered on main, a template and one answered by its owner-answer file in a project with no decisions/ are not', () => {
  const withDecisions = ['questions/P-005-a.md', 'questions/P-005-b.md', 'decisions/questions/P-005-b.md', 'questions/_TEMPLATE.md', 'decisions/P-005/dor-1.md'];
  assert.deepEqual(openQuestionNames(withDecisions).map((q) => q.name), ['P-005-a']);
  const noDecisions = ['questions/Q-033-approve-s041.md', 'questions/Q-034-x.md', 'reviews/S-041/_owner-answer-q033.md'];
  assert.deepEqual(openQuestionNames(noDecisions).map((q) => q.name), ['Q-034-x']);
  // in a project that keeps answer records, an owner-answer file is no answer: the question rule's path test is the answer record's
  assert.deepEqual(openQuestionNames([...noDecisions, 'decisions/P-001/dor-1.md']).map((q) => q.name), ['Q-033-approve-s041', 'Q-034-x']);
});

// Two due times the cases give from commits their reads do not hold (the notes' commits 8b6f2cdf and 2e68a77e are not in
// the case's `commits`), so no list made from the read can give them; reported, not built around.
const UNREADABLE = new Set(['S018-D3-J4-sd-2026-11-12-failure.json P-003-failure-15 due_at', 'S018-D3-J4-sd-2026-11-12-failure.json Q-026-stop-1 due_at']);
test('J4 on the checks\' real cases: every step each case expects is listed, and none it says is not', () => {
  const dirs = [CASES + 'from-d3/', new URL('../acceptance/S-020/cases/j4/', import.meta.url).pathname];
  for (const [dir, f] of dirs.flatMap((d) => readdirSync(d).map((x) => [d, x]))) {
    const c = JSON.parse(readFileSync(dir + f, 'utf8'));
    if (c.kind !== 'waiting-list') continue;
    const list = waitingList(c);
    for (const x of c.expect_waiting || []) {
      const hit = list.some((e) => Object.entries(x.match).every(([k, v]) => e[k] === v));
      assert.equal(hit, x.present, `${f}: ${JSON.stringify(x.match)} ${x.present ? 'not listed' : 'listed'} (${x.why || ''})`);
      if (x.present && x.fields) {
        const e = list.find((y) => Object.entries(x.match).every(([k, v]) => y[k] === v));
        for (const [k, v] of Object.entries(x.fields)) {
          if (UNREADABLE.has(`${f} ${x.match.id} ${k}`)) continue;
          if (v && typeof v === 'object' && 'instant' in v) assert.equal(Date.parse(e[k]), Date.parse(v.instant), `${f}: ${x.match.id} ${k}`);
          else assert.deepEqual(e[k], v, `${f}: ${x.match.id} ${k}`);
        }
      }
    }
    for (const e of list) for (const k of ['id', 'project', 'kind', 'name', 'title', 'due_at', 'changed_at', 'open_key', 'holds_up', 'order', 'rank']) assert.ok(k in e, `${f}: ${e.id} has no ${k}`);
  }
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

test('J4\'s deploys: each run awaiting review and attempt is its own entry, only in a project marked deploysNeedOwner', () => {
  const runs = [{ id: 5, status: 'waiting', run_attempt: 2 }, { id: 5, status: 'completed', run_attempt: 1 }, { id: 6, status: 'waiting' }];
  assert.deepEqual(deployEntries(SD, runs).map((e) => e.id), ['deploy:5/2', 'deploy:6/1']);
  assert.deepEqual(deployEntries(ML, runs), []);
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
  assert.match(t, /Nothing needs you\. All 3 projects are quiet\. Read 1 min ago, as of 11:24 am\./);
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
  assert.match(t, /Nothing waits on you in Service-Desk, Model-Lab\. Checking portfolio…/);
  assert.doesNotMatch(t, /Nothing needs you/);
  assert.equal(m.rows.length, 0, 'a project not read yet holds no entries');
  assert.equal(badgeOf(m).label, 'Needs you', 'no "nothing waiting" while a project is being read');
});

test('AC16: a project that can\'t be read leaves the quiet group for a line of its own; its steps stay as last read, marked; the sentence says it may hold more', () => {
  const ps = okAll();
  ps[1].read = { ok: ago(30), failed: ago(1) };
  const m = homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ project: ML, id: 'question:Q-1' }), entry({ id: 'question:Q-2' })]) });
  const tree = drawHome(m);
  const t = textOf(tree);
  assert.match(t, /2 things need you ?, in 2 projects\. Start at the top\. Model-Lab can’t be read right now, so it may hold more\./);
  assert.match(t, /Model-Lab Can’t read since 10:55 am So nothing from Model-Lab after 10:55 am shows, even something that waits on you\. What waits on you there: Unknown while the desk can’t read it\. Try again Open on GitHub/);
  assert.match(t, /Nothing waits on you in portfolio\./);
  assert.doesNotMatch(t, /Nothing waits on you in [^.]*Model-Lab/);
  const w = drawnWaiting(m);
  assert.deepEqual(w.map((x) => [x.id, x.as_of]), [['question:Q-1', ago(30)], ['question:Q-2', null]]);
  assert.match(t, /As last read, at 10:55 am: the desk can’t read Model-Lab now/);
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
  assert.match(t, /2 things need you ?, in 1 project\. Start at the top\. Your actions, most important first 2 Service-Desk Stop card P-005-stop-6 What next\? Holds up 2 milestones \(M6, M7\) · waiting 9 days Can’t be undone Decide what’s next Show on timeline Service-Desk Question question:P-005-q Which colour\? Holds up 1 milestone \(M7\) · waiting 1 h 43 min Answer Show on timeline/);
  const html = toHtml(tree);
  assert.ok(html.includes(`href="#/t/p/${encodeURIComponent(SD)}/s/card/P-005-stop-6"`), 'Decide what’s next opens the step\'s sheet');
  assert.ok(html.includes(`href="#/t/p/${encodeURIComponent(SD)}/s/question/question%3AP-005-q"`), 'Answer opens the question\'s sheet');
  assert.deepEqual(badgeOf(m), { count: 2, label: 'Needs you, 2 waiting' });
  assert.equal(byTag(tree, (x) => x.attrs.class === 'tl-tbadge')[0].children[0], '2');
  assert.equal(byTag(tree, (x) => x.attrs.class === 'tl-badge')[0].children[0], '2', 'the project\'s card counts its own');
  // the project with something waiting has its own card, before the quiet group
  assert.ok(t.indexOf('Projects Service-Desk') > 0 && t.indexOf('Service-Desk') < t.indexOf('Nothing waits on you in Model-Lab, portfolio.'));
});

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
  assert.match(v.text, /1 thing needs you ?, in 1 project\. Start at the top\./);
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
    assert.match(t, /pick a colour/, 'the open question is on home\'s list');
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

