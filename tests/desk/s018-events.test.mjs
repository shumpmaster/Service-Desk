// S-018 J1 (GitHub's kinds) — the reader in src/lib/events.js, pure. Every object here is MADE UP to show one
// rule (the real-on-real checks are tests/acceptance/S-018/); none is a real record.
import test from 'node:test';
import assert from 'node:assert/strict';
import { trailers, NR } from '../../src/lib/events.js';
import { readGithubEvents } from './s038-raw.mjs';

const P = 'acme/Desk';
const commit = (sha, name, date, message, parents = 1) => ({
  sha, parents: Array.from({ length: parents }, (_, i) => ({ sha: `p${i}` })),
  commit: { author: { name, date }, committer: { name: 'x', date: date.replace(':00Z', ':30Z') }, message },
});
const read = (project) => readGithubEvents({ now: '2026-12-04T00:00:00Z', projects: [{ project: P, ...project }] });
const one = (evs, kind, has) => {
  const hit = evs.filter((e) => e.kind === kind && (e.source.includes(has) || e.id.includes(has)));
  assert.equal(hit.length, 1, `${kind} ${has}: ${hit.length}`);
  return hit[0];
};

test('trailers: the last paragraph\'s Key: value lines', () => {
  assert.deepEqual(trailers('Subject\n\nbody: not a trailer\n\nAgent-Session: s1\nSpec: S-9'), { 'Agent-Session': 's1', Spec: 'S-9' });
});

test('AC3: an agent\'s commit is the agent\'s own record; an owner\'s commit has the owner as who and no writer', () => {
  const evs = read({ commits: [
    commit('a'.repeat(40), 'builder', '2026-12-01T10:00:00Z', 'Do it\n\nAgent-Session: s1\nSpec: S-1'),
    commit('b'.repeat(40), 'owner1', '2026-12-01T11:00:00Z', 'By hand'),
  ] });
  const a = one(evs, 'commit', 'a'.repeat(40));
  assert.deepEqual([a.who, a.writer, a.reconstructed, a.session], ['builder', 'agent builder', false, { id: 's1', from: 'trailer' }]);
  const b = one(evs, 'commit', 'b'.repeat(40));
  assert.deepEqual([b.who, b.writer], ['owner1', NR]);
});

test('AC6: a commit shows its author time as when it happened and its committer time as recorded; only -00:00 has an unknown offset', () => {
  const sha = 'c'.repeat(40);
  let e = one(read({ commits: [commit(sha, 'o', '2026-12-01T10:00:00Z', 'x')] }), 'commit', sha);
  assert.equal(e.occurred_at, '2026-12-01T10:00:00Z');
  assert.equal(e.recorded_at, '2026-12-01T10:00:30Z');
  assert.equal(e.offset_known, true);
  e = one(read({ commits: [commit(sha, 'o', '2026-12-01T10:00:00-00:00', 'x')] }), 'commit', sha);
  assert.equal(e.offset_known, false);
  e = one(read({ commits: [commit(sha, 'o', '2026-12-01T10:00:00+00:00', 'x')] }), 'commit', sha);
  assert.equal(e.offset_known, true);
});

test('AC1: plain title and outcome are T11\'s only on an agent commit made after the desk took it, and only for Service-Desk', () => {
  const msg = 'Plain title\n\nAgent-Session: s1\nOutcome: It changed.';
  const sd = (date) => readGithubEvents({ projects: [{ project: 'o/Service-Desk', commits: [commit('d'.repeat(40), 'builder', date, msg)] }] })[0];
  assert.deepEqual([sd('2026-12-02T00:00:00Z').plain_title, sd('2026-12-02T00:00:00Z').outcome], ['Plain title', 'It changed.']);
  assert.deepEqual([sd('2026-11-30T00:00:00Z').plain_title, sd('2026-11-30T00:00:00Z').outcome], [NR, NR]);
  const other = read({ commits: [commit('d'.repeat(40), 'builder', '2026-12-02T00:00:00Z', msg)] })[0];
  assert.deepEqual([other.plain_title, other.outcome], [NR, NR]);
});

