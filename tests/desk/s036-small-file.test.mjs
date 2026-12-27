// Spec S-036 AC5, J4: the small file of checks and deploys. The words of the plan's table; what the job's maker asks of
// GitHub, how it is read and what it leaves out, by both ways to a run's inside; the count that prints no record's words;
// and which file the desk's server sends. The locked checks (tests/acceptance/S-036/) see it on the page.
// join-test: S-036/J4
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import CONFIG from '../../src/lib/config.js';
import { READY_VERSION } from '../../src/lib/ready.js';
import { pickReady, readyAsked } from '../../src/lib/readyserve.js';
import { countedChecks, judgeSmall, needsSteps, smallFile, wordOfChecks, wordOfDeploy } from '../../src/lib/smallfile.js';
import { reading, smallOf } from '../../src/tools/ready-checks.mjs';
import { SD } from './helpers.mjs';

// ---------- the words ----------
let n = 0;
const check = (name, conclusion = 'success', over = {}) => ({ id: n += 1, name, status: conclusion ? 'completed' : 'in_progress', conclusion, started: n, ended: n + 5, steps: null, ...over });
const steps = (tests, rules) => [{ name: 'Tests', conclusion: tests }, { name: 'Governance checks', conclusion: rules }];
const governance = (tests, rules = 'success') => check('governance', 'failure', { steps: steps(tests, rules) });
const NEEDED = 'Owner verdict needed · risk path: src/config';

test('S-036 AC5: the table, its first row that fits', () => {
  const rules = governance('success', 'failure');
  for (const [checks, verdict, word] of [
    [[check('governance'), check('build')], null, 'passed'],
    [[check('governance'), check('build', 'neutral')], null, 'passed'],
    [[governance('failure')], NEEDED, 'failed'],
    [[governance('timed_out')], null, 'failed'],
    [[check('governance'), check('build', 'timed_out')], null, 'failed'],
    [[rules, check('build', 'failure')], NEEDED, 'failed'],
    [[check('governance', 'timed_out', { steps: steps('success', 'timed_out') })], NEEDED, 'failed'],
    [[rules], NEEDED, 'verdict'],
    [[rules], 'Owner verdict needed', 'verdict'],
    [[rules], 'Owner requested changes', 'asked'],
    [[rules], 'CI code changed · check the PR', 'unsaid'],
    [[rules], null, 'unsaid'],
    [[check('governance', 'failure', { steps: [] })], NEEDED, 'unsaid'], // GitHub no longer keeps its steps
    [[check('governance'), check('build', 'cancelled')], null, 'cancelled'],
    [[rules, check('build', 'cancelled')], null, 'unsaid'],
    [[check('governance'), check('build', 'action_required')], null, 'unsaid'],
    [[check('governance'), check('build', null)], null, null],
    [[governance('failure'), check('build', null)], null, null], // not until every one has ended
    [[check('pr-body', 'skipped')], null, 'none'],
    [[], NEEDED, 'none'],
  ]) assert.equal(wordOfChecks(checks, verdict), word, JSON.stringify([checks.map((c) => [c.name, c.conclusion]), verdict]));
});

test('S-036 AC5: the newest of each name counts, by when it started, and one skipped since does not hide the one before it', () => {
  const old = check('governance', 'failure', { steps: steps('failure', 'skipped') });
  const now = check('governance');
  assert.equal(wordOfChecks([now, old]), 'passed');
  assert.equal(wordOfChecks([old, check('governance', 'skipped')]), 'failed');
  assert.deepEqual(countedChecks([check('a', 'success', { id: 7, started: 9 }), check('a', 'failure', { id: 8, started: 9 })]).map((c) => c.id), [8]);
  assert.deepEqual([needsSteps([old]), needsSteps([old, check('build', 'failure')]), needsSteps([check('build', 'failure')]), needsSteps([now])], [true, false, false, false]);
});

test('S-036 AC5: a deploy is refused where its review says so, cancelled where it was replaced, failed only where it ran and broke, and one that waits has no word', () => {
  for (const [status, conclusion, reviews, word] of [
    ['completed', 'success', ['approved'], 'passed'], ['completed', 'failure', ['approved'], 'failed'], ['completed', 'timed_out', ['approved'], 'failed'], ['completed', 'failure', ['rejected'], 'refused'],
    ['completed', 'cancelled', [], 'cancelled'], ['completed', 'skipped', [], null], ['waiting', null, [], null], ['queued', null, [], null], ['in_progress', null, ['approved'], 'running'], ['waiting', null, ['approved'], null]]) assert.equal(wordOfDeploy({ status, conclusion }, reviews), word, `${status} ${conclusion} ${reviews}`);
});

