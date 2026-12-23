// S-023 AC1: a step whose card or question a merge brought to main waits since that merge, never since the branch's own
// commit, which GitHub's history of the file names. The desk's list (J1's form), and the real desk (createDesk) behind the
// page's world (deskWorld), over a made-up GitHub (live-desk.mjs). Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/lib/store.js';
import { broughtBy, entriesOfModel, modelInputOf, questionEntries, waitingRead } from '../../src/lib/tl-waiting.js';
import { buildModel } from '../../src/lib/model.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { liveDesk } from './live-desk.mjs';

const NOW = '2026-12-20T15:00:00Z';
const id = (c) => c.repeat(40);
const commit = (sha, date, parents = [], files = undefined) => ({ sha, html_url: `https://github.com/x/y/commit/${sha}`, parents: parents.map((p) => ({ sha: p })), ...(files ? { files } : {}),
  commit: { message: `Commit ${sha.slice(0, 4)}`, author: { name: 'chief-of-staff', email: 'c@agents.invalid', date }, committer: { name: 'chief-of-staff', email: 'c@agents.invalid', date } } });
const iso = (t) => new Date(t).toISOString();

const QUESTION = 'questions/P-009-first.md';
const GATE = 'queue/P-012-dor-1.md';
const card = '# Decision card\n\nitem: P-012   kind: project   gate: dor   card: 1\nanswer: write `decisions/P-012/dor-1.md`, first line `Decision: <word>`\n';

test('AC1: the main-line commit that brought a commit: itself on main, else the first merge that reaches it, through a branch of a branch too', () => {
  // main: 1 - 2 - 5(merges 4) - 6; branch: 1 - 3 - 4(merges 7); its own branch: 1 - 7
  const all = [commit(id('1'), '2026-12-01T00:00:00Z'), commit(id('2'), '2026-12-02T00:00:00Z', [id('1')]), commit(id('3'), '2026-12-01T01:00:00Z', [id('1')]),
    commit(id('7'), '2026-12-01T02:00:00Z', [id('1')]), commit(id('4'), '2026-12-01T03:00:00Z', [id('3'), id('7')]),
    commit(id('5'), '2026-12-03T00:00:00Z', [id('2'), id('4')]), commit(id('6'), '2026-12-04T00:00:00Z', [id('5')])];
  const by = new Map(all.map((c) => [c.sha, c]));
  const at = (sha) => broughtBy(by, id('6'), sha);
  assert.deepEqual(at(id('2')), { at: '2026-12-02T00:00:00Z', sha: id('2') });
  assert.deepEqual([at(id('3')), at(id('7')), at(id('4'))].map((x) => x.sha), [id('5'), id('5'), id('5')]);
  assert.equal(at(id('8')), null);
});

test('AC1: in the desk\'s list a question and a gate card a merge brought are due at the merge; one committed on main at its own time', () => {
  const branch = commit(id('b'), '2026-12-10T10:00:00Z', [id('a')], [{ filename: QUESTION, status: 'added' }, { filename: GATE, status: 'added' }]);
  const main = 'questions/P-009-direct.md';
  const p = { project: 'shumpmaster/Service-Desk', main: id('e'), files: { [QUESTION]: '# The first question\n', [main]: '# The direct one\n', [GATE]: card, 'decisions/x.md': 'x' },
    commits: [commit(id('a'), '2026-12-09T00:00:00Z', [], [{ filename: 'decisions/x.md', status: 'added' }]), branch,
      commit(id('d'), '2026-12-11T00:00:00Z', [id('a')], [{ filename: main, status: 'added' }]),
      commit(id('e'), '2026-12-12T09:00:00Z', [id('d'), id('b')], [{ filename: QUESTION, status: 'added' }, { filename: GATE, status: 'added' }])], pulls: [], runs: [] };
  const due = (r) => Object.fromEntries(r.waiting.map((e) => [e.id, [e.due_at, e.changed_at]]));
  const read = waitingRead({ now: NOW, projects: [p] });
  assert.deepEqual([read.cantShow, read.checking], [[], []]);
  assert.deepEqual(due(read), { 'question:P-009-first': ['2026-12-12T09:00:00Z', '2026-12-12T09:00:00Z'], 'question:P-009-direct': ['2026-12-11T00:00:00Z', '2026-12-11T00:00:00Z'],
    'P-012-dor-1': ['2026-12-12T09:00:00Z', '2026-12-12T09:00:00Z'] });
  // the merge not among the commits held: needed, never the branch's time
  const cut = { ...p, commits: p.commits.map((c) => (c.sha === id('e') ? { ...c, parents: [{ sha: id('d') }, { sha: id('f') }], files: [] } : c)) };
  const r = waitingRead({ now: NOW, projects: [cut] });
  assert.deepEqual(r.waiting.map((e) => e.id), ['question:P-009-direct']);
  assert.deepEqual(r.checking[0].needs.map((n) => [n.id, n.needs]).sort(), [['P-012-dor-1', ['the main-line commit that brought bbbbbbbb to main']], ['question:P-009-first', ['the main-line commit that brought bbbbbbbb to main']]]);
});

