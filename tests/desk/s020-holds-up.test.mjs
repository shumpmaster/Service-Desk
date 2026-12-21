// What a waiting row holds up (S-020: J4 `holds_up`, :708; AC12, AC18): a card's or question's own `Milestone:` line
// first (decisions/questions/P-005-s018-spec-gaps.md, C, open point d3-4), then its piece's spec, then its plan; and the
// live page's reads: what it holds of each, and the one read the plan needs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heldMilestones, specNamed, neededReads, parseRecord, recordKind } from '../../src/lib/model.js';
import { waitingRead, portfolioEntries, NR } from '../../src/lib/tl-waiting.js';
import { deskWorld } from '../../src/public/timeline.js';

const SD = 'shumpmaster/Service-Desk';
const NOW = '2026-12-10T16:25:00Z';
const T = '2026-12-08T10:00:00Z';
const LOG = 'dispatch-log/2026-12.jsonl';
const card = (own = '') => `# P-005 stop-6\n\n## 0\nanswer: write \`decisions/P-005/stop-6.md\`, first line \`Decision: <word>\`.\n${own}\n## 1. The decision\nWhat next?\n\n## 4. Options\n- \`continue\` go on\n`;
const question = (own = '') => `# Ruling needed: Which?\n\n${own}\n\nOPTIONS:\n  A. This\n`;
const plan = (...ls) => `# Plan\n\n# Part 1 — The brief\n\n## 3. The 25,000-foot plan\n${ls.join('\n')}\n\n## 4. Next\n`;
const line = (id, tail = '') => `- A thing done ${id.length} (${id}) · done when it is · phase: Build${tail}`;
const status = (spec, more = '') => `kind = "project"\nstage = 5\nstate = "waiting-owner"\ngate = "stop"\ncard = 6\n${spec ? `spec = "${spec}"\n` : ''}${more}`;
const spec = (ms) => `# Spec\nid: S-1\nmilestones: ${ms}\n\n## Intent\n`;
const M = (...milestones) => ({ phase: null, milestones });

const BASE = { 'queue/P-005-stop-6.md': card(), 'status/P-001.toml': 'kind = "project"\nstage = 6\nstate = "closed"\n', 'status/P-005.toml': status('S-020'),
  'specs/S-020.md': spec('M7, M8'), 'docs/PROJECT.md': plan(line('M1')), [LOG]: `{"time":"${T}","item":"P-005","gate":"stop","card":6,"path":"queue/P-005-stop-6.md"}\n` };

/** The list from the read's texts (the locked checks' form). */
function fromFiles(files) {
  const r = waitingRead({ now: NOW, projects: [{ project: SD, main: 'h', files, runs: [],
    commits: [{ sha: 'h', commit: { message: 'all', committer: { date: T } }, files: Object.keys(files).map((filename) => ({ filename, status: 'added' })) }] }] });
  assert.deepEqual([r.cantShow, r.checking], [[], []]);
  return new Map(r.waiting.map((e) => [e.id, e]));
}
/** The list as the live page makes it: only the blobs neededReads asks for, read until it asks for no more. */
function live(files) {
  const project = { name: 'Service-Desk', repo: SD, model: 'v3', defaultBranch: 'main' };
  const tree = new Map(Object.keys(files).map((p) => [p, { sha: p }]));
  const history = new Map(Object.keys(files).map((p) => [p, { oldest: T, newest: T }]));
  const records = new Map();
  for (;;) {
    const need = neededReads(project, tree, records, new Date(NOW), { history, head: 'h', j11: true });
    const todo = [...need.blobs, ...need.optional.blobs].filter((b) => !records.has(b.path));
    if (!todo.length) break;
    for (const b of todo) records.set(b.path, parseRecord(b.kind, files[b.path], b.path));
  }
  const cards = Object.keys(files).filter((p) => /^queue\/P-005-/.test(p)).map((path) => ({ kind: 'card', title: 'x', card: { path, item: 'P-005', gate: 'stop', n: 6, parsed: records.get(path), cos: { word: null } } }));
  const nowMs = Date.parse(NOW);
  const desk = { states: new Map([['Service-Desk', { lastSuccessAt: nowMs, failure: null }]]), openedAt: nowMs, portfolio: () => null };
  const w = deskWorld([{ project, model: { flagged: cards }, snap: { tree, records, history, headAt: T } }], desk, nowMs).home;
  return { list: new Map(w.waiting.map((e) => [e.id, e])), read: new Set(records.keys()) };
}
const both = (files, id) => {
  const a = fromFiles(files).get(id).holds_up;
  assert.deepEqual(live(files).list.get(id).holds_up, a, 'the live page gives the same as the read of texts');
  return a;
};

