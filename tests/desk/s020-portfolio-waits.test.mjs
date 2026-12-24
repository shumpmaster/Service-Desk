// What waits in the portfolio, and a deploy awaiting the owner's review, on the live timeline (S-020 :409, J4 :708, :553;
// S-023 AC1, AC3): the real desk (createDesk) behind the page's world (deskWorld), the portfolio's calls answered by the
// desk's own function (api.js handle) over a made-up GitHub, so its requests are counted as GitHub would see them. The card
// and the question are real records in a MADE UP portfolio; the deploy is the locked case's own run and deployment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { portfolioUrls } from '../../src/lib/github.js';
import { createStore } from '../../src/lib/store.js';
import { homeModel, homeNode, needsNode, panelNodes } from '../../src/lib/tl-home.js';
import { portfolioWaitingPaths } from '../../src/lib/tl-waiting.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { liveDesk } from './live-desk.mjs';
import { CONFIG, ENV, PORTFOLIO, certsRoute, fakeFetch, goodClaims, makeKey, request, signJwt, NOW } from './helpers.mjs';

const REPO = 'shumpmaster/Service-Desk';
const read = (f) => JSON.parse(readFileSync(new URL(`../acceptance/${f}`, import.meta.url), 'utf8'));
const REAL = read('S-018/cases/d3-j4/S018-D3-J4-sd-2026-11-17.json');
const CARD = REAL.projects[0].files['queue/P-005-stop-6.md'];
const CARD_TITLE = 'The work reached the stop rule. What happens next?';
const QUESTION = REAL.projects[0].files['questions/P-005-s012-pr-return.md'];
const FILES = { 'docs/projects/P-009.md': '# P-009\n' };
const IDEAS = { 'ideas/IDEAS.md': '# Ideas\n' };
const WAITS = { ...IDEAS, 'queue/_DECISION_CARD.md': 'a template', 'queue/Q-026-stop-1.md': CARD, 'questions/P-009-pick.md': QUESTION,
  'questions/P-009-done.md': '# Answered\n', 'decisions/questions/P-009-done.md': 'Ruling: A\n', 'questions/_TEMPLATE.md': '# A template\n' };
const P = portfolioUrls(PORTFOLIO);
const key = await makeKey('kid-waits');
const jwt = await signJwt(key, goodClaims());
const ADDED = '2026-11-16T12:00:00Z';
const commit = (sha, date) => ({ sha: sha.repeat(40), commit: { committer: { date } } });
const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };

