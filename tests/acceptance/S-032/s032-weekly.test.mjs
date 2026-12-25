// S-032 AC3, the weekly comparison: the desk's own script, run as the Chief of Staff runs it, over a release whose list has
// a head: a true one passes, one that differs or is gone is found, and a set of an older job, made without one, is no
// difference. GitHub is stood in for: `gh` on the PATH, and a repository to fetch from. Check author, from
// specs/S-032.md (frozen 2026-12-24), before any work exists. Red today because no list has a head to look at.
import { DESK, HERE, ROOT, WEEKLY } from './s032-env.mjs';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { open, run, stepsOf } from './s032-file.mjs';
import { longDesk } from './s032-samples.mjs';
import { commitTo, scratch, git, stopRecord, OWNER, SD, NOW, HOUR } from '../S-027/s027-projects.mjs';

const JOB = '.github/workflows/desk-ready-list.yml'; const REPO = `${OWNER}/${SD}`; const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z'); const fresh = (n) => fs.mkdtempSync(path.join(scratch(), n)); const NOT_MOVED = '85c101a4'; // the desk before any of S-032's work
// The desk's code in a repository of its own, whose address ends as GitHub's does: the script makes each set again with
// the commit its own job named. Two commits: the desk before S-032, and the desk under test.
let deskAt = null; const desk = () => {
  if (deskAt) return deskAt; const d = path.join(fresh('wd-'), REPO); fs.mkdirSync(d, { recursive: true }); execFileSync('git', ['init', '-q', '-b', 'main', d]); const commit = (m) => { git(d, ['add', '-A', '-f']); git(d, ['-c', 'user.name=t', '-c', 'user.email=t@agents.invalid', 'commit', '-q', '--allow-empty', '-m', m]); return git(d, ['rev-parse', 'HEAD']).trim(); };
  execFileSync('tar', ['-x', '-C', d], { input: execFileSync('git', ['-C', ROOT, 'archive', NOT_MOVED, 'src'], { maxBuffer: 1 << 28 }) }); const old = commit('The desk before heads'); fs.rmSync(path.join(d, 'src'), { recursive: true }); fs.cpSync(path.join(ROOT, 'src'), path.join(d, 'src'), { recursive: true, filter: (f) => !f.includes('node_modules') });
  if (DESK) { const to = (n) => path.join(d, 'src/tools', n); fs.renameSync(to('ready-list.mjs'), to('ready-list-today.mjs')); fs.copyFileSync(path.join(HERE, 's032-standin-maker.mjs'), to('ready-list.mjs')); fs.copyFileSync(path.join(HERE, 's032-standin-head.mjs'), to('s032-standin-head.mjs')); }
  const now = commit('The desk'); git(d, ['remote', 'add', 'origin', d]); deskAt = { dir: d, old, now }; return deskAt;
};
// The stand-in for gh: GET alone, `--include` or not, from the answers in a file.
const GH = `#!/usr/bin/env node
const fs = require('fs'); const a = process.argv.slice(2); const w = JSON.parse(fs.readFileSync(process.env.GH_WORLD, 'utf8')); const p = a.find((x) => /^\\/?(repos\\/|rate_limit)/.test(x)) || ''; const u = p.replace(/^\\//, '').split('?')[0].replace(w.repo, ''); const m = a.includes('-X') ? a[a.indexOf('-X') + 1] : a.includes('--method') ? a[a.indexOf('--method') + 1] : 'GET';
const out = (b, s = '200 OK') => { if (a.includes('-i') || a.includes('--include')) fs.writeSync(1, 'HTTP/2.0 ' + s + '\\r\\nX-Ratelimit-Remaining: 4000\\r\\n\\r\\n'); for (let i = 0; i < b.length;) { try { i += fs.writeSync(1, b, i); } catch (e) { if (e.code !== 'EAGAIN') throw e; } } };
const file = u.match(/releases\\/assets\\/(\\d+)$/); if (m !== 'GET') { fs.writeSync(2, 'the setting: not a GET'); process.exit(3); }
if (file && w.files[file[1]]) out(fs.readFileSync(w.files[file[1]])); else if (u in w.answers) out(Buffer.from(JSON.stringify(w.answers[u]))); else { fs.appendFileSync(process.env.GH_WORLD + '.unknown', p + '\\n'); out(Buffer.from('{}'), '404 Not Found'); process.exit(1); }
`;