test('AC1: a page\'s history that names a commit not placed on main dates nothing', () => {
  const history = new Map([[QUESTION, { oldest: '2026-12-10T10:00:00Z', newest: '2026-12-10T10:00:00Z', oldestSha: id('b'), main: null }]]);
  const [e] = questionEntries('shumpmaster/Service-Desk', [QUESTION], { history });
  assert.deepEqual([e.due_at, e.needs], [null, ['the main-line commit that brought bbbbbbbb to main']]);
  history.get(QUESTION).main = { at: '2026-12-12T09:00:00Z', sha: id('e') };
  assert.equal(questionEntries('shumpmaster/Service-Desk', [QUESTION], { history })[0].due_at, '2026-12-12T09:00:00Z');
});

const lists = (L) => L.calls.flatMap((c) => c.body.page || []).filter((x) => x.k === 'list');
const others = (L) => L.calls.flatMap((c) => c.body.page || []).filter((x) => x.k !== 'list' && x.k !== 'compare');
async function opened(over) {
  const L = liveDesk({ now: NOW, files: {}, ...over });
  const later = async (min) => { for (let k = 0; k < min * 2; k += 1) { await L.clock.runUntil(L.clock.now() + 30_000); L.world(); } };
  L.desk.start();
  await later(1);
  const sd = () => homeModel(L.world().home).projects[0];
  return { ...L, later, sd, due: () => Object.fromEntries(sd().waiting.map((e) => [e.id, iso(e.due_at)])) };
}
const old = commit(id('9'), '2026-12-01T00:00:00Z');
const BRANCH = commit(id('b'), '2026-12-10T10:00:00Z', [id('9')]);
const MERGE = commit(id('d'), '2026-12-12T09:00:00Z', [id('9'), id('b')]);
const history = () => [JSON.stringify([BRANCH])];

test('AC1, on the phone: home shows a merged question and gate since the merge, from main\'s newest page alone, asked for once and kept', async () => {
  const m = new Map();
  const store = createStore({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } });
  const files = { [QUESTION]: '# The first question\n', [GATE]: card };
  const L = await opened({ files, history, store, main: [MERGE, BRANCH, old] });
  const want = { 'question:P-009-first': '2026-12-12T09:00:00.000Z', 'P-012-dor-1': '2026-12-12T09:00:00.000Z' };
  assert.deepEqual([L.sd().state, L.due()], ['ok', want]);
  await L.later(30);
  L.desk.stop();
  assert.deepEqual([lists(L).length, others(L).length], [1, 0], 'one page of main, and nothing else of the project\'s page');
  const M = await opened({ files, history, store, main: [MERGE, BRANCH, old] });
  M.desk.stop();
  assert.deepEqual([M.sd().state, M.due(), lists(M).length], ['ok', want, 0]);
});

test('AC1, on the phone: a question a later merge brings is dated by that merge', async () => {
  const L = await opened({ files: {}, history, main: [old] });
  try {
    L.push({ [QUESTION]: '# The first question\n' }, { merges: [BRANCH] });
    const pushed = L.clock.now();
    await L.later(3);
    assert.deepEqual([L.sd().state, L.due()], ['ok', { 'question:P-009-first': iso(pushed) }]);
  } finally { L.desk.stop(); }
});

