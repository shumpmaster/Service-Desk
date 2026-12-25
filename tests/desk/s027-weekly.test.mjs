// The weekly comparison (spec S-027, AC9; specs/_S-027-weekly-comparison.md points 1 to 6; L-0142): src/tools/ready-weekly.mjs
// over the fixed records, a stand-in for GitHub (its answers, and a repository to fetch from), and the desk's code in a
// repository of its own. No network.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gunzipSync, gzipSync } from 'node:zlib';
import { READY_TAG } from '../../src/lib/ready.js';
import { WORKFLOW, clean, differences, ghGet, headsAt, main, pullsFor } from '../../src/tools/ready-weekly.mjs';
import { fixedPulls, makeRepo } from './ready-records.mjs';
import { POOM, SD } from './helpers.mjs';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '../../src');
const root = mkdtempSync(join(tmpdir(), 'weekly-'));
after(() => rmSync(root, { recursive: true, force: true }));
const sh = (dir, args, input) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@agents.invalid', ...args], { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] }).trim();

// ---------- the desk's code: as it is, then the same with another version's number ----------
const DESK = join(root, 'desk', SD.repo);
mkdirSync(DESK, { recursive: true });
sh(DESK, ['init', '-q', '-b', 'main']);
cpSync(SRC, join(DESK, 'src'), { recursive: true, filter: (f) => !f.includes('node_modules') });
const commitDesk = (m) => { sh(DESK, ['add', '-A', '-f']); sh(DESK, ['commit', '-q', '-m', m]); return sh(DESK, ['rev-parse', 'HEAD']); };
const V1 = commitDesk('one');
/** The desk's code with one place in a file reading otherwise, as a commit of its own. */
const variant = (m, edits) => {
  const was = edits.map(([f]) => [f, readFileSync(join(DESK, f), 'utf8')]);
  for (const [f, from, to] of edits) { const s = readFileSync(join(DESK, f), 'utf8'); assert.ok(s.includes(from), `${f}: ${from}`); writeFileSync(join(DESK, f), s.replace(from, to)); }
  const sha = commitDesk(m);
  for (const [f, s] of was) writeFileSync(join(DESK, f), s);
  return sha;
};
// S-032: these take the fixed records' small list for one that needs a head, but the last, which gives no list one, as a job not moved yet
const NEEDS = ['src/tools/ready-list.mjs', 'const HEAD_FROM = 150_000;', 'const HEAD_FROM = 1;'];
const HEADS = {
  good: variant('a head for every list', [NEEDS]),
  fails: variant('no head can be made', [NEEDS, ['src/lib/ready-head.js', 'export function headOf(list, sizeOf = null) {', 'export function headOf(list, sizeOf = null) {\n  throw new Error(\'a planted fault\');']]),
  differs: variant('no head can be proved', [NEEDS, ['src/tools/ready-proof.mjs', 'export function headDiffers(list, head) {', 'export function headDiffers(list, head) {\n  return \'a planted difference\';']]),
  large: variant('every head is too large', [NEEDS, ['src/lib/ready-head.js', 'const HEAD_MOST = 200_000;', 'const HEAD_MOST = 1;']]),
  old: variant('no list has a head', [['src/tools/ready-list.mjs', 'const HEAD_FROM = 150_000;', 'const HEAD_FROM = Infinity;']]),
};
for (const f of ['src/lib/ready.js', 'src/public/lib/ready.js']) {
  const s = readFileSync(join(DESK, f), 'utf8');
  assert.match(s, /export const READY_VERSION = 1;/);
  writeFileSync(join(DESK, f), s.replace('export const READY_VERSION = 1;', 'export const READY_VERSION = 2;'));
}
const V2 = commitDesk('two');
writeFileSync(join(DESK, 'src/tools/ready-list.mjs'), 'process.exit(1);\n'); // the code as it stands now makes nothing at all
commitDesk('three');
sh(DESK, ['remote', 'add', 'origin', DESK]);

