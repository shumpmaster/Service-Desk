// S-018 J2/AC5 — the timeline's states and their colours (src/lib/states.js), pure. Made-up values, not real records.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STATES, STATE_TOKEN, STATE_PARTS, stateToken, stateWord, runState, commitStatusState, deploymentState } from '../../src/lib/states.js';

const tokens = JSON.parse(readFileSync(new URL('../../docs/design/library/tokens.json', import.meta.url), 'utf8')).color.tokens.map((t) => t.name);

test('every state has one token and each token is in the frozen library', () => {
  assert.deepEqual(Object.keys(STATE_TOKEN).sort(), [...STATES].sort());
  for (const s of STATES) assert.ok(tokens.includes(STATE_TOKEN[s]), `${s}: ${STATE_TOKEN[s]} is not a library token`);
});

test('J2 colours: green passed and done, amber waiting on you, soft red failed, the rest grey; no state is blue', () => {
  assert.equal(STATE_TOKEN.passed, 'status-ok');
  assert.equal(STATE_TOKEN.done, 'status-ok');
  assert.equal(STATE_TOKEN['waiting on you'], 'status-wait');
  assert.equal(STATE_TOKEN.failed, 'status-bad');
  for (const s of ['queued', 'running', 'stalled', 'cancelled', 'unknown', 'other']) assert.equal(STATE_TOKEN[s], 'text-2', s);
  assert.ok(!Object.values(STATE_TOKEN).some((t) => t.startsWith('accent')));
});

test('AC5: waiting on you never takes the colour of failed or stalled; a name outside J2 is drawn as other', () => {
  assert.notEqual(STATE_TOKEN['waiting on you'], STATE_TOKEN.failed);
  assert.notEqual(STATE_TOKEN['waiting on you'], STATE_TOKEN.stalled);
  assert.equal(stateToken('nonsense'), STATE_TOKEN.other);
});

test('words: the desk\'s own, and `other` keeps the record\'s word', () => {
  assert.equal(stateWord('waiting on you'), 'Yours · waiting');
  assert.equal(stateWord('passed'), 'Passed');
  assert.equal(stateWord('other', 'neutral'), 'neutral');
  assert.equal(stateWord('other'), 'Other');
});

// join-test: S-020/J2
test('J2 runs: GitHub\'s run values map to the closed set', () => {
  const run = (status, conclusion = null) => runState({ status, conclusion }).state;
  for (const s of ['queued', 'requested', 'pending']) assert.equal(run(s), 'queued', s);
  assert.equal(run('in_progress'), 'running');
  assert.equal(run('completed', 'success'), 'passed');
  for (const c of ['failure', 'timed_out', 'startup_failure']) assert.equal(run('completed', c), 'failed', c);
  assert.equal(run('completed', 'cancelled'), 'cancelled');
  for (const c of ['neutral', 'skipped', 'stale', 'action_required', 'expired']) {
    const r = runState({ status: 'completed', conclusion: c });
    assert.equal(r.state, 'other', c);
    assert.equal(r.word, c);
  }
  assert.equal(runState({}).state, 'unknown');
  assert.equal(runState({ status: 'completed' }).state, 'unknown');
});

test('J2 waiting: a deployment awaiting review is waiting on you only when the owner is a required reviewer', () => {
  assert.equal(runState({ status: 'waiting' }).state, 'queued');
  assert.equal(runState({ status: 'waiting' }, { ownerRequired: true }).state, 'waiting on you');
  assert.equal(deploymentState('waiting').state, 'queued');
  assert.equal(deploymentState('waiting', { ownerRequired: true }).state, 'waiting on you');
});

test('J2 statuses: pending running, success passed, failure and error failed', () => {
  assert.equal(commitStatusState('pending').state, 'running');
  assert.equal(commitStatusState('success').state, 'passed');
  assert.equal(commitStatusState('failure').state, 'failed');
  assert.equal(commitStatusState('error').state, 'failed');
  assert.equal(commitStatusState(undefined).state, 'unknown');
  assert.equal(commitStatusState('weird').state, 'other');
});

test('S-018 states: done and passed keep the green disc and a plain grey word; running and queued take the grey hourglass', () => {
  for (const s of ['done', 'passed']) {
    assert.equal(STATE_PARTS[s].mark, 'status-ok-mark');
    assert.equal(STATE_PARTS[s].tag, 'text-2');
    assert.equal(STATE_PARTS[s].tagBg, undefined);
  }
  for (const s of ['running', 'queued']) {
    assert.equal(STATE_PARTS[s].mark, 'surface');
    assert.equal(STATE_PARTS[s].markGlyph, 'text-2');
  }
});