const longLine = (n) => Array.from({ length: n }, (_, i) => commit((0xf00000 + i).toString(16).padEnd(40, '0'), iso(Date.parse('2026-12-20T00:00:00Z') - i * 60_000), i < n - 1 ? [(0xf00000 + i + 1).toString(16).padEnd(40, '0')] : []));
const compares = (L) => L.calls.flatMap((c) => c.body.page || []).filter((x) => x.k === 'compare');
/** The question's branch commit `at` commits back on a line of `n`, and the merge that brought it `by` commits back. */
function lineOf(n, at, by) {
  const line = longLine(n);
  const branch = commit(BRANCH.sha, line[at].commit.committer.date, [line[at].sha]);
  line.splice(at, 0, branch);
  line[by].parents.push({ sha: BRANCH.sha });
  return { line, merged: iso(line[by].commit.committer.date), branch };
}

test('S-027 AC6, S-023 AC1: after 120 pushes with home open, a new question shows at the next read, for one page of main', async () => {
  const at = BRANCH.sha;
  const L = await opened({ files: { [GATE]: card }, history: (path) => [JSON.stringify([path === QUESTION ? BRANCH : old])], main: [old] });
  try {
    assert.deepEqual([L.sd().state, L.due()], ['ok', { 'P-012-dor-1': iso(old.commit.committer.date) }]);
    for (let n = 0; n < 120; n += 1) { L.push({ [GATE]: card, 'docs/x.md': `${n}\n` }); await L.later(1); }
    const before = [lists(L).length, compares(L).length];
    L.push({ [GATE]: card, [QUESTION]: '# The first question\n' }, { merges: [BRANCH] });
    const pushed = L.clock.now();
    await L.later(1);
    assert.deepEqual([L.sd().state, L.due()['question:P-009-first']], ['ok', iso(pushed)], `${at.slice(0, 8)} placed within a minute`);
    assert.deepEqual([lists(L).length - before[0], compares(L).length, before[1]], [1, 0, 0]);
    assert.equal(before[0], 1, 'the pushes that bring no step cost no read of main');
  } finally { L.desk.stop(); }
});

test('AC1, on the phone: a first visit counts its reads of main: answered cards, old hold cards and a card its log entry dates ask for none', async () => {
  // 57 pages of main. The question's commit is on the second page, the newest hold card's on the first; past page 30, 50
  // answered cards, 9 replaced hold cards and an open decision card
  const { line, merged, branch } = lineOf(5600, 150, 130);
  const back = (path) => (path === QUESTION ? branch : line[/ci-hold-0{11}9/.test(path) ? 40 : 3500 + (path.length % 7) * 250]);
  const files = { [QUESTION]: '# The first question\n', 'queue/P-004-stop-1.md': card.replace('gate: dor ', 'gate: stop ').replaceAll('P-012', 'P-004').replaceAll('dor-1', 'stop-1'),
    'dispatch-log/2026-12.jsonl': `${JSON.stringify({ time: '2026-12-18T10:00:00Z', action: 'card', item: 'P-004', gate: 'stop', card: 1, iteration: 1, phase: 'Build', role: 'critic', route: 'owner', prev: '0'.repeat(64), reason: 'x' })}\n` };
  for (let n = 1; n <= 50; n += 1) { files[`queue/P-012-dor-${n}.md`] = card.replaceAll('dor-1', `dor-${n}`); files[`decisions/P-012/dor-${n}.md`] = 'Decision: proceed\n'; }
  for (let n = 1; n <= 9; n += 1) files[`queue/ci-hold-${String(n).padStart(12, '0')}.md`] = '# Hold card\n';
  const L = await opened({ files, history: (path) => [JSON.stringify([back(path)])], main: line });
  try {
    await L.later(10);
    const due = L.due();
    assert.equal(L.sd().state, 'ok');
    assert.equal(due['question:P-009-first'], merged);
    assert.equal(due['P-004-stop-1'], '2026-12-19T10:00:00.000Z');
    assert.deepEqual(Object.keys(due).filter((x) => /^(P-012|ci-hold)/.test(x)), ['ci-hold-000000000009']);
    assert.deepEqual(lists(L).map((x) => x.page), [1, 2, 3, 4, 5, 6, 7]);
  } finally { L.desk.stop(); }
});