// ---------- the project, and GitHub ----------
const yml = (pin) => `env:\n      DESK_COMMIT: "${pin}"\n`;
const MADE = '2026-10-06T12:00:00Z';
const UP = '2026-10-06T12:01:00Z';
let n = 0;
/** GitHub as it stands at first: main, two build branches, one pull request merged and one open, no set. */
function world(project = SD) {
  const dir = join(root, `w${n += 1}`);
  mkdirSync(dir);
  const git = makeRepo(dir, [{ on: 'main', by: 'orchestrator', at: '2026-10-06T11:00:00Z', message: 'The job', files: { [WORKFLOW]: yml(V1) } },
    { on: 'build/gone', from: 'main', by: 'builder', at: '2026-10-06T11:10:00Z', message: 'A branch to be deleted', files: { 'src/gone.js': '1;\n' } }]);
  const hub = join(root, `hub${n}`, project.repo); // its address ends as GitHub's does
  execFileSync('git', ['clone', '-q', '--bare', dir, hub], { stdio: 'pipe' });
  sh(hub, ['config', 'uploadpack.allowAnySHA1InWant', 'true']);
  const clone = join(root, `clone${n}`);
  execFileSync('git', ['clone', '-q', '-b', 'main', hub, clone], { stdio: 'pipe' });
  const given = fixedPulls(project, git);
  const nodes = JSON.parse(fixedPulls(SD, git).pages[0]).data.repository.pullRequests.nodes;
  const repos = { full_name: project.repo, default_branch: 'main' };
  const pulls = nodes.map((p) => ({ number: p.number, title: p.title, body: p.body, state: p.state === 'OPEN' ? 'open' : 'closed', created_at: p.createdAt, updated_at: p.closedAt || p.createdAt, merged_at: p.mergedAt, closed_at: p.closedAt,
    merge_commit_sha: p.mergeCommit ? p.mergeCommit.oid : 'e'.repeat(40), head: { ref: p.headRefName, sha: sh(dir, ['rev-parse', p.headRefName]), repo: repos }, base: { ref: 'main', repo: repos } }));
  // what the job read holds the checks and changed files too, which GitHub's REST list does not
  given.pages = given.pages.map((x) => { const v = JSON.parse(x); for (const p of v.data.repository.pullRequests.nodes) p.commits = { nodes: [{ commit: { statusCheckRollup: { state: 'SUCCESS' } } }] }; return JSON.stringify(v); });
  const w = { project, dir, git, hub, clone, given, pulls, assets: [], files: new Map(), runs: {}, pushes: [], asked: [], over: null, jobs: [{ status: 'completed', updated_at: UP }] };
  w.push = (name, sha, at) => {
    let before = '0'.repeat(40);
    try { before = sh(hub, ['rev-parse', '--verify', '-q', `refs/heads/${name}`]); } catch { /* a new branch */ }
    if (sha) { sh(dir, ['push', '-q', '-f', hub, `${sha}:refs/heads/${name}`]); } else sh(hub, ['update-ref', '-d', `refs/heads/${name}`]);
    w.pushes.unshift({ ref: `refs/heads/${name}`, before, after: sha || '0'.repeat(40), timestamp: at });
  };
  w.commit = (branch, message, files = { [`f${n += 1}.txt`]: 'x\n' }, at = '2026-10-06T11:59:00Z') => {
    git(['checkout', '-q', branch]);
    for (const [f, body] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), body); }
    git(['add', '-A']);
    git(['commit', '-q', '-m', message], { GIT_AUTHOR_NAME: 'builder', GIT_AUTHOR_EMAIL: 'b@agents.invalid', GIT_AUTHOR_DATE: at, GIT_COMMITTER_NAME: 'builder', GIT_COMMITTER_EMAIL: 'b@agents.invalid', GIT_COMMITTER_DATE: at });
    return git(['rev-parse', 'HEAD']).trim();
  };
  w.get = (path) => {
    w.asked.push(path);
    const o = w.over && w.over(path);
    if (o) return { headers: {}, body: Buffer.from('{}'), ...o };
    const ok = (v) => ({ status: 200, headers: {}, body: Buffer.isBuffer(v) ? v : Buffer.from(JSON.stringify(v)) });
    const [p, q] = path.split('?');
    const s = new URLSearchParams(q);
    const at = p.replace(`repos/${project.repo}/`, '');
    if (p === 'rate_limit') return ok({ resources: { core: { remaining: 4000 } } });
    if (at === `releases/tags/${READY_TAG}`) return ok({ assets: w.assets });
    if (at.startsWith('releases/assets/')) return ok(w.files.get(Number(at.split('/').pop())));
    if (at === `actions/workflows/${WORKFLOW.split('/').pop()}/runs`) return ok({ workflow_runs: w.jobs });
    if (at.startsWith('actions/runs/')) return ok(w.runs[at.split('/').pop()]);
    if (at === 'activity') return ok(w.pushes);
    if (at === 'pulls') {
      const by = s.get('sort') === 'updated' ? 'updated_at' : 'created_at';
      return ok(w.pulls.filter((x) => s.get('state') === 'all' || x.state === 'open').sort((a, b) => (a[by] < b[by] ? 1 : -1)));
    }
    throw new Error(`the check asks for ${path}`);
  };
  return w;
}
const deskAt = new Map();
const codeOf = (pin) => {
  if (!deskAt.has(pin)) { const d = join(root, `code-${pin}`); mkdirSync(d); execFileSync('tar', ['-x', '-C', d], { input: execFileSync('git', ['-C', DESK, 'archive', pin, 'src'], { maxBuffer: 1 << 28 }) }); deskAt.set(pin, d); }
  return deskAt.get(pin);
};
/** The job runs: a set of the branches in `w.dir`'s copy of GitHub as they stand, put up on the release. `spoil(part, value)` plants a fault; `packed(text)` gives its packed records, else it has none. */
function job(w, { pin = V1, version = 1, run = '7', made = MADE, up = UP, spoil = null, packed = null, pulls = w.given } = {}) {
  const dir = join(root, `job${n += 1}`);
  execFileSync('git', ['clone', '-q', '-b', 'main', w.hub, dir], { stdio: 'pipe' });
  const head = sh(dir, ['rev-parse', 'HEAD']);
  const pullsAt = join(dir, 'pulls.json');
  const stop = join(dir, 'stop.json');
  writeFileSync(pullsAt, JSON.stringify(pulls));
  writeFileSync(stop, '{ "stopped": [], "withdrawn": [] }');
  execFileSync(process.execPath, [join(codeOf(pin), 'src/tools/ready-list.mjs'), '--project', w.project.repo, '--clone', dir, '--commit', head, '--pulls', pullsAt, '--stop', stop, '--now', made, '--run', run, '--out', join(dir, 'set')], { stdio: 'pipe' });
  for (const part of ['reads', ...(packed ? ['packed'] : []), 'list']) {
    const name = `${version}-${head}-${part === 'packed' ? 'reads.json.br' : `${part}.json.gz`}`;
    let bytes = part === 'packed' ? packed(gunzipSync(w.files.get(n))) : readFileSync(join(dir, 'set', name));
    if (spoil && part !== 'packed') { const v = JSON.parse(gunzipSync(bytes)); spoil(part, v); bytes = gzipSync(JSON.stringify(v)); }
    const id = n += 1;
    w.files.set(id, bytes);
    w.assets.push({ id, name, label: `${run} ${made}`, state: 'uploaded', created_at: up, uploader: { login: 'github-actions[bot]' }, digest: `sha256:${createHash('sha256').update(bytes).digest('hex')}` });
  }
  w.runs[run] = { path: WORKFLOW, head_branch: 'main', head_sha: head, created_at: new Date(Date.parse(made) - 5e3).toISOString(), updated_at: new Date(Date.parse(up) + 5e3).toISOString() };
  return head;
}
async function check(w, over = {}) {
  const lines = [];
  const code = await main(['--project', w.project.repo, '--clone', over.clone || w.clone, '--desk', over.desk || DESK, ...(over.report ? ['--report', over.report] : [])], { get: w.get, log: (x) => lines.push(x) });
  return { code, said: lines.join('\n') };
}
const event = (v, kind) => v.built.value.events.find((e) => e.kind === kind);

