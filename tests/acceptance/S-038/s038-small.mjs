// S-036's small files for S-038's timed set: of the set's own day and version, made by the job's own code. S-036's maker
// runs against its stand-in GitHub (S-036/s036-small.mjs, s036-github.mjs), which answers from what GitHub itself said on
// 26 December 2026. Asks nothing of the network. Check author, 30 December 2026. Not a test file.
//   S018_CLONES=<folder> node tests/acceptance/S-038/s038-small.mjs --facts <folder> --out <folder>
//   --facts  what was asked of GitHub that day: df36-chk-<project>.json, each pull request's newest checks and statuses;
//            df36-dep.tsv, Service-Desk's deployments; df36-deprun.tsv, its deploy runs
//   --out    <out>/<project>/<version>-checks-<run>.json.gz, which s038-measure.mjs takes as S038_SMALL
// Recorded: the pull requests of Git, their checks' names, words and times, the deploys with their runs, times and ends.
// Not recorded, and so made up here: which pull requests older than GitHub's newest 200 of Service-Desk passed (all, at
// their merge, since main takes no other), who approved a deploy and when (the owner, at its start), and failed checks of
// main itself (none are given: each would add some 120 bytes before packing).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { makeHub, job } from '../S-036/s036-github.mjs';
import { makeSmall, makerThere, MAKER } from '../S-036/s036-small.mjs';
import { ofMain } from '../S-027/s027-pulls.mjs';
import { git, scratch, SD, OWNER } from '../S-027/s027-projects.mjs';
import { githubs } from './s038-branches.mjs';
import { LIST, LIST_AT, PINS } from './s038-points.mjs';

