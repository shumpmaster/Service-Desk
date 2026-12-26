// S-020 (ledger L-0223): "Spec review" is the word only for a review of a spec, told by its own record; every other
// review is "Review". Read by the timeline's own reader from made-up records, in each project's layout.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { GLOSSARY, KIND_WHAT, eventSheet, fileWords, isSpecReview, kindWord } from '../../src/lib/tl-sheets.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { textOf } from '../../src/lib/tl-shell.js';

const REPO = 'acme/Desk';
const SHA = 'a'.repeat(40);
const SPEC_LINE = 'One check of the spec by the reviewer. Each try is a round.';
const LINE = 'One look at a piece of work, as recorded.';
/** The reviews read from these files, by their record: { path: [event, …] }. */
function reviews(files) {
  const commits = [{ sha: SHA, parents: [], commit: { author: { name: 'orchestrator', date: '2026-12-01T10:00:00Z' }, committer: { name: 'orchestrator', date: '2026-12-01T10:00:00Z' }, message: 'Records' },
    files: Object.keys(files).map((filename) => ({ filename, status: 'added' })) }];
  return readTimeline({ now: '2026-12-20T18:00:00Z', projects: [{ project: REPO, main: SHA, files, commits }] }).events.filter((e) => e.kind === 'review');
}
const at = (e) => e.id.slice(`${REPO}/review/`.length);
const named = (files) => Object.fromEntries(reviews(files).map((e) => [at(e), kindWord(e)]));
const rec = (heading, verdict = 'PASS') => `# ${heading}\n\nVerdict: ${verdict}\n`;

test('Service-Desk\'s records: a plan\'s rounds are spec reviews; a stage\'s, a build\'s, the tests\' and a card\'s are not', () => {
  const got = named({
    'reviews/S-009/plan.md': rec('S-009, plan review'), 'reviews/M3B/_plan-review-r2-verbatim.md': rec('M3B plan: the Reviewer\'s round 2, verbatim', 'FAIL'),
    'reviews/M3B/_plan-critic-r1-verbatim.md': rec('M3B plan: the Critic\'s round 1, verbatim'), 'reviews/M3C/_plan-review-r1-verbatim.md': 'Verdict: FAIL\n',
    'reviews/S-001-desk-v2/_plan-review-round1-verbatim.md': rec('S-001, draft 1: the plan review\'s round-1 report', 'FAIL'), 'reviews/S-001-desk-v2/_critic-round1-verbatim.md': rec('S-001, draft 1: the Critic\'s round-1 report', 'FAIL'),
    'reviews/S-001-desk-v2/_confirmation-draft4-verbatim.md': rec('S-001, draft 4: the Reviewer\'s confirmation check'),
    'reviews/M3E/_stage-g4-review-r1-verbatim.md': rec('M3E stage G4: the Reviewer\'s round 1, verbatim'), 'reviews/S-001-desk-v2/_build-6a-review-round1-verbatim.md': rec('S-001 desk v2, stage 6a: the Reviewer\'s round 1'),
    'reviews/S-014/_critic-checks.md': rec('The Critic on S-014\'s checks'), 'reviews/P-005-a-card/critic.md': rec('The Critic on questions/P-005-a-card.md'), 'reviews/P-005/_build-gate-1-critic.md': '# The Critic\'s view\n',
  });
  assert.deepEqual(got, {
    'reviews/S-009/plan.md': 'Spec review', 'reviews/M3B/_plan-review-r2-verbatim.md': 'Spec review', 'reviews/M3B/_plan-critic-r1-verbatim.md': 'Spec review', 'reviews/M3C/_plan-review-r1-verbatim.md': 'Spec review',
    'reviews/S-001-desk-v2/_plan-review-round1-verbatim.md': 'Spec review', 'reviews/S-001-desk-v2/_critic-round1-verbatim.md': 'Spec review', 'reviews/S-001-desk-v2/_confirmation-draft4-verbatim.md': 'Spec review',
    'reviews/M3E/_stage-g4-review-r1-verbatim.md': 'Review', 'reviews/S-001-desk-v2/_build-6a-review-round1-verbatim.md': 'Review',
    'reviews/S-014/_critic-checks.md': 'Review', 'reviews/P-005-a-card/critic.md': 'Review', 'reviews/P-005/_build-gate-1-critic.md': 'Review',
  });
});

