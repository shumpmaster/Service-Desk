// S-020 M7 (AC13, AC51, AC55; T3 and T11's records): a pipeline step never carries the session of the commit it ran on,
// and a pull request's outcome is the first sentence after what failed or was skipped. The objects are MADE UP; the
// paragraphs marked with a number open as that real pull request's did.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NR } from '../../src/lib/events.js';
import { readGithubEvents } from './s038-raw.mjs';

const P = 'acme/Service-Desk';
const read = (project) => readGithubEvents({ now: '2026-12-20T00:00:00Z', projects: [{ project: P, ...project }] });

test('AC13, AC55 (T3): a run, a commit status, a deploy and a run no longer kept have no session, though the commit they ran on names one', () => {
  const sha = 'a'.repeat(40);
  const c = { sha, parents: [{ sha: 'p' }], commit: { author: { name: 'builder', date: '2026-12-10T10:00:00Z' }, committer: { name: 'x', date: '2026-12-10T10:00:00Z' }, message: 'Do it\n\nAgent-Session: session_A/builder-1' } };
  const run = (id, path) => ({ id, path, head_sha: sha, status: 'completed', conclusion: 'success', created_at: '2026-12-10T10:01:00Z', run_attempt: 1 });
  const evs = read({
    commits: [c], runs: [run(11, 'ci.yml'), run(12, 'desk-deploy.yml')], deployments: [{ id: 13, sha, environment: 'preview', created_at: '2026-12-10T10:02:00Z' }],
    statuses: { [sha]: [{ id: 14, state: 'success', context: 'governance', target_url: `https://github.com/${P}/actions/runs/99`, created_at: '2026-12-10T10:03:00Z' }] },
    not_got: [{ key: `GET /repos/${P}/actions/runs/99`, status: 410 }],
  });
  const steps = evs.filter((e) => e.kind === 'check' || e.kind === 'deploy');
  assert.deepEqual(steps.map((e) => e.id.split('/').slice(2).join('/')).sort(), ['check/11', 'check/99', 'check/status-14', 'deploy/12', 'deploy/deployment-13']);
  for (const e of steps) {
    assert.equal(e.session, NR, e.id);
    assert.deepEqual([e.who, e.reconstructed], ['builder', true], `${e.id}: who acted still comes from the commit`);
  }
  assert.deepEqual(evs.find((e) => e.kind === 'commit').session, { id: 'session_A', from: 'trailer' }, 'the commit keeps its own');
});

const outcome = (paragraph) => read({ pulls: [{ number: 1, title: 'T', state: 'open', created_at: '2026-12-10T00:00:00Z', head: {}, base: {},
  body: `## What this means for you\n\n${paragraph}\n\n## Purpose\n\nWhy.\n` }] })[0].outcome;

const CASES = [
  ['work that was not done is passed over, and the outcome may mention a failure (#494)',
    'The new spec was not written in this session, and its first review did not happen: I stopped early. Merging this brings the full list, finished after five reviews that each failed on a narrower gap. That means the six briefs.',
    'Merging this brings the full list, finished after five reviews that each failed on a narrower gap.'],
  ['a failure before the colon, then an outcome with "failed" in it (#495)',
    'Nothing here failed for good: the new spec failed its first review. Merging this files your open choices: which failed reviews the timeline shows. This pull request only records.',
    'Merging this files your open choices: which failed reviews the timeline shows.'],
  ['every sentence of the opening that failed is passed over, the pull request\'s own failure too (#490)',
    'Three things failed. This pull request failed its first two reviews and passed the third. The spec stopped after a third failed review. Merging this moves the desk to 3.9.',
    'Merging this moves the desk to 3.9.'],
  ['what did not start, stopped or never ran (#539)',
    'The first build did not start. The Builder stopped without changing anything. The check run after it never ran, because its copy is too big. This pull request files one card for you.',
    'This pull request files one card for you.'],
  ['an ask that mentions a failing read is no failure (#563)',
    'One card to answer: when the page\'s own reads fail, its time moves each minute. Your choice: hold it still.',
    'One card to answer: when the page\'s own reads fail, its time moves each minute.'],
  ['a "not" inside a sentence that says what is new is no failure (#566)',
    'Your answer is on the record: the bell says which projects it has not counted, and was not counting before. The Builder makes the change.',
    'Your answer is on the record: the bell says which projects it has not counted, and was not counting before.'],
  ['after "Nothing failed", what was not done before is what the merge brings',
    'Nothing failed. The bell was not counting two projects and now does. Nothing is irreversible.',
    'The bell was not counting two projects and now does.'],
  ['a paragraph wrapped over lines gives the whole sentence (#496)',
    'Nothing failed. This only removes the question file on the\nsix open choices, which you answered. More.',
    'This only removes the question file on the six open choices, which you answered.'],
  ['a failure told after a colon is one; an ask\'s failing tests after its colon are not (#599)',
    'M7 is not ready: ten of the tests it owes still failed when a reviewer sorted them. Four points need your word first: how to treat the failing tests that belong to later work, and three more. Nothing here is irreversible.',
    'Four points need your word first: how to treat the failing tests that belong to later work, and three more.'],
  ['what was refused, and the sentence saying it is the same fault (#523)',
    'The build has not started. The pipeline refused to start the Critic, because its bundle is over the limit. It is the same fault as the gate Critic\'s, which you fixed. This files the question of how to fix it. It is a settings change.',
    'This files the question of how to fix it.'],
  ['a question filed is an ask, whatever failure it goes on to describe (#172)',
    'Nothing failed or was skipped in this pull request. It files one question: stage 1a of the new desk failed its third review, so you decide how it goes on. I\'m asking you in the session too.',
    'It files one question: stage 1a of the new desk failed its third review, so you decide how it goes on.'],
  ['nothing after what failed', 'The review failed.', NR],
];
for (const [name, paragraph, want] of CASES) test(`AC55 (T11): a pull request's outcome: ${name}`, () => assert.equal(outcome(paragraph), want));

// The Reviewer's made-up bodies (findings B and C): the sentence tells of a failure, or it is the outcome itself.
const NEXT = 'The page is new.';
for (const failed of ['Merging this failed twice on a conflict.', 'Merging this was skipped yesterday.', 'This process failed twice.',
  'This pull request leaves two tests failing.', 'This change breaks one locked test, which still fails.',
  'One thing is not done: the review was skipped.', 'The build is blocked: a review failed.', 'Nothing failed. The second review did not happen.']) {
  test(`AC55 (T11): passed over as what failed: ${failed}`, () => assert.equal(outcome(`${failed} ${NEXT}`), NEXT));
}
for (const good of ['The desk never shows an old time as new.', 'The timer stopped too early and now runs on.', 'The bell now warns you when a check fails.']) {
  test(`AC55 (T11): no failure, so the outcome: ${good}`, () => assert.equal(outcome(`${good} Nothing is irreversible.`), good));
}
