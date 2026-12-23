// A project's own card or question whose history GitHub does not give, or gives with no commit in it (S-023 AC1, AC3; S-020
// AC16, :553): the real desk (createDesk) behind the page's world (deskWorld), over a made-up GitHub (live-desk.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/lib/store.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { deskWorld } from '../../src/public/timeline.js';
import { liveDesk } from './live-desk.mjs';

const NOW = '2026-12-20T15:00:00Z';
const ADDED = '2026-12-19T10:00:00Z';
const commit = (date) => ({ sha: 'd'.repeat(40), commit: { committer: { date } } });
const page = (...dates) => JSON.stringify(dates.map(commit));
const GATE = (n) => `queue/P-0${n}-dor-1.md`;
const card = (n) => `# Decision card\n\nitem: P-0${n}   kind: project   gate: dor   card: 1\nanswer: write \`decisions/P-0${n}/dor-1.md\`, first line \`Decision: <word>\`\n`;
const FIRST = { 'questions/P-009-first.md': '# The first question\n' };
const NEXT = { gate: [GATE(12), card(12), 'P-012-dor-1'], question: ['questions/P-009-next.md', '# The next question\n', 'question:P-009-next'] };

async function opened(files, history, over = {}) {
  const L = liveDesk({ now: NOW, files, history, main: [{ ...commit(ADDED), parents: [] }], ...over });
  const later = async (min) => { for (let k = 0; k < min * 2; k += 1) { await L.clock.runUntil(L.clock.now() + 30_000); L.world(); } };
  L.desk.start();
  await later(1);
  const home = () => homeModel(L.world().home);
  const sd = () => home().projects[0];
  return { ...L, later, home, sd, ids: () => sd().waiting.map((e) => e.id).sort(), core: () => L.desk.states.get(L.project.name).failure,
    asked: (path) => L.calls.filter((c) => (c.body.history || []).includes(path)).length };
}

for (const [what, [path, text, id]] of Object.entries(NEXT)) {
  test(`S-023 AC3, S-020 AC16: a ${what}'s history GitHub does not give is "Can't read since", the last whole read's steps kept, never "Checking"; listed once it is given`, async () => {
    let given = false;
    const L = await opened(FIRST, (p) => (p === path && !given ? null : [page(ADDED)]));
    try {
      assert.deepEqual([L.sd().state, L.ids()], ['ok', ['question:P-009-first']]);
      L.push({ ...FIRST, [path]: text });
      for (const min of [2, 20]) {
        await L.later(min);
        assert.deepEqual([L.sd().state, L.ids()], ['cant', ['question:P-009-first']]);
        assert.match(textOf(homeNode(L.home())), /Can’t read since/);
        assert.doesNotMatch(textOf(homeNode(L.home())), /Checking/);
      }
      given = true;
      await L.later(2);
      assert.deepEqual([L.sd().state, L.ids()], ['ok', [id, 'question:P-009-first'].sort()]);
      assert.equal(L.sd().waiting.find((e) => e.id === id).due_at, new Date(ADDED).toISOString());
    } finally { L.desk.stop(); }
  });

  for (const [form, none] of [['no commit', ['[]']], ['an empty last page', [page('2026-12-20T09:00:00Z', '2026-12-20T08:00:00Z'), '[]']]]) {
    test(`S-023 AC1, AC3: a ${what}'s history answered with ${form} dates nothing and is "Can't read"; asked again every five minutes, no sooner, then once had never again`, async () => {
      let answer = none;
      const L = await opened(FIRST, (p) => (p === path ? answer : [page(ADDED)]));
      try {
        L.push({ ...FIRST, [path]: text });
        await L.later(2);
        assert.deepEqual([L.sd().state, L.ids(), L.asked(path)], ['cant', ['question:P-009-first'], 1]);
        assert.equal(L.core(), null, 'the core screens\' read stands');
        await L.later(20);
        assert.deepEqual([L.sd().state, L.ids(), L.asked(path)], ['cant', ['question:P-009-first'], 5]);
        assert.equal(L.core(), null);
        answer = [page(ADDED)];
        await L.later(6);
        assert.deepEqual([L.sd().state, L.ids()], ['ok', [id, 'question:P-009-first'].sort()]);
        assert.equal(L.sd().waiting.find((e) => e.id === id).due_at, new Date(ADDED).toISOString());
        const n = L.asked(path);
        await L.later(20);
        assert.deepEqual([n, L.asked(path)], [6, 6]);
      } finally { L.desk.stop(); }
    });
  }
}

test('S-023 AC3: a history answered with no commit, of a file on main, is not kept on the device, and one an earlier version kept is asked for at the next opening', async () => {
  const [path, text] = NEXT.gate;
  const m = new Map([['desk-history-v2', JSON.stringify({ [`Service-Desk:${path}`]: { oldest: null, newest: null } })]]);
  const store = createStore({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } });
  const L = await opened({ [path]: text }, () => ['[]'], { store });
  L.desk.stop();
  assert.equal(L.asked(path), 1);
  assert.deepEqual(Object.keys(JSON.parse(m.get('desk-history-v2'))), []);
  const M = await opened({ [path]: text }, () => [page(ADDED)], { store });
  try {
    assert.deepEqual([M.sd().state, M.ids()], ['ok', ['P-012-dor-1']]);
  } finally { M.desk.stop(); }
});

