// The event reader's own tests for M7's piece B (docs/briefs/P-005-S-020-builder-reader-2.md): table rule
// (x)'s main-line commits, the summary rounds of J1 (xvii) and (xx)(e), (xiii) for Critic's checks filed
// among answer records, AC47's fixed phase numbers by the owner's ruling "After the phases (Recommended)"
// (decisions/questions/P-005-ac47-unplaced-events.md), the uptake's day taken from the instant, and J16's
// `doing`. The locked case read in one test is only read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readTimeline } from '../../src/lib/eventreader.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { roundClauses, planReviewLines } from '../../src/lib/summaryrounds.js';

const NR = 'not recorded';
const REPO = 'o/Service-Desk';
let n = 0;
const sha = () => String(n += 1).padStart(40, 'a');

/** A commit by `who` (an agent with a trailer unless `who` is the owner) at `date`, changing `files` ({ path: status }). */
function commit(who, date, files, message = 'Work') {
  const agent = who !== 'shumpmaster';
  return {
    sha: sha(), parents: [],
    commit: {
      author: { name: who, email: agent ? `${who}@agents.invalid` : 'redacted@invalid', date },
      committer: { name: who, email: agent ? `${who}@agents.invalid` : 'redacted@invalid', date },
      message: agent ? `${message}\n\nAgent-Session: session_01TEST` : message,
    },
    files: Object.entries(files).map(([filename, status]) => ({ filename, status })),
  };
}
const read = (files, commits, project = REPO) => readTimeline({ now: '2026-12-07T00:00:00Z', projects: [{ project, main: 'f'.repeat(40), files, commits }] }).events;

// ---------- AC47: the phases keep their fixed numbers ----------

const ev = (id, at, milestones) => ({ id, project: REPO, kind: 'commit', occurred_at: at, recorded_at: at, milestones: milestones || NR, rolls_into: null, follows: [] });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. Milestones\n- First design (M1) · phase: Design · done when x\n- First build (M2) · phase: Build · done when y\n\n## 4. Next\n' };

test('AC47, the owner\'s ruling "After the phases": an early event with no milestone leaves Design at 2 and Build at 3, and is numbered after the phases', () => {
  const events = [
    ev('early', '2026-10-01T00:00:00Z'),
    ev('design', '2026-10-02T00:00:00Z', ['M1']),
    ev('build', '2026-10-03T00:00:00Z', ['M2']),
    ev('late', '2026-10-04T00:00:00Z'),
  ];
  numberEvents(events, () => PLAN);
  const num = Object.fromEntries(events.map((e) => [e.id, e.number]));
  assert.equal(num.design, '2.1.1');
  assert.equal(num.build, '3.1.1');
  assert.equal(num.early, '5');
  assert.equal(num.late, '6');
});

test('AC47: an event whose milestone has no phase is numbered after the phases with those that name none, in time order', () => {
  const events = [
    ev('noPhase', '2026-10-01T00:00:00Z', ['M9']),
    ev('none', '2026-09-30T00:00:00Z'),
    ev('design', '2026-10-05T00:00:00Z', ['Design-4']),
  ];
  numberEvents(events, () => PLAN);
  const num = Object.fromEntries(events.map((e) => [e.id, e.number]));
  assert.equal(num.design, '2.1.1');
  assert.equal(num.none, '5');
  assert.equal(num.noPhase, '6');
});

test('AC47: an event rolled into another is counted inside the row that holds its host', () => {
  const events = [ev('host', '2026-10-02T00:00:00Z', ['M1']), { ...ev('kid', '2026-10-01T00:00:00Z'), rolls_into: 'host' }];
  numberEvents(events, () => PLAN);
  assert.match(events[0].number, /^2\.1\./);
  assert.match(events[1].number, /^2\.1\./);
});

// ---------- round 3's findings 2 and 5 ----------