// ---------- GitHub, as the job sees it ----------
const project = CONFIG.projects.find((p) => p.repo === SD.repo);
const sha = (x) => String(x).padStart(12, 'a').padEnd(40, 'b');
const short = (oid) => /^a*(\d+)b+$/.exec(oid)[1];
const NOW = '2026-12-20T18:00:00Z';
const T = Date.parse(NOW);
const t = (hours) => new Date(T - hours * 3_600_000).toISOString().replace('.000Z', 'Z');
const secs = (hours) => (T - hours * 3_600_000) / 1000;
const node = (name, conclusion, at, more = {}) => ({ databaseId: n += 1, name, status: conclusion ? 'COMPLETED' : 'IN_PROGRESS', conclusion: conclusion && conclusion.toUpperCase(), startedAt: t(at), completedAt: conclusion ? t(at - 0.1) : null, checkSuite: { app: { slug: 'github-actions' } }, steps: { nodes: (more.steps || []).map((s) => ({ name: s.name, conclusion: s.conclusion.toUpperCase() })) }, ...more.over });
const run = (id, head, over = {}) => ({ id, head_branch: 'main', head_sha: sha(head), head_repository: { full_name: SD.repo }, event: 'push', status: 'completed', conclusion: 'failure', updated_at: t(5), check_suite_node_id: `CS_${id}`, ...over });