/** A portfolio on a made-up GitHub: `files`, changed by `set`; `history(path)` a GitHub answer in place of the file's commit. */
function github(files) {
  let head = 0;
  const g = { files: { ...files }, history: null, down: false };
  const shas = new Map();
  const shaOf = (t) => { if (!shas.has(t)) shas.set(t, (shas.size + 0xabc000).toString(16).padStart(40, '0')); return shas.get(t); };
  g.set = (over) => { g.files = Object.fromEntries(Object.entries({ ...g.files, ...over }).filter(([, t]) => t != null)); head += 1; };
  const sha40 = (n) => (n + 1).toString(16).padStart(40, 'd');
  g.fetch = fakeFetch([certsRoute([key]), (url) => {
    if (g.down) return { status: 500, body: '{}' };
    if (url === P.branch) return { status: 200, headers: { ETag: `"h${head}"` }, body: JSON.stringify({ commit: { sha: sha40(head), commit: { tree: { sha: sha40(head) }, committer: { date: ADDED } } } }) };
    if (url === P.tree(sha40(head))) return { status: 200, body: JSON.stringify({ sha: sha40(head), truncated: false, tree: Object.entries(g.files).map(([path, t]) => ({ path, type: 'blob', sha: shaOf(t), size: t.length })) }) };
    const blob = Object.values(g.files).find((t) => url === P.blob(shaOf(t)));
    if (blob !== undefined) return { status: 200, body: blob };
    const path = Object.keys(g.files).find((p) => url === P.history(p) || url === `${P.history(p)}&page=2`);
    return path ? (g.history && g.history(path, url)) || { status: 200, body: JSON.stringify([commit('d', ADDED)]) } : undefined;
  }]);
  /** The requests GitHub got since the last count, by kind. */
  let from = 0;
  g.count = () => {
    const urls = g.fetch.calls.slice(from).map((c) => c.url).filter((u) => u.startsWith('https://api.github.com/'));
    from = g.fetch.calls.length;
    assert.ok(urls.every((u) => u.startsWith(`https://api.github.com/repos/${PORTFOLIO.repo}/`)), 'only the portfolio is read');
    const n = { branch: 0, tree: 0, blob: 0, history: 0 };
    for (const u of urls) n[u === P.branch ? 'branch' : u.includes('/git/trees/') ? 'tree' : u.includes('/git/blobs/') ? 'blob' : 'history'] += 1;
    return n;
  };
  g.histories = () => g.fetch.calls.map((c) => c.url).filter((u) => u.includes('/commits?path=')).map((u) => new URL(u).searchParams.get('path'));
  let calls = 0;
  /** Every call answered (the function's own signature checks take real time the fake clock does not see). */
  g.settle = async () => { for (let quiet = 0; quiet < 5; quiet = calls ? 0 : quiet + 1) await new Promise((r) => setImmediate(r)); };
  g.call = async (path, body) => {
    calls += 1;
    try { return await g.answer(path, body); } finally { calls -= 1; }
  };
  g.answer = async (path, body) => {
    _resetKeyCache();
    const res = await handle({ request: request(path, { jwt, body }), env: ENV }, path === '/api/poll' ? 'poll' : 'blobs', { fetch: g.fetch, now: () => NOW, config: { ...CONFIG, portfolio: PORTFOLIO } });
    return res.status === 200 ? { ok: true, status: 200, json: await res.json() } : { ok: false, status: res.status, reason: 'cloudflare' };
  };
  return g;
}
async function opened(g, over = {}) {
  const L = liveDesk({ now: REAL.now, files: FILES, portfolio: g.files, portfolioCall: g.call, ...over });
  L.desk.start();
  // half a minute at a time, each call answered before the clock moves on, the page drawn after it as on the live desk
  const later = async (min) => { for (let k = 0; k < min * 2; k += 1) { await L.clock.runUntil(L.clock.now() + 30_000); await g.settle(); L.world(); } };
  await later(1);
  const home = () => homeModel(L.world().home);
  const pf = () => home().projects.find((p) => p.project === PORTFOLIO.repo);
  return { ...L, home, pf, later, ids: () => pf().waiting.map((e) => e.id).sort() };
}

test('S-020:409, J4, S-023 AC1: on the real desk a card and a question waiting in the portfolio are listed on home and in Needs you, dated by the commit adding each; the portfolio is read, not "Checking"', async () => {
  const g = github(WAITS);
  const L = await opened(g);
  try {
    assert.equal(L.pf().state, 'ok');
    const rows = L.pf().waiting.map((e) => ({ id: e.id, kind: e.kind, name: e.name, title: e.title, due_at: e.due_at }));
    assert.deepEqual(rows.sort((a, b) => (a.id < b.id ? -1 : 1)), [
      { id: 'Q-026-stop-1', kind: 'card', name: 'Stop card', title: CARD_TITLE, due_at: '2026-11-16T12:00:00.000Z' },
      { id: 'question:P-009-pick', kind: 'question', name: 'Question', title: rows.find((r) => r.kind === 'question').title, due_at: '2026-11-16T12:00:00.000Z' }]);
    assert.notEqual(rows.find((r) => r.kind === 'question').title, 'P-009-pick', 'the question\'s own title');
    const m = L.home();
    for (const node of [{ tag: 'section', attrs: {}, children: panelNodes(m) }, needsNode(m)]) {
      const t = textOf(node);
      assert.ok(t.includes(CARD_TITLE) && !/Checking portfolio/.test(t), t.slice(0, 300));
    }
    // only the files waiting there: never a template's, an answered question's or the idea log's
    assert.deepEqual(g.histories().sort(), ['questions/P-009-pick.md', 'queue/Q-026-stop-1.md']);
  } finally { L.desk.stop(); }
});