test('Model-Lab\'s records: every round in a spec\'s plan.md is a spec review, and so is a check the desk itself titles as one; a brief\'s rounds and Triage\'s return are not', () => {
  const plan = (title) => `Verdict: PASS\n\n${title}\n\n## Round 1\n\nVerdict: FAIL\n\n## Round 2\n\nVerdict: PASS\n`;
  const got = Object.entries(named({ 'reviews/S-001/plan.md': plan('The plan of S-001.'), 'reviews/P-001-brief/critic.md': plan('The Critic\'s check of the brief (docs/PROJECT.md section 2).'),
    'reviews/Q-018-rules/_critic-verbatim.md': rec('The Critic\'s re-check of S-002\'s corrected counting rules', 'FAIL'), 'triage/P-001-S-001-round-4.md': '# Triage — S-001\'s plan review, FAIL at round 4\n\nVerdict: none\n' }));
  assert.ok(got.filter(([k]) => k.startsWith('reviews/S-001/plan.md')).length >= 2, 'its rounds are read');
  for (const [k, w] of got) assert.equal(w, /^reviews\/(?:S-001\/plan\.md|Q-018-rules\/)/.test(k) ? 'Spec review' : 'Review', k);
  for (const k of ['reviews/P-001-brief/', 'reviews/Q-018-rules/', 'triage/']) assert.ok(got.some(([x]) => x.startsWith(k)), `${k} is read`);
});

test('Personal-Org-Operating-Model\'s records: a plan\'s rounds kept beside a pull request\'s verdict are spec reviews; the verdict is not', () => {
  const got = named({ 'reviews/7/reviewer.md': rec('Pull request 7'), 'reviews/7/_plan-review-s012r-round1-verbatim.md': rec('S-012 plan review, round 1', 'FAIL'), 'reviews/7/_confirmation-review-s013-1.md': rec('S-013 confirmation review 1'),
    'reviews/7/_build-review-s010-verbatim.md': rec('S-010 build review'), 'reviews/S-035/_draft5-plan-review-round1-verbatim.md': rec('S-035 draft 5, plan review round 1', 'FAIL'),
    'reviews/S-004/_confirmation-review-verbatim.md': 'The confirmation reviewer\'s return.\n\nVerdict: FAIL\n' });
  assert.deepEqual(got, { 'reviews/7/reviewer.md': 'Review', 'reviews/7/_plan-review-s012r-round1-verbatim.md': 'Spec review', 'reviews/7/_confirmation-review-s013-1.md': 'Spec review', 'reviews/7/_build-review-s010-verbatim.md': 'Review',
    'reviews/S-035/_draft5-plan-review-round1-verbatim.md': 'Spec review', 'reviews/S-004/_confirmation-review-verbatim.md': 'Spec review' });
  // a round another record states: the plan's is a spec review, the build's is not
  const round = (k, title) => ({ kind: 'review', id: `${REPO}/review/reviews/20/reviewer.md#summary-4-S-017-${k}-1`, title });
  assert.equal(kindWord(round('plan', 'The spec passes its review')), 'Spec review');
  assert.equal(kindWord(round('build', 'The build passes independent review')), 'Review');
});