/** GitHub for one project: `pulls` [{ number, state, head }], `on` { head: { nodes, verdict } }, `failed` { flow: runs }, `deploys` [{ run, env, states, reviews }], `jobs` { run: nodes }. `suites`: whether it answers for a run's suite by its own name. */
function github({ pulls = [], on = {}, failed = {}, deploys = [], jobs = {}, suites = true, flows = ['governance.yml', 'desk-build.yml', 'desk-deploy.yml'], per = 100 } = {}) {
  const said = { queries: [], paths: [] };
  const lower = (x) => ({ id: x.databaseId, name: x.name, status: x.status.toLowerCase(), conclusion: x.conclusion.toLowerCase(), started_at: x.startedAt, completed_at: x.completedAt, steps: x.steps.nodes.map((s) => ({ name: s.name, conclusion: s.conclusion.toLowerCase() })) });
  const answer = (path, body) => {
    if (!body) {
      said.paths.push(path);
      let m;
      if (/\/actions\/workflows\?/.test(path)) return { workflows: flows.map((f) => ({ path: `.github/workflows/${f}` })) };
      if ((m = /\/actions\/workflows\/([\w.-]+)\/runs\?(.*)$/.exec(path))) {
        const status = new URLSearchParams(m[2]).get('status');
        const l = m[1] === 'desk-deploy.yml' ? deploys.map((d) => d.run) : (failed[m[1]] || []).filter((r) => r.conclusion === status);
        return { workflow_runs: suites ? l : l.map(({ check_suite_node_id: _, ...r }) => r) };
      }
      if ((m = /\/actions\/runs\/(\d+)\/jobs/.exec(path))) return { jobs: jobs[m[1]].map(lower) };
      if ((m = /\/actions\/runs\/(\d+)\/approvals/.exec(path))) return deploys.find((d) => String(d.run.id) === m[1]).reviews.map((state) => ({ state, user: { login: 'someone' } }));
      throw new Error(`no answer for ${path}`);
    }
    const { query, variables } = JSON.parse(body);
    said.queries.push(query);
    const paged = (l, after) => { const from = after ? Number(after) : 0; return { pageInfo: { hasNextPage: from + per < l.length, endCursor: String(from + per) }, nodes: l.slice(from, from + per) }; };
    const data = { rateLimit: { cost: 1 } };
    if (/pullRequests\(/.test(query)) data.repository = { pullRequests: paged(pulls.map((p) => ({ number: p.number, state: p.state || 'MERGED', headRefOid: sha(p.head ?? p.number) })), variables.after) };
    else if (/deployments\(/.test(query)) {
      assert.deepEqual(variables.envs, ['preview', 'production'], 'the thousands made for alerts are not asked for');
      data.repository = { deployments: paged(deploys.filter((d) => d.env).map((d) => ({ environment: d.env, createdAt: d.states[0][1], statuses: { nodes: [...d.states].reverse().map(([state, at]) => ({ state: state.toUpperCase(), createdAt: at, logUrl: `https://github.com/${SD.repo}/actions/runs/${d.run.id}/job/1` })) } })), variables.after) };
    } else if (/nodes\(ids/.test(query)) {
      data.nodes = variables.ids.map((id) => { const r = id.slice(3); const d = deploys.find((x) => String(x.run.id) === r);
        return { checkRuns: { nodes: jobs[r] || [] }, workflowRun: { databaseId: Number(r), deploymentReviews: { nodes: (d ? d.reviews : []).map((s) => ({ state: s.toUpperCase(), user: { login: 'someone' } })) } } }; });
    } else {
      data.repository = {};
      for (const [, name, oid, after] of query.matchAll(/(c\d+): object\(oid: "([0-9a-f]{40})"\) \{(?:(?!\bobject\().)*?(?:after: "(\d+)"|(?=\bc\d+: object\()|$)/gs)) {
        const x = on[short(oid)];
        data.repository[name] = x ? { status: x.verdict ? { context: { description: x.verdict } } : null, statusCheckRollup: { contexts: paged(x.nodes, after) } } : null;
      }
    }
    return { data };
  };
  const fetch = async (url, init) => { const { pathname, search } = new URL(url); return new Response(JSON.stringify(answer(`${pathname}${search}`, init.body))); };
  return { fetch, said };
}
const read = async (gh, o = {}) => { const r = reading({ token: 'x', fetch: gh.fetch, ...(o.limit ? { limit: o.limit } : {}) }); const v = await smallOf(r, project, { now: NOW, run: '9', ...o }); assert.deepEqual(judgeSmall(JSON.parse(JSON.stringify(v)), { project: SD.repo, version: READY_VERSION, run: '9' }).ok, true); return { v, asked: r.log.length }; };
const deploy = (id, head, env, states, reviews, over = {}) => ({ run: run(id, head, { conclusion: 'success', ...over }), env, states, reviews });

for (const suites of [true, false]) test(`S-036 J4: main's failed checks and the deploys, each on its commit, ${suites ? 'a hundred runs in one request' : 'run by run where GitHub gives no name for a run\'s suite'}`, async () => {
  const gh = github({ suites,
    failed: { 'governance.yml': [run(11, 1), run(12, 2), run(13, 3, { head_repository: { full_name: 'other/fork' } }), run(14, 4, { event: 'pull_request' }), run(15, 5, { event: 'workflow_dispatch' })], 'desk-build.yml': [run(16, 1, { conclusion: 'timed_out' })] },
    jobs: { 11: [node('governance', 'failure', 6, { steps: steps('failure', 'skipped') }), node('owner-signal', 'skipped', 6)], 12: [node('governance', 'failure', 6, { steps: steps('success', 'failure') })], 15: [node('governance', 'failure', 6, { steps: steps('success', 'failure') })], 16: [] },
    on: { 2: { nodes: [], verdict: NEEDED } },
    deploys: [
      deploy(21, 1, 'preview', [['waiting', t(9)], ['queued', t(8)], ['in_progress', t(7.9)], ['success', t(7)]], ['approved']),
      deploy(22, 2, 'preview', [['waiting', t(9)], ['failure', t(8)]], ['rejected'], { conclusion: 'failure' }),
      deploy(23, 3, 'preview', [['error', t(8)]], [], { conclusion: 'cancelled' }),
      deploy(24, 4, 'preview', [['waiting', t(1)]], [], { status: 'waiting', conclusion: null }),
      deploy(25, 5, 'production', [['waiting', t(1)], ['in_progress', t(0.5)]], ['approved'], { status: 'in_progress', conclusion: null }),
      { run: run(26, 6, { conclusion: 'success' }), env: null, states: [], reviews: [] },
    ] });
  const { v } = await read(gh);
  assert.deepEqual(v.main.map((x) => [x.run, x.commit, x.flow, x.word]), [['16', sha(1).slice(0, 12), 'desk-build', 'failed'], ['15', sha(5).slice(0, 12), 'governance', 'unsaid'], ['12', sha(2).slice(0, 12), 'governance', 'verdict'], ['11', sha(1).slice(0, 12), 'governance', 'failed']]);
  assert.deepEqual(v.deploys.map((x) => [x.run, x.env, x.word, x.by, x.approved, x.at]), [
    ['21', 'preview', 'passed', 'someone', secs(8), secs(9)], ['22', 'preview', 'refused', 'someone', null, secs(9)], ['23', 'preview', 'cancelled', null, null, secs(8)], ['25', 'production', 'running', 'someone', secs(0.5), secs(1)]]);
  assert.equal(gh.said.paths.some((p) => /jobs|approvals/.test(p)), !suites);
});

test('S-036 J4: a pull request\'s line; another app\'s check never counts; more than a hundred checks are read to their end', async () => {
  const many = Array.from({ length: 5 }, (_, i) => node(`c${i}`, 'success', 5));
  const gh = github({ per: 2, pulls: [{ number: 5, state: 'OPEN' }, { number: 4 }, { number: 3 }, { number: 2 }, { number: 1 }],
    on: { 5: { nodes: [node('governance', null, 1)] }, 4: { nodes: [node('governance', 'success', 5), node('theirs', 'failure', 5, { over: { checkSuite: { app: { slug: 'another' } } } }), {}] }, 3: { nodes: [node('governance', 'failure', 5, { steps: steps('success', 'failure') })], verdict: NEEDED }, 2: { nodes: [...many, node('build', 'failure', 5)] } } });
  const { v } = await read(gh);
  assert.deepEqual(v.pulls.map((l) => [l[0], l[2]]), [[4, 'passed'], [3, 'verdict'], [2, 'failed'], [1, 'none']]);
  assert.equal(v.left, 0);
  assert.equal(gh.said.queries.filter((q) => /steps\(/.test(q)).length, 1, 'steps are asked for the one that needs them');
});

test('S-036 J4: made again from the one before, a closed pull request whose checks ended over a week ago, and a run read already, are not read again', async () => {
  const pulls = [{ number: 5, state: 'OPEN' }, { number: 4 }, { number: 3 }, { number: 2, head: 22 }];
  const ended = (at, conclusion = 'success') => ({ nodes: [node('governance', conclusion, at)] });
  const world = { pulls, on: { 5: ended(400), 4: ended(400), 3: ended(100), 22: ended(400) }, failed: { 'governance.yml': [run(11, 1)] }, jobs: { 11: [node('governance', 'failure', 6, { steps: steps('failure', 'skipped') })] }, deploys: [deploy(21, 1, 'preview', [['waiting', t(9)], ['success', t(7)]], ['approved'])] };
  const first = (await read(github(world))).v;
  const before = { ...first, made_at: t(1), pulls: first.pulls.map((l) => (l[0] === 2 ? [2, sha(2).slice(0, 12), 'failed'] : l)) };
  const gh = github(world);
  const { v, asked } = await read(gh, { before });
  const oids = gh.said.queries.flatMap((q) => [...q.matchAll(/oid: "(\w+)"/g)].map((m) => short(m[1])));
  assert.deepEqual(oids, ['5', '3', '22'], 'the open one, the one that ended lately, and the one with another commit');
  assert.deepEqual(v.pulls.map((l) => [l[0], l[2], l[3] || 0]), [[5, 'passed', 0], [4, 'passed', secs(1)], [3, 'passed', 0], [2, 'passed', 0]]);
  assert.deepEqual([v.main, v.deploys], [first.main, first.deploys]);
  assert.ok(!gh.said.queries.some((q) => /nodes\(ids|deployments\(/.test(q)), 'a run or deploy was read again');
  assert.ok(asked < 12, String(asked));
  // taken over twice, it keeps the time it was read
  const third = (await read(github(world), { before: { ...v, made_at: t(0.5) } })).v;
  assert.equal(third.pulls.find((l) => l[0] === 4)[3], secs(1));
});

test('S-036 J4: at most as many requests as allowed: the newest pull requests come first, how many are left is said, and the next runs read them', async () => {
  const pulls = Array.from({ length: 400 }, (_, i) => ({ number: 400 - i }));
  const on = Object.fromEntries(pulls.map((p) => [p.number, { nodes: [node('governance', 'success', 400)] }]));
  const one = await read(github({ pulls, on, flows: [] }), { limit: 13 });
  assert.ok(one.asked <= 13);
  assert.deepEqual([one.v.pulls.length + one.v.left, one.v.pulls[0][0]], [400, 400]);
  assert.ok(one.v.left > 0 && one.v.pulls.at(-1)[0] === one.v.left + 1, 'the oldest are left');
  const two = await read(github({ pulls, on, flows: [] }), { before: one.v, limit: 13 });
  assert.ok(two.v.left < one.v.left);
  assert.equal((await read(github({ pulls, on, flows: [] }), { before: two.v, limit: 13 })).v.left, 0);
});

test('S-036 J4: what GitHub refuses, in whole or in part, ends it: no file says less than it seems to', async () => {
  const world = { pulls: [{ number: 1 }], on: { 1: { nodes: [node('governance', 'success', 5)] } } };
  const gh = github(world);
  const with403 = (re) => ({ fetch: async (url, init) => (re.test(`${url} ${init.body || ''}`) ? new Response('{}', { status: 403 }) : gh.fetch(url, init)) });
  for (const re of [/statusCheckRollup/, /pullRequests/, /desk-build/]) await assert.rejects(read(with403(re)), /GitHub answered 403/);
  const part = { fetch: async (url, init) => { const r = await gh.fetch(url, init); return init.body && /statusCheckRollup/.test(init.body) ? new Response(JSON.stringify({ ...await r.json(), errors: [{ type: 'FORBIDDEN', message: 'Resource not accessible by integration' }] })) : r; } };
  await assert.rejects(read(part), /refused part.*FORBIDDEN/);
  let once = 0;
  const shaky = { fetch: async (url, init) => ((once += 1) === 1 ? new Response('', { status: 502 }) : gh.fetch(url, init)) };
  assert.equal((await read(shaky)).v.pulls.length, 1, 'asked once more after a fault of its own');
});

// ---------- the command ----------
const TOOL = fileURLToPath(new URL('../../src/tools/ready-checks.mjs', import.meta.url));
async function command(args, gh, dir) {
  const server = createServer(async (req, res) => { let body = ''; for await (const c of req) body += c; try { const r = await gh.fetch(`http://x${req.url}`, { body: body || undefined }); res.end(await r.text()); } catch { res.statusCode = 404; res.end('{}'); } });
  await new Promise((k) => server.listen(0, '127.0.0.1', k));
  const url = `http://127.0.0.1:${server.address().port}`;
  try {
    return await new Promise((k) => { const c = spawn(process.execPath, [TOOL, ...args], { cwd: dir, env: { PATH: process.env.PATH, GITHUB_TOKEN: 'x', GITHUB_API_URL: url, GITHUB_GRAPHQL_URL: `${url}/graphql` } }); let out = ''; let err = ''; c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { err += d; }); c.on('close', (code) => k({ code, out, err })); });
  } finally { server.close(); }
}
test('S-036 J4: the command makes one file, none for a stopped project, sets aside a file before it that can\'t be used; the count prints codes and numbers alone', async () => {
  const dir = mkdtempSync(join(tmpdir(), 's036-small-'));
  try {
    const gh = () => github({ pulls: [{ number: 1 }], on: { 1: { nodes: [node('governance', 'success', 500)] } }, failed: { 'governance.yml': [run(11, 77)], 'odd.yml': [run(12, 78)] }, flows: ['governance.yml', 'odd.yml'], jobs: { 11: [], 12: [node('x', 'failure', 6)] } });
    const file = (name, words) => { writeFileSync(join(dir, name), words); return join(dir, name); };
    const args = (stop, more = []) => ['--project', SD.repo, '--clone', dir, '--stop', stop, '--now', NOW, '--run', '9', '--out', join(dir, 'out'), ...more];
    const open = file('open.json', '{"stopped":[],"withdrawn":[]}');
    for (const stop of [file('stop.json', JSON.stringify({ stopped: [SD.repo], withdrawn: [] })), join(dir, 'missing.json'), file('bad.json', '{')]) {
      const r = await command(args(stop), gh(), dir);
      assert.deepEqual([r.code, readdirSync(dir).includes('out')], [0, false], r.err);
      assert.match(r.err, /Nothing was made/);
    }
    const r = await command(args(open, ['--before', file('before.gz', 'not a file'), '--also', 'odd.yml']), gh(), dir);
    assert.equal(r.code, 0, r.err);
    assert.match(r.err, /can't be used/);
    assert.deepEqual(readdirSync(join(dir, 'out')), [smallFile(READY_VERSION, '9')]);
    const v = JSON.parse(gunzipSync(readFileSync(join(dir, 'out', smallFile(READY_VERSION, '9')))));
    assert.deepEqual([judgeSmall(v, { project: SD.repo, version: READY_VERSION, run: '9' }).ok, v.main.map((x) => [x.flow, x.word])], [true, [['odd', 'failed'], ['governance', 'unsaid']]]);
    const c = await command(['count', '--project', SD.repo, '--now', NOW, '--also', 'odd.yml'], gh(), dir);
    assert.equal(c.code, 0, c.err);
    const said = JSON.parse(c.out);
    assert.deepEqual(said.counts, { pulls: { passed: 1 }, main: { failed: 1, unsaid: 1 }, deploys: {}, left: 0 });
    assert.ok(said.requests <= 40 && said.kinds['checks: 200'] === 1);
    assert.doesNotMatch(c.out, /odd|governance|aaaa|bbbb|shumpmaster/, 'a name or a commit');
    const no = await command(['count', '--project', SD.repo, '--now', NOW], { fetch: async () => { throw new Error('refused'); } }, dir);
    assert.equal(no.code, 1);
    assert.deepEqual(JSON.parse(no.out).kinds, { 'workflows: 404': 1 });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('S-036 J4: a file of another project, version or run, or of another form, is refused', () => {
  const good = { project: SD.repo, version: 2, run: '9', made_at: NOW, part: 'checks', pulls: [[1, 'a'.repeat(12), 'passed', 0, 5]], main: [], deploys: [], left: 0 };
  const ok = (v) => judgeSmall(v, { project: SD.repo, version: 2, run: '9' }).ok;
  assert.equal(ok(good), true);
  for (const bad of [{ project: 'x/y' }, { version: 3 }, { run: '8' }, { run: 9 }, { part: 'list' }, { made_at: 'now' }, { pulls: null }, { left: undefined }, { pulls: [[1, 'a', 'passed']] }, { pulls: [[1, 'a'.repeat(12), 'constructor']] }, { main: [{}] }, { deploys: [{ run: '1' }] }]) assert.equal(ok({ ...good, ...bad }), false, JSON.stringify(bad));
  assert.equal(ok(null), false);
});

// ---------- the server ----------
test('S-036 J4: the server is asked for a small file by project and version, with the run held; it sends the newest the job put up', () => {
  const ask = (q) => readyAsked(`https://desk.example/api/ready?project=${SD.repo}&version=2&part=checks${q}`, CONFIG);
  assert.equal(ask('&run=91001').run, '91001');
  assert.equal(ask('').run, null);
  for (const q of ['&run=0', '&run=x', '&run=', `&run=${'9'.repeat(21)}`, `&commit=${sha(1)}`, '&packed=1', `&refused=${sha(1)}`, '&run=1&packed=1']) assert.ok(ask(q).error, q);
  assert.ok(readyAsked(`https://desk.example/api/ready?project=${SD.repo}&version=2&part=list&run=1`, CONFIG).error);
  const asset = (id, runId, at, over = {}) => ({ id, name: smallFile(2, runId), state: 'uploaded', uploader: { login: 'github-actions[bot]', type: 'Bot' }, digest: `sha256:${'9'.repeat(64)}`, created_at: at, ...over });
  const old = asset(1, '91001', t(3));
  const now = asset(2, '91002', t(2));
  const pick = (l) => { const p = pickReady(l, ask('')); return p.refusal || p.named.run; };
  assert.equal(pick([now, old]), '91002');
  assert.equal(pick([old, { ...now, uploader: { login: 'someone', type: 'User' } }]), '91001');
  assert.equal(pick([old, { ...now, digest: null }]), '91001');
  assert.equal(pick([old, { ...now, name: smallFile(3, '91002') }]), '91001');
  assert.equal(pick([]), 'no-checks');
});