test('S-027 AC6: on a first visit a step ten pages back is placed in three calls, so the final count stands within seconds, not at the next minute', async () => {
  const { line, merged, branch } = lineOf(5600, 30, 20);
  const files = { [QUESTION]: '# The first question\n' };
  for (let n = 1; n <= 10; n += 1) files[`queue/ci-hold-${String(n).padStart(12, '0')}.md`] = '# Hold card\n';
  const at = (path) => (path === QUESTION ? branch : line[/ci-hold-0{10}10/.test(path) ? 945 : 1000 + 200 * Number(/(\d+)\.md$/.exec(path)[1])]);
  const L = liveDesk({ now: NOW, files, history: (path) => [JSON.stringify([at(path)])], main: line });
  const sd = () => homeModel(L.world().home).projects[0];
  L.desk.start();
  try {
    let secs = 0;
    for (; secs < 90 && !(sd().state === 'ok' && L.desk.countIn(L.project.name)); secs += 1) await L.clock.runUntil(L.clock.now() + 1000);
    const asked = L.calls.map((c) => (c.body.page || []).filter((x) => x.k === 'list').map((x) => x.page)).filter((x) => x.length);
    assert.deepEqual(asked, [[1], [2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13]]);
    assert.ok(secs <= 5, `the final count after ${secs} s`);
    assert.deepEqual(Object.fromEntries(sd().waiting.map((e) => [e.id, iso(e.due_at)])), { 'question:P-009-first': merged, 'ci-hold-000000000010': iso(line[945].commit.committer.date) });
  } finally { L.desk.stop(); }
});

test('AC1, on the phone: with nothing waiting that main dates, a first visit reads none of main', async () => {
  const files = { [GATE]: card, 'decisions/P-012/dor-1.md': 'Decision: proceed\n', [QUESTION]: '# The first question\n', 'decisions/questions/P-009-first.md': 'Ruling: A\n' };
  const L = await opened({ files, history, main: longLine(3000) });
  try {
    await L.later(10);
    assert.deepEqual([L.sd().state, L.due(), lists(L).length], ['ok', {}, 0]);
  } finally { L.desk.stop(); }
});

test('AC1, on the phone: a question past page 30 of main is placed too, and main is read at most five pages past its commit\'s', async () => {
  for (const [n, at, by, most] of [[5600, 3300, 3250, 39], [1000, 250, 220, 7]]) {
    const { line, merged, branch } = lineOf(n, at, by);
    const L = await opened({ files: { [QUESTION]: '# The first question\n' }, history: () => [JSON.stringify([branch])], main: line });
    try {
      await L.later(6);
      assert.deepEqual([L.sd().state, L.due()], ['ok', { 'question:P-009-first': merged }]);
      assert.ok(lists(L).length <= most, `${lists(L).length} pages, at most ${most}`);
    } finally { L.desk.stop(); }
  }
});

test('S-027 AC4: a visit to home leaves nothing on the device that looks like a kept list of the project\'s page', async () => {
  const kept = new Map();
  const L = await opened({ files: { [QUESTION]: '# The first question\n' }, history, kept, main: [MERGE, BRANCH, old] });
  L.push({ [QUESTION]: '# The first question\n', 'docs/x.md': 'x\n' });
  await L.later(3);
  L.desk.keepPages();
  L.desk.stop();
  assert.deepEqual([L.due(), [...kept.keys()]], [{ 'question:P-009-first': '2026-12-12T09:00:00.000Z' }, []]);
});

const FIRST = commit(id('5'), '2026-12-02T10:00:00Z', [id('9')]);
const GONE = commit(id('6'), '2026-12-03T10:00:00Z', [id('9'), id('5')]);
test('AC1, on the phone: a question brought back waits since the merge that brought it back; one only edited, since it first came', async () => {
  const main = [{ ...MERGE, parents: [{ sha: GONE.sha }, { sha: BRANCH.sha }] }, BRANCH, GONE, FIRST, old];
  for (const [added, want] of [[(sha) => (sha === BRANCH.sha ? [QUESTION] : []), '2026-12-12T09:00:00.000Z'], [() => [], '2026-12-03T10:00:00.000Z']]) {
    const L = await opened({ files: { [QUESTION]: '# The first question\n' }, history: () => [JSON.stringify([BRANCH, FIRST])], main, added });
    try {
      await L.later(2);
      assert.deepEqual([L.sd().state, L.due(), compares(L).length], ['ok', { 'question:P-009-first': want }, 1]);
    } finally { L.desk.stop(); }
  }
});

