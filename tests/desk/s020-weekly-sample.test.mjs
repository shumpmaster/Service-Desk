// The timeline's weekly sample (spec S-020 AC42; S-027 AC9): src/tools/weekly-sample.mjs over the fixed records and a stand-in
// for GitHub (its answers, and repositories to fetch from). No network.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addressOf, drawn, main, recordsIn, spellsOf } from '../../src/tools/weekly-sample.mjs';
import { NotDone } from '../../src/tools/ready-weekly.mjs';
import { makeRepo } from './ready-records.mjs';
import { POOM, SD } from './helpers.mjs';

const root = mkdtempSync(join(tmpdir(), 'sample-'));
after(() => rmSync(root, { recursive: true, force: true }));
const sh = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const CONFIG = { ownerLogin: 'owner', ownerTimeZone: 'America/Chicago', projects: [{ ...SD, deploysNeedOwner: true }, POOM], portfolio: { repo: 'owner/portfolio', defaultBranch: 'main' } };
const HOLD = 'queue/ci-hold-0123456789ab.md';
const LIGHT = 'questions/P-001-which-light.md';
const DOOR = 'questions/P-001-which-door.md';
const TOKEN = `ghp_${'a1B2'.repeat(9)}`;

// Service-Desk: the fixed records, then a second week with a question answered within the day, a hold card, a commit late on
// its last Sunday in Chicago (already Monday in UTC), and one whose words hold what looks like a token
const MORE = [
  { on: 'main', by: 'chief-of-staff', at: '2026-10-07T15:00:00Z', message: 'Ask: which bell', files: { 'questions/P-001-which-bell.md': '# Which bell should the desk ring?\n\nMilestone: M2\n\nThe loud one or the quiet one?\n' } },
  { on: 'main', by: 'chief-of-staff', at: '2026-10-07T18:00:00Z', message: 'Your answer on the bell', files: { 'decisions/questions/P-001-which-bell.md': 'Ruling: the quiet one\n\n## The owner\'s words, verbatim\n"The quiet one"\n' } },
  { on: 'main', by: 'orchestrator', at: '2026-10-08T15:00:00Z', message: 'A hold', files: { [HOLD]: '# Hold card — the rules check is red\n\nIt is red.\n' } },
  { on: 'main', by: 'orchestrator', at: '2026-10-09T15:00:00Z', message: 'P-002 waits on a card not filed', files: { 'status/P-002.toml': 'item = "P-002"\nkind = "project"\nstage = 1\nstate = "waiting-owner"\ngate = "stop"\ncard = 1\n' } },
  { on: 'main', by: 'orchestrator', at: '2026-10-09T16:00:00Z', message: 'P-002 goes on', files: { 'status/P-002.toml': 'item = "P-002"\nkind = "project"\nstage = 1\nstate = "ready"\nrole = "builder"\n' } },
  { on: 'main', by: 'builder', at: '2026-10-12T04:30:00Z', message: 'Late on Sunday', files: { 'src/late.js': '1;\n' } },
  { on: 'main', by: 'builder', at: '2026-10-12T05:30:00Z', message: `Early on Monday ${TOKEN}`, files: { 'src/early.js': '1;\n' } },
  // a week on: a question written on a branch two days before its merge, and one that left main and came back by a merge
  { on: 'main', by: 'chief-of-staff', at: '2026-10-19T15:00:00Z', message: 'Ask: which light', files: { [LIGHT]: '# Which light?\n' } },
  { on: 'build/ask', from: 'main', by: 'chief-of-staff', at: '2026-10-19T16:00:00Z', message: 'Ask: which door', files: { [DOOR]: '# Which door?\n' } },
  { on: 'main', by: 'chief-of-staff', at: '2026-10-20T15:00:00Z', message: 'The light can wait', gone: [LIGHT] },
  { on: 'build/again', from: 'main', by: 'chief-of-staff', at: '2026-10-20T16:00:00Z', message: 'Ask again: which light', files: { [LIGHT]: '# Which light?\n' } },
  { on: 'main', merge: 'build/ask', by: 'orchestrator', at: '2026-10-21T15:00:00Z', message: 'Merge the door' },
  { on: 'main', merge: 'build/again', by: 'orchestrator', at: '2026-10-22T15:00:00Z', message: 'Merge the light' },
];
const PRIVATE = [{ on: 'main', by: 'builder', at: '2026-10-08T12:00:00Z', message: 'Nobody else may read this', files: { 'src/x.js': '1;\n' } }];
const clones = join(root, 'clones');
mkdirSync(clones);
const repos = {};
for (const [repo, more] of [[SD.repo, MORE], [POOM.repo, PRIVATE], ['owner/portfolio', []]]) {
  const dir = join(root, 'work', repo);
  mkdirSync(dir, { recursive: true });
  makeRepo(dir, more);
  const hub = join(root, 'hub', repo);
  execFileSync('git', ['clone', '-q', '--bare', dir, hub], { stdio: 'pipe' });
  execFileSync('git', ['clone', '-q', '-b', 'main', hub, join(clones, repo.split('/')[1])], { stdio: 'pipe' });
  repos[repo] = dir;
}
const shaOf = (message, repo = SD.repo) => sh(repos[repo], 'log', '--all', '-1', '--format=%H', '--fixed-strings', `--grep=${message}`);