test('AC9, points 1 to 3: a true set is the same made again, though main, its branches and its pull requests have moved since', async () => {
  for (const project of [SD, POOM]) {
    const w = world(project);
    job(w);
    const later = '2026-10-07T09:00:00Z';
    w.push('build/bell', w.commit('build/bell', 'More of the bell'), later); // moved (and of a pull request: below, its words are as they were)
    w.push('build/gone', null, later);
    w.push('build/new', w.commit('build/times', 'A branch made since'), later);
    w.push('main', w.commit('main', 'Main goes on'), later);
    w.pulls.push({ ...w.pulls[0], number: 3, title: 'Opened since', created_at: later, updated_at: later, head: { ...w.pulls[0].head, ref: 'build/new' } });
    const r = await check(w);
    assert.equal(r.code, 0, r.said);
    assert.match(r.said, /PASSED/);
    // the comparison as it was, from today's branches, reads that same true set as different
    const now = join(root, `now${n += 1}`);
    execFileSync('git', ['clone', '-q', w.hub, now], { stdio: 'pipe' });
    const set = join(now, 'set'); mkdirSync(set);
    for (const a of w.assets) writeFileSync(join(set, a.name), w.files.get(a.id));
    writeFileSync(join(now, 'p.json'), JSON.stringify(w.given));
    const old = spawnSync(process.execPath, [join(codeOf(V1), 'src/tools/ready-list.mjs'), '--project', project.repo, '--clone', now, '--commit', /1-(\w+)-/.exec(w.assets[0].name)[1], '--pulls', join(now, 'p.json'), '--now', MADE, '--run', '7', '--against', set]);
    assert.equal(old.status, 1, `${project.name}: ${old.stdout}`);
  }
});