test('S-023 AC3: histories GitHub cannot give never keep the others from being read; a project with one not had and one not read yet is still "Checking"', async () => {
  const bad = [11, 12, 13, 14, 15, 16].map(GATE);
  const good = [21, 22, 23, 24, 25, 26].map(GATE);
  const L = await opened(Object.fromEntries([...bad, ...good].map((p) => [p, card(p.slice(9, 11))])), (p) => (bad.includes(p) ? null : [page(ADDED)]));
  try {
    await L.later(3);
    const snap = L.desk.snapshot(L.project.name);
    assert.deepEqual(good.filter((p) => !snap.history.has(p)), []);
    assert.deepEqual([...snap.historyFailed.keys()].sort(), bad);
    assert.equal(L.sd().state, 'cant');
    const one = { ...snap, historyFailed: new Map([[bad[0], L.clock.now()]]) };
    const world = deskWorld([{ project: L.project, model: L.desk.model(L.project.name), snap: one }], L.desk, L.clock.now());
    assert.equal(homeModel(world.home).projects[0].state, 'checking');
  } finally { L.desk.stop(); }
});

test('S-020 AC38: a ruling given in a session has no question file: its empty history is asked for once, never at a later open; a question file that comes to main later is asked for then', async () => {
  const m = new Map();
  const store = createStore({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } });
  const ruled = 'questions/P-009-session.md';
  const files = { ...FIRST, 'decisions/questions/P-009-session.md': 'Ruling: A\n' };
  let there = false;
  const history = (p) => (p === ruled && !there ? ['[]'] : [page(ADDED)]);
  const reads = (L) => L.calls.flatMap((c) => c.body.history || []);
  const L = await opened(files, history, { store });
  await L.later(20);
  L.desk.stop();
  assert.deepEqual([L.asked(ruled), L.sd().state], [1, 'ok']);
  const M = await opened(files, history, { store });
  await M.later(20);
  M.desk.stop();
  assert.deepEqual(reads(M), [], 'nothing changed: no history read');
  // the question comes to main, its ruling gone with the push; once in the opening that asked, once at a later open
  there = true;
  const N = await opened(files, history, { store });
  try {
    N.push({ ...FIRST, [ruled]: '# The question\n' });
    await N.later(2);
    assert.deepEqual([reads(N), N.sd().state, N.ids()], [[ruled], 'ok', ['question:P-009-first', 'question:P-009-session']]);
    assert.equal(N.sd().waiting.find((e) => e.id === 'question:P-009-session').due_at, new Date(ADDED).toISOString());
  } finally { N.desk.stop(); }
});

test('S-020 AC38, S-023 AC1: a question file on main in the same opening that found it absent is asked for at once, its old empty answer not used', async () => {
  const ruled = 'questions/P-009-session.md';
  let there = false;
  const L = await opened({ ...FIRST, 'decisions/questions/P-009-session.md': 'Ruling: A\n' }, (p) => (p === ruled && !there ? ['[]'] : [page(ADDED)]));
  try {
    assert.equal(L.asked(ruled), 1);
    there = true;
    L.push({ ...FIRST, [ruled]: '# The question\n' });
    await L.later(1.5);
    assert.deepEqual([L.asked(ruled), L.sd().state, L.ids()], [2, 'ok', ['question:P-009-first', 'question:P-009-session']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3: a dispatch-log month that cannot be read while a decision card waits is "Can\'t read", the other steps kept, never "Checking"; it holds back no other step\'s history', async () => {
  const log = 'dispatch-log/2026-08.jsonl';
  let bad = [];
  const files = { ...FIRST, 'dispatch-log/2026-12.jsonl': '' };
  const L = await opened(files, () => [page(ADDED)], { unread: () => bad });
  try {
    assert.deepEqual([L.sd().state, L.ids()], ['ok', ['question:P-009-first']]);
    bad = [log];
    L.push({ ...files, [log]: '\n', 'queue/P-009-stop-1.md': '# Decision card\n\nitem: P-009   kind: project   gate: stop   card: 1\nanswer: write `decisions/P-009/stop-1.md`, first line `Decision: <word>`\n', [NEXT.gate[0]]: NEXT.gate[1] });
    await L.later(3);
    assert.deepEqual([L.asked(NEXT.gate[0]), L.sd().state, L.ids()], [1, 'cant', ['question:P-009-first']]);
    await L.later(20);
    assert.equal(L.sd().state, 'cant');
    bad = [];
    await L.later(2);
    assert.deepEqual([L.sd().state, L.ids()], ['ok', ['P-009-stop-1', 'P-012-dor-1', 'question:P-009-first']]);
  } finally { L.desk.stop(); }
});