test('J1 merge: Merged-By names who merged, whatever the account that merged; no line and no trailer is not recorded', () => {
  const sha = 'e'.repeat(40);
  const mk = (message, name = 'github-actions[bot]') => read({
    commits: [commit(sha, name, '2026-12-01T10:00:00Z', message, 2)],
    pulls: [{ number: 7, title: 'T', merged_at: '2026-12-01T10:00:00Z', merge_commit_sha: sha, merged_by: { login: 'owner1' }, user: { login: 'owner1' }, state: 'closed' }],
  });
  let m = one(mk('Merge\n\nMerged-By: orchestrator'), 'merge', sha);
  assert.deepEqual([m.who, m.writer, m.on_behalf_of, m.reconstructed], ['orchestrator', 'the Orchestrator', null, false]);
  m = one(mk('Merge\n\nMerged-By: chief-of-staff'), 'merge', sha);
  assert.deepEqual([m.who, m.writer], ['chief-of-staff', 'agent chief-of-staff']);
  m = one(mk('Merge', 'owner1'), 'merge', sha);
  assert.deepEqual([m.who, m.writer, m.reconstructed], [NR, 'GitHub', false]);
  m = one(mk('Merge\n\nAgent-Session: s9', 'orchestrator'), 'merge', sha);
  assert.deepEqual([m.who, m.reconstructed, m.supported_by.length], ['orchestrator', true, 1]);
  assert.equal(mk('Merge').filter((e) => e.kind === 'commit').length, 0, 'a merge commit is a merge, not also a commit');
});

test('J1 pull request: who is the agent its head commit names, marked reconstructed, never the PR\'s user', () => {
  const head = commit('f'.repeat(40), 'builder', '2026-12-01T10:00:00Z', 'x\n\nAgent-Session: s1');
  const pull = { number: 3, title: 'T', state: 'open', draft: false, created_at: '2026-12-01T10:05:00Z', user: { login: 'owner1' }, head: { sha: head.sha, ref: 'feature' }, base: { ref: 'main' }, body: '' };
  const pr = one(read({ pulls: [pull], pull_commits: { 3: [head] } }), 'pull request', '/pull/3');
  assert.deepEqual([pr.who, pr.writer, pr.reconstructed, pr.state, pr.state_word], ['builder', 'GitHub', true, 'other', 'open']);
  const none = one(read({ pulls: [{ ...pull, head: { sha: 'z', ref: 'feature' } }], pull_commits: {} }), 'pull request', '/pull/3');
  assert.equal(none.who, NR);
  assert.equal(none.reconstructed, false);
});

test('AC1: a pull request with its own Purpose section gives T11\'s title and the sentence after what failed', () => {
  const body = '## What this means for you\nOne check fails here. The merge brings the new page.\n\nMilestone: M6, M7\n\n## Purpose\nWhy.\n';
  const e = readGithubEvents({ projects: [{ project: 'o/Service-Desk', pulls: [{ number: 1, title: 'Plain', state: 'open', created_at: '2026-12-02T00:00:00Z', body, head: {}, base: {} }] }] })[0];
  assert.deepEqual([e.plain_title, e.outcome, e.milestones], ['Plain', 'The merge brings the new page.', ['M6', 'M7']]);
  const none = read({ pulls: [{ number: 1, title: 'Plain', state: 'open', created_at: '2026-12-02T00:00:00Z', body: 'no purpose', head: {}, base: {} }] })[0];
  assert.deepEqual([none.plain_title, none.outcome, none.milestones], [NR, NR, NR]);
});

test('J1 branch: the agent of its commits and the build/<id>/ of its name, marked reconstructed with those commits', () => {
  const c = commit('1'.repeat(40), 'builder', '2026-12-01T10:00:00Z', 'x\n\nAgent-Session: s1');
  const e = one(read({ branches: [{ name: 'build/builder/T-1', commit: c }], branch_commits: { 'build/builder/T-1': [c] } }), 'branch', 'build/builder/T-1');
  assert.deepEqual([e.who, e.writer, e.reconstructed, e.supported_by.length, e.occurred_at], ['builder', 'agent builder', true, 1, NR]);
});

