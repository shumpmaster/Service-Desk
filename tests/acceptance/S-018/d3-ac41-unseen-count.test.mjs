// AC41 — Monitoring V8: the unseen count (specs/S-018.md lines 237-258).
// The adapter's kind `unseen-count` (d3-README.md) is handed the window, AC40's waits for it, every version
// of each device log under value/P-005/ and the alert route's run logs (a log past its keeping as null),
// and returns the misses, the steps under a banner, the handovers, the covered steps, the weeks with no
// device log and the repeats with their causes. The case (cases/d3-ac41) holds every situation AC41's test
// names; its step ids are real, its times and logs samples (open point d3-8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, unseen, instant, sameProject } from './d3-lib.mjs';

const [only] = loadCases('d3-ac41');
const data = only && only.data;
const show = (x) => JSON.stringify(x);
const key = (x) => `${x.id}${x.start ? '@' + instant(x.start) : ''}`;
// A listed step matches an expected one by id, and by its wait's start where the case gives one (two spells).
function sameSteps(got, want) {
  const g = got.map((x) => `${x.id}${want.some((w) => w.id === x.id && w.start) ? '@' + instant(x.start) : ''}`).sort();
  const w = want.map(key).sort();
  return show(g) === show(w) ? null : `${show(g)}, not ${show(w)}`;
}

test('AC41: the misses are the steps neither sent nor shown on an open desk within 5 minutes of their due time (missed, late record, answered before any run read it, a second spell, a week with no device log, a week whose file is empty)', () => {
  const r = unseen();
  const m = sameSteps(r.misses, data.expect.misses);
  assert.equal(m, null, `misses: ${m}`);
  const errs = [];
  for (const c of data.expect.miss_causes) {
    const h = r.misses.find((x) => x.id === c.id);
    const cause = String(h && h.cause);
    if (c.has && !cause.includes(c.has)) errs.push(`${c.id}: cause ${show(cause)} does not say "${c.has}"`);
    if (c.lacks && cause.includes(c.lacks)) errs.push(`${c.id}: cause ${show(cause)} says "${c.lacks}", but its week's file is there, empty`);
  }
  assert.deepEqual(errs, []);
});

test('AC41: a step whose 5 minutes fell under the "Stopped since" banner or its project\'s "Can\'t read since" line is listed apart, not as a miss', () => {
  const r = unseen();
  assert.equal(sameSteps(r.banner, data.expect.banner), null);
  for (const b of data.expect.banner) assert.ok(!r.misses.some((x) => x.id === b.id), `${b.id} is also counted as a miss`);
});

test('AC41: the handover is listed apart, neither a miss nor covered', () => {
  const r = unseen();
  assert.equal(sameSteps(r.handovers, data.expect.handovers), null);
  for (const h of data.expect.handovers) {
    assert.ok(!r.misses.some((x) => x.id === h.id), 'a handover counted as a miss');
    assert.ok(!r.covered.some((x) => x.id === h.id), 'a handover counted as covered');
  }
});

test('AC41: the covered steps are those sent or shown within 5 minutes, a line counting only inside its own wait (a pull request\'s first spell does not cover its second)', () => {
  const r = unseen();
  assert.equal(sameSteps(r.covered, data.expect.covered), null);
});

test('AC41: every week of the window with no device file is listed; an empty file is not', () => {
  assert.deepEqual([...unseen().missing_weeks].sort(), data.expect.missing_weeks);
});

test('AC41: repeats are listed with exactly one cause each, tried in the order (a), (b), (e), (c), (d), else unexplained; a first send before the window counts', () => {
  const r = unseen();
  const got = r.repeats.map((x) => `${x.id}|${x.cause}|${x.first_run}|${x.second_run}`).sort();
  const want = data.expect.repeats.map((x) => `${x.id}|${x.cause}|${x.first_run}|${x.second_run}`).sort();
  assert.deepEqual(got, want);
  for (const x of r.repeats) assert.ok(!r.misses.some((m) => m.id === x.id), `${x.id}: a repeat is not a miss`);
});

test('AC41: every step is matched to its lines by its id from AC40, and the case holds a step of each of J4\'s six kinds', () => {
  const kinds = new Set(data.waits.map((w) => w.kind));
  assert.deepEqual([...kinds].sort(), ['card', 'deploy', 'gate', 'handover', 'pull request', 'question']);
  const r = unseen();
  const listed = [...r.misses, ...r.banner, ...r.handovers, ...r.covered];
  for (const w of data.waits) assert.ok(listed.some((x) => x.id === w.id && sameProject(x.project || w.project, w.project)), `${w.id} is in none of the lists`);
});