test('S-020:553: the portfolio\'s requests to GitHub: with nothing waiting, no history and the same requests as before; with a card and a question, one history each, once; read again only when the file changes, and nothing on a later opening', async () => {
  const none = github(IDEAS);
  let L = await opened(none);
  assert.deepEqual(none.count(), { branch: 1, tree: 1, blob: 1, history: 0 });
  assert.deepEqual([L.pf().state, L.pf().waiting.length], ['ok', 0]);
  await L.later(5);
  assert.deepEqual(none.count(), { branch: 1, tree: 0, blob: 0, history: 0 });
  assert.ok(L.calls.filter((c) => c.body.target === 'portfolio').every((c) => !('history' in c.body)), 'the call names no history');
  L.desk.stop();

  const g = github({ ...IDEAS, 'queue/Q-026-stop-1.md': CARD, 'questions/P-009-pick.md': QUESTION });
  const kept = memory();
  L = await opened(g, { store: createStore(kept) });
  assert.deepEqual(g.count(), { branch: 1, tree: 1, blob: 3, history: 2 });
  assert.equal(L.calls.filter((c) => c.path === '/api/blobs' && c.body.target === 'portfolio').length, 1, 'in the one blob call a read makes');
  await L.later(10);
  assert.deepEqual(g.count(), { branch: 2, tree: 0, blob: 0, history: 0 });
  // the card changes: its text and history are read again, and the entry says when it changed
  g.set({ 'queue/Q-026-stop-1.md': `${CARD}\nMore.\n` });
  g.history = (p) => (p.startsWith('queue/') ? { status: 200, body: JSON.stringify([commit('e', '2026-11-17T09:00:00Z'), commit('d', ADDED)]) } : null);
  await L.later(5);
  assert.deepEqual(g.count(), { branch: 1, tree: 1, blob: 1, history: 1 });
  const e = L.pf().waiting.find((x) => x.kind === 'card');
  assert.deepEqual([Date.parse(e.due_at), Date.parse(e.changed_at)], [Date.parse(ADDED), Date.parse('2026-11-17T09:00:00Z')]);
  L.desk.stop();
  // a later opening on the same device reads the branch and tree only
  L = await opened(g, { store: createStore(kept) });
  assert.deepEqual(g.count(), { branch: 1, tree: 1, blob: 0, history: 0 });
  assert.deepEqual(L.ids(), ['Q-026-stop-1', 'question:P-009-pick']);
  // the question answered, the card gone: both leave
  g.set({ 'decisions/questions/P-009-pick.md': 'Ruling: A\n', 'queue/Q-026-stop-1.md': null });
  await L.later(5);
  assert.deepEqual([L.pf().state, L.ids()], ['ok', []]);
  L.desk.stop();
});

