// join-test: S-020/J4 — one name per waiting step on the core Waiting screen (S-020 AC53): a hold card, a merge card by its
// step, and a card that went missing read J4's own names there and in their sheets, as J4's list names them; and the
// adapter's `views.core.Waiting` (tests/desk/S-018/core.mjs) reports what the drawn screen says, not J4's list.
// Made-up records (NOT real): glance-fixtures.mjs's `mix` with two more waiting steps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './helpers.mjs';
import { loadSandbox, byClass, findAll } from './sandbox-helpers.mjs';
import { mixState, MIX_PROJECT, NOW } from './glance-fixtures.mjs';
import { POLL_MS } from '../../src/lib/scheduler.js';
import { waitingRead } from '../../src/lib/tl-waiting.js';
import { coreWaiting } from './S-018/core.mjs';
import { answer } from './S-018/adapter.mjs';

const BY_HAND = 'queue/Q-007-merge-by-hand.md';
const CONFLICT = 'queue/P-002-merge-conflict.md';
const HOLD = 'queue/ci-hold-4a2448939173.md';
const MISSING = 'status/P-009.toml';
const EXTRA = { [BY_HAND]: fixture('orchestrator-m2/queue/Q-007-merge-by-hand.md'),
  [MISSING]: 'kind = "project"\nstage = 5\nstate = "waiting-owner"\nrole = "builder"\ngate = "stop"\ncard = 2\n' };
/** Each step's core key, its J4 id and J4's name (specs/S-020.md J4). */
const STEPS = [
  [`${MIX_PROJECT}|hold|${HOLD}`, 'ci-hold-4a2448939173', 'Hold card'],
  [`${MIX_PROJECT}|merge|${CONFLICT}`, 'P-002-merge-conflict', 'Merge conflict'],
  [`${MIX_PROJECT}|merge|${BY_HAND}`, 'Q-007-merge-by-hand', 'Merge by hand'],
  [`${MIX_PROJECT}|missing-card|${MISSING}`, 'status:P-009', 'Card file not found'],
];

test('AC53: on the core Waiting screen a hold card, a merge card by its step and a card that went missing each read J4\'s name, and so do both lines of their sheets', async () => {
  const app = await loadSandbox({ ...mixState({ extra: EXTRA }), hash: '#/waiting', now: NOW });
  try {
    await app.advance(1000);
    await app.advance(POLL_MS);
    for (const [key, , name] of STEPS) {
      const card = findAll(app.view, (e) => e.attrs && e.attrs['data-card'] === key)[0];
      assert.ok(card, `${key} is drawn`);
      assert.equal(byClass(card, 'v2-kd')[0].textContent, name);
    }
    for (const [key, , name] of STEPS) {
      await app.go(`#/waiting/card/${encodeURIComponent(key)}`);
      const sheet = byClass(app.view, 'v2-sheet')[0];
      assert.ok(sheet.textContent.includes(`${MIX_PROJECT} · ${name.toLowerCase()} · `), `the head of ${key}'s sheet: ${sheet.textContent.slice(0, 90)}`);
      assert.ok(findAll(sheet, (e) => e.tag === 'p' && e.textContent === name).length, `the kind line of ${key}'s sheet`);
    }
  } finally {
    app.restore();
  }
});

/** The same made-up steps in J1's read form, each file added by one commit on main. */
function readCase() {
  const paths = [HOLD, CONFLICT, BY_HAND];
  const files = { ...Object.fromEntries(paths.map((p) => [p, fixture(`orchestrator-m2/${p}`)])), [MISSING]: EXTRA[MISSING], 'dispatch-log/2026-10.jsonl': '' };
  const commit = { sha: 'a'.repeat(40), parents: [], commit: { message: 'made up', author: { name: 'x', email: 'x@agents.invalid', date: '2026-10-14T10:00:00Z' }, committer: { name: 'x', email: 'x@agents.invalid', date: '2026-10-14T10:00:00Z' } },
    files: Object.keys(files).map((filename) => ({ filename, status: 'added' })) };
  return { case: 'made-up', kind: 'waiting-list', now: '2026-10-14T15:00:00Z', projects: [{ project: 'shumpmaster/Service-Desk', main: commit.sha, files, commits: [commit],
    branches: [], pulls: [], runs: [], file_history: { [MISSING]: [commit] } }] };
}

test('AC53: J4\'s list and the core Waiting screen give each of the three kinds one kind and one name, through the adapter', async () => {
  const c = readCase();
  const list = waitingRead(c).waiting;
  const { views, waiting } = await answer(c);
  assert.deepEqual(waiting, list);
  const pick = (rows) => rows.map((e) => [e.id, e.name]).sort();
  assert.deepEqual(pick(list), STEPS.map(([, id, name]) => [id, name]).sort());
  assert.deepEqual(pick(views.core.Waiting), pick(list));
  assert.deepEqual(new Set(views.core.Waiting.map((r) => r.kind)), new Set(['hold', 'merge', 'missing card']));
  assert.ok(views.core.Waiting.every((r) => r.state === 'waiting on you' && r.project === 'shumpmaster/Service-Desk'));
});

test('the adapter reports the core screen as drawn: a decision card reads "Decision" there, a portfolio card is found, and a step it does not draw is not in the rows', async () => {
  const card = 'queue/Q-020-stop-1.md';
  const text = fixture('md-extremes/long-card.md');
  const pf = { project: 'shumpmaster/portfolio', main: 'b'.repeat(40), files: { [card]: text }, commits: [], branches: [], pulls: [], runs: [] };
  const rows = await coreWaiting({ now: '2026-10-14T15:00:00Z', projects: [pf] });
  assert.deepEqual(rows, [{ project: 'shumpmaster/portfolio', kind: 'card', id: 'Q-020-stop-1', name: 'Decision', state: 'waiting on you' }]);
  // a deploy waiting off main's head: J4 lists it, the core screen reads the head's runs alone
  const c = readCase();
  c.projects[0].runs = [{ id: 7, run_attempt: 1, status: 'waiting', name: 'desk-deploy', path: '.github/workflows/desk-deploy.yml', event: 'workflow_dispatch', run_number: 1, head_sha: 'c'.repeat(40) }];
  assert.ok(!(await coreWaiting(c)).some((r) => r.kind === 'deploy'));
});
