// S-033 AC5 and AC6, the weekly comparison: the desk's own script, run as the Chief of Staff runs it, over a release that
// holds a set with its packed file. GitHub is stood in for: `gh` on the PATH, and a repository to fetch from. Check
// author, from specs/S-033.md (frozen 2026-12-24), before any work exists. Red today because the script reads the two
// gzipped files alone.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, WEEKLY } from './s033d-env.mjs';
import { pack, recordsOf } from './s033d-packed.mjs';
import { serviceDesk, commitTo, scratch, git, stopRecord, OWNER, SD, NOW } from '../S-027/s027-projects.mjs';

const JOB = '.github/workflows/desk-ready-list.yml'; const REPO = `${OWNER}/${SD}`; const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z'); const MADE = NOW; const new_ = (n) => fs.mkdtempSync(path.join(scratch(), n));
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
// The week's check over one set. `packed(records)`: the bytes of its packed file, or null; `mb`: records that can't be packed below that.
async function week(packed, mb = 0) {
  const pin = git(desk(), ['rev-parse', 'HEAD']).trim(); const s = serviceDesk({ rows: 12 }); const files = { [JOB]: `env:\n      DESK_COMMIT: "${pin}"\n` }; for (let i = 0; i < 8 && mb; i += 1) files[`research/Q-${700 + i}-memo.md`] = `# Sample memo ${700 + i}\n\nMilestone: M1\n\n${crypto.randomBytes(Math.round((mb * 1e6) / 8)).toString('base64').replace(/(.{100})/g, '$1\n')}\n`;
  const head = commitTo(s, files, MADE - 4e6, 'The job'); const hub = path.join(new_('wh-'), REPO); execFileSync('git', ['clone', '-q', '--bare', s.dir, hub]); git(hub, ['config', 'uploadpack.allowAnySHA1InWant', 'true']); const dir = new_('wj-'); const clone = path.join(dir, 'clone'); const job = path.join(dir, 'job'); for (const c of [clone, job]) execFileSync('git', ['clone', '-q', '-b', 'main', hub, c]);
  // the set, made by the desk's code as the job makes it; the packed file is the check's own
  const f = (n) => path.join(dir, n); fs.writeFileSync(f('pulls.json'), JSON.stringify({ project: REPO, open: ['[]'], pages: [JSON.stringify({ data: { repository: { pullRequests: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } } } })] })); fs.writeFileSync(f('stop.json'), stopRecord());
  const m = await run(path.join(desk(), 'src/tools/ready-list.mjs'), ['--project', REPO, '--clone', job, '--commit', head, '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', iso(MADE), '--run', '7', '--out', f('set')]); assert.equal(m.code, 0, `the setting: ${m.said}`);
  const set = Object.fromEntries(['list', 'reads'].map((k) => [k, fs.readdirSync(f('set')).find((x) => x.endsWith(`-${k}.json.gz`))])); const assets = []; const kept = {}; const put = (name, bytes) => { const id = assets.length + 1; const at = f(`asset-${id}`); fs.writeFileSync(at, bytes); kept[id] = at; assets.push({ id, name, label: `7 ${iso(MADE)}`, size: bytes.length, state: 'uploaded', created_at: iso(MADE + 6e4), uploader: { login: 'github-actions[bot]', type: 'Bot' }, digest: `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`, url: `https://api.github.com/repos/${REPO}/releases/assets/${id}` }); };
  const reads = fs.readFileSync(f(`set/${set.reads}`)); const br = packed && packed(recordsOf({ reads })); put(set.reads, reads); if (br) put(set.reads.replace(/gz$/, 'br'), br); put(set.list, fs.readFileSync(f(`set/${set.list}`)));
  const answers = { rate_limit: { resources: { core: { remaining: 4000 } } }, 'releases/tags/desk-ready-list': { assets }, [`actions/workflows/${path.basename(JOB)}/runs`]: { workflow_runs: [{ status: 'completed', updated_at: iso(MADE + 6e4) }] }, 'actions/runs/7': { path: JOB, head_branch: 'main', head_sha: head, created_at: iso(MADE - 5e3), updated_at: iso(MADE + 65e3) }, activity: [{ ref: 'refs/heads/main', before: '0'.repeat(40), after: head, timestamp: iso(MADE - 4e6) }], pulls: [] };
  const bin = f('bin'); fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, 'gh'), GH, { mode: 0o755 }); fs.writeFileSync(f('world.json'), JSON.stringify({ repo: `repos/${REPO}/`, answers, files: kept }));
  const r = await run(WEEKLY, ['--project', REPO, '--clone', clone, '--desk', desk()], { PATH: `${bin}:${process.env.PATH}`, GH_WORLD: f('world.json') }); const no = f('world.json.unknown'); assert.ok(!fs.existsSync(no), `the setting: the script asks GitHub for what this check doesn't hold: ${fs.existsSync(no) && fs.readFileSync(no, 'utf8')}`); assert.notEqual(r.code, 2, `the check wasn't done: ${r.said}`); return { ...r, mb: br ? br.length / 1e6 : 0 };
}
const SIGN = /Time to leave old steps out/; // S-037 AC6: past 6.5 MB
 const passes = (r, why) => { assert.equal(r.code, 0, `${why}: ${r.said}`); assert.match(r.said, /PASSED/, why); assert.doesNotMatch(r.said, /DIFFERENT/, why); };
describe('S-033, the weekly check', { concurrency: 3 }, () => {
  test('AC5: a packed file that opens to the text of today\'s: nothing is found, and no sign', async () => { const r = await week((t) => pack(t)); passes(r, 'a true packed file'); assert.doesNotMatch(r.said, SIGN); });
  test('AC4, AC5: a set with no packed file: nothing is found', async () => { passes(await week(null), 'no packed file'); });
  test('AC5: a packed file that opens to another text is found, and the check says a set is different', async () => { const r = await week((t) => { const x = t.toString(); const y = x.replace('Sample', 'Simple'); assert.notEqual(x, y, 'the setting'); return pack(y); }); assert.equal(r.code, 1, `it wasn't found: ${r.said}`); assert.match(r.said, /DIFFERENT/); assert.doesNotMatch(r.said, /PASSED/); });
  test('AC5: a packed file that won\'t open is found', async () => { const r = await week((t) => { const b = pack(t); return b.subarray(0, b.length >> 1); }); assert.equal(r.code, 1, `it wasn't found: ${r.said}`); assert.match(r.said, /DIFFERENT/); });
  test('AC6: Service-Desk\'s packed file over 6.5 MB: the check says "Time to leave old steps out", and still finds nothing', async () => { const r = await week((t) => pack(t), 6.9); assert.ok(r.mb > 6.7 && r.mb < 7.5, `the setting: ${r.mb} MB`); passes(r, 'over 6.5 MB'); assert.match(r.said, SIGN, 'no sign'); });
});