/** GitHub's REST answers, over what `over` changes: path (without its query) -> value, or a status. */
function github(over = {}) {
  const asked = [];
  const full = { full_name: SD.repo };
  const pull = (n, o) => ({ number: n, title: `Pull request ${n}`, body: '', state: 'closed', draft: false, user: { login: 'owner' }, html_url: `https://github.com/${SD.repo}/pull/${n}`, base: { ref: 'main', repo: full }, merged_at: o.closed_at, merge_commit_sha: null, updated_at: o.closed_at, head: { ref: `b${n}`, sha: 'e'.repeat(40), repo: full }, ...o });
  const pulls = [pull(1, { title: 'The times are told', created_at: '2026-10-04T09:30:00Z', closed_at: '2026-10-05T09:00:00Z', merge_commit_sha: shaOf('Merge pull request #1'), head: { ref: 'build/times', sha: shaOf('And the time zone'), repo: full } }),
    pull(3, { title: 'Drafted, then ready', created_at: '2026-10-07T09:00:00Z', closed_at: '2026-10-07T20:00:00Z' }),
    pull(4, { title: 'Into another branch', created_at: '2026-10-07T09:00:00Z', closed_at: '2026-10-07T20:00:00Z', base: { ref: 'item/P-001', repo: full } })];
  const deploy = { id: 77, path: '.github/workflows/desk-deploy.yml', name: 'Deploy', display_title: 'deploy the desk', run_number: 5, run_attempt: 1, status: 'completed', conclusion: 'success', event: 'workflow_dispatch', head_sha: shaOf('Ask: which bell'), html_url: `https://github.com/${SD.repo}/actions/runs/77`, created_at: '2026-10-07T15:10:00Z', run_started_at: '2026-10-07T15:10:00Z', updated_at: '2026-10-07T15:40:00Z' };
  const status = (state, created_at) => ({ state, created_at, target_url: `https://github.com/${SD.repo}/actions/runs/77/job/1` });
  const answers = {
    rate_limit: { resources: { core: { remaining: 5000 } } },
    [`repos/${SD.repo}`]: { private: false }, [`repos/${POOM.repo}`]: { private: true }, 'repos/owner/portfolio': { private: true },
    [`repos/${SD.repo}/pulls`]: (q) => (q.get('state') === 'open' ? [] : pulls), [`repos/${POOM.repo}/pulls`]: [],
    [`repos/${SD.repo}/issues/1/events`]: [{ event: 'closed', created_at: '2026-10-05T09:00:00Z' }],
    [`repos/${SD.repo}/issues/3/events`]: [{ event: 'ready_for_review', created_at: '2026-10-07T12:00:00Z' }, { event: 'convert_to_draft', created_at: '2026-10-07T13:00:00Z' }, { event: 'ready_for_review', created_at: '2026-10-07T14:00:00Z' }, { event: 'closed', created_at: '2026-10-07T20:00:00Z' }],
    [`repos/${SD.repo}/actions/workflows/desk-deploy.yml/runs`]: { workflow_runs: [deploy] },
    [`repos/${SD.repo}/deployments`]: [{ id: 9, sha: deploy.head_sha, created_at: '2026-10-07T15:11:00Z', environment: 'production' }],
    [`repos/${SD.repo}/deployments/9/statuses`]: [status('success', '2026-10-07T15:40:00Z'), status('queued', '2026-10-07T15:32:00Z'), status('waiting', '2026-10-07T15:12:00Z')],
    [`repos/${SD.repo}/actions/workflows/governance.yml/runs`]: { workflow_runs: [{ id: 5, path: '.github/workflows/governance.yml', name: 'governance', run_number: 8, status: 'completed', conclusion: 'success', event: 'push', head_sha: shaOf('A hold'), created_at: '2026-10-08T15:00:05Z', updated_at: '2026-10-08T15:06:00Z' }] },
    ...over,
  };
  const get = (path) => {
    asked.push(path);
    const u = new URL(path, 'https://api.github.com/');
    const a = answers[u.pathname.slice(1)];
    assert.notEqual(a, undefined, `asked for ${path}`);
    const v = typeof a === 'function' ? a(u.searchParams) : a;
    return typeof v === 'number' ? { status: v, headers: {}, body: Buffer.from('{}') } : { status: 200, headers: {}, body: Buffer.from(JSON.stringify(v)) };
  };
  return { get, asked };
}
let n = 0;
async function sample(week, { over, args = [], now = '2026-10-20T12:00:00Z', out = join(root, `out${n += 1}`) } = {}) {
  const said = [];
  const { get, asked } = github(over);
  const code = await main(['--week', week, '--clones', clones, '--out', out, ...args], { get, log: (l) => said.push(l), config: CONFIG, now: Date.parse(now) });
  const read = (name) => { const f = existsSync(out) && readdirSync(out).find(name); return f ? readFileSync(join(out, f), 'utf8') : null; };
  return { code, said: said.join('\n'), asked, open: read((f) => !/PRIVATE/.test(f)), hidden: read((f) => /PRIVATE/.test(f)) };
}
/** The rows of a file's part, each its lines' text. */
const rowsOf = (body, part) => body.split(/^PART /m).find((x) => x.startsWith(`${part}:`)).split(/^(?=\d+\. )/m).slice(1);
const rowOf = (body, part, words) => rowsOf(body, part).filter((r) => r.includes(words));

