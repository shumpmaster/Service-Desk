// join-test: S-053/J2
// S-053 AC2, with S-037 AC4 and S-038 AC5: a step still to be told apart, named in the device's log by `put_right_open`, a list of
// steps' addresses (the owner's yes: L-0295).
// - The log never looks clean from the draw on, though the page be closed before the second reading ends, and the field is empty
//   or gone once the step is settled.
// - The weekly report counts such steps apart, on a line of their own: "<n> steps were still to be told apart", "1 step was …".
// The week's run below is s038-weekly.test.mjs's own, copied, as that file can't be loaded without running it. Check author,
// from specs/S-038.md (frozen 2026-12-27) and specs/S-053.md (frozen 2026-12-30), written blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../S-027/s027-desk.mjs';
import { commitTo, scratch, git, stopRecord, OWNER, SD } from '../S-027/s027-projects.mjs';
import { keep, MADE } from '../S-037/s037-lib.mjs';
import { bytes, phoneOf } from '../S-036/s036-then.mjs';
import { NOW, push } from './s038-story.mjs';
import { CUT } from './s038-set.mjs';
import { open, close, storage, database } from './s038-desk.mjs';
import { log } from './s038-early-cases.mjs';
import { settled, unsettled, neverClean, left, reported } from './s038-apart.mjs';
import { AT, between, moved, second } from './s038-between.mjs';

after(close);