test('"Who decided" (b): the uptake commit is told by the UTC day of its instant, so a committer time written with an offset still finds it', () => {
  const c = JSON.parse(readFileSync(new URL('../acceptance/S-018/cases/j1/S018-J1-who-decided-b-after.json', import.meta.url), 'utf8'));
  const up = c.projects[0].commits.find((x) => x.sha.startsWith('d4b8f1bd'));
  up.commit.committer.date = '2026-11-30T21:11:41-06:00'; // the same instant as 2026-12-01T03:11:41Z
  const e = readTimeline(c).events.find((x) => x.id.endsWith('questions/P-005-copying-job.md') && x.kind === 'decision');
  assert.equal(e.who, 'chief-of-staff');
  assert.equal(e.on_behalf_of, 'owner');
});

test('J16, AC1: a session whose start line\'s `doing` is blank reads `not recorded`', () => {
  const sid = 'session_01QBwBLANKDOING';
  const path = `sessions/chief-of-staff/${sid}.jsonl`;
  const { sessions } = readTimeline({ now: '2026-12-02T00:00:00Z', projects: [{
    project: REPO, main: 'f'.repeat(40),
    files: { [path]: `${JSON.stringify({ event: 'start', session: sid, time: '2026-12-01T10:00:00Z', doing: '  ' })}\n` },
    commits: [commit('chief-of-staff', '2026-12-01T10:01:00Z', { [path]: 'added' })],
  }] });
  assert.equal(sessions[0].doing, NR);
});

// ---------- table rule (x) ----------

test('table rule (x): a spec drafted and frozen, a library entry and an experiment registration are `other` events from their main-line commits', () => {
  const spec = '# Spec S-031 — x\n\nstatus: frozen   frozen_at: 2026-11-13   workstream: P-001\nwork-type: fix   design_id: P-001\n';
  const added = commit('definer', '2026-11-12T10:00:00Z', { 'specs/S-031.md': 'added' });
  const edited = commit('definer', '2026-11-13T09:00:00Z', { 'specs/S-031.md': 'modified' });
  const frozen = commit('definer', '2026-11-13T15:00:00Z', { 'specs/S-031.md': 'modified' });
  const later = commit('definer', '2026-11-20T15:00:00Z', { 'specs/S-031.md': 'modified' });
  const lib = commit('source-checker', '2026-11-14T00:00:00Z', { 'library/facts/F-x-01.md': 'added' });
  const reg = commit('definer', '2026-11-15T00:00:00Z', { 'experiments/EXP-009-thing.md': 'added', 'experiments/EXP-010.md': 'added' });
  const events = read({
    'specs/S-031.md': spec,
    'library/facts/F-x-01.md': '---\nid: F-x-01\n---\n',
    'experiments/EXP-009-thing.md': '# Experiment registration — EXP-009\n',
    'experiments/EXP-010.md': '# Experiment registration — EXP-011\n', // its line 1 names another id: no registration
  }, [added, edited, frozen, later, lib, reg]);
  const other = events.filter((e) => e.kind === 'other');
  const by = (name) => other.filter((e) => e.kind_name === name);
  assert.equal(by('A spec is drafted').length, 1);
  assert.equal(by('A spec is drafted')[0].source, `specs/S-031.md@${added.sha}`);
  assert.equal(by('A spec is drafted')[0].piece, 'P-001');
  assert.equal(by('A spec is frozen').length, 1);
  assert.equal(by('A spec is frozen')[0].source, `specs/S-031.md@${frozen.sha}`, 'the last change on or before its frozen_at day');
  assert.equal(by('A fact is filed in the library').length, 1);
  assert.equal(by('A fact is filed in the library')[0].rolls_into, null);
  assert.deepEqual(by('An experiment is registered').map((e) => e.source), [`experiments/EXP-009-thing.md@${reg.sha}`]);
  for (const e of other) {
    // the freeze is the spec's own word; the draft came before it; and the other two hold no state (s020-own-words)
    assert.deepEqual([e.state, e.state_word], { 'A spec is frozen': ['other', 'frozen'], 'A spec is drafted': ['other', 'draft'] }[e.kind_name] || ['unknown', 'Unknown']);
    assert.equal(e.who === 'definer' || e.who === 'source-checker', true);
    assert.ok(e.links.includes(`https://github.com/${REPO}/commit/${e.source.split('@')[1]}`));
  }
  const addedCommit = events.find((e) => e.kind === 'commit' && e.source.endsWith(added.sha));
  assert.equal(addedCommit.rolls_into, by('A spec is drafted')[0].id, 'the commit\'s own event rolls into it');
  assert.equal(events.find((e) => e.kind === 'commit' && e.source.endsWith(edited.sha)).rolls_into, null);
});