test('the draw: by the seed alone, whatever order the events come in, over every project and kind before any twice', () => {
  const events = [];
  for (const [project, kind, k] of [['a', 'Commit', 300], ['a', 'Merge', 40], ['a', 'Gate', 1], ['b', 'Commit', 3], ['c', 'Decision', 9], ['c', 'Commit', 9]]) for (let i = 0; i < k; i += 1) events.push({ id: `${project}/${kind}/${i}`, project, kind });
  const ids = (l) => l.map((e) => e.id);
  const one = drawn(events, 'V9 2026-12-14');
  assert.equal(one.length, 20);
  assert.equal(new Set(ids(one)).size, 20);
  assert.deepEqual(ids(drawn([...events].reverse(), 'V9 2026-12-14')), ids(one));
  assert.notDeepEqual(ids(drawn(events, 'V9 2026-12-21')), ids(one));
  const count = (f) => one.filter(f).length;
  assert.equal(count((e) => e.project === 'b'), 3, 'all a small project has, once the others hold as many');
  assert.ok(Math.abs(count((e) => e.project === 'a') - count((e) => e.project === 'c')) <= 1);
  assert.equal(count((e) => e.kind === 'Gate'), 1);
  assert.ok(Math.abs(count((e) => e.id.startsWith('a/Commit')) - count((e) => e.id.startsWith('a/Merge'))) <= 1);
  assert.equal(drawn(events.slice(0, 5), 's').length, 5, 'a week with fewer events gives them all');
  assert.deepEqual(drawn([], 's'), []);
});