test('J4 holds_up: a card\'s or question\'s own Milestone line decides, over its spec\'s, on the read and on the live page', () => {
  assert.deepEqual(both({ ...BASE, 'queue/P-005-stop-6.md': card('Milestone: M6, M7, M8\n') }, 'P-005-stop-6'), M('M6', 'M7', 'M8'));
  const q = (own) => both({ ...BASE, 'questions/P-005-x.md': question(own) }, 'question:P-005-x');
  assert.deepEqual(q('Milestone: M9'), M('M9'));
  assert.deepEqual(q('Milestone: M4, Design-5, Design-6'), M('M4'), 'J4\'s form holds M<id> alone');
  assert.equal(q('Milestone: none (records only)'), NR, 'its own line says none: never its item\'s spec\'s');
});

test('J4 holds_up: with no line of its own, its piece\'s spec: the one its name names, else its item\'s', () => {
  assert.deepEqual(both(BASE, 'P-005-stop-6'), M('M7', 'M8'));
  const files = { ...BASE, 'specs/S-009-cards.md': spec('M4'), 'questions/P-005-S-009-criteria.md': question(), 'questions/P-005-s009-two.md': question(), 'questions/P-005-other.md': question() };
  assert.deepEqual(both(files, 'question:P-005-S-009-criteria'), M('M4'));
  assert.deepEqual(both(files, 'question:P-005-s009-two'), M('M4'));
  assert.deepEqual(both(files, 'question:P-005-other'), M('M7', 'M8'));
  assert.equal(specNamed('P-005-s018-s019-both'), null, 'two specs named: neither is its piece\'s');
  assert.equal(specNamed('P-005-rows-018'), null);
});

test('J4 holds_up: then its plan\'s milestone lines: the item\'s own plan, else docs/PROJECT.md\'s for it; else not recorded', () => {
  const bare = { ...BASE, 'status/P-005.toml': status(null) };
  assert.equal(both(bare, 'P-005-stop-6'), NR, 'M1 is the first item\'s, not P-005\'s');
  assert.deepEqual(both({ ...bare, 'docs/PROJECT.md': plan(line('M1'), line('M5', ' · for: P-005')) }, 'P-005-stop-6'), M('M5'));
  const own = { ...bare, 'docs/projects/P-005.md': plan(line('M6'), line('M7')) };
  assert.deepEqual(both(own, 'P-005-stop-6'), M('M6', 'M7'));
  assert.deepEqual(heldMilestones({ item: 'P-001' }, { files: BASE }).ids, ['M1'], 'docs/PROJECT.md is the first item\'s own plan');
});

test('J4 holds_up, live: the item\'s own plan is read only while a waiting step needs it; a record not read yet is never passed over', () => {
  const PLAN = 'docs/projects/P-005.md';
  assert.equal(recordKind(PLAN, 'v3'), 'project-doc');
  assert.equal(recordKind('docs/projects/_TEMPLATE.md', 'v3'), null);
  const withPlan = { ...BASE, [PLAN]: plan(line('M6')) };
  assert.equal(live(withPlan).read.has(PLAN), false, 'its spec names them');
  const noSpec = { ...withPlan, 'status/P-005.toml': status(null) };
  assert.equal(live({ ...noSpec, 'queue/P-005-stop-6.md': card('Milestone: M6\n') }).read.has(PLAN), false, 'its own line names them');
  assert.equal(live(noSpec).read.has(PLAN), true);
  assert.deepEqual(heldMilestones({ item: 'P-005' }, { paths: Object.keys(withPlan), records: new Map([['status/P-005.toml', { ok: true, fields: { spec: 'S-020' } }]]) }),
    { ids: null, needs: 'specs/S-020.md' });
});

test('J4 rank: the milestones a card\'s own line names put it above a step that holds up fewer', () => {
  const files = { ...BASE, 'questions/P-005-a.md': question('Milestone: M6, M7, M8') };
  for (const l of [fromFiles(files), live(files).list]) assert.ok(l.get('question:P-005-a').rank < l.get('P-005-stop-6').rank, 'three milestones before the spec\'s two');
});

test('J4 holds_up: a portfolio card\'s own Milestone line, from its text or the desk\'s parsed record; none, not recorded', () => {
  const p = 'queue/an-idea.md';
  const text = '# An idea\n\nMilestone: M3\n';
  assert.deepEqual(portfolioEntries('o/portfolio', [p], { files: { [p]: text } })[0].holds_up, M('M3'));
  assert.deepEqual(portfolioEntries('o/portfolio', [p], { records: new Map([[p, { text }]]) })[0].holds_up, M('M3'));
  assert.equal(portfolioEntries('o/portfolio', [p], {})[0].holds_up, NR);
  const nowMs = Date.parse(NOW);
  const desk = { states: new Map(), openedAt: nowMs, portfolio: () => ({ repo: 'o/portfolio', tree: new Map([[p, {}]]), records: new Map([[p, { text }]]), history: new Map([[p, { oldest: T, newest: T }]]), lastSuccessAt: nowMs, headAt: T }) };
  assert.deepEqual(deskWorld([], desk, nowMs).home.waiting.map((e) => e.holds_up), [M('M3')]);
});