test('J1 check: a run\'s actor is never who; the agent of the commit it ran on is, reconstructed; none is not recorded', () => {
  const c = commit('2'.repeat(40), 'builder', '2026-12-01T10:00:00Z', 'x\n\nAgent-Session: s1');
  const run = (id, sha) => ({ id, path: '.github/workflows/ci.yml', head_sha: sha, status: 'completed', conclusion: 'failure', actor: { login: 'owner1' }, triggering_actor: { login: 'owner1' }, created_at: '2026-12-01T10:01:00Z', updated_at: '2026-12-01T10:02:00Z', run_attempt: 1 });
  const evs = read({ commits: [c], runs: [run(11, c.sha), run(12, 'nope')] });
  assert.deepEqual([one(evs, 'check', '/runs/11').who, one(evs, 'check', '/runs/11').reconstructed, one(evs, 'check', '/runs/11').state], ['builder', true, 'failed']);
  assert.deepEqual([one(evs, 'check', '/runs/12').who, one(evs, 'check', '/runs/12').writer], [NR, 'GitHub']);
});

test('J1 re-run: each attempt is an event and follows the one before', () => {
  const r = (k) => ({ id: 5, path: 'ci.yml', run_attempt: k, status: 'completed', conclusion: 'success', created_at: '2026-12-01T10:00:00Z', run_started_at: `2026-12-01T10:0${k}:00Z`, updated_at: '2026-12-01T10:09:00Z' });
  const evs = read({ runs: [r(2), r(1)] });
  const [a1, a2] = [evs.find((e) => e.id.endsWith('/check/5')), evs.find((e) => e.id.endsWith('/check/5-2'))];
  assert.deepEqual(a1.follows, []);
  assert.deepEqual(a2.follows, [a1.id]);
});

test('J1 deploy: the approver is who where an approval exists; with none, the commit\'s agent or not recorded', () => {
  const run = { id: 9, path: '.github/workflows/desk-deploy.yml', head_sha: 'q', status: 'completed', conclusion: 'success', actor: { login: 'owner1' }, created_at: '2026-12-01T10:00:00Z' };
  let e = one(read({ runs: [run], approvals: { 9: [{ state: 'approved', user: { login: 'owner1' } }] } }), 'deploy', 'runs/9');
  assert.deepEqual([e.who, e.writer, e.reconstructed], ['owner1', 'GitHub', false]);
  e = one(read({ runs: [run], approvals: { 9: [] } }), 'deploy', 'runs/9');
  assert.equal(e.who, NR);
});

test('AC7: a run GitHub no longer gives is "no longer kept" only where another record names it, and is never a failure', () => {
  const st = { id: 77, state: 'success', context: 'c', description: 'd', target_url: `https://github.com/${P}/actions/runs/123`, created_at: '2026-12-01T10:00:00Z' };
  const gone = { key: `GET /repos/${P}/actions/runs/123`, status: 410 };
  const named = read({ statuses: { s1: [st] }, not_got: [gone] });
  const k = one(named, 'check', 'runs/123');
  assert.deepEqual([k.kept, k.state, k.reconstructed], ['no longer kept', 'unknown', true]);
  assert.ok(k.supported_by.length > 0);
  assert.equal(named.filter((e) => e.kept === 'kept').length, 1, 'the status is kept');
  assert.equal(read({ statuses: {}, not_got: [gone] }).length, 0, 'no record names it: no event');
});