test('AC1, on the phone: a question the desk saw answered and taken off main, then brought back, waits anew', async () => {
  let pages = [BRANCH];
  const L = await opened({ files: { [QUESTION]: '# The first question\n' }, history: () => [JSON.stringify(pages)], main: [MERGE, BRANCH, old], added: (sha) => (sha === id('7') ? [QUESTION] : []) });
  try {
    L.push({ 'decisions/questions/P-009-first.md': 'Ruling: A\n' });
    await L.later(2);
    assert.deepEqual(L.due(), {});
    const again = commit(id('7'), '2026-12-20T14:00:00Z', [id('9')]);
    pages = [again, BRANCH];
    L.push({ [QUESTION]: '# The first question\n' }, { merges: [again] });
    const pushed = L.clock.now();
    await L.later(3);
    assert.deepEqual([L.sd().state, L.due()], ['ok', { 'question:P-009-first': iso(pushed) }]);
  } finally { L.desk.stop(); }
});

test('AC1, AC3: while main\'s commits can\'t be read the project is "Checking", then "Can\'t read since"; the branch\'s time is never shown', async () => {
  const L = await opened({ files: {}, history, main: [old] });
  try {
    let block = true;
    L.block((it) => block && (it.k === 'list' || it.k === 'compare'));
    L.push({ [QUESTION]: '# The first question\n' }, { merges: [BRANCH] });
    const pushed = L.clock.now();
    await L.later(1);
    assert.deepEqual([L.sd().state, L.due()], ['checking', {}]);
    await L.later(10);
    assert.deepEqual([L.sd().state, L.due()], ['cant', {}]);
    assert.match(textOf(homeNode(homeModel(L.world().home))), /Can’t read since/);
    block = false;
    await L.later(5);
    assert.deepEqual([L.sd().state, L.due()], ['ok', { 'question:P-009-first': iso(pushed) }]);
  } finally { L.desk.stop(); }
});

for (const [name, first] of [['the page opened first', true], ['home opened first', false]]) {
  test(`S-025 AC3, S-023 AC1, ${name}: a page of main's commits that fails is asked for once a cycle, by "Waiting since" and the project's page together`, async () => {
    const L = liveDesk({ now: NOW, files: { [QUESTION]: '# The first question\n' }, history, main: [MERGE, BRANCH, old] });
    try {
      let fails = 4;
      const asked = []; // the page of the list, and the project's polls before it: its cycle
      L.block((it) => {
        if (it.k !== 'list') return false;
        const bad = fails > 0;
        if (bad) fails -= 1;
        asked.push({ page: it.page, bad, cycle: L.calls.filter((c) => c.path === '/api/poll' && c.body.project).length });
        return bad;
      });
      L.desk.start();
      if (first) L.world().shown(L.project.repo);
      const later = async (sec) => { for (let k = 0; k < sec / 5; k += 1) { await L.clock.runUntil(L.clock.now() + 5000); L.world(); } };
      await later(5);
      L.world().shown(L.project.repo);
      for (let k = 0; k < 200 && !asked.some((x) => !x.bad); k += 1) await later(5);
      const cycles = asked.map((x) => x.cycle);
      assert.equal(new Set(cycles).size, cycles.length, `asked in cycles ${cycles}`);
      assert.deepEqual(cycles.map((c) => c - cycles[0]), [0, 1, 2, 3, 4]);
      assert.equal(asked.filter((x) => x.bad).length, 4);
      await later(120);
      const [q] = homeModel(L.world().home).projects[0].waiting;
      assert.deepEqual([q.id, iso(q.due_at)], ['question:P-009-first', iso(Date.parse('2026-12-12T09:00:00Z'))]);
    } finally { L.desk.stop(); }
  });
}

test('AC1: the read model\'s own question time (S-001 J2, the oldest commit) is not changed', () => {
  const p = { project: 'shumpmaster/Service-Desk', main: id('e'), files: { [GATE]: card }, commits: [commit(id('e'), '2026-12-12T09:00:00Z', [], [{ filename: GATE, status: 'added' }])] };
  const input = modelInputOf(p, NOW);
  assert.equal(input.history.get(GATE).oldest, '2026-12-12T09:00:00Z');
  assert.equal(entriesOfModel(p.project, buildModel(input), input).length, 1);
});
