// The Builder's own tests for S-020's piece E, part 2: the reads S-023 J1 hands the waiting list (S-020:553). A run
// attempt's deployments and their statuses (the blob call's `deployments` and `deploymentStatuses`, at most 8 of each,
// 1 of the budget each), never dated from a later deployment while an earlier one's statuses are unread; and a missing
// card's status file history taken on the main line, a branch's commit dated at the merge that brought it.
// Every value here is MADE UP except the missing-card case, read from S-023's locked cases and altered in memory only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { readBlobs, urlsFor } from '../../src/lib/github.js';
import { deployDue, projectWaiting, entriesOfModel, modelInputOf } from '../../src/lib/tl-waiting.js';
import { buildModel } from '../../src/lib/model.js';
import { makeKey, signJwt, goodClaims, certsRoute, request, fakeFetch, ENV, NOW, CONFIG } from './helpers.mjs';

const key = await makeKey('kid-1');
const SD = CONFIG.projects.find((p) => p.model === 'v3');
const call = (body, f) => handle({ request: request('/api/blobs', { jwt: globalThis.__jwt, body }), env: ENV }, 'blobs', { fetch: f, now: () => NOW });
const sha = (i) => i.toString(16).padStart(40, 'c');

test.before(async () => {
  _resetKeyCache();
  globalThis.__jwt = await signJwt(key, goodClaims());
});

const RUN = { id: 111, run_attempt: 1, head_sha: 'abc', run_started_at: '2026-12-01T10:00:00Z' };
const D1 = { id: 4, sha: 'abc', created_at: '2026-12-01T10:30:00Z' };
const D2 = { id: 5, sha: 'abc', created_at: '2026-12-01T10:40:00Z' };
const named = (run, at, state = 'waiting') => ({ state, created_at: at, target_url: `https://github.com/o/r/actions/runs/${run}/job/8` });

test('S-023 AC1 (round 2, not blocking): a later deployment naming the run never dates it while an earlier one\'s statuses are unread', () => {
  const d = deployDue(RUN, [D1, D2], { 5: [named(111, '2026-12-01T10:40:02Z')] });
  assert.equal(d.due, null);
  assert.deepEqual(d.needs, ["deployment 4's statuses"]);
  // once the earlier one is read and names another run, the later one is the run's own
  assert.deepEqual(deployDue(RUN, [D1, D2], { 4: [named(222, '2026-12-01T10:30:01Z')], 5: [named(111, '2026-12-01T10:40:02Z')] }),
    { due: '2026-12-01T10:40:02Z', needs: null });
  // the earlier one the run's own: dated from it, whatever the later one says
  assert.deepEqual(deployDue(RUN, [D2, D1], { 4: [named(111, '2026-12-01T10:30:05Z')] }), { due: '2026-12-01T10:30:05Z', needs: null });
  // a deployment made before the attempt began is never a candidate
  assert.deepEqual(deployDue({ ...RUN, run_started_at: '2026-12-01T10:35:00Z' }, [D1, D2], { 5: [named(111, '2026-12-01T10:40:02Z')] }),
    { due: '2026-12-01T10:40:02Z', needs: null });
});

test('S-023 J1: the blob call reads a commit\'s deployments and a deployment\'s statuses, one page each, raw', async () => {
  const u = urlsFor(SD);
  assert.equal(u.deployments(sha(1)), `https://api.github.com/repos/${SD.repo}/deployments?sha=${sha(1)}&per_page=100`);
  assert.equal(u.deploymentStatuses('42'), `https://api.github.com/repos/${SD.repo}/deployments/42/statuses?per_page=100`);
  const f = fakeFetch([(url) => (url === u.deployments(sha(1)) ? { status: 200, body: '[{"id":42}]' } : undefined),
    (url) => (url === u.deploymentStatuses('42') ? { status: 200, body: '[{"state":"waiting"}]' } : undefined),
    (url) => (url === u.deploymentStatuses('43') ? { status: 404, body: '{}' } : undefined)]);
  const r = await readBlobs({ project: SD, blobs: [], history: [], compare: [], deployments: [sha(1)], deploymentStatuses: ['42', '43'] },
    { token: 't', fetch: f, now: () => NOW });
  assert.equal(r.state, 'ok', 'a failed optional read never fails the call');
  assert.equal(r.deployments[sha(1)], '[{"id":42}]');
  assert.equal(r.deploymentStatuses['42'], '[{"state":"waiting"}]');
  assert.equal(r.deploymentStatuses['43'], null);
  assert.equal(f.calls.length, 3);
});