test('AC1: every event is in J1\'s form (every field present)', () => {
  const FIELDS = ['id', 'project', 'kind', 'kind_name', 'title', 'plain_title', 'outcome', 'state', 'state_word', 'who', 'on_behalf_of', 'writer', 'occurred_at', 'recorded_at', 'offset_known', 'piece', 'milestones', 'session', 'number', 'source', 'links', 'reconstructed', 'supported_by', 'kept', 'waits_on_owner', 'follows', 'rolls_into'];
  const evs = read({ commits: [commit('3'.repeat(40), 'o', '2026-12-01T10:00:00Z', 'x')], runs: [{ id: 1, status: 'queued' }], statuses: { s: [{ id: 2, state: 'pending' }] } });
  assert.ok(evs.length >= 3);
  for (const e of evs) assert.deepEqual(Object.keys(e), FIELDS, e.id);
});

test('a read with nothing in it, or with fields missing, gives no event and no throw', () => {
  assert.deepEqual(readGithubEvents({ projects: [] }), []);
  assert.deepEqual(readGithubEvents({}), []);
  assert.deepEqual(read({}), []);
});

test('AC3: a merge commit carrying an agent\'s Agent-Session trailer is written by that agent, never GitHub (S018-J1-merge-agent-commit\'s shape)', () => {
  const sha = '6'.repeat(40);
  const evs = read({
    commits: [commit(sha, 'orchestrator', '2026-12-01T10:00:00Z', 'Merge pull request #7\n\nAgent-Session: session_X', 2)],
    pulls: [{ number: 7, title: 'T', merged_at: '2026-12-01T10:00:00Z', merge_commit_sha: sha, merged_by: { login: 'owner1' }, user: { login: 'owner1' }, state: 'closed' }],
  });
  const m = one(evs, 'merge', sha);
  assert.deepEqual([m.who, m.writer, m.reconstructed], ['orchestrator', 'the Orchestrator', true]);
  const other = one(read({ commits: [commit(sha, 'builder', '2026-12-01T10:00:00Z', 'Merge\n\nAgent-Session: s1', 2)] }), 'merge', sha);
  assert.equal(other.writer, 'agent builder');
});

test('AC5: a pull request that is open, draft or closed unmerged is outside J2 and shows other with GitHub\'s own value; merged stays Merged', () => {
  const pr = (number, extra) => ({ number, title: `T${number}`, user: { login: 'o' }, head: { ref: `b${number}` }, base: { ref: 'main' }, created_at: '2026-12-01T10:00:00Z', ...extra });
  const evs = read({ pulls: [pr(1, { state: 'open' }), pr(2, { state: 'open', draft: true }), pr(3, { state: 'closed', merged_at: null }), pr(4, { state: 'closed', merged_at: '2026-12-01T11:00:00Z' })] });
  const got = (n) => one(evs, 'pull request', `/pull/${n}`);
  assert.deepEqual([got(1).state, got(1).state_word], ['other', 'open']);
  assert.deepEqual([got(2).state, got(2).state_word], ['other', 'open']);
  assert.deepEqual([got(3).state, got(3).state_word], ['other', 'closed']);
  assert.deepEqual([got(4).state, got(4).state_word], ['done', 'Merged']);
  assert.deepEqual([one(evs, 'branch', 'b3').state, one(evs, 'branch', 'b3').state_word], ['other', 'closed']);
  for (const e of evs) assert.ok(!['Awaiting merge', 'Draft', 'Closed', 'Cancelled'].includes(e.state_word), e.state_word);
});

test('AC5: a branch whose pull request is open or a draft shows other with GitHub\'s word "open", as its pull request does, never running', () => {
  const pr = (number, extra) => ({ number, title: `T${number}`, user: { login: 'o' }, head: { ref: `build/builder/t${number}` }, base: { ref: 'main' }, created_at: '2026-12-01T10:00:00Z', ...extra });
  const pulls = [pr(1, { state: 'open' }), pr(2, { state: 'open', draft: true })];
  // Seen only through its pull request, and read as a ref of its own.
  for (const evs of [read({ pulls }), read({ pulls, branches: pulls.map((x) => ({ name: x.head.ref, commit: null })) })]) {
    for (const n of [1, 2]) {
      const b = one(evs, 'branch', `build/builder/t${n}`);
      assert.deepEqual([b.state, b.state_word], ['other', 'open']);
      const p = one(evs, 'pull request', `/pull/${n}`);
      assert.deepEqual([p.state, p.state_word], [b.state, b.state_word]);
    }
    for (const e of evs) assert.notEqual(e.state, 'running');
  }
});