// The week's check over one set, made by the desk's code at `pin`; `change(file)` gives the list's file other bytes.
async function week({ pin = desk().now, change = null } = {}) {
  const s = longDesk(); const head = commitTo(s, { [JOB]: `env:\n      DESK_COMMIT: "${pin}"\n` }, NOW - HOUR, 'The job'); const hub = path.join(fresh('wh-'), REPO); execFileSync('git', ['clone', '-q', '--bare', s.dir, hub]); git(hub, ['config', 'uploadpack.allowAnySHA1InWant', 'true']); const dir = fresh('wj-'); const f = (n) => path.join(dir, n); for (const c of ['clone', 'job']) execFileSync('git', ['clone', '-q', '-b', 'main', hub, f(c)]);
  const code = f('code'); fs.mkdirSync(code); execFileSync('tar', ['-x', '-C', code], { input: execFileSync('git', ['-C', desk().dir, 'archive', pin, 'src'], { maxBuffer: 1 << 28 }) });
  fs.writeFileSync(f('pulls.json'), JSON.stringify({ project: REPO, open: ['[]'], pages: [JSON.stringify({ data: { repository: { pullRequests: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } } } })] })); fs.writeFileSync(f('stop.json'), stopRecord());
  const m = await run(path.join(code, 'src/tools/ready-list.mjs'), ['--project', REPO, '--clone', f('job'), '--commit', head, '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', iso(NOW), '--run', '7', '--out', f('set')]); assert.equal(m.code, 0, `the setting: ${m.said}`);
  const assets = []; const kept = {}; let had = null; for (const part of ['reads', 'list']) { const name = fs.readdirSync(f('set')).find((x) => x.endsWith(`-${part}.json.gz`)); let b = fs.readFileSync(f(`set/${name}`)); if (part === 'list') { const o = open(b); had = !!o.head; if (change) { assert.ok(o.head, 'the list the job made has no head'); if (DESK !== 'wk-blind') b = gzipSync(change(o)); } } const id = assets.length + 1; const at = f(`asset-${id}`); fs.writeFileSync(at, b); kept[id] = at; assets.push({ id, name, label: `7 ${iso(NOW)}`, size: b.length, state: 'uploaded', created_at: iso(NOW + 6e4), uploader: { login: 'github-actions[bot]', type: 'Bot' }, digest: `sha256:${crypto.createHash('sha256').update(b).digest('hex')}`, url: `https://api.github.com/repos/${REPO}/releases/assets/${id}` }); }
  const answers = { rate_limit: { resources: { core: { remaining: 4000 } } }, 'releases/tags/desk-ready-list': { assets }, [`actions/workflows/${path.basename(JOB)}/runs`]: { workflow_runs: [{ status: 'completed', updated_at: iso(NOW + 6e4) }] }, 'actions/runs/7': { path: JOB, head_branch: 'main', head_sha: head, created_at: iso(NOW - 5e3), updated_at: iso(NOW + 65e3) }, activity: [{ ref: 'refs/heads/main', before: '0'.repeat(40), after: head, timestamp: iso(NOW - HOUR) }], pulls: [] };
  const bin = f('bin'); fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, 'gh'), GH, { mode: 0o755 }); fs.writeFileSync(f('world.json'), JSON.stringify({ repo: `repos/${REPO}/`, answers, files: kept }));
  const r = await run(WEEKLY, ['--project', REPO, '--clone', f('clone'), '--desk', desk().dir], { PATH: `${bin}:${process.env.PATH}`, GH_WORLD: f('world.json') }); const no = f('world.json.unknown'); assert.ok(!fs.existsSync(no), `the setting: the script asks GitHub for what this check doesn't hold: ${fs.existsSync(no) && fs.readFileSync(no, 'utf8')}`); assert.notEqual(r.code, 2, `the check wasn't done: ${r.said}`); return { ...r, had };
}
const passes = (r) => { assert.equal(r.code, 0, r.said); assert.match(r.said, /PASSED/); assert.doesNotMatch(r.said, /DIFFERENT/); }; const found = (r) => { assert.equal(r.code, 1, `it wasn't found: ${r.said}`); assert.match(r.said, /DIFFERENT/); assert.doesNotMatch(r.said, /PASSED/); };
// The list's file with its first line changed; the rest stays as it is.
const front = (o, f) => { const i = o.text.indexOf('\n'); const a = o.text.slice(0, i); const b = f(a); assert.notEqual(a, b, 'the setting: nothing changed'); return b + o.text.slice(i); };
describe('S-032, the weekly check', { concurrency: 2 }, () => {
  test('AC3: a true list with its head: nothing is found', async () => { const r = await week(); assert.ok(r.had, 'the list the job made has no head'); passes(r); });
  test('AC3: a head with other words in one row than its own list has is found', async () => { found(await week({ change: (o) => front(o, (a) => { const t = JSON.stringify(stepsOf(o.head)[4].title); return a.replace(t, `${t.slice(0, -1)} x"`); }) })); });
  test('AC3: a head with a step missing is found', async () => { found(await week({ change: (o) => { const h = structuredClone(o.head); const walk = (x) => { if (Array.isArray(x) && stepsOf(x[0] ? [x[0]] : []).length && x.length > 20) { x.splice(9, 1); return true; } return !!x && typeof x === 'object' && Object.values(x).some(walk); }; assert.ok(walk(h), 'the setting: no row of steps in the head'); const { head, ...names } = o.line; return `${JSON.stringify({ ...names, head: h }).slice(0, -1)},\n${JSON.stringify(Object.fromEntries(Object.entries(o.rest).filter(([k]) => !(k in names)))).slice(1)}`; } })); });
  test('AC3: a head that should be there and isn\'t is found', async () => { found(await week({ change: (o) => JSON.stringify(o.rest) })); });
  test('J1: a set made by a job not moved yet, with no head: no difference (a guard)', async () => { const r = await week({ pin: desk().old }); assert.equal(r.had, false); passes(r); });
});