const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? null : process.argv[i + 1]; }; const facts = arg('facts'); const to = arg('out'); const clones = process.env.S018_CLONES;
if (!facts || !to || !clones) { console.error('S018_CLONES=<folder> … --facts <folder> --out <folder>'); process.exit(2); } if (!makerThere()) { console.error(`${MAKER} does not exist`); process.exit(2); }
const NOW = Date.parse(LIST_AT); const table = (f) => fs.readFileSync(path.join(facts, f), 'utf8').trim().split('\n').map((l) => l.split('\t')); const T = (x) => Date.parse(x);
// Which workflow a job belongs to, by the jobs GitHub filed together.
const FLOW = { governance: 'governance', 'owner-signal': 'governance', build: 'desk-build', proof: 'scrub-proof', 'pr-body': 'pr-body' };
try {
  for (const [name, pin] of Object.entries({ [SD]: LIST, ...PINS })) {
    const from = path.join(clones, name); const dir = path.join(scratch(), `small-${name}`); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', from, dir]); git(dir, ['fetch', '-q', from, '+refs/remotes/origin/*:refs/remotes/origin/*']); for (const r of ['heads', 'remotes/origin']) git(dir, ['update-ref', `refs/${r}/main`, pin]); git(dir, ['checkout', '-q', '--detach', pin]); githubs({ name, dir });
    const said = JSON.parse(fs.readFileSync(path.join(facts, `df36-chk-${name}.json`), 'utf8')); const by = new Map(said.map((p) => [p.n, p])); const plain = ofMain(dir); const last = Math.max(...plain.map((p) => p.number));
    // Those open that day: opened before the set, their heads as recorded.
    for (const p of said) if (p.state === 'open' && p.n < last + 1 && !plain.some((x) => x.number === p.n)) plain.push({ number: p.n, title: `Pull request ${p.n}, open that day`, body: '', branch: `work/open-${p.n}`, tip: p.sha, opened: Math.min(T(p.updated), NOW) - 36e5, updated: Math.min(T(p.updated), NOW) });
    const sample = { name, dir, plain }; const hub = makeHub({ [name]: sample }, { now: () => NOW }); let recorded = 0; let assumed = 0;
    for (const p of plain) {
      const f = by.get(p.number); if (!f) { hub.run(name, { sha: p.tip, branch: p.branch, event: 'pull_request', at: p.merged - 6e5, ended: p.merged - 3e5, jobs: [job('governance')] }); assumed += 1; continue; }
      p.tip = f.sha; const runs = new Map(); for (const [what, status, word, , , ended, suite] of f.checks) if (!ended || T(ended) <= NOW) runs.set(suite, [...(runs.get(suite) || []), { what, status, word, ended: ended ? T(ended) : NOW }]); recorded += 1;
      for (const [id, l] of runs) { const ended = Math.max(...l.map((c) => c.ended)); hub.run(name, { id, name: FLOW[l[0].what] || 'orchestrator', event: 'pull_request', sha: f.sha, branch: p.branch, at: Math.min(...l.map((c) => c.ended)) - 12e4, ended, status: l.every((c) => c.status === 'completed') ? 'completed' : 'in_progress', jobs: l.map((c) => job(c.what, c.word, { governance: 'Tests', build: 'Build and test' }[c.what] || 'Run', { ended: c.ended })) }); }
      for (const [context, state, description] of f.st) hub.status(name, f.sha, context, state, description, T(f.updated));
    }
    let deploys = 0; if (name === SD) {
      const runs = table('df36-deprun.tsv').map(([id, event, , word, at]) => ({ id: Number(id), event, word, at: T(at) })); for (const [, env, at, sha] of table('df36-dep.tsv').filter(([, e]) => e === 'preview' || e === 'production').reverse()) {
        const t = T(at); if (t > NOW) continue; const r = runs.filter((x) => x.at <= t + 2e3 && t - x.at < 36e5).sort((a, b) => b.at - a.at)[0]; if (!r) continue; let full; try { full = git(dir, ['rev-parse', '--verify', '-q', `${sha}^{commit}`]).trim(); } catch { continue; }
        const made = hub.deploy(name, { sha: full, env, at: t, event: r.event, conclusion: r.word, approvals: r.word === 'cancelled' ? [] : [hub.said('approved', env)], states: [['waiting', t], ...(r.word === 'cancelled' ? [] : [['in_progress', t + 6e4]]), [r.word === 'success' ? 'success' : r.word === 'cancelled' ? 'inactive' : 'failure', t + 12e4]] }); if (!runs.some((x) => x.taken === r.id)) made.run.id = r.id; r.taken = r.id; deploys += 1; }
    }
    // The maker stops at 40 requests, and it asks once for each deploy its file before doesn't tell of. So the file grows as
    // the job's own did: made after every 20 deploys, each from the one before, and last at the set's own moment.
    await hub.listen(); const x = hub.of[name]; const all = { plain: [...plain], runs: [...x.runs], deployments: [...x.deployments].sort((a, b) => a.at - b.at) }; const at = all.deployments.filter((_, i) => i % 20 === 19).map((d) => d.at + 36e5).filter((m) => m < NOW - 864e5); let f = null; let left = 0; let n = 0;
    for (const m of [...at, NOW, NOW, NOW]) { if (f && m === NOW && n > at.length && !left) break; n += 1; x.plain = all.plain.filter((p) => (p.merged || p.updated) <= m); x.runs = all.runs.filter((r) => r.ended <= m || m === NOW); x.deployments = all.deployments.filter((d) => d.at <= m); const main = git(dir, ['rev-list', '-1', '--first-parent', `--before=${new Date(m).toISOString()}`, pin]).trim(); git(dir, ['update-ref', 'refs/heads/main', main]); const g = await makeSmall(hub, sample, { now: m, before: f, run: String(51969000000 + last * 100 + n) }); if (!g) throw new Error(`${name}: the maker made no file`); f = g; left = JSON.parse(zlib.gunzipSync(f.bytes)).left; } hub.close();
    const o = path.join(to, name); fs.mkdirSync(o, { recursive: true }); for (const x of fs.readdirSync(o)) if (/-checks-\d+\.json\.gz$/.test(x)) fs.rmSync(path.join(o, x)); fs.writeFileSync(path.join(o, f.name), f.bytes); const z = JSON.parse(zlib.gunzipSync(f.bytes));
    console.log(`${name}: ${f.name}, ${f.bytes.length} bytes, made at ${z.made_at} in ${n} runs of the maker; ${z.pulls.length} pull requests (${recorded} from the record, ${assumed} taken as passed), ${z.deploys.length} deploys of ${deploys}, ${z.main.length} failures of main, ${z.left} left; ${OWNER}'s own maker, version ${z.version}`);
  }
} finally { fs.rmSync(scratch(), { recursive: true, force: true }); }