test('J1 commit: who is the git author name; with none it is not recorded, never GitHub\'s matched account', () => {
  const c = { sha: '8'.repeat(40), parents: [], author: { login: 'owner1' }, commit: { author: { date: '2026-12-01T10:00:00Z' }, committer: { date: '2026-12-01T10:00:00Z' }, message: 'x' } };
  assert.equal(one(read({ commits: [c] }), 'commit', c.sha).who, NR);
});

test('AC7: a run GitHub no longer gives takes who from the commit its status names, reconstructed, with no made-up title; a deployment with no title shows not recorded', () => {
  const sha = '9'.repeat(40);
  const st = { id: 5, state: 'success', context: 'c', target_url: `https://github.com/${P}/actions/runs/321`, created_at: '2026-12-01T10:00:00Z' };
  const evs = read({
    commits: [commit(sha, 'builder', '2026-12-01T09:00:00Z', 'x\n\nAgent-Session: s1')],
    statuses: { [sha]: [st] }, not_got: [{ key: `GET /repos/${P}/actions/runs/321`, status: 410 }],
    deployments: [{ id: 3, environment: 'production', sha, created_at: '2026-12-01T10:00:00Z' }], deployment_statuses: { 3: [{ id: 1, state: 'success', created_at: '2026-12-01T10:01:00Z' }] },
  });
  const k = one(evs, 'check', 'runs/321');
  assert.deepEqual([k.who, k.reconstructed, k.kept, k.title], ['builder', true, 'no longer kept', NR]);
  assert.ok(k.supported_by.some((u) => u.includes(sha)));
  assert.equal(one(evs, 'deploy', 'deployment-3').title, NR);
});

test('S-032: a commit\'s milestones follow its spec\'s text as each read holds it, though a header is read once: changed, renamed, deleted, brought in, two versions in turns', () => {
  const at = (i) => `2026-12-01T1${i}:00:00Z`;
  const commits = [0, 1, 2].map((i) => commit(String(i).repeat(40), 'builder', at(i), `Step ${i}\n\nAgent-Session: s1\nSpec: S-7`));
  const says = (files) => { const got = read({ commits, files }).filter((e) => e.kind === 'commit').map((e) => (e.milestones === NR ? NR : e.milestones.join(' '))); assert.equal(new Set(got).size, 1, got.join(', ')); assert.equal(got.length, 3); return got[0]; };
  const spec = (m) => `# S-7 a spec\ndesign_id: P-001\nmilestones: ${m}\n`;
  const [name, long] = ['specs/S-007.md', 'specs/S-7-the-old-name.md'];
  // the same files, changed in place between two reads
  const files = { [name]: spec('M8'), [long]: spec('M1') };
  assert.equal(says(files), 'M1', 'S-007 is another spec');
  files[long] = spec('M2, M3');
  assert.equal(says(files), 'M2 M3', 'changed');
  delete files[long];
  assert.equal(says(files), NR, 'deleted');
  files['specs/S-7-another-name.md'] = spec('M4');
  assert.equal(says(files), 'M4', 'brought in under another name');
  files['specs/S-7.md'] = spec('M5');
  delete files['specs/S-7-another-name.md'];
  assert.equal(says(files), 'M5', 'renamed');
  files['specs/S-7.md'] = '# S-7 a spec with no header\n';
  assert.equal(says(files), NR, 'its line taken away');
  // two reads of the project at commits holding two versions of it, in turns
  const [older, newer] = [{ [long]: spec('M1') }, { [long]: spec('M6') }];
  assert.deepEqual([older, newer, older, newer].map(says), ['M1', 'M6', 'M1', 'M6']);
});