test('S-023 AC3, S-020 AC16: a waiting file\'s history GitHub cannot give is "Can\'t read" with the rest kept, not "Checking" and not quiet; the core screens\' read stands; read once GitHub answers', async () => {
  const g = github({ ...IDEAS, 'queue/Q-026-stop-1.md': CARD });
  const L = await opened(g);
  try {
    assert.deepEqual([L.pf().state, L.ids()], ['ok', ['Q-026-stop-1']]);
    g.set({ 'questions/P-009-pick.md': QUESTION });
    g.history = () => ({ status: 500, body: '{}' });
    await L.later(5);
    assert.deepEqual([L.pf().state, L.ids()], ['cant', ['Q-026-stop-1']], 'the last whole read\'s step stays, as of then');
    assert.match(textOf(homeNode(L.home())), /Can’t read since/);
    assert.equal(L.desk.portfolio().failure, null, 'its texts were read: the core screens show them');
    assert.equal(L.desk.portfolio().records.get('questions/P-009-pick.md').text, QUESTION);
    g.history = null;
    await L.later(5);
    assert.deepEqual([L.pf().state, L.ids()], ['ok', ['Q-026-stop-1', 'question:P-009-pick']]);
    // stale: the portfolio's reads fail
    g.down = true;
    await L.later(5);
    assert.deepEqual([L.pf().state, L.ids()], ['cant', ['Q-026-stop-1', 'question:P-009-pick']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3: histories past the one call\'s 25 leave the portfolio being read, asked for at its next read', async () => {
  const g = github({ ...IDEAS, ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`queue/Q-0${26 + i}-stop-1.md`, `${CARD}\n${i}\n`])) });
  const L = await opened(g);
  try {
    // 11 texts and 7 histories (2 each) are the call's 25
    assert.deepEqual(g.count(), { branch: 1, tree: 1, blob: 11, history: 7 });
    assert.equal(L.pf().state, 'checking');
    await L.later(5);
    assert.deepEqual(g.count(), { branch: 1, tree: 0, blob: 0, history: 3 });
    assert.deepEqual([L.pf().state, L.pf().waiting.length], ['ok', 10]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3: a new waiting file is "Checking" while its first read is under way, whatever failed before for a file that waits no more', async () => {
  const g = github(IDEAS);
  let hold = null;
  const L = await opened(g, { portfolioCall: async (p, b) => { if (hold && b.history) await hold; return g.call(p, b); } });
  try {
    g.set({ 'questions/P-009-old.md': QUESTION });
    g.history = () => ({ status: 500, body: '{}' });
    await L.later(5);
    assert.equal(L.pf().state, 'cant');
    g.set({ 'questions/P-009-old.md': null });
    await L.later(5);
    assert.equal(L.pf().state, 'ok');
    let go;
    hold = new Promise((r) => { go = r; });
    g.history = null;
    // the same file put back, as it was
    g.set({ 'questions/P-009-old.md': QUESTION });
    // its text and its history are asked for in one call; the page is drawn meanwhile with the portfolio as last read
    await L.later(4.5);
    for (let k = 0; k < 2; k += 1) { await L.later(0.5); assert.notEqual(L.pf().state, 'cant'); }
    go();
    await g.settle();
    assert.deepEqual([L.pf().state, L.ids()], ['ok', ['question:P-009-old']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3: the portfolio\'s histories GitHub cannot give never keep the others from being asked for', async () => {
  const files = Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`queue/Q-0${26 + i}-stop-1.md`, CARD]));
  const g = github({ ...IDEAS, ...files });
  const bad = Object.keys(files).slice(0, 12);
  g.history = (p) => (bad.includes(p) ? { status: 500, body: '{}' } : null);
  const L = await opened(g);
  try {
    assert.equal(L.pf().state, 'checking', 'four are not asked for yet');
    await L.later(5);
    assert.deepEqual([...L.desk.portfolio().history.keys()].sort(), Object.keys(files).slice(12));
    assert.deepEqual([L.pf().state, L.pf().waiting.length], ['cant', 4]);
    g.history = null;
    await L.later(5);
    assert.deepEqual([L.pf().state, L.pf().waiting.length], ['ok', 16]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3, S-020 AC14: with nothing waiting, a portfolio whose texts are not all read yet is "Checking", never quiet', async () => {
  const g = github(IDEAS);
  const L = await opened(g);
  try {
    assert.equal(L.pf().state, 'ok');
    g.set(Object.fromEntries(Array.from({ length: 30 }, (_, i) => [[`questions/P-009-q${i}.md`, `# Question ${i}\n`], [`decisions/questions/P-009-q${i}.md`, 'Ruling: A\n']]).flat()));
    await L.later(5);
    assert.equal(L.pf().state, 'checking');
    await L.later(5);
    assert.equal(L.pf().state, 'ok');
  } finally { L.desk.stop(); }
});

test('S-001 J23, S-020 AC16: a portfolio read that never answers is "Can\'t read" on the timeline too, its steps kept', async () => {
  const g = github({ ...IDEAS, 'queue/Q-026-stop-1.md': CARD });
  let hang = false;
  const L = await opened(g, { portfolioCall: (p, b) => (hang ? new Promise(() => {}) : g.call(p, b)) });
  try {
    hang = true;
    await L.later(11);
    assert.equal(L.desk.portfolio().failure.reason, 'pending');
    assert.deepEqual([L.pf().state, L.ids()], ['cant', ['Q-026-stop-1']]);
  } finally { L.desk.stop(); }
});

test('S-020:553 (the function): the portfolio\'s blob call reads the history of a card or a question only, first and last page, each 2 of its 25', async () => {
  const g = github(WAITS);
  g.history = (p, url) => (/&page=2$/.test(url) ? { status: 200, body: JSON.stringify([commit('d', ADDED)]) }
    : { status: 200, headers: { Link: `<${P.history(p)}&page=2>; rel="last"` }, body: JSON.stringify([commit('e', '2026-11-17T09:00:00Z')]) });
  const ask = (history, blobs = []) => g.call('/api/blobs', { target: 'portfolio', blobs, history });
  const r = await ask(['queue/Q-026-stop-1.md']);
  assert.deepEqual(r.json.history['queue/Q-026-stop-1.md'].map((x) => JSON.parse(x)[0].sha[0]), ['e', 'd']);
  assert.equal(r.json.cost.github, 2);
  g.count();
  for (const p of ['ideas/IDEAS.md', 'queue/README.md', 'queue/_DECISION_CARD.md', 'queue/a/b.md', 'queue/../x.md', 'decisions/questions/x.md', 'questions/_TEMPLATE.md', 'x', 1]) assert.equal((await ask([p])).status, 400, String(p));
  const many = Array.from({ length: 13 }, (_, i) => `queue/c-${i}.md`);
  assert.equal((await ask(many)).status, 400);
  assert.equal((await ask(many.slice(0, 12), ['a'.repeat(40), 'b'.repeat(40)])).status, 400);
  assert.equal((await ask('queue/Q-026-stop-1.md')).status, 400);
  assert.deepEqual(g.count(), { branch: 0, tree: 0, blob: 0, history: 0 });
  // a rate limit stops the call, as every read's does; another failure is that history's null alone
  g.history = () => ({ status: 404, body: '{}' });
  const gone = await ask(['queue/Q-026-stop-1.md']);
  assert.deepEqual([gone.json.state, gone.json.history], ['ok', { 'queue/Q-026-stop-1.md': null }]);
  g.history = () => ({ status: 429, headers: { 'Retry-After': '60' }, body: '{}' });
  const limited = await ask(['queue/Q-026-stop-1.md']);
  assert.deepEqual([limited.json.state, limited.json.reason], ['cant-read', 'rate-limit']);
  assert.deepEqual(portfolioWaitingPaths(Object.keys(WAITS)), ['queue/Q-026-stop-1.md', 'questions/P-009-pick.md']);
});

// ---------- a deploy awaiting the owner's review ----------
const DEPLOY = read('S-023/cases/S-018/d3-j4/S018-D3-J4-deploy-waiting.json').projects[0];
const RUN = DEPLOY.runs.find((r) => r.id === 45202613953);
const DEP = DEPLOY.deployments.find((d) => d.id === 8002602958);
const HEAD = 'a'.repeat(40);
/** The case's run and deployment, on the made-up head. */
function deploying(over = {}) {
  const d = { run: { ...RUN, head_sha: HEAD }, list: [{ ...DEP, sha: HEAD }], says: DEPLOY.deployment_statuses, down: false, ...over };
  const raw = (v) => (d.down ? null : JSON.stringify(v));
  return Object.assign(d, { deploys: { runs: () => (d.run ? [d.run] : []), deployments: () => raw(d.list), statuses: (id) => raw(d.says[id] || []) } });
}
async function deployDesk(d, files = { ...FILES, 'questions/P-009-pick.md': QUESTION }) {
  const L = liveDesk({ now: '2026-11-23T15:20:00Z', files, deploys: d.deploys, fail: () => d.offline === true });
  L.desk.start();
  await L.clock.runUntil(L.clock.now() + 30_000);
  const sd = () => homeModel(L.world().home).projects.find((p) => p.project === REPO);
  return { ...L, sd, ids: () => sd().waiting.map((e) => e.id).sort(), later: (min) => L.clock.runUntil(L.clock.now() + min * 60_000) };
}

test('J4, S-023 AC1: on the real desk a deploy awaiting the owner\'s review is listed, due at its review request, Service-Desk read and not "Checking"; it leaves once approved', async () => {
  const d = deploying();
  const L = await deployDesk(d);
  try {
    assert.equal(L.sd().state, 'ok');
    assert.deepEqual(L.ids(), ['deploy:45202613953/1', 'question:P-009-pick']);
    assert.equal(Date.parse(L.sd().waiting.find((e) => e.kind === 'deploy').due_at), Date.parse('2026-11-23T15:12:33Z'));
    d.run = { ...d.run, status: 'in_progress' };
    await L.later(2);
    assert.deepEqual([L.sd().state, L.ids()], ['ok', ['question:P-009-pick']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3, S-020 AC16: a waiting deploy whose deployments GitHub will not give is "Can\'t read", the other steps kept, never "Checking" for as long as it waits; listed once they are read', async () => {
  const d = deploying({ down: true });
  const L = await deployDesk(d);
  try {
    for (const min of [0, 10]) {
      if (min) await L.later(min);
      assert.deepEqual([L.sd().state, L.ids()], ['cant', ['question:P-009-pick']]);
    }
    d.down = false;
    await L.later(2);
    assert.deepEqual([L.sd().state, L.ids()], ['ok', ['deploy:45202613953/1', 'question:P-009-pick']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC1: a run whose deployment was made after the desk read its commit\'s deployments (another run of that commit made those) is dated once they are read again, never left "Checking"', async () => {
  const other = { ...DEP, id: 7, sha: HEAD, created_at: '2026-11-23T15:12:30Z' };
  const d = deploying({ list: [other], says: { ...DEPLOY.deployment_statuses, 7: [{ state: 'waiting', created_at: '2026-11-23T15:12:31Z', target_url: `https://github.com/${REPO}/actions/runs/1/job/2` }] } });
  const L = await deployDesk(d);
  try {
    assert.equal(L.sd().state, 'checking');
    d.list = [{ ...DEP, sha: HEAD }, other];
    await L.later(7);
    assert.deepEqual([L.sd().state, L.ids()], ['ok', ['deploy:45202613953/1', 'question:P-009-pick']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC1: a deployment on the commit with no statuses at all, made since the run began, does not keep the run\'s own from being read', async () => {
  const other = { ...DEP, id: 7, sha: HEAD, created_at: '2026-11-23T15:12:30Z' };
  const d = deploying({ list: [other] });
  const L = await deployDesk(d);
  try {
    assert.equal(L.sd().state, 'checking');
    d.list = [{ ...DEP, sha: HEAD }, other];
    await L.later(7);
    assert.deepEqual([L.sd().state, L.ids()], ['ok', ['deploy:45202613953/1', 'question:P-009-pick']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3: a deployments read not answered is forgotten once no waiting run needs it: a later attempt is "Checking" until its own first read', async () => {
  const d = deploying({ down: true });
  const L = await deployDesk(d);
  try {
    assert.equal(L.sd().state, 'cant');
    const waiting = d.run;
    d.run = null;
    await L.later(2);
    assert.equal(L.sd().state, 'ok');
    let drawn = null;
    const real = d.deploys.deployments;
    d.deploys.deployments = (sha) => { drawn = drawn || L.sd().state; return real(sha); };
    Object.assign(d, { down: false, run: { ...waiting, run_attempt: waiting.run_attempt + 1 } });
    await L.later(2);
    assert.equal(drawn, 'checking', 'nothing it needs has failed');
    assert.deepEqual([L.sd().state, L.ids()], ['ok', ['deploy:45202613953/2', 'question:P-009-pick']]);
  } finally { L.desk.stop(); }
});

test('S-023 AC3: a deployments read answered since it failed is no failure of the next one, though no poll came between', async () => {
  // another run's deployment, so the list is read again five minutes on; the desk is offline from its answer until then
  const d = deploying({ down: true, list: [{ ...DEP, id: 7, sha: HEAD, created_at: '2026-11-23T15:12:30Z' }] });
  const L = await deployDesk(d);
  try {
    assert.equal(L.sd().state, 'cant');
    const { deployments, statuses } = d.deploys;
    d.deploys.statuses = (id) => { d.offline = true; return statuses(id); };
    d.down = false;
    await L.later(8);
    assert.equal(d.offline, true);
    const seen = [];
    d.deploys.deployments = (sha) => { seen.push(L.desk.deploymentsOf(L.project.name).failedAt); return deployments(sha); };
    d.offline = false;
    await L.later(2);
    assert.deepEqual(seen, [null]);
  } finally { L.desk.stop(); }
});