test('S-020:553: the blob call takes at most 8 of each, each counting 1 of its 25, and refuses what is not a sha or an id', async () => {
  const f = fakeFetch([certsRoute([key]), (url) => (url.includes('/deployments') ? { status: 200, body: '[]' } : undefined)]);
  let res = await call({ project: SD.name, deployments: [sha(1)], deploymentStatuses: ['42'] }, f);
  assert.equal(res.status, 200);
  for (const body of [{ deployments: ['nope'] }, { deploymentStatuses: [42] }, { deploymentStatuses: ['4x'] }, { deployments: sha(1) }]) {
    res = await call({ project: SD.name, ...body }, f);
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  res = await call({ project: SD.name, deploymentStatuses: Array.from({ length: 9 }, (_, i) => String(i + 1)) }, f);
  assert.equal(res.status, 400);
  // 8 + 8 + 10 blobs is 26, over the 25
  res = await call({ project: SD.name, deployments: Array.from({ length: 8 }, (_, i) => sha(i + 1)),
    deploymentStatuses: Array.from({ length: 8 }, (_, i) => String(i + 1)), blobs: Array.from({ length: 10 }, (_, i) => sha(100 + i)) }, f);
  assert.equal(res.status, 400);
});

const CASE = JSON.parse(readFileSync(new URL('../acceptance/S-023/cases/S-020/j4/S020-J4-sd-missing-card.json', import.meta.url), 'utf8'));
const commit = (s, date, parents) => ({ sha: s, commit: { committer: { date }, message: 'x' }, parents: parents.map((p) => ({ sha: p })), files: [] });

test('S-023 AC2: a missing card\'s status file history is taken on the main line; a branch\'s commit is dated at the merge that brought it', () => {
  const base = structuredClone(CASE.projects[0]);
  const status = (p) => projectWaiting(p, CASE.now).find((e) => e.id === 'status:P-004');
  assert.equal(status(base).due_at, '2026-11-04T20:54:17Z', 'as read: the main line the read holds does not reach back, so the history\'s own time');
  const first = base.file_history['status/P-004.toml'][0].sha;
  // the read's main line reaches back past that commit, and a merge brought it
  const merged = structuredClone(base);
  const head = sha(7);
  const merge = sha(8);
  const root = sha(9);
  merged.commits.push(commit(head, '2026-11-30T00:00:00Z', [merge]), commit(merge, '2026-11-04T21:10:00Z', [root, first]),
    commit(root, '2026-11-04T19:00:00Z', []));
  merged.main = head;
  assert.equal(status(merged).due_at, '2026-11-04T21:10:00Z');
  // the merge that brought it not held: the entry waits for it, never its branch time
  const unknown = structuredClone(merged);
  unknown.commits.find((c) => c.sha === merge).parents[1] = { sha: sha(10) };
  const e = status(unknown);
  assert.equal(e.due_at, null);
  assert.match(e.needs[0], /^the main-line commit that brought /);
});

test('S-023 AC2: the page\'s history read dates a missing card from its oldest commit only where the read says it is on the main line', () => {
  const p = CASE.projects[0];
  const input = modelInputOf(p, CASE.now);
  const model = buildModel(input);
  const one = { oldest: '2026-11-04T20:54:17Z', newest: '2026-11-04T20:54:17Z' };
  const at = (h) => entriesOfModel(p.project, model, { files: p.files, records: input.records, tree: input.tree,
    history: new Map([['status/P-004.toml', h]]) }).find((e) => e.id === 'status:P-004');
  assert.deepEqual(at(one).needs, ['the history of status/P-004.toml on main'], 'its oldest may be a branch\'s commit');
  assert.equal(at({ ...one, oldestMain: true }).due_at, '2026-11-04T20:54:17Z');
});