test('AC9, points 2 and 3: a branch that moved and a pull request opened while the job ran: either answer is taken', async () => {
  for (const late of [false, true]) {
    const w = world();
    const during = '2026-10-06T12:00:20Z';
    const opened = { ...w.pulls[0], number: 3, title: 'Opened as the job ran', created_at: during, updated_at: during, head: { ...w.pulls[0].head, ref: 'build/gone' } };
    const move = () => w.push('build/gone', w.commit('build/gone', 'Moved as the job ran'), during);
    if (late) move();
    const given = structuredClone(w.given);
    if (late) {
      given.open = [JSON.stringify([opened, ...JSON.parse(given.open[0])])];
      const v = JSON.parse(given.pages[0]);
      v.data.repository.pullRequests.nodes.unshift({ ...v.data.repository.pullRequests.nodes[0], number: 3, title: opened.title, createdAt: during, headRefName: 'build/gone' });
      given.pages = [JSON.stringify(v)];
    }
    job(w, { pulls: given });
    if (!late) move();
    w.pulls.push(opened);
    const r = await check(w);
    assert.equal(r.code, 0, `${late}: ${r.said}`);
    assert.match(r.said, /build\/gone moved while the job ran; the set holds one of its heads/);
  }
});

test('AC9, point 5: whatever is wrong in a set is a difference: a row, a writer, a branch\'s head, an old ledger line, the order of two rows, a row gone', async () => {
  const plants = {
    'a row': (part, v) => { if (part === 'list') event(v, 'commit').title = 'Other words'; },
    'a writer': (part, v) => { if (part === 'reads') v.keep.commits[1].commit.author.name = 'someone'; },
    'a branch\'s head': (part, v) => { if (part === 'reads') v.keep.branches.list.find((b) => b.name === 'build/gone').commit.sha = v.commit; },
    'an old ledger line': (part, v) => { if (part === 'reads') v.keep.ledgerTexts.lines[2] += ' x'; },
    'the order': (part, v) => { if (part === 'list') { const e = v.built.value.events; [e[0], e[1]] = [e[1], e[0]]; } },
    'a row gone': (part, v) => { if (part === 'list') v.built.value.events.splice(2, 1); },
  };
  for (const [what, spoil] of Object.entries(plants)) {
    const w = world();
    job(w, { spoil });
    const r = await check(w);
    assert.equal(r.code, 1, `${what}: ${r.said}`);
    assert.match(r.said, /DIFFERENT: (list|reads) > /, what);
    assert.match(r.said, /withdraw every set made since the last clean check/);
    assert.doesNotMatch(r.said, /PASSED|CHECK \(/, what);
  }
});

test('AC9, point 4: a pull request changed since is not guessed at: each difference that rests on it is listed with the time and what to look at, and a fault beside it is still one', async () => {
  const changes = {
    'merged since': [(p, at) => Object.assign(p, { state: 'closed', merged_at: at, closed_at: at }), /#2 \S+\/pull\/2: merged at 2026-10-07T09:00:00Z/],
    'closed since': [(p, at) => Object.assign(p, { state: 'closed', closed_at: at }), /#2 \S+\/pull\/2: closed at 2026-10-07T09:00:00Z/],
    'its words since': [(p) => Object.assign(p, { title: 'A louder bell' }), /#2 \S+\/pull\/2: .*last changed in any way at 2026-10-07T09:00:00Z; .*look at "edited"/],
  };
  for (const [what, [change, told]] of Object.entries(changes)) for (const fault of [false, true]) {
    const w = world();
    job(w, { spoil: fault ? (part, v) => { if (part === 'reads') v.keep.commits[1].commit.author.name = 'someone'; } : null });
    const at = '2026-10-07T09:00:00Z';
    change(w.pulls.find((p) => p.number === 2), at);
    w.pulls.find((p) => p.number === 2).updated_at = at;
    w.push('build/bell', w.commit('build/bell', 'Before the change'), '2026-10-07T08:00:00Z');
    w.push('build/bell', w.commit('build/bell', 'After it'), '2026-10-08T08:00:00Z');
    const r = await check(w);
    assert.match(r.said, /its branch moved at 2026-10-07T08:00:00Z/, what);
    assert.equal(/its branch moved at 2026-10-08/.test(r.said), what === 'its words since', 'a branch used again after its pull request closed is no change of it');
    assert.equal(r.code, fault ? 1 : 3, `${what}: ${r.said}`);
    assert.match(r.said, told, what);
    assert.match(r.said, /CHECK \(#2\): list > built > value > events > \S+\/pull request\/2/, what);
    assert.equal(/ {2}DIFFERENT: reads > keep > commits > /.test(r.said), fault, what);
    assert.doesNotMatch(r.said, /PASSED:/);
  }
});

test('AC9, point 4: a pull request only commented on since changes nothing in the set, so there is nothing to check', async () => {
  const w = world();
  job(w);
  w.pulls.find((p) => p.number === 2).updated_at = '2026-10-07T09:00:00Z';
  assert.equal((await check(w)).code, 0);
});

test('AC9, point 6: each set is made again by the desk\'s code its own run used, sets of two versions among them', async () => {
  const w = world();
  job(w);
  w.push('main', w.commit('main', 'The job, at newer code', { [WORKFLOW]: yml(V2) }, '2026-10-06T13:00:00Z'), '2026-10-06T13:00:00Z');
  job(w, { pin: V2, version: 2, run: '8', made: '2026-10-06T13:01:00Z', up: '2026-10-06T13:02:00Z' });
  const r = await check(w);
  assert.equal(r.code, 0, r.said);
  assert.match(r.said, /2 sets compared/);
});

test('AC9, point 5: what GitHub no longer has, or does not bear out, is a difference: a branch\'s commit, main\'s head, the run, the uploader, a part, a label', async () => {
  const w = world();
  const lost = w.commit('build/gone', 'Soon lost');
  w.push('build/gone', lost, '2026-10-06T11:59:30Z');
  job(w);
  w.push('build/gone', null, '2026-10-07T09:00:00Z');
  sh(w.hub, ['reflog', 'expire', '--expire=now', '--all']);
  sh(w.hub, ['prune', '--expire=now']);
  // a hub that no longer holds it: made afresh from what its branches reach
  const fresh = join(root, `fresh${n += 1}`, SD.repo);
  execFileSync('git', ['clone', '-q', '--mirror', `file://${w.hub}`, fresh], { stdio: 'pipe' });
  sh(fresh, ['config', 'uploadpack.allowAnySHA1InWant', 'true']);
  const clone = join(root, `clone${n += 1}`);
  execFileSync('git', ['clone', '-q', `file://${fresh}`, clone], { stdio: 'pipe' });
  const r = await check(w, { clone });
  assert.equal(r.code, 1, r.said);
  assert.match(r.said, new RegExp(`GitHub no longer has build/gone's commit ${lost}`));
  const wrongs = {
    'GitHub does not record its commit as main\'s head': (x, head) => { x.pushes.unshift({ ref: 'refs/heads/main', before: 'a'.repeat(40), after: head, timestamp: '2026-10-08T00:00:00Z' }); },
    'its run is not the job\'s': (x) => { x.runs[7].path = '.github/workflows/other.yml'; },
    'its time is not within its run\'s': (x) => { x.runs[7].updated_at = '2026-10-06T11:00:00Z'; },
    'put up by the job': (x) => { x.assets[0].uploader = { login: 'someone' }; },
    'part is not on the release': (x) => { x.assets.pop(); },
    'is not its label\'s': (x) => { x.assets[1].label = `9 ${MADE}`; },
  };
  for (const [said, wrong] of Object.entries(wrongs)) {
    const x = world();
    wrong(x, job(x));
    const got = await check(x);
    assert.equal(got.code, 1, `${said}: ${got.said}`);
    assert.ok(got.said.includes(said), got.said);
  }
});

test('AC9: a check that can\'t be done or finished says so, never that it passed, and prints no token', async () => {
  const limited = { status: 403, headers: { 'x-ratelimit-remaining': '0' } };
  const stops = {
    'too near its limit': [(p) => (p === 'rate_limit' ? { status: 200, body: Buffer.from('{"resources":{"core":{"remaining":20}}}') } : null), /limit is too near: 20 calls/],
    'its limit unknown': [(p) => (p === 'rate_limit' ? { status: 200 } : null), /limit is too near/],
    'limited on the way': [(p) => (p.includes('/activity') ? limited : null), /hourly limit is reached/],
    'limited at the pull requests': [(p) => (p.includes('/pulls') ? { status: 429 } : null), /hourly limit is reached/],
    'the sign-in refused': [() => ({ status: 401 }), /refused the sign-in/],
    'no release': [(p) => (p.includes('/tags/') ? { status: 404 } : null), /answered 404/],
    'no set': [(p) => (p.includes('/tags/') ? { status: 200, body: Buffer.from('{"assets":[]}') } : null), /no set on the release/],
    'a file cut short': [(p) => (p.includes('/assets/') ? { status: 200, body: Buffer.from('x') } : null), /did not come whole/],
    'an answer of another form': [(p) => (p.includes('/activity') ? { status: 200 } : null), /is not a list/],
  };
  const w = world();
  job(w);
  for (const [what, [over, said]] of Object.entries(stops)) {
    w.over = over;
    const r = await check(w);
    assert.equal(r.code, 2, `${what}: ${r.said}`);
    assert.match(r.said, /NOT DONE/, what);
    assert.match(r.said, said, what);
    assert.doesNotMatch(r.said, /PASSED/, what);
  }
  w.over = null;
  const gone = join(root, `nowhere${n += 1}`);
  execFileSync('git', ['clone', '-q', w.hub, gone], { stdio: 'pipe' });
  sh(gone, ['remote', 'set-url', 'origin', `file://x:ghp_secretsecret@/nowhere/${SD.repo}`]);
  const r = await check(w, { clone: gone });
  assert.equal(r.code, 2, r.said);
  assert.match(r.said, /could not fetch/);
  assert.doesNotMatch(r.said, /ghp_|PASSED/);
  assert.equal(clean('fatal: https://u:ghs_abc@github.com/x failed for ghp_123 Authorization: Bearer'), 'fatal: https://github.com/x failed for (a token) Authorization (left out)');
});

test('AC9: GitHub is read through gh alone, by GET alone, and gh\'s own failures are no pass', () => {
  const bin = join(root, `bin${n += 1}`);
  mkdirSync(bin);
  const gh = (body) => { writeFileSync(join(bin, 'gh'), `#!/bin/sh\nprintf '%s\\n' "$@" > ${bin}/args\n${body}\n`); chmodSync(join(bin, 'gh'), 0o755); };
  const path = process.env.PATH;
  process.env.PATH = `${bin}:${path}`;
  try {
    gh('printf \'HTTP/2.0 200 OK\\r\\nX-Ratelimit-Remaining: 12\\r\\n\\r\\n\\001\\n\\n\\002\'');
    const r = ghGet('repos/x/y');
    assert.deepEqual([r.status, r.headers['x-ratelimit-remaining'], [...r.body]], [200, '12', [1, 10, 10, 2]]);
    assert.deepEqual(readFileSync(join(bin, 'args'), 'utf8').split('\n').slice(0, 3), ['api', '--method', 'GET']);
    gh('printf \'HTTP/2.0 403 Forbidden\\r\\n\\r\\n{}\'; exit 1');
    assert.equal(ghGet('x').status, 403);
    gh('echo "To get started with GitHub CLI, run gh auth login" >&2; exit 4');
    assert.throws(() => ghGet('x'), /not signed in/);
    process.env.PATH = join(root, 'empty');
    assert.throws(() => ghGet('x'), /gh is not installed/);
  } finally { process.env.PATH = path; }
  const code = readFileSync(join(SRC, 'tools/ready-weekly.mjs'), 'utf8');
  assert.doesNotMatch(code, /\bfetch\(|'(?:POST|PUT|PATCH|DELETE)'|'push'/);
});

test('the parts: the heads at a moment, older pull requests in the place of newer ones, and every difference by its name', () => {
  const [a, b, c] = ['a', 'b', 'c'].map((x) => x.repeat(40));
  const none = '0'.repeat(40);
  const p = (ref, before, after, s) => ({ ref: `refs/heads/${ref}`, before, after, timestamp: `2026-10-06T12:00:${s}Z` });
  const at = (s) => Date.parse(`2026-10-06T12:00:${s}Z`);
  const today = new Map([['still', a], ['moved', c], ['new', c]]);
  const pushes = [p('gone', b, none, '50'), p('new', none, c, '45'), p('moved', b, c, '40'), p('moved', a, b, '20'), p('still', b, a, '05')];
  const got = headsAt(today, pushes, at('10'), at('30'));
  assert.deepEqual(Object.fromEntries(got), { still: [a], moved: [a, b], new: [null], gone: [b] });
  assert.deepEqual(headsAt(today, pushes, at('20'), at('30')).get('moved'), [a, b], 'a move in the very second is on either side');

  const pr = (k) => ({ number: k, title: 't', body: null, state: 'closed', created_at: new Date(k * 1e6).toISOString(), closed_at: null, merged_at: null, head: { ref: 'x' } });
  const all = Array.from({ length: 400 }, (_, i) => pr(400 - i));
  const nodes = (o) => o.pages.flatMap((x) => JSON.parse(x).data.repository.pullRequests.nodes.map((y) => y.number));
  const held = nodes(pullsFor(SD, { all, open: [] }, (x) => x.number <= 350));
  assert.deepEqual([held.length, held[0], held[299]], [300, 350, 51]);

  const list = (...ids) => ids.map((id) => ({ id, v: 1 }));
  assert.deepEqual(differences(list('a', 'b', 'c'), list('a', 'c')).map((d) => d.at.join('.')), ['b']);
  assert.deepEqual(differences(list('a', 'b'), list('b', 'a')).map((d) => d.at.join('.')), ['(order)']);
  assert.deepEqual(differences([1, 2], [1, 2, 3]).map((d) => d.at.join('.')), ['2']);
  assert.deepEqual(differences({ a: 1, b: undefined }, { a: 1 }), []);
});

test('AC9, point 4: a false number beside a pull request only commented on is a difference, never one to check by hand; so is a false order', async () => {
  const plants = {
    number: (part, v) => { if (part === 'list') v.built.value.events.find((e) => e.kind === 'commit' && !JSON.stringify(e).includes('/pull')).number = '99'; },
    'its own number': (part, v) => { if (part === 'list') event(v, 'pull request').number = '99'; },
    order: (part, v) => { if (part === 'list') { const e = v.built.value.events; [e[0], e[1]] = [e[1], e[0]]; } },
  };
  for (const [what, spoil] of Object.entries(plants)) for (const comment of [false, true]) {
    const w = world();
    job(w, { spoil });
    if (comment) for (const p of w.pulls) p.updated_at = '2026-10-07T09:00:00Z';
    const r = await check(w);
    assert.equal(r.code, 1, `${what}, ${comment}: ${r.said}`);
    assert.doesNotMatch(r.said, /CHECK \(/, what);
  }
});

test('AC9, point 4: an open pull request pushed to since, its words as they were', async () => {
  const w = world();
  job(w);
  const sha = w.commit('build/bell', 'More of the bell');
  w.push('build/bell', sha, '2026-10-07T09:00:00Z');
  const p = w.pulls.find((x) => x.number === 2);
  p.head.sha = sha; p.updated_at = '2026-10-07T09:00:00Z';
  const r = await check(w);
  assert.equal(r.code, 3, r.said);
  assert.match(r.said, /its branch moved at 2026-10-07T09:00:00Z/);
  assert.doesNotMatch(r.said, / {2}DIFFERENT: /);
});

test('AC9, point 4: beside a pull request whose own row differs, a number it moves is checked by hand and one it can\'t move is a difference', async () => {
  // Build-1 has a phase of its own, so the pull request leaves the count that every row after it is in
  const w = world();
  job(w);
  const p = w.pulls.find((x) => x.number === 2);
  Object.assign(p, { body: p.body.replace('Milestone: M1', 'Milestone: Build-1'), updated_at: '2026-10-07T09:00:00Z' });
  const r = await check(w);
  assert.equal(r.code, 3, r.said);
  assert.match(r.said, /CHECK \(#2\): \S+ > built > value > events > \S+\/pull request\/2 > milestones/);
  assert.match(r.said, /CHECK \(#2\): .* > number: /, 'the case has a number that moves');
  const x = world();
  job(x, { spoil: (part, v) => { if (part === 'list') v.built.value.events.at(-1).number = '99'; } });
  Object.assign(x.pulls.find((y) => y.number === 2), { body: p.body, updated_at: p.updated_at });
  const got = await check(x);
  assert.equal(got.code, 1, got.said);
  assert.match(got.said, / {2}DIFFERENT: .* > number: the set has "99"/);
});

test('AC9: a fault already found is told, on the screen and in the report, though the check then can\'t be finished', async () => {
  const w = world();
  job(w, { spoil: (part, v) => { if (part === 'list') event(v, 'commit').title = 'Other words'; } });
  w.push('main', w.commit('main', 'Main goes on'), '2026-10-06T13:00:00Z');
  job(w, { run: '8', made: '2026-10-06T13:01:00Z', up: '2026-10-06T13:02:00Z' });
  w.over = (p) => (p.endsWith('/runs/8') ? { status: 404 } : null);
  const report = join(root, 'report.json');
  const r = await check(w, { report });
  assert.equal(r.code, 2, r.said);
  assert.match(r.said, / {2}DIFFERENT: .* > title: the set has "Other words"/);
  assert.match(r.said, /NOT FINISHED; so far nothing found, which says nothing of it/);
  assert.match(r.said, /NOT DONE: .*WHAT IS LISTED ABOVE STANDS.*answered 404/);
  assert.doesNotMatch(r.said, /PASSED|same as made again/);
  assert.deepEqual(JSON.parse(readFileSync(report, 'utf8')).map((x) => [x.done, x.real.length]), [[true, 1], [false, 0]]);
});

test('AC9: a copy of another repository is no check at all, and is seen before GitHub is asked anything', async () => {
  const w = world();
  job(w);
  const other = world(POOM);
  for (const over of [{ clone: other.clone }, { desk: other.clone }]) {
    w.asked.length = 0;
    const r = await check(w, over);
    assert.equal(r.code, 2, r.said);
    assert.match(r.said, /is a copy of \S+Personal-Org-Operating-Model, not of shumpmaster\/Service-Desk/);
    assert.doesNotMatch(r.said, /DIFFERENT|PASSED/);
    assert.deepEqual(w.asked, []);
  }
});

test('AC9: a set that lacks a part while the job is at work is not finished, never different; with no run at work it is', async () => {
  const now = new Date().toISOString();
  const cases = [[[{ status: 'in_progress', updated_at: UP }], 2], [[{ status: 'queued', updated_at: UP }], 2], [[{ status: 'completed', updated_at: now }], 2], [[{ status: 'completed', updated_at: UP }], 1], [[], 1]];
  for (const [jobs, code] of cases) {
    const w = world();
    job(w);
    w.assets.pop();
    w.jobs = jobs;
    const r = await check(w);
    assert.equal(r.code, code, r.said);
    assert.match(r.said, /list part is not on the release/);
    assert.match(r.said, code === 2 ? /[Ll]ook again in some minutes/ : /DIFFERENT: its list part/);
    if (code === 2) assert.doesNotMatch(r.said, /DIFFERENT|PASSED/);
  }
});

test('S-033 AC5, AC6: a set\'s packed records are held against its second part; a set may stand without them; made again, nothing is packed', async () => {
  const good = (t) => brotliCompressSync(t);
  const ended = async (packed, touch = () => {}) => { const w = world(); job(w, { packed }); touch(w.assets.find((a) => a.name.endsWith('.br'))); return check(w); };
  const right = await ended(good);
  assert.equal(right.code, 0, right.said);
  assert.doesNotMatch(right.said, /first piece/);
  for (const [why, packed, touch, words] of [['another text', (t) => good(`${t} `), undefined, /DIFFERENT: its packed records do not open/], ['cut short', (t) => good(t).subarray(0, 900), undefined, /DIFFERENT: its packed records do not open/],
    ['put up by another', good, (a) => { a.uploader = { login: 'someone' }; }, /DIFFERENT: GitHub does not record its packed records/], ['of another run', good, (a) => { a.label = `8 ${MADE}`; }, /DIFFERENT: its packed records' run or time/]]) {
    const r = await ended(packed, touch);
    assert.equal(r.code, 1, `${why}: ${r.said}`);
    assert.match(r.said, words, why);
  }
});

test('S-032 AC3: a list that should have a head and has none is a difference, with the reason, though the same made again has none either; one too large is a note', async () => {
  const at = async (pin) => {
    const w = world();
    w.push('main', w.commit('main', 'The job, at this code', { [WORKFLOW]: yml(pin) }), '2026-10-06T11:59:30Z');
    job(w, { pin });
    const has = 'head' in JSON.parse(gunzipSync(w.files.get(w.assets.at(-1).id)));
    return { has, ...await check(w) };
  };
  for (const [pin, words] of [[HEADS.fails, /DIFFERENT: The list of \S+ has no head, .*making the head failed \(a planted fault\)/], [HEADS.differs, /DIFFERENT: The list of \S+ has no head, .*does not draw what the whole list draws \(a planted difference\)/]]) {
    const r = await at(pin);
    assert.deepEqual([r.has, r.code], [false, 1], r.said);
    assert.match(r.said, words);
    assert.doesNotMatch(r.said, /PASSED/);
  }
  const large = await at(HEADS.large);
  assert.deepEqual([large.has, large.code], [false, 0], large.said);
  assert.match(large.said, /Note: The list of \S+ has no head, .*even the smallest head passes 200 KB\./);
  assert.match(large.said, /PASSED/);
  for (const [pin, has] of [[HEADS.old, false], [HEADS.good, true]]) {
    const r = await at(pin);
    assert.deepEqual([r.has, r.code], [has, 0], r.said);
    assert.match(r.said, /PASSED/);
    assert.doesNotMatch(r.said, /no head/);
  }
});
