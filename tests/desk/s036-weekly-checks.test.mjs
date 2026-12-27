// Spec S-036 J4: the weekly comparison reads the small file of checks and deploys again from GitHub, by REST and GET alone
// (src/tools/ready-weekly-checks.mjs). A stand-in for GitHub's answers; made-up records; no network.
// join-test: S-036/J4
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { compareSmall } from '../../src/tools/ready-weekly-checks.mjs';
import { NotDone, reader } from '../../src/tools/ready-weekly.mjs';
import { SD } from './helpers.mjs';

const WORKFLOW = '.github/workflows/desk-ready-list.yml';
const MADE = '2026-12-20T12:00:00Z';
const s = (t) => Date.parse(t) / 1000;
const T = (day, hour = 9) => `2026-12-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00:00Z`;
const sha = (n) => String(n).repeat(40).slice(0, 40);
const job = (id, name, conclusion, ended, steps = []) => ({ id, name, status: conclusion ? 'completed' : 'in_progress', conclusion, started_at: T(10), completed_at: ended, app: { slug: 'github-actions' }, steps });
const gate = (id) => job(id, 'governance', 'failure', T(18), [{ name: 'Governance checks', conclusion: 'failure' }]);
const run = (id, head, conclusion, over = {}) => ({ id, head_sha: head, head_branch: 'main', head_repository: { full_name: SD.repo }, event: 'push', status: 'completed', conclusion, updated_at: T(17), check_suite_node_id: 'x', ...over });

function world() {
  const w = {
    pulls: [[5, 'open', T(19)], [4, 'closed', T(17)], [3, 'closed', T(12)], [2, 'closed', T(11)]].map(([number, state, created_at]) => ({ number, state, created_at, head: { sha: sha(number) } })),
    checks: { [sha(5)]: [job(50, 'tests', null, null)], [sha(4)]: [gate(40), job(41, 'tests', 'success', T(18))], [sha(3)]: [job(30, 'tests', 'success', T(12))], [sha(2)]: [] },
    statuses: { [sha(4)]: [{ context: 'owner-verdict', description: 'Owner verdict needed', created_at: T(18) }] },
    runs: { 'governance.yml': [run(70, sha(7), 'failure')], 'desk-deploy.yml': [run(80, sha(8), 'success'), run(81, sha(9), null, { status: 'waiting' })], 'own.yml': [] },
    jobs: { 70: [job(700, 'tests', 'failure', T(17))] },
    approvals: { 80: [{ state: 'approved', user: { login: 'shumpmaster' } }] },
    deployments: [{ id: 1, sha: sha(8), environment: 'production', created_at: T(16) }],
    said: { 1: [['success', T(17)], ['in_progress', T(16, 12)], ['waiting', T(16, 10)]].map(([state, created_at]) => ({ state, created_at, log_url: `https://github.com/${SD.repo}/actions/runs/80/job/1` })) },
    asked: [], left: 4000,
  };
  w.file = { project: SD.repo, version: 2, run: '9', made_at: MADE, part: 'checks', left: 0,
    pulls: [[4, sha(4).slice(0, 12), 'verdict', 0, s(T(18))], [3, sha(3).slice(0, 12), 'passed', s(T(19)), s(T(12))], [2, sha(2).slice(0, 12), 'none']],
    main: [{ run: '70', commit: sha(7).slice(0, 12), flow: 'governance', word: 'failed', ended: s(T(17)) }],
    deploys: [{ run: '80', commit: sha(8).slice(0, 12), env: 'production', word: 'passed', at: s(T(16)), by: 'shumpmaster', approved: s(T(16, 12)), ended: s(T(17)) }] };
  w.asset = {};
  const get = (path) => {
    w.asked.push(path);
    const ok = (v) => ({ status: 200, headers: { 'x-ratelimit-remaining': String(w.left) }, body: Buffer.isBuffer(v) ? v : Buffer.from(JSON.stringify(v)) });
    const [p, q] = path.split('?');
    const at = p.replace(`repos/${SD.repo}/`, '');
    const m = (re) => re.exec(at);
    let x;
    if (m(/^releases\/assets\/1$/)) return ok(w.bytes);
    if (at === `contents/${WORKFLOW}`) return ok(Buffer.from('run: node src/tools/ready-checks.mjs --also own.yml\n'));
    if (at === 'actions/workflows') return ok({ workflows: Object.keys(w.runs).map((f) => ({ path: `.github/workflows/${f}` })) });
    if ((x = m(/^actions\/workflows\/([\w.-]+)\/runs$/))) { const status = new URLSearchParams(q).get('status'); return ok({ workflow_runs: w.runs[x[1]].filter((r) => !status || r.conclusion === status) }); }
    if ((x = m(/^actions\/runs\/(\d+)\/jobs$/))) return ok({ jobs: w.jobs[x[1]] });
    if ((x = m(/^actions\/runs\/(\d+)\/approvals$/))) return ok(w.approvals[x[1]] || []);
    if ((x = m(/^actions\/runs\/(\d+)$/))) return ok({ updated_at: w.again || T(17) });
    if ((x = m(/^actions\/jobs\/(\d+)$/))) return ok(Object.values(w.checks).flat().find((c) => String(c.id) === x[1]));
    if (at === 'pulls') return ok(w.pulls);
    if ((x = m(/^commits\/(\w+)\/check-runs$/))) return ok({ check_runs: w.checks[x[1]].map(({ steps, ...c }) => c) });
    if ((x = m(/^commits\/(\w+)\/statuses$/))) return ok(w.statuses[x[1]] || []);
    if (at === 'deployments') return ok(w.deployments.filter((d) => d.environment === new URLSearchParams(q).get('environment')));
    if ((x = m(/^deployments\/(\d+)\/statuses$/))) return ok(w.said[x[1]]);
    throw new Error(`it asks for ${path}`);
  };
  w.check = async (none = false) => {
    w.bytes = w.raw || gzipSync(JSON.stringify(w.file));
    const asset = { id: 1, name: '2-checks-9.json.gz', label: `9 ${MADE}`, state: 'uploaded', uploader: { login: 'github-actions[bot]' }, digest: `sha256:${createHash('sha256').update(w.bytes).digest('hex')}`, ...w.asset };
    const read = reader(get);
    read.json('repos/x/actions/workflows'.replace('repos/x/', `repos/${SD.repo}/`), 'the limit'); // the sets were read before it
    return compareSmall({ project: SD, assets: none ? [] : [{ ...asset, id: 2, name: '2-checks-8.json.gz' }, asset], read, NotDone, workflow: WORKFLOW });
  };
  return w;
}