test('table rule (x): a spec frozen with no day or commit in its frozen_at, changed by more than one commit, makes no "frozen" event (AC1)', () => {
  const spec = '# Spec S-032 — x\n\nstatus: frozen   frozen_at: the commit that sets this line   workstream: main\n';
  const events = read({ 'specs/S-032.md': spec }, [
    commit('definer', '2026-11-12T10:00:00Z', { 'specs/S-032.md': 'added' }),
    commit('definer', '2026-11-13T10:00:00Z', { 'specs/S-032.md': 'modified' }),
  ]);
  assert.equal(events.filter((e) => e.kind_name === 'A spec is drafted').length, 1);
  assert.equal(events.filter((e) => e.kind_name === 'A spec is frozen').length, 0);
});

test('table rule (x): a file whose adding commit the read does not hold makes no event', () => {
  const events = read({ 'library/facts/F-y-01.md': 'x\n' }, []);
  assert.equal(events.filter((e) => e.kind === 'other').length, 0);
});

// ---------- (xiii): a Critic's check filed among answer records ----------

const ANSWER = 'Ruling: A — go\nRecorded: the owner\'s own answer\n\nMilestone: M1\n';
test('(xiii): a cold reading filed as decisions/questions/<name>-critic.md is rolled into <name>\'s answer record; a check of a line makes no event', () => {
  const events = read({
    'decisions/questions/P-009-route.md': ANSWER,
    'decisions/questions/P-009-route-critic.md': '# The Critic\'s cold reading of questions/P-009-route.md\n\nVerdict: PASS\n',
    'decisions/questions/P-009-m2-line-critic.md': '# The Critic\'s check of the M2 line\n\nVerdict: PASS\n',
  }, [commit('chief-of-staff', '2026-11-01T00:00:00Z', { 'decisions/questions/P-009-route.md': 'added', 'decisions/questions/P-009-route-critic.md': 'added', 'decisions/questions/P-009-m2-line-critic.md': 'added' })]);
  const answer = events.find((e) => e.kind === 'decision' && e.source.startsWith('decisions/questions/P-009-route.md@'));
  const cold = events.filter((e) => e.kind === 'review' && e.source.startsWith('decisions/questions/P-009-route-critic.md@'));
  assert.equal(cold.length, 1);
  assert.equal(cold[0].state, 'passed');
  assert.equal(cold[0].who, 'critic');
  assert.equal(cold[0].rolls_into, answer.id);
  assert.equal(events.filter((e) => String(e.source).includes('m2-line-critic')).length, 0);
});

// ---------- (xvii), (xx)(e): summary rounds ----------

test('(xx)(e): round clauses, in either order, in any case, with ranges by to, en dash, hyphen or and', () => {
  assert.deepEqual(roundClauses('FAIL rounds 1 to 3, PASS round 4'), [
    { k: '1', verdict: 'FAIL' }, { k: '2', verdict: 'FAIL' }, { k: '3', verdict: 'FAIL' }, { k: '4', verdict: 'PASS' }]);
  assert.deepEqual(roundClauses('round 1 (two findings): fail; Round 2 PASS at 5f8e9b1'), [{ k: '1', verdict: 'FAIL' }, { k: '2', verdict: 'PASS' }]);
  assert.deepEqual(roundClauses('FAIL rounds 1 and 2 (round 1: the first draft), PASS round 3').map((r) => r.k), ['1', '2', '3']);
  assert.deepEqual(roundClauses('rounds 2–3 FAIL'), [{ k: '2', verdict: 'FAIL' }, { k: '3', verdict: 'FAIL' }]);
  assert.deepEqual(roundClauses('PASS at b5f0dfd; draft 4: PASS'), []);
});