test('a pull request\'s spells: each from when it was ready to a draft again, its merge or its close', () => {
  const t = (h) => Date.parse(`2026-10-07T${h}:00:00Z`);
  const e = (event, h) => ({ event, created_at: `2026-10-07T${h}:00:00Z` });
  const p = { created_at: '2026-10-07T09:00:00Z', draft: false, merged_at: null };
  assert.deepEqual(spellsOf(p, []), [{ from: t('09'), to: null, end: null }]);
  assert.deepEqual(spellsOf({ ...p, draft: true }, []), []);
  assert.deepEqual(spellsOf({ ...p, merged_at: '2026-10-07T14:00:00Z' }, [e('closed', '14'), e('ready_for_review', '12')]), [{ from: t('12'), to: t('14'), end: 'it was merged' }]);
  assert.deepEqual(spellsOf(p, [e('convert_to_draft', '10'), e('ready_for_review', '11'), e('closed', '12'), e('reopened', '13')]),
    [{ from: t('09'), to: t('10'), end: 'it went back to draft' }, { from: t('11'), to: t('12'), end: 'it was closed' }, { from: t('13'), to: null, end: null }]);
});

test('a record\'s address opens it at the version the list read, at its lines', () => {
  const sha = 'a'.repeat(40);
  assert.equal(addressOf('o/r', `docs/a b.md:12@${sha}`, 'HEAD'), `https://github.com/o/r/blob/${sha}/docs/a%20b.md?plain=1#L12`);
  assert.equal(addressOf('o/r', 'queue/x.md', 'HEAD'), 'https://github.com/o/r/blob/HEAD/queue/x.md');
  assert.equal(addressOf('o/r', 'https://github.com/o/r/pull/3', 'HEAD'), 'https://github.com/o/r/pull/3');
});