test('S-036 J4: a true file is the same read again: the newest alone, every line of it, by GET; none on the release is said as none', async () => {
  const w = world();
  assert.deepEqual(await w.check(), { run: '9', made_at: MADE, faults: [], changed: 0, left: 0, lines: 5 });
  assert.equal(await w.check(true), null);
});

test('S-036 J4: a wrong word, a line too many or too few, a check of main and a deploy told wrongly are each a difference', async () => {
  const plants = {
    "pull request #3's checks: it says \"failed on 333333333333\", GitHub \"passed on 333333333333\"": (w) => { w.file.pulls[1][2] = 'failed'; },
    "pull request #2's checks: it says nothing": (w) => { w.file.pulls.pop(); },
    'it has a line for #9': (w) => { w.file.pulls.push([9, sha(9).slice(0, 12), 'passed']); },
    'run 70 is on GitHub and not in it': (w) => { w.file.main = []; },
    'run 71 is in it and not on GitHub': (w) => { w.file.main.push({ ...w.file.main[0], run: '71' }); },
    'by is "someone" in it and "shumpmaster" on GitHub': (w) => { w.file.deploys[0].by = 'someone'; },
    'run or time is not its label': (w) => { w.asset = { label: `8 ${MADE}` }; },
    'put up by the job': (w) => { w.asset = { uploader: { login: 'someone' } }; },
    "can't be used": (w) => { w.file.version = 1; },
  };
  for (const [what, plant] of Object.entries(plants)) {
    const w = world();
    plant(w);
    const { faults } = await w.check();
    assert.equal(faults.length, 1, `${what}: ${faults.join(' | ')}`);
    assert.ok(faults[0].includes(what), faults[0]);
  }
});

test('S-036 J4: what GitHub shows done since the file was made is counted and is no difference; what the file says it left out is none either', async () => {
  const w = world();
  w.checks[sha(3)] = [job(31, 'tests', 'failure', T(21))];
  w.pulls.unshift({ number: 6, state: 'open', created_at: T(21), head: { sha: sha(6) } });
  w.checks[sha(6)] = [job(60, 'tests', 'success', T(21))];
  w.runs['governance.yml'] = [];
  w.again = T(21);
  const r = await w.check();
  assert.deepEqual([r.faults, r.changed], [[], 3]);
  const v = world();
  v.file.pulls.pop();
  v.file.left = 1;
  assert.deepEqual((await v.check()).faults, []);
});

test('S-036 J4: with too few calls left, or a file that did not come whole, the check is not done, and never a pass', async () => {
  const w = world();
  w.left = 150;
  await assert.rejects(w.check(), (e) => e instanceof NotDone && /calls/.test(e.message));
  const v = world();
  v.asset = { digest: 'sha256:0' };
  await assert.rejects(v.check(), (e) => e instanceof NotDone && /did not come whole/.test(e.message));
});
