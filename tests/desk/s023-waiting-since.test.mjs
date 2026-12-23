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

test('AC1, on the phone: reopened with a part of main\'s list kept, a step brought since costs no page of main read again', async () => {
  const m = new Map();
  const store = createStore({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } });
  const kept = new Map();
  const line = [MERGE, BRANCH];
  for (let i = 0; i < 1000; i += 1) line.push(commit((0xf00000 + i).toString(16).padStart(40, '0'), iso(Date.parse('2026-12-09T00:00:00Z') - i * 60_000), i < 999 ? [(0xf00000 + i + 1).toString(16).padStart(40, '0')] : []));
  const L = await opened({ files: { [QUESTION]: '# The first question\n' }, history, store, kept, main: line });
  L.desk.keepPages();
  L.desk.stop();
  assert.equal(lists(L).length, 1);
  assert.ok(kept.size, 'the device keeps the page');
  // the gate's card came by an older merge the kept page of main holds too
  const M = await opened({ files: { [QUESTION]: '# The first question\n', [GATE]: card }, history, store, kept, main: line });
  M.desk.stop();
  assert.deepEqual([M.sd().state, M.due(), lists(M).length], ['ok', { 'question:P-009-first': '2026-12-12T09:00:00.000Z', 'P-012-dor-1': '2026-12-12T09:00:00.000Z' }, 0]);
});

test('AC1, on the phone: main is read back only as far as the step\'s own commit', async () => {
  const line = [];
  for (let i = 0; i < 1000; i += 1) line.push(commit((0xf00000 + i).toString(16).padStart(40, '0'), iso(Date.parse('2026-12-19T00:00:00Z') - i * 60_000), [(0xf00000 + i + 1).toString(16).padStart(40, '0')]));
  line[999].parents = [];
  line.splice(150, 0, BRANCH);
  line[120].parents.push({ sha: id('b') });
  const L = await opened({ files: { [QUESTION]: '# The first question\n' }, history, main: line });
  try {
    await L.later(5);
    assert.deepEqual([L.sd().state, L.due()], ['ok', { 'question:P-009-first': iso(line[120].commit.committer.date) }]);
    assert.ok(lists(L).length < 11, `${lists(L).length} pages of main's 11`);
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

test('AC1: the read model\'s own question time (S-001 J2, the oldest commit) is not changed', () => {
  const p = { project: 'shumpmaster/Service-Desk', main: id('e'), files: { [GATE]: card }, commits: [commit(id('e'), '2026-12-12T09:00:00Z', [], [{ filename: GATE, status: 'added' }])] };
  const input = modelInputOf(p, NOW);
  assert.equal(input.history.get(GATE).oldest, '2026-12-12T09:00:00Z');
  assert.equal(entriesOfModel(p.project, buildModel(input), input).length, 1);
});