test('AC42: a week\'s events with every field and its record, and every step that waited in it, though all are answered since', async () => {
  const r = await sample('2026-10-07');
  assert.equal(r.code, 0, r.said);
  assert.match(r.open, /Monday, 5 October 2026 to Sunday, 11 October 2026/);
  assert.match(r.open, /There were \d+ events in the week to choose from/);
  assert.match(r.open, /^Seed: V9 2026-10-05$/m);
  assert.match(r.open, /^- shumpmaster\/Service-Desk, Commit: \d+ of \d+$/m);

  // the question, on no list today: from the commit of main that brought it to the one that answered it
  const [q, ...others] = rowOf(r.open, 2, 'question:P-001-which-bell');
  assert.equal(others.length, 0);
  assert.match(q, /Title: Which bell should the desk ring\?/);
  assert.match(q, /Holds up: M2/);
  assert.match(q, /Waiting since: 7 Oct, 10:00 Chicago time \(2026-10-07T15:00:00Z\)/);
  assert.match(q, /On the list: from 7 Oct, 10:00 .* to 7 Oct, 13:00 .*, 3 h 0 min\. It ended when main moved to [0-9a-f]{8}, "Your answer on the bell"/);
  assert.match(q, new RegExp(`the record it names: https://github\\.com/shumpmaster/Service-Desk/blob/${shaOf('Ask: which bell')}/questions/P-001-which-bell\\.md`));

  const [pr] = rowOf(r.open, 2, 'Its id: pr:3');
  assert.match(pr, /On the list 2 times:\n   - from 7 Oct, 07:00 .*, 1 h 0 min\. It ended when it went back to draft\n   - from 7 Oct, 09:00 .*, 6 h 0 min\. It ended when it was merged/);
  assert.match(rowOf(r.open, 2, 'Its id: pr:1')[0], /already waiting when the week began, to 5 Oct, 04:00/);
  assert.equal(rowOf(r.open, 2, 'pr:4').length, 0, 'one into another branch never waited on the owner');
  const [deploy] = rowOf(r.open, 2, 'Its id: deploy:77/1');
  assert.match(deploy, /Waiting since: 7 Oct, 10:12/);
  assert.match(deploy, /from 7 Oct, 10:12 .* to 7 Oct, 10:32 .*, 20 min\. It ended when its deployment went on to "queued"/);
  assert.match(deploy, /the record it names: https:\/\/github\.com\/shumpmaster\/Service-Desk\/actions\/runs\/77/);
  assert.match(rowOf(r.open, 2, 'Its id: ci-hold-0123456789ab')[0], /from 8 Oct, 10:00 .* to 8 Oct, 10:06 .*, 6 min\. It ended when the rules check on [0-9a-f]{8} ended: success/);
  const [gone] = rowOf(r.open, 2, 'Its id: status:P-002');
  assert.match(gone, /from 9 Oct, 10:00 .* to 9 Oct, 11:00 .*, 1 h 0 min\. It ended when main moved to [0-9a-f]{8}, "P-002 goes on"/);
  assert.match(gone, new RegExp(`the record it names: \\S+/blob/${shaOf('P-002 waits')}/status/P-002\\.toml`));
  assert.equal(rowsOf(r.open, 2).length, 6);
  assert.doesNotMatch(r.open, /COULD NOT DATE/);

  for (const row of [...rowsOf(r.open, 1), ...rowsOf(r.open, 2)]) assert.match(row, /the record it names: https:\/\/github\.com\//);
});

test('AC42: the week before, with a gate card raised and answered within it; the week is Monday to Sunday in Chicago', async () => {
  const before = await sample('2026-10-04');
  const [gate] = rowOf(before.open, 2, 'Its id: P-001-criteria-1');
  assert.match(gate, /^\d+\. Build gate/);
  assert.match(gate, /Holds up: the Build phase/);
  assert.match(gate, /from 2 Oct, 06:00 .* to 3 Oct, 03:00 .*, 21 h 0 min/);
  assert.match(rowOf(before.open, 2, 'Its id: pr:1')[0], /still waiting when the week ended/);
  const total = (r) => Number(/There were (\d+) events/.exec(r.open)[1]);
  const small = { [`repos/${SD.repo}/pulls`]: [] };
  const [on, after_] = [await sample('2026-10-11', { over: small }), await sample('2026-10-12', { over: small })];
  assert.equal(total(after_), 1, 'only the commit after midnight in Chicago');
  assert.match(after_.open, /Early on Monday/);
  assert.doesNotMatch(after_.open, /Late on Sunday/);
  assert.match(on.open, /5 October 2026 to Sunday, 11 October 2026/);
  assert.doesNotMatch(on.open, /Early on Monday/);
  const cut = await sample('2026-10-07', { now: '2026-10-07T16:00:00Z' });
  assert.match(cut.open, /WHICH IS NOT OVER YET/);
  assert.match(rowOf(cut.open, 2, 'question:P-001-which-bell')[0], /still waiting when the week ended/);
});

test('S-023 AC1: a question waits from the commit of main that brought it, not from its branch\'s, also when it left main and came back', async () => {
  const r = await sample('2026-10-21', { now: '2026-10-23T12:00:00Z' });
  const since = (id) => rowOf(r.open, 2, `Its id: question:${id}`).map((row) => /Waiting since: .*\((.*?)\)/.exec(row)[1]);
  assert.deepEqual(since('P-001-which-door'), ['2026-10-21T15:00:00Z']);
  assert.deepEqual(since('P-001-which-light'), ['2026-10-22T15:00:00Z']);
});

test('the private project\'s rows are in the private file alone, and one GitHub does not call public is private', async () => {
  const r = await sample('2026-10-07');
  assert.match(r.hidden, /Nobody else may read this/);
  assert.match(rowOf(r.hidden, 2, 'Project: owner/portfolio')[0], /Its id: P-001-criteria-1/); // listed while its file is in the portfolio's queue
  assert.match(r.hidden, /the desk then takes it off the owner's list, and this still lists it/);
  assert.match(r.hidden, /^THE TIMELINE'S WEEKLY SAMPLE \(V9\): PRIVATE\. Never put this file/);
  assert.doesNotMatch(r.open, /Nobody else|Personal-Org-Operating-Model/);
  assert.doesNotMatch(r.hidden, /shumpmaster\/Service-Desk, /);
  const unsaid = await sample('2026-10-07', { over: { [`repos/${SD.repo}`]: {} } });
  assert.equal(rowsOf(unsaid.open, 1).length + rowsOf(unsaid.open, 2).length, 0);
  assert.match(unsaid.hidden, /which-bell/);
});

test('the same seed gives the same draw, another its own, and the seed is named', async () => {
  const titles = (r) => rowsOf(r.open, 1).map((x) => /the record it names: (\S+)/.exec(x)[1]);
  const [a, b] = [await sample('2026-10-07'), await sample('2026-10-05', { now: '2026-10-30T12:00:00Z' })];
  assert.deepEqual(titles(a), titles(b), 'any day of the week, run at any time');
  const c = await sample('2026-10-07', { args: ['--seed', 'another'] });
  assert.match(c.open, /^Seed: another$/m);
});

test('no token is printed, the copies are not written to, and only reads are asked of GitHub', async () => {
  const state = () => readdirSync(clones).map((c) => `${sh(join(clones, c), 'for-each-ref')}\n${sh(join(clones, c), 'status', '--porcelain')}`).join('\n');
  const was = state();
  const r = await sample('2026-10-12');
  assert.equal(state(), was);
  assert.match(r.open, /Title: Early on Monday \(a token, left out\)/);
  assert.doesNotMatch(r.open + r.hidden + r.said, /ghp_/);
  assert.ok(r.asked.length > 5 && r.asked.every((p) => /^(rate_limit|repos\/)/.test(p)));
});

test('NOT DONE, with no file, when a read fails, a copy is missing, the week is no day or not begun, or --out is in a repository', async () => {
  for (const [week, opts, why] of [
    ['2026-10-07', { over: { [`repos/${POOM.repo}/pulls`]: 500 } }, /GitHub answered 500/],
    ['2026-10-07', { over: { rate_limit: { resources: { core: { remaining: 3 } } } } }, /hourly limit is too near/],
    ['2026-10-07', { over: { [`repos/${SD.repo}/issues/3/events`]: 403 } }, /GitHub answered 403/],
    ['2026-02-30', {}, /--week is a day/], ['next', {}, /--week is a day/], ['2027-01-04', {}, /has not begun/],
    ['2026-10-07', { args: ['--clones', join(root, 'none')] }, /is not a copy of a repository/],
    ['2026-10-07', { out: join(clones, 'Service-Desk', 'out') }, /--out is inside a repository/],
  ]) {
    const r = await sample(week, opts);
    assert.equal(r.code, 2, r.said);
    assert.match(r.said, /^NOT DONE: no sample was made/m);
    assert.match(r.said, why);
    assert.equal(r.open, null);
    assert.equal(r.hidden, null);
  }
  rmSync(join(clones, 'Service-Desk', 'out'), { recursive: true, force: true });
  assert.ok(NotDone.prototype instanceof Error);
});

test('--out is taken only where Git itself says "not a git repository": any other answer stops it', async () => {
  const other = join(root, 'other-owner');
  mkdirSync(other);
  makeRepo(other);
  const said = [];
  // Git's own switch, as if another user owned the folder; and none of the machine's Git settings, which may trust every
  // folder (safe.directory = *, as GitHub's own machines do)
  const env = { GIT_TEST_ASSUME_DIFFERENT_OWNER: '1', GIT_CONFIG_SYSTEM: '/dev/null', GIT_CONFIG_GLOBAL: '/dev/null' };
  const was = Object.keys(env).map((k) => [k, process.env[k]]);
  Object.assign(process.env, env);
  try {
    const code = await main(['--week', '2026-10-07', '--clones', clones, '--out', join(other, 'out')], { get: () => assert.fail('GitHub was asked'), log: (l) => said.push(l), config: CONFIG, now: Date.parse('2026-10-20T12:00:00Z') });
    assert.equal(code, 2);
    assert.match(said.join('\n'), /NOT DONE: no sample was made: Git can't tell whether --out is inside a repository \(fatal: detected dubious ownership/);
    assert.deepEqual(readdirSync(join(other, 'out')), []);
  } finally { for (const [k, v] of was) if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  // a worktree whose repository is gone is still a repository's folder
  const gone = join(root, 'gone');
  mkdirSync(gone);
  writeFileSync(join(gone, '.git'), 'gitdir: /nowhere/at/all\n');
  const r = await sample('2026-10-07', { out: gone });
  assert.equal(r.code, 2, r.said);
  assert.match(r.said, /Git can't tell whether --out is inside a repository/);
});

test('a file with no history in Git is told by its project alone, never by its path', () => {
  const clone = join(clones, 'portfolio');
  const head = execFileSync('git', ['-C', clone, 'rev-parse', 'HEAD']).toString().trim();
  const path = 'queue/P-009-private-words.md';
  assert.throws(() => recordsIn(clone, null, 'owner/portfolio').histories(head, new Map([[path, { sha: 'x' }]]), [path], new Set()),
    (e) => e instanceof NotDone && e.message === 'Git holds no history of a file of owner/portfolio');
});
