// S-027 J3 and the maker's side of J2: the job that makes the sets. Check author, from the frozen spec, before any work
// exists. Red today because src/tools/ready-list.mjs (the Builder's) and .github/workflows/desk-ready-list.yml (the
// Chief of Staff's, put to the owner on its own) do not exist. The workflow is read as text and YAML; that it runs, and
// what it does to a release, is seen only on GitHub (README.md, "Not covered").
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './s027-desk.mjs';
import { MAKER, NAME, makerThere, runMaker, makeSet, read, strings, gitBlob, changed } from './s027-set.mjs';
import { serviceDesk, smallProject, scratch, head, git, commitTo, stopRecord, OWNER, SD, ML, NOW } from './s027-projects.mjs';
import { fillServiceDesk, makeGitHub } from './s027-github.mjs';

const W = '.github/workflows/desk-ready-list.yml';
const py = 'import sys,yaml,json\nd=yaml.safe_load(sys.stdin)\nd["on"]=d.pop(True,d.get("on"))\nprint(json.dumps(d))';
// What is wrong with a project's workflow, by J3. `open`: a public project; `started`: its asks-merge starts the job.
export function workflowErrors(textOf, { open, started }) {
  const e = []; const d = JSON.parse(execFileSync('python3', ['-c', py], { input: textOf, encoding: 'utf8' })); const on = typeof d.on === 'string' ? { [d.on]: null } : Array.isArray(d.on) ? Object.fromEntries(d.on.map((x) => [x, null])) : d.on || {};
  if (JSON.stringify([].concat((on.push || {}).branches || [])) !== '["main"]') e.push('it does not run on a push to main, and only main'); if (!('workflow_dispatch' in on)) e.push('it cannot be run by hand');
  const cron = [].concat(on.schedule || []).map((x) => x.cron); if (open && !started && !cron.some((c) => /^(\*\/15|\d+(,\d+){3}|\d+-59\/15) \* \* \* \*$/.test(c))) e.push('no run every 15 minutes, though asks-merge does not start it yet'); if (!open && cron.length) e.push('the private project runs on a schedule');
  for (const k of Object.keys(on)) if (!['push', 'workflow_dispatch', 'schedule'].includes(k)) e.push(`it also runs on ${k}`);
  const jobs = Object.entries(d.jobs || {}); if (jobs.length !== 2) return [...e, `${jobs.length} jobs, not 2`];
  const need = (j) => [].concat(j.needs || []); const second = jobs.find(([, j]) => need(j).length); const first = jobs.find((x) => x !== second); if (!second || need(second[1])[0] !== first[0]) return [...e, 'the second job does not wait for the first'];
  const rights = (j) => { const p = j.permissions === undefined ? d.permissions : j.permissions; return typeof p === 'string' || !p ? { all: String(p) } : Object.fromEntries(Object.entries(p).filter(([, v]) => v !== 'none')); };
  if (JSON.stringify(Object.entries(rights(first[1])).sort()) !== '[["contents","read"],["pull-requests","read"]]') e.push(`the first job's rights: ${JSON.stringify(rights(first[1]))}`); if (JSON.stringify(rights(second[1])) !== '{"contents":"write"}') e.push(`the second job's rights: ${JSON.stringify(rights(second[1]))}`);
  const steps = (j) => j.steps || []; for (const s of [...steps(first[1]), ...steps(second[1])]) { if (s.uses && !/@[0-9a-f]{40}$/.test(s.uses)) e.push(`${s.uses} is not pinned to a commit`); if (/actions\/checkout@/.test(s.uses || '') && String((s.with || {})['persist-credentials']) !== 'false') e.push('a checkout leaves its token on disk'); }
  const desk = steps(first[1]).filter((s) => /actions\/checkout@/.test(s.uses || '') && (/Service-Desk$/.test((s.with || {}).repository || ''))); if (!desk.some((s) => /^[0-9a-f]{40}$/.test(String(s.with.ref || '')) || /^\$\{\{ *env\./.test(String(s.with.ref || '')) && /[0-9a-f]{40}/.test(JSON.stringify([d.env, first[1].env])))) e.push('the desk\'s code is not taken from Service-Desk at one named commit');
  if (!/ready-list\.mjs/.test(JSON.stringify(first[1]))) e.push('the first job does not run the desk\'s maker'); if (!/desk-ready-list\.json/.test(JSON.stringify(first[1]))) e.push('the first job does not read the stop record');
  if (/actions\/checkout@/.test(JSON.stringify(second[1]))) e.push('the second job checks something out'); if (/\bnode\s+\S*\.m?js|python3? \S+\.py|npm |npx |src\/tools/.test(steps(second[1]).map((s) => s.run || '').join('\n'))) e.push('the second job runs project code'); if (!/desk-ready-list/.test(JSON.stringify(second[1]))) e.push('the second job names no release tag'); if (!/prerelease/.test(JSON.stringify(second[1]))) e.push('the release is not marked a pre-release');
  if (/secrets\.(?!GITHUB_TOKEN)/.test(textOf)) e.push('it holds a secret'); const c = d.concurrency; if (!c || !(typeof c === 'string' || c.group)) e.push('two runs may go at once'); else if (c['cancel-in-progress'] === true || /true/.test(String(c['cancel-in-progress']))) e.push('a run under way is cut off by the next');
  return e;
}
const RIGHT = `name: desk-ready-list
on:
  push: { branches: [main] }
  workflow_dispatch:
  schedule: [{ cron: '*/15 * * * *' }]
permissions: {}
concurrency: { group: desk-ready-list, cancel-in-progress: false }
jobs:
  make:
    permissions: { contents: read, pull-requests: read }
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@${'1'.repeat(40)}
        with: { fetch-depth: 0, persist-credentials: false, path: project }
      - uses: actions/checkout@${'1'.repeat(40)}
        with: { repository: shumpmaster/Service-Desk, ref: ${'2b'.repeat(20)}, persist-credentials: false, path: desk }
      - run: curl -fsS -o stop.json https://raw.githubusercontent.com/shumpmaster/Service-Desk/main/intake/desk-ready-list.json && node desk/src/tools/ready-list.mjs --stop stop.json
  put:
    needs: make
    permissions: { contents: write }
    runs-on: ubuntu-24.04
    steps:
      - run: gh release create desk-ready-list --prerelease; gh release upload desk-ready-list *-reads.json.gz; gh release upload desk-ready-list *-list.json.gz
`;

describe('S-027 J3 and the maker', { concurrency: 4 }, () => {
  // join-test: S-027/J3
  test('J3: the job\'s workflow: its triggers, two jobs with their rights, the desk\'s code at one commit, no secret, no token on disk, one at a time', () => {
    const f = path.join(ROOT, W); assert.ok(fs.existsSync(f), `${W} does not exist: the Chief of Staff's change, put to the owner on its own`); const am = fs.existsSync(path.join(ROOT, 'governance/checks/asks_merge.py')) ? fs.readFileSync(path.join(ROOT, 'governance/checks/asks_merge.py'), 'utf8') : '';
    assert.deepEqual(workflowErrors(fs.readFileSync(f, 'utf8'), { open: true, started: /desk-ready-list/.test(am) }), []);
  });
  const clones = process.env.S018_CLONES;
  test('J3: the same in Model-Lab and Personal-Org-Operating-Model, on their main', { skip: clones ? false : 'needs S018_CLONES, the folder holding the three projects\' clones' }, () => {
    for (const [r, open] of [['Model-Lab', true], ['Personal-Org-Operating-Model', false]]) { const show = (f) => { try { return execFileSync('git', ['-C', path.join(clones, r), 'show', `origin/main:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } }; const x = show(W); assert.ok(x, `${r} has no ${W} on main`); assert.deepEqual(workflowErrors(x, { open, started: /desk-ready-list/.test(show('governance/checks/asks_merge.py') || '') }), [], r); }
  });
  test('the workflow check itself: a right workflow passes, and each wrong one is refused', () => {
    const at = { open: true, started: false }; assert.deepEqual(workflowErrors(RIGHT, at), []); const bad = [['[main]', '[main, dev]'], ['  workflow_dispatch:\n', ''], ["  schedule: [{ cron: '*/15 * * * *' }]\n", ''], ['{ contents: read, pull-requests: read }', '{ contents: write, pull-requests: read }'], ['permissions: { contents: write }', 'permissions: { contents: write, actions: write }'], ['2b'.repeat(20), 'main'], [`checkout@${'1'.repeat(40)}`, 'checkout@v4'], ['persist-credentials: false, path: project', 'path: project'], ['needs: make', 'needs: other'], ['cancel-in-progress: false', 'cancel-in-progress: true'], ['--prerelease', ''], ['gh release create', 'node put.mjs; gh release create'], ['--stop stop.json', '--stop stop.json --key ${{ secrets.DESK }}'], ['intake/desk-ready-list.json', 'intake/other.json']];
    for (const [a, b] of bad) { assert.ok(RIGHT.includes(a), a); assert.notEqual(workflowErrors(RIGHT.replace(a, () => b), at).length, 0, `${a} -> ${b}`); } assert.notEqual(workflowErrors(RIGHT, { open: false }).length, 0); assert.deepEqual(workflowErrors(RIGHT.replace("  schedule: [{ cron: '*/15 * * * *' }]\n", ''), { open: false }), []);
  });

  const sd = serviceDesk({ rows: 6 }); const pulls = (() => { const gh = makeGitHub({ [SD]: sd }, { now: () => NOW }); fillServiceDesk(gh, sd); return gh.p[SD].pulls; })();
  const need = () => assert.ok(makerThere(), `${path.relative(ROOT, MAKER)} does not exist`);
  test('the maker: two gzipped JSON files, both naming the project, the version, the commit, when and the run', async () => {
    need(); const s = await makeSet(sd, { pulls, run: '777', at: '2026-12-20T17:42:00Z' }); for (const p of ['list', 'reads']) { const o = read(s[p]); assert.deepEqual({ project: o.project, version: o.version, commit: o.commit, run: String(o.run), at: Date.parse(o.made_at) }, { project: `${OWNER}/${SD}`, version: s.version, commit: head(sd), run: '777', at: Date.parse('2026-12-20T17:42:00Z') }, p); } assert.ok(Number.isInteger(s.version) && s.version > 0);
  });
  test('the second part: every current record\'s text under its Git fingerprint, no text of a branch, each ledger line once; the first holds the later-work list', async () => {
    need(); const s = await makeSet(sd, { pulls }); const texts = new Set(); strings(read(s.reads), (x) => texts.add(gitBlob(x))); const tree = git(sd.dir, ['ls-tree', '-r', 'main']).trim().split('\n').map((l) => l.split(/\s+/)); const missing = tree.filter(([, , sha, f]) => /^(research|specs|status|queue|questions|decisions|docs\/projects)\//.test(f) && !texts.has(sha)).map((x) => x[3]); assert.deepEqual(missing, []);
    const raw = JSON.stringify(read(s.reads)); assert.ok(!raw.includes('Sample memo 900') && !raw.includes('Q-900-memo.md\n') && !texts.has(gitBlob('a sample\n')), 'text from a branch'); assert.equal(raw.split('The sample project starts.').length - 1, 1, 'a ledger line is stored more than once'); assert.ok(JSON.stringify(read(s.list)).includes('Later work'), 'intake/later-work.md');
  });
  test('made twice at one commit the two sets are the same but for their run and time; never from the one before', async () => {
    need(); const a = await makeSet(sd, { pulls, run: '1', at: '2026-12-20T17:42:00Z' }); const b = await makeSet(sd, { pulls, run: '2', at: '2026-12-20T19:00:00Z' }); for (const p of ['list', 'reads']) { const x = read(a[p]); const y = read(b[p]); for (const o of [x, y]) { delete o.run; delete o.made_at; } assert.deepEqual(y, x, p); }
  });
  test('the stop record stops the maker: the project named, the record missing, or a record that cannot be read; another project named does not', async () => {
    need(); const s = smallProject(ML); const dir = fs.mkdtempSync(path.join(scratch(), 'stop-')); let n = 0;
    const made = async (text) => { n += 1; const f = path.join(dir, `${n}.json`); const out = path.join(dir, `o${n}`); fs.mkdirSync(out); fs.writeFileSync(path.join(dir, 'p.json'), '[]'); if (text !== null) fs.writeFileSync(f, text); await runMaker(['--project', `${OWNER}/${ML}`, '--clone', s.dir, '--commit', head(s), '--pulls', path.join(dir, 'p.json'), '--stop', f, '--now', '2026-12-20T17:42:00Z', '--run', '5', '--out', out]); return fs.readdirSync(out).filter((x) => NAME.test(x)).length; };
    assert.equal(await made(stopRecord()), 2); assert.equal(await made(stopRecord({ stopped: [`${OWNER}/${SD}`] })), 2); assert.equal(await made(stopRecord({ stopped: [`${OWNER}/${ML}`] })), 0); assert.equal(await made(null), 0, 'missing'); assert.equal(await made('not json'), 0, 'not JSON'); assert.equal(await made('[]'), 0, 'another form');
  });
  test('AC9\'s weekly comparison: `--against` finds nothing in a true set, and finds a changed date, writer, commit, old ledger version and row', async () => {
    need(); const s = smallProject(ML); commitTo(s, { 'docs/LEDGER.md': '# Ledger\n\n## L-0001 — The sample starts\ndate: 2026-12-01\nThe sample project starts, reworded.\n' }, NOW - 8e6); const set = await makeSet(s); const old = git(s.dir, ['rev-parse', 'main~2']).trim();
    const against = async (x) => { const dir = fs.mkdtempSync(path.join(scratch(), 'against-')); fs.writeFileSync(path.join(dir, `${x.version}-${x.commit}-list.json.gz`), x.list); fs.writeFileSync(path.join(dir, `${x.version}-${x.commit}-reads.json.gz`), x.reads); fs.writeFileSync(path.join(dir, 'p.json'), '[]'); fs.writeFileSync(path.join(dir, 's.json'), stopRecord()); return (await runMaker(['--project', `${OWNER}/${ML}`, '--clone', s.dir, '--commit', x.commit, '--pulls', path.join(dir, 'p.json'), '--stop', path.join(dir, 's.json'), '--now', '2026-12-20T19:00:00Z', '--run', '6', '--against', dir])).code; };
    assert.equal(await against(set), 0, 'a true set'); const swap = (part, re, to) => { let done = false; const x = changed(set, part, (o) => strings(o, (v, put) => { if (!done && re.test(v) && !/^2026-12-20T17:42/.test(v)) { done = true; put(v.replace(re, to)); } }).o); assert.ok(done, `${part} holds nothing like ${re}`); return x; };
    for (const [what, x] of [['a date', swap('reads', /^2026-12-0(\d)T/, '2026-11-0$1T')], ['a writer', swap('reads', /^researcher\b/, 'builder')], ['a commit', swap('reads', new RegExp(old), 'd'.repeat(40))], ['an old ledger version', swap('reads', /The sample project starts\./, 'The sample project ended.')], ['a row', swap('list', /memo 3/, 'memo 33')]]) assert.equal(await against(x), 1, what);
  });
});
