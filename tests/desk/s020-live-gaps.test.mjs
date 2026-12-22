// S-020 (M7): what the live desk did not show of what the devices hold or could read (the Reviewer's list of gaps, 4 on).
// Each case goes through the real desk (createDesk, deskWorld), never the checks' adapter. The commits, pull requests and
// files are made up, in GitHub's shapes, unless a test says otherwise.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineMerges } from '../../src/lib/pullcommits.js';
import { liveDesk, commit, pullNode, eventOf, shaOf, projectOf } from './live-desk-fixture.mjs';

const NR = 'not recorded';
const SD = 'Service-Desk';
const OM = 'Personal-Org-Operating-Model';
const urlOf = (name, kind, x) => `https://github.com/${projectOf(name).repo}/${kind}/${x}`;
const trailer = (id, spec = null) => `\n\nAgent-Session: ${id}${spec ? `\nSpec: ${spec}` : ''}`;

// main: root - m1 (merges b1, b2 by the builder) - m2 (merges c1, which had m1 merged into it) - top
const line = () => {
  const c = {
    root: commit('root', [], { by: 'shumpmaster', at: '2026-12-01T08:00:00Z' }),
    b1: commit('b1', ['root'], { message: `First part${trailer('session_AAA', 'S-020')}`, at: '2026-12-01T09:00:00Z' }),
    b2: commit('b2', ['b1'], { message: `Second part${trailer('session_BBB/builder-10', 'S-020')}`, at: '2026-12-01T10:00:00Z' }),
    m1: commit('m1', ['root', 'b2'], { message: 'One (#1)\n\nMilestone: M7', by: 'shumpmaster', at: '2026-12-01T12:00:00Z' }),
    c0: commit('c0', ['root'], { message: `Third${trailer('session_CCC')}`, by: 'orchestrator', at: '2026-12-01T11:00:00Z' }),
    c1: commit('c1', ['c0', 'm1'], { message: `Main joined${trailer('session_CCC')}`, by: 'orchestrator', at: '2026-12-01T13:00:00Z' }),
    m2: commit('m2', ['m1', 'c1'], { message: 'Merge pull request #2 from shumpmaster/claude/two\n\nTwo\n\nMore words', by: 'shumpmaster', at: '2026-12-01T14:00:00Z' }),
    top: commit('top', ['m2'], { message: 'A direct commit (#9)', by: 'shumpmaster', at: '2026-12-01T15:00:00Z' }),
  };
  return { c, commits: ['top', 'm2', 'c1', 'm1', 'c0', 'b2', 'b1', 'root'].map((k) => c[k]) };
};

test('S-020 AC1: the merges on main\'s first-parent line, each with its head and the commits its first parent does not reach', () => {
  const { commits } = line();
  const names = new Map(['root', 'b1', 'b2', 'm1', 'c0', 'c1', 'm2', 'top'].map((k) => [shaOf(k), k]));
  const of = (cs) => cs.map((c) => names.get(c.sha));
  const got = lineMerges(commits, shaOf('top'));
  assert.deepEqual(got.map((m) => [of([m.merge])[0], of([m.head])[0], of(m.brought)]), [['m1', 'b2', ['b1', 'b2']], ['m2', 'c1', ['c0', 'c1']]]);
  // where the commits held do not reach the first one, only the head is named
  assert.deepEqual(lineMerges(commits.filter((c) => c.sha !== shaOf('root')), shaOf('top')).map((m) => of(m.brought)), [['b2'], ['c1']]);
  assert.deepEqual(lineMerges([], shaOf('top')), []);
});

test('S-020 AC1, AC2: on the live desk a merged pull request names who, its session, its head commit and its commits, from the commits held, with no read of its own', async () => {
  const { commits } = line();
  const pulls = [pullNode(1, { title: 'One', merge: 'm1' }), pullNode(2, { title: 'Two', merge: 'm2', head: 'claude/two' })];
  const d = liveDesk({ [SD]: { commits, pulls: () => pulls } });
  await d.open(SD);
  const ev = d.events(SD);
  const one = eventOf(ev, 'pull request', 1);
  assert.equal(one.who, 'builder');
  assert.equal(one.session.id, 'session_BBB');
  assert.deepEqual(one.links, [urlOf(SD, 'commit', shaOf('b2'))]);
  assert.equal(one.reconstructed, true);
  assert.deepEqual(one.supported_by, [urlOf(SD, 'commit', shaOf('b2'))]);
  const two = eventOf(ev, 'pull request', 2);
  assert.deepEqual([two.who, two.session.id], ['orchestrator', 'session_CCC']);
  const pullsOf = (k) => eventOf(ev, 'commit', shaOf(k)).links;
  assert.deepEqual([pullsOf('b1'), pullsOf('b2'), pullsOf('c0'), pullsOf('top')], [[urlOf(SD, 'pull', 1)], [urlOf(SD, 'pull', 1)], [urlOf(SD, 'pull', 2)], []]);
  // the branch seen only through its pull request takes its agent and session too
  assert.equal(eventOf(ev, 'branch', 'claude/two').who, 'orchestrator');
  // the same requests as before: the pull requests, the commit list, the branches, and nothing for a pull request
  assert.deepEqual(d.asked.filter((x) => !/ poll$/.test(x)), [`${SD} pulls first`, `${SD} page-list ${shaOf('top')}`, `${SD} page-branches`]);
  assert.match(d.drawn(SD, { kind: 'event', id: one.id }), /builder/i);
  d.stop();
});
