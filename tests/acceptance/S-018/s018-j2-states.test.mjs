// join-test: S-018/J2
// J2 — event record -> state set and colour (specs/S-018.md line 419; AC5, AC8). Two halves:
//  (1) GitHub's run and commit-status values -> the state, through the reader (cases/j2: real runs and
//      statuses; values no record on the four repositories holds are real objects given that value,
//      each marked "altered" in its case, README open point 4);
//  (2) every state -> its one colour, through the adapter's "colours" kind (README, "The adapter contract").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, readEvents, expectErrors, runCase, STATES, STATE_COLOUR, colourFamily } from './s018-lib.mjs';

const cases = loadCases('j2');
// J2's GitHub values, each of which a case must cover.
const RUN_VALUES = ['queued', 'requested', 'pending', 'in_progress', 'success', 'failure', 'timed_out', 'startup_failure',
  'cancelled', 'neutral', 'skipped', 'stale', 'action_required'];
const STATUS_VALUES = ['pending', 'success', 'failure', 'error'];

test('J2: the cases cover every listed run value and commit-status value', () => {
  const names = cases.map((c) => c.data.case);
  const miss = [
    ...RUN_VALUES.filter((v) => !names.includes(`S018-J2-run-${v.replace(/_/g, '-')}`)).map((v) => `run ${v}`),
    ...STATUS_VALUES.filter((v) => !names.includes(`S018-J2-status-${v}`)).map((v) => `status ${v}`),
  ];
  assert.deepEqual(miss, []);
});

for (const { file, data } of cases) {
  test(`J2 ${data.case}${data.altered ? ' (altered)' : ''}: ${data.about}`, () => {
    const errs = expectErrors(data, readEvents(data));
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

test('J2: each state has its one colour from the library\'s status tokens; `waiting on you` never shares a colour with `failed` or `stalled`', () => {
  const r = runCase({ case: 'S018-J2-colours', kind: 'colours', states: STATES });
  assert.ok(r.colours && typeof r.colours === 'object', 'result.colours is not an object');
  const errs = [];
  for (const s of STATES) {
    if (typeof r.colours[s] !== 'string') { errs.push(`${s}: no colour token`); continue; }
    const fam = colourFamily(r.colours[s]);
    if (fam !== STATE_COLOUR[s]) errs.push(`${s}: ${r.colours[s]} (${fam}), J2 gives ${STATE_COLOUR[s]}`);
  }
  assert.deepEqual(errs, []);
  assert.notEqual(r.colours['waiting on you'], r.colours.failed);
  assert.notEqual(r.colours['waiting on you'], r.colours.stalled);
});