test('a log\'s lines: a failed round of a spec is a spec review; the tests\', the brief\'s and a step that says nothing of its work are not', () => {
  const line = (item, record, verdict, time) => JSON.stringify({ item, record, result: 'ok', role: 'critic', session: `${item}:plan-review:x`, time, trigger: 'outcome', verdict });
  const files = { 'dispatch-log/2026-12.jsonl': [line('S-009', 'reviews/S-009/plan.md', 'FAIL', '2026-12-02T10:00:00Z'), line('S-010', 'reviews/S-010/_critic-checks.md', 'FAIL', '2026-12-02T11:00:00Z'),
    line('P-005', 'reviews/P-005/_critic-dor.md', 'PASS', '2026-12-02T12:00:00Z'), JSON.stringify({ item: 'S-011', action: 'dispatch', role: 'critic', route: 'plan-review', time: '2026-12-02T13:00:00Z' })].join('\n') };
  const l = reviews(files);
  assert.deepEqual(l.map((e) => [e.title, kindWord(e)]).sort(), [['A step stalls', 'Review'], ['The brief passes its readiness check', 'Review'], ['The spec fails its review', 'Spec review'], ['The tests fail their review', 'Review']]);
  assert.equal(kindWord({ ...l.find((e) => e.title === 'The spec fails its review'), title: 'The spec fails its review a third time' }), 'Spec review');
});

test('a pull request\'s verdict, the owner\'s too, is a review even where its own heading speaks of a spec; so is a record that can\'t tell', () => {
  assert.deepEqual(named({ 'reviews/18/owner.md': 'Verdict: PASS\n', 'reviews/18/reviewer.md': '# The spec passes its review\n\nVerdict: PASS\n', 'reviews/18/design-reviewer.md': '# Spec review of S-009\n\nVerdict: PASS\n' }),
    { 'reviews/18/owner.md': 'Review', 'reviews/18/reviewer.md': 'Review', 'reviews/18/design-reviewer.md': 'Review' });
  for (const e of [{ kind: 'review' }, { kind: 'review', id: 7, title: null }, { kind: 'review', id: `${REPO}/review/triage/P-001.md`, title: 'The spec fails its review' },
    { kind: 'review', id: `${REPO}/review/reviews/S-009/planning.md`, title: 'x' }, { kind: 'review', id: `${REPO}/review/reviews/P-009/plan.md`, title: 'x' }]) assert.equal(kindWord(e), 'Review', JSON.stringify(e));
  assert.equal(isSpecReview(null), false);
  // a title the desk gave a build's review speaks against its file's name
  assert.equal(kindWord({ kind: 'review', id: `${REPO}/review/reviews/M3E/_confirmation-review-verbatim.md`, title: 'The build passes independent review' }), 'Review');
  assert.equal(kindWord({ kind: 'review', kind_name: 'A name of its own', id: `${REPO}/review/reviews/S-009/plan.md` }), 'A name of its own');
});

test('each word has its line on the sheet and its entry in the words sheet, and a record is named as its review is', () => {
  const ctx = { now: '2026-12-20T18:00:00Z', closeHref: addressOf(place('project', { project: REPO })), sessions: [], files: {} };
  const [spec, pull] = ['reviews/S-009/plan.md', 'reviews/18/owner.md'].map((k) => reviews({ [k]: 'Verdict: PASS\n' })[0]);
  const [a, b] = [spec, pull].map((e) => textOf(eventSheet(e, ctx).node));
  assert.ok(a.includes('Spec review') && a.includes(SPEC_LINE) && !a.includes(LINE));
  assert.ok(b.includes('Review') && b.includes(LINE) && !/spec review|of the spec/i.test(b));
  const gl = new Map(GLOSSARY.flatMap(([, es]) => es));
  assert.equal(gl.get('Spec review, round'), SPEC_LINE);
  assert.equal(gl.get('Review'), LINE);
  assert.deepEqual([KIND_WHAT['Spec review'], KIND_WHAT.review], [SPEC_LINE, LINE]);
  assert.deepEqual(['reviews/S-009/plan.md', 'reviews/P-009/plan.md', 'reviews/18/owner.md'].map((p) => fileWords(p)), ['Spec review record', 'Review record', 'Review record']);
});