const WEEKLY = path.join(ROOT, 'src/tools/ready-weekly.mjs'); const JOB = '.github/workflows/desk-ready-list.yml'; const REPO = `${OWNER}/${SD}`; const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z'); const new_ = (n) => fs.mkdtempSync(path.join(scratch(), n));
// The desk's code in a repository of its own, whose address ends as GitHub's does: the script makes each set again with
// the commit its own job named.
let deskAt = null; const desk = () => { if (deskAt) return deskAt; const d = path.join(new_('wd-'), REPO); fs.mkdirSync(d, { recursive: true }); execFileSync('git', ['init', '-q', '-b', 'main', d]); fs.cpSync(path.join(ROOT, 'src'), path.join(d, 'src'), { recursive: true, filter: (f) => !f.includes('node_modules') }); if (process.env.S038_MAKER) for (const n of ['tests/acceptance']) fs.cpSync(path.join(ROOT, n), path.join(d, n), { recursive: true }); git(d, ['add', '-A', '-f']); git(d, ['-c', 'user.name=t', '-c', 'user.email=t@agents.invalid', 'commit', '-q', '-m', 'The desk']); git(d, ['remote', 'add', 'origin', d]); deskAt = d; return d; };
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
async function week({ change = () => ({}), onBig = 0.02, logs = null } = {}) {
  const pin = git(desk(), ['rev-parse', 'HEAD']).trim(); const s = keep({ per: 85000, onBig }).sample;
  const head = commitTo(s, { [JOB]: `env:\n      DESK_COMMIT: "${pin}"\n` }, MADE - 6e5, 'The job'); const hub = path.join(new_('wh-'), REPO); execFileSync('git', ['clone', '-q', '--bare', s.dir, hub]); git(hub, ['config', 'uploadpack.allowAnySHA1InWant', 'true']); const dir = new_('wj-'); const clone = path.join(dir, 'clone'); const job = path.join(dir, 'job'); for (const c of [clone, job]) execFileSync('git', ['clone', '-q', '-b', 'main', hub, c]);
  const f = (n) => path.join(dir, n); fs.writeFileSync(f('pulls.json'), JSON.stringify({ project: REPO, open: ['[]'], pages: [JSON.stringify({ data: { repository: { pullRequests: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } } } })] })); fs.writeFileSync(f('stop.json'), stopRecord());
  const m = await run(path.join(desk(), 'src/tools/ready-list.mjs'), ['--project', REPO, '--clone', job, '--commit', head, '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', iso(MADE), '--run', '7', '--out', f('set')]); assert.equal(m.code, 0, `the setting: ${m.said}`);
  const set = {}; const names = {}; for (const n of fs.readdirSync(f('set'))) { const x = n.match(/-(list|new|reads)\.json\.(gz|br)$/); if (x) { set[`${x[1]}.${x[2]}`] = fs.readFileSync(f(`set/${n}`)); names[`${x[1]}.${x[2]}`] = n; } } assert.deepEqual(Object.keys(set).sort(), CUT, 'the files the job made');
  Object.assign(set, change(set)); const assets = []; const kept = {}; for (const x of ['reads.br', 'reads.gz', 'new.br', 'new.gz', 'list.br', 'list.gz']) { const bytes = set[x]; if (!bytes) continue; const id = assets.length + 1; kept[id] = f(`asset-${id}`); fs.writeFileSync(kept[id], bytes); assets.push({ id, name: names[x], label: `7 ${iso(MADE)}`, size: bytes.length, state: 'uploaded', created_at: iso(MADE + 6e4), uploader: { login: 'github-actions[bot]', type: 'Bot' }, digest: `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`, url: `https://api.github.com/repos/${REPO}/releases/assets/${id}` }); }
  const answers = { rate_limit: { resources: { core: { remaining: 4000 } } }, 'releases/tags/desk-ready-list': { assets }, [`actions/workflows/${path.basename(JOB)}/runs`]: { workflow_runs: [{ status: 'completed', updated_at: iso(MADE + 6e4) }] }, 'actions/runs/7': { path: JOB, head_branch: 'main', head_sha: head, created_at: iso(MADE - 5e3), updated_at: iso(MADE + 65e3) }, activity: [{ ref: 'refs/heads/main', before: '0'.repeat(40), after: head, timestamp: iso(MADE - 6e5) }], pulls: [] };
  const bin = f('bin'); fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, 'gh'), GH, { mode: 0o755 }); fs.writeFileSync(f('world.json'), JSON.stringify({ repo: `repos/${REPO}/`, answers, files: kept }));
  const r = await run(WEEKLY, ['--project', REPO, '--clone', clone, '--desk', desk(), ...(logs ? ['--logs', logs(dir)] : [])], { PATH: `${bin}:${process.env.PATH}`, GH_WORLD: f('world.json') }); const no = f('world.json.unknown'); assert.ok(!fs.existsSync(no), `the setting: the script asks GitHub for what this check doesn't hold: ${fs.existsSync(no) && fs.readFileSync(no, 'utf8')}`); assert.notEqual(r.code, 2, `the check wasn't done: ${r.said}`); return r;
}
describe('S-038, still to be told apart', { concurrency: 1 }, () => {
  test('S-037 AC4, S-038 AC5: a step confirmed wrongly, then a push: the log notes it in the draw as still to be told apart, and takes that away once it is settled; closed before that, the page leaves the note, and the next opening keeps it', { timeout: 900000 }, async (t) => {
    // The log as it stands after each writing, and the whole phone as it was at the first note: that is a page closed just then.
    const own = { store: storage(), base: database() }; const logs = []; let then = null; const write = own.store.setItem; own.store.setItem = (k, v) => { write(k, v); if (!/"list"/.test(String(v))) return; const l = structuredClone(log(own)).filter((x) => x.confirmed_ms > 0 || settled([x]).length || unsettled([x]).length); if (!l.length) return; logs.push(l); if (!then && unsettled(l).length) then = bytes(own); };
    const o = await between({ wrong: true, later: second, own, step: 50 }); const last = o.looks.at(-1).log; close(); assert.ok(logs.length, 'the setting: the log isn\'t written where this check looks, the phone\'s storage'); t.diagnostic(`the log's line was written ${logs.length} times`); const errs = (l, z) => [...neverClean(l, [o.bad]), ...left(z)]; assert.deepEqual(neverClean([o.looks[0].log], [o.bad]), [], 'the log in the draw itself'); assert.deepEqual(errs(logs, last), []); assert.ok(then, 'no step was ever noted as still to be told apart, though something new had been read since it was confirmed');
    const phone = phoneOf(then, { store: storage(), base: database() }); const d = await open(o.s, o.set, { put: o.put, at: NOW + 600000, own: phone }); await d.pass(60000); const next = log(d); close(); assert.deepEqual(neverClean([next], [o.bad]), [], 'after the next opening');
    const clean = [{ ...last[0], put_right: undefined, put_right_open: undefined }]; for (const [what, l, z] of [['the log clean till the line comes', [clean, last], last], ['the note never taken away', logs, [{ ...last[0], put_right_open: [o.bad] }]], ['put right and still open', [[{ ...last[0], put_right: [o.bad], put_right_open: [o.bad] }]], last]]) assert.ok(errs(l, z).length, `the check itself: the planted fault "${what}" isn't found`);
  });
  test('S-038 AC5: the weekly report counts a step still to be told apart by itself, not among those put right', { timeout: 900000 }, async () => {
    const at = (h) => iso(MADE - h * 36e5); const id = (x) => `${REPO}/commit/${x.repeat(40)}`; const line = (h, more = {}) => JSON.stringify({ at: at(h), event: 'list', project: REPO, rows_ms: 3000, confirmed_ms: 41000, set: 'a'.repeat(40), refused: [], ...more });
    const r = await week({ logs: (dir) => { const d = path.join(dir, 'logs'); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'iphone.jsonl'), `${[line(3), line(9, { put_right: [id('b')] }), line(12, { put_right: [id('c')] }), line(15, { put_right_open: [id('d')] })].join('\n')}\n`); return d; } }); const n = { right: 2, open: 1 }; assert.deepEqual(reported(r.said, n), [], r.said);
    for (const [what, said] of Object.entries({ 'counted as put right': '3 steps put right', 'left out': '2 steps put right', 'called none': '2 steps put right\n0 steps were still to be told apart', 'on the same line': '2 steps put right, 1 step was still to be told apart' })) assert.ok(reported(said, n).length, `the check itself: the planted fault "${what}" isn't found`);
  });
  // The page's own lines, as it wrote them, read by the real weekly report. A line whose step can never be settled is one that keeps
  // its note: in form the closed page's. Only `at` is changed, to put the lines in the week the report reads.
  test('S-053 AC2, J2: what the page writes in its log is what the weekly report counts: a page closed before the step was settled, one put right, some settled as right all along, and an older log without the field', { timeout: 900000 }, async (t) => {
    const wrong = await between({ wrong: true, later: second, step: 50 }); close(); const [shut] = wrong.looks[0].log; const [put] = wrong.looks.at(-1).log; assert.deepEqual(unsettled([shut]), [wrong.bad], 'the draw\'s line doesn\'t name the step as still to be told apart'); assert.deepEqual([settled([put]), unsettled([put])], [[wrong.bad], []], 'the last line isn\'t of one step put right');
    const right = await between({ later: (s) => push(s, 'Change S-105', moved(s, 'specs/S-105.md', 'milestones: M2', 'milestones: M1'), { spec: 'S-105', at: AT }) }); close(); const [not] = right.looks.at(-1).log; t.diagnostic(`in the draw: ${unsettled(right.looks[0].log).length} still to be told apart, in the end none`); assert.deepEqual([settled([not]), unsettled([not])], [[], []], 'steps confirmed rightly are still noted');
    for (const l of [put, not]) for (const k of ['put_right', 'put_right_open']) assert.ok(!(k in l) || l[k].length, `${k} stands empty in the log, and is left out where there is none`);
    const old = { ...not }; delete old.put_right; delete old.put_right_open; const lines = [shut, put, not, old].map((l, i) => JSON.stringify({ ...l, at: iso(MADE - (3 + 3 * i) * 36e5) }));
    const r = await week({ logs: (dir) => { const d = path.join(dir, 'logs'); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'iphone.jsonl'), `${lines.join('\n')}\n`); return d; } }); assert.deepEqual(reported(r.said, { right: 1, open: 1 }), [], r.said);
  });
});