test('(xx)(e) S1: a spec\'s plan-review lines, with draft, re-scoped and confirmation rounds; other lines tell none', () => {
  const text = ['# Spec', '', '## Plan review', '- **Round 1 (2026-10-10): FAIL**, recorded', '- *Round 2 of draft 3: PASS*', 'Re-scoped round 1 (FAIL, two findings)',
    'The confirmation review: PASS', 'Rounds 1 to 7 were long', '  - **B1:** fixed in round 2: PASS', '', '## Acceptance criteria', '- Round 9: FAIL'].join('\n');
  assert.deepEqual(planReviewLines(text).map((r) => [r.k, r.verdict, r.line]), [
    ['1', 'FAIL', 4], ['2 of draft 3', 'PASS', 5], ['1 re-scoped', 'FAIL', 6], ['confirmation', 'PASS', 7]]);
});

test('(xx)(e) S2 and S3: a pull request\'s per-spec and earlier-rounds lines make reconstructed rounds where no kept round matches', () => {
  const PO = 'o/Personal-Org-Operating-Model';
  const events = read({
    'reviews/20/reviewer.md': 'Verdict: PASS\nReviewer: reviewer\nReviewed: PR #20 at b5f0dfd\n- S-017 plan review: FAIL rounds 1 to 2, PASS round 3. Build review: round 1 FAIL (x); round 2 PASS at 5f8e9b1.\n- S-018 plan review: PASS round 1. Build review: PASS at b5f0dfd.\n',
    'reviews/1/reviewer.md': 'Verdict: PASS\nReviewer: reviewer, review round 4 of spec S-002\nReviewed: a branch\nEarlier rounds 1–3 were FAIL; see the ledger.\n',
    'reviews/S-017/_plan-review-s017-round2-verbatim.md': 'VERDICT: FAIL\n', // round 2 is kept: it matches
    'specs/S-017-x.md': '# Spec S-017\n\nstatus: frozen\nwork-type: fix   design_id: loop-v5\n',
  }, [commit('orchestrator', '2026-10-05T00:00:00Z', { 'reviews/20/reviewer.md': 'added', 'reviews/1/reviewer.md': 'added' })], PO);
  const summary = events.filter((e) => e.reconstructed && e.kind === 'review');
  const s017 = summary.filter((e) => e.piece === 'loop-v5');
  assert.deepEqual(s017.map((e) => e.title).sort(), ['The build fails independent review', 'The build passes independent review',
    'The spec fails its review', 'The spec passes its review'].sort(), 'plan 1 FAIL, 3 PASS and build 1 FAIL, 2 PASS; plan round 2 matches its kept file');
  for (const e of summary) {
    assert.equal(e.who, 'reviewer');
    assert.match(e.source, /^https:\/\/github\.com\/o\/Personal-Org-Operating-Model\/blob\/f+\/reviews\/\d+\/reviewer\.md#L\d+$/);
    assert.match(e.supported_by[0], /^reviews\/\d+\/reviewer\.md:\d+@f+$/);
    assert.equal(e.recorded_at, '2026-10-05T00:00:00Z');
  }
  assert.equal(summary.filter((e) => e.source.endsWith('reviews/20/reviewer.md#L5')).length, 1, 'S-018 plan round 1; its build PASS has no round');
  assert.equal(summary.filter((e) => e.source.endsWith('reviews/1/reviewer.md#L4') && e.state === 'failed').length, 3, 'S3: S-002 build rounds 1 to 3');
  const kept = events.find((e) => e.source.startsWith('reviews/S-017/_plan-review-s017-round2-verbatim.md@'));
  assert.ok(kept.links.includes('reviews/20/reviewer.md:4@' + 'f'.repeat(40)), 'a matched line joins its kept round\'s Records');
});

test('(xx)(e) S4: an answer record\'s cold reads are one rolled-up reconstructed event, its latest told round\'s state; none where the folder keeps them', () => {
  const line = 'How it was answered: filed after the Critic\'s cold reads (rounds 1 to 2 FAIL, round 3 PASS; then again: PASS), and put to the owner.';
  const events = read({
    'decisions/questions/P-009-a.md': `${ANSWER}\n${line}\n`,
    'decisions/questions/P-009-b.md': `${ANSWER}\n${line}\n`,
    'reviews/P-009-b/critic.md': '# The Critic\'s cold reading of questions/P-009-b.md\n\n## Round 1\nVerdict: FAIL\n## Round 2\nVerdict: FAIL\n## Round 3\nVerdict: PASS\n',
  }, [commit('chief-of-staff', '2026-11-01T00:00:00Z', { 'decisions/questions/P-009-a.md': 'added', 'decisions/questions/P-009-b.md': 'added' })]);
  const a = events.find((e) => e.kind === 'decision' && e.source.startsWith('decisions/questions/P-009-a.md@'));
  const cold = events.filter((e) => e.reconstructed && e.kind === 'review');
  assert.equal(cold.length, 1);
  assert.equal(cold[0].rolls_into, a.id);
  assert.equal(cold[0].state, 'passed');
  assert.equal(cold[0].who, 'critic');
  assert.equal(cold[0].title, 'The Critic reads a card cold');
  assert.equal(events.filter((e) => String(e.source).includes('P-009-a.md@')).length, 1, 'the answer record keeps one event of its own');
});

// ---------- round 2: a merge on the main line (Reviewer's finding 1; "Who acted", specs/S-020.md:684) ----------

test('table rule (x): where the main-line commit is the owner\'s merge with no trailer, `who` is never the owner\'s login, and the merge keeps its own row (L-0107)', () => {
  const base = 'b'.repeat(40);
  const work = commit('definer', '2026-11-12T10:00:00Z', { 'specs/S-040.md': 'added' });
  work.parents = [{ sha: base }];
  const merge = commit('shumpmaster', '2026-11-12T11:00:00Z', { 'specs/S-040.md': 'added' }, 'Merge pull request #7 from o/build/definer/s040');
  merge.parents = [{ sha: base }, { sha: work.sha }];
  const { events } = readTimeline({ now: '2026-12-07T00:00:00Z', projects: [{
    project: REPO, main: merge.sha, files: { 'specs/S-040.md': '# Spec S-040 — x\n\nstatus: draft\n' }, commits: [merge, work],
  }] });
  const x = events.filter((e) => e.kind === 'other');
  assert.equal(x.length, 1);
  assert.equal(x[0].kind_name, 'A spec is drafted');
  assert.equal(x[0].source, `specs/S-040.md@${merge.sha}`);
  assert.notEqual(x[0].who, 'shumpmaster');
  assert.equal(x[0].who, NR);
  assert.equal(x[0].writer, 'GitHub');
  assert.equal(x[0].title, 'Spec S-040 — x');
  const m = events.find((e) => e.kind === 'merge' && e.source.endsWith(merge.sha));
  assert.equal(m.who, x[0].who, 'the same who as the merge line');
  assert.equal(m.rolls_into, null, 'a merge that dates an (x) event keeps its own row (L-0107)');
});

test('table rule (x): a merge naming `Merged-By:` gives that agent as `who`; a file with no heading or `id:` of its own is titled `not recorded`', () => {
  const base = 'c'.repeat(40);
  const work = commit('source-checker', '2026-11-12T10:00:00Z', { 'library/facts/F-z-01.md': 'added' });
  work.parents = [{ sha: base }];
  const merge = commit('shumpmaster', '2026-11-12T11:00:00Z', { 'library/facts/F-z-01.md': 'added' }, 'Merge pull request #8\n\nMerged-By: orchestrator');
  merge.parents = [{ sha: base }, { sha: work.sha }];
  const { events } = readTimeline({ now: '2026-12-07T00:00:00Z', projects: [{
    project: REPO, main: merge.sha, files: { 'library/facts/F-z-01.md': '---\ngrade: A\n---\n' }, commits: [merge, work],
  }] });
  const x = events.find((e) => e.kind === 'other');
  assert.equal(x.who, 'orchestrator');
  assert.equal(x.writer, 'the Orchestrator');
  assert.equal(x.title, NR);
});
