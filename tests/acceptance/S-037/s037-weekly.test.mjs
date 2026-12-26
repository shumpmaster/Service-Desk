// S-037 AC5 and AC6, the weekly comparison: the desk's own script, run as the Chief of Staff runs it, over a release that
// holds a set of six files. It checks both halves of the records, the packed forms, the names of the steps that the new
// records alone build right, and how many confirmed steps would be put right. GitHub is stood in for as in S-033's weekly
// check, whose two helpers stand here again: a test file gives none away. Check author, from specs/S-037.md (frozen
// 2026-12-26), before any work exists. Red today because no set is cut.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT } from '../S-027/s027-desk.mjs';
import { commitTo, scratch, git, stopRecord, OWNER, SD } from '../S-027/s027-projects.mjs';
import { keep, MADE } from './s037-lib.mjs';
import { pack, CUT } from './s037-set.mjs';

const WEEKLY = path.join(ROOT, 'src/tools/ready-weekly.mjs'); const JOB = '.github/workflows/desk-ready-list.yml'; const REPO = `${OWNER}/${SD}`; const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z'); const new_ = (n) => fs.mkdtempSync(path.join(scratch(), n));
// The desk's code in a repository of its own, whose address ends as GitHub's does: the script makes each set again with
// the commit its own job named.
let deskAt = null; const desk = () => { if (deskAt) return deskAt; const d = path.join(new_('wd-'), REPO); fs.mkdirSync(d, { recursive: true }); execFileSync('git', ['init', '-q', '-b', 'main', d]); fs.cpSync(path.join(ROOT, 'src'), path.join(d, 'src'), { recursive: true, filter: (f) => !f.includes('node_modules') }); git(d, ['add', '-A', '-f']); git(d, ['-c', 'user.name=t', '-c', 'user.email=t@agents.invalid', 'commit', '-q', '-m', 'The desk']); git(d, ['remote', 'add', 'origin', d]); deskAt = d; return d; };
// The stand-in for gh: GET alone, `--include` or not, from the answers in a file.
const GH = `#!/usr/bin/env node
const fs = require('fs'); const a = process.argv.slice(2); const w = JSON.parse(fs.readFileSync(process.env.GH_WORLD, 'utf8')); const p = a.find((x) => /^\\/?(repos\\/|rate_limit)/.test(x)) || ''; const u = p.replace(/^\\//, '').split('?')[0].replace(w.repo, ''); const m = a.includes('-X') ? a[a.indexOf('-X') + 1] : a.includes('--method') ? a[a.indexOf('--method') + 1] : 'GET';
const out = (b, s = '200 OK') => { if (a.includes('-i') || a.includes('--include')) fs.writeSync(1, 'HTTP/2.0 ' + s + '\\r\\nX-Ratelimit-Remaining: 4000\\r\\n\\r\\n'); for (let i = 0; i < b.length;) { try { i += fs.writeSync(1, b, i); } catch (e) { if (e.code !== 'EAGAIN') throw e; } } };
const file = u.match(/releases\\/assets\\/(\\d+)$/); if (m !== 'GET') { fs.writeSync(2, 'the setting: not a GET'); process.exit(3); }
if (file && w.files[file[1]]) out(fs.readFileSync(w.files[file[1]])); else if (u in w.answers) out(Buffer.from(JSON.stringify(w.answers[u]))); else { fs.appendFileSync(process.env.GH_WORLD + '.unknown', p + '\\n'); out(Buffer.from('{}'), '404 Not Found'); process.exit(1); }
`;
const run = (file, args, env = {}) => new Promise((k) => { const c = spawn(process.execPath, [file, ...args], { env: { ...process.env, ...env } }); let said = ''; for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { said += d; }); c.on('close', (code) => k({ code, said })); });
// The week's check over one set. `change(files)`: other bytes for some of its files, null for one left out; `onBig`:
// keep()'s. Its old records pass 1.5 MB, so the job cuts them with no word of a limit.
async function week({ change = () => ({}), onBig = 0.02 } = {}) {
  const pin = git(desk(), ['rev-parse', 'HEAD']).trim(); const s = keep({ per: 85000, onBig }).sample;
  const head = commitTo(s, { [JOB]: `env:\n      DESK_COMMIT: "${pin}"\n` }, MADE - 6e5, 'The job'); const hub = path.join(new_('wh-'), REPO); execFileSync('git', ['clone', '-q', '--bare', s.dir, hub]); git(hub, ['config', 'uploadpack.allowAnySHA1InWant', 'true']); const dir = new_('wj-'); const clone = path.join(dir, 'clone'); const job = path.join(dir, 'job'); for (const c of [clone, job]) execFileSync('git', ['clone', '-q', '-b', 'main', hub, c]);
  const f = (n) => path.join(dir, n); fs.writeFileSync(f('pulls.json'), JSON.stringify({ project: REPO, open: ['[]'], pages: [JSON.stringify({ data: { repository: { pullRequests: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } } } })] })); fs.writeFileSync(f('stop.json'), stopRecord());
  const m = await run(path.join(desk(), 'src/tools/ready-list.mjs'), ['--project', REPO, '--clone', job, '--commit', head, '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', iso(MADE), '--run', '7', '--out', f('set')]); assert.equal(m.code, 0, `the setting: ${m.said}`);
  const set = {}; const names = {}; for (const n of fs.readdirSync(f('set'))) { const x = n.match(/-(list|new|reads)\.json\.(gz|br)$/); if (x) { set[`${x[1]}.${x[2]}`] = fs.readFileSync(f(`set/${n}`)); names[`${x[1]}.${x[2]}`] = n; } } assert.deepEqual(Object.keys(set).sort(), CUT, 'the files the job made');
  Object.assign(set, change(set)); const assets = []; const kept = {}; for (const x of ['reads.br', 'reads.gz', 'new.br', 'new.gz', 'list.br', 'list.gz']) { const bytes = set[x]; if (!bytes) continue; const id = assets.length + 1; kept[id] = f(`asset-${id}`); fs.writeFileSync(kept[id], bytes); assets.push({ id, name: names[x], label: `7 ${iso(MADE)}`, size: bytes.length, state: 'uploaded', created_at: iso(MADE + 6e4), uploader: { login: 'github-actions[bot]', type: 'Bot' }, digest: `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`, url: `https://api.github.com/repos/${REPO}/releases/assets/${id}` }); }
  const answers = { rate_limit: { resources: { core: { remaining: 4000 } } }, 'releases/tags/desk-ready-list': { assets }, [`actions/workflows/${path.basename(JOB)}/runs`]: { workflow_runs: [{ status: 'completed', updated_at: iso(MADE + 6e4) }] }, 'actions/runs/7': { path: JOB, head_branch: 'main', head_sha: head, created_at: iso(MADE - 5e3), updated_at: iso(MADE + 65e3) }, activity: [{ ref: 'refs/heads/main', before: '0'.repeat(40), after: head, timestamp: iso(MADE - 6e5) }], pulls: [] };
  const bin = f('bin'); fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, 'gh'), GH, { mode: 0o755 }); fs.writeFileSync(f('world.json'), JSON.stringify({ repo: `repos/${REPO}/`, answers, files: kept }));
  const r = await run(WEEKLY, ['--project', REPO, '--clone', clone, '--desk', desk()], { PATH: `${bin}:${process.env.PATH}`, GH_WORLD: f('world.json') }); const no = f('world.json.unknown'); assert.ok(!fs.existsSync(no), `the setting: the script asks GitHub for what this check doesn't hold: ${fs.existsSync(no) && fs.readFileSync(no, 'utf8')}`); assert.notEqual(r.code, 2, `the check wasn't done: ${r.said}`); return r;
}
const passes = (r, why) => { assert.equal(r.code, 0, `${why}: ${r.said}`); assert.match(r.said, /PASSED/, why); assert.doesNotMatch(r.said, /DIFFERENT/, why); }; const found = (r, why) => { assert.equal(r.code, 1, `${why} wasn't found: ${r.said}`); assert.match(r.said, /DIFFERENT/, why); assert.doesNotMatch(r.said, /PASSED/, why); };
const text = (b) => zlib.gunzipSync(b).toString(); const other = (b) => { const t = text(b); const x = t.replace('sample', 'simple'); assert.notEqual(x, t, 'the setting'); return x; };
describe('S-037, the weekly check', { concurrency: 2 }, () => {
  test('a true set of six files: nothing is found, and no sign', async () => { const r = await week(); passes(r, 'a true set'); assert.doesNotMatch(r.said, /Time to leave old steps out|9 in 10/); });
  for (const [part, what] of [['list', 'list'], ['new', 'new records'], ['reads', 'old records']]) test(`AC5: the ${what} changed, in the packed form alone or in both: found`, async () => { found(await week({ change: (s) => ({ [`${part}.br`]: pack(other(s[`${part}.gz`])) }) }), `the packed ${what}`); found(await week({ change: (s) => { const t = other(s[`${part}.gz`]); return { [`${part}.br`]: pack(t), [`${part}.gz`]: zlib.gzipSync(t) }; } }), `the ${what}`); });
  test('AC5: a packed file left out: nothing is found', async () => { passes(await week({ change: () => ({ 'new.br': null, 'list.br': null }) }), 'two packed files left out'); });
  test('AC5: a step named that the new records alone don\'t build right: found, and the report says how many confirmed steps would be put right', async () => {
    const r = await week({ change: (s) => { const o = JSON.parse(text(s['new.gz'])); const l = JSON.parse(text(s['list.gz'])).built.value.events.find((e) => /^Large sample/.test(e.title) && !o.right.includes(e.id)); assert.ok(l, 'the setting'); o.right.push(l.id); const t = JSON.stringify(o); return { 'new.gz': zlib.gzipSync(t), 'new.br': pack(t) }; } }); found(r, 'a name that isn\'t right'); assert.match(r.said, /\b1 confirmed step\b[^\n]*put right/);
  });
  test('AC5: under 9 in 10 of the newest steps agree: the report says so, and finds nothing wrong', async () => { const r = await week({ onBig: 0.34 }); passes(r, 'under 9 in 10'); assert.match(r.said, /9 in 10/); });
});
