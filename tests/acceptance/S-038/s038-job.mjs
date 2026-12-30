// The job that makes the ready-made list, run whole: both its halves, every step of its own scripts in turn as GitHub runs them, with
// stand-ins for GitHub, the network and the desk's tools (s038-job-hand.mjs). The sets are the desk's own maker's, one good and one
// that failed its proof. Check author, from specs/S-038.md AC5 (frozen 2026-12-27) and not from the workflow. Not a test file.
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stopRecord, head, append, T0, HOUR } from '../S-027/s027-projects.mjs';
import { scratch, OWNER } from '../S-036/s036-repo.mjs';
import { ROOT } from '../S-027/s027-desk.mjs';
import { parse, context, evaluate, fill } from '../S-036/s036-workflow.mjs';
import { story } from './s038-story.mjs';
import { pullsOf } from './s038-desk.mjs';
import { cutLimit } from './s038-set.mjs';

const HAND = fileURLToPath(new URL('./s038-job-hand.mjs', import.meta.url)); const AT = '2026-12-24T12:00:00Z';
// One sample project, its good set and the one the maker gives with a kind of key left out: { r, good, failed }, each { dir, line, out, err, summary, names }: the
// three places it writes to are kept apart, as the job's step reads one of them.
function run(r, pulls, env) {
  const d = fs.mkdtempSync(path.join(scratch(), 'made-')); const f = (n) => path.join(d, n); fs.mkdirSync(f('out')); fs.writeFileSync(f('pulls.json'), JSON.stringify(pulls)); fs.writeFileSync(f('stop.json'), stopRecord()); fs.writeFileSync(f('summary'), '');
  const x = spawnSync(process.execPath, [path.join(ROOT, 'src/tools/ready-list.mjs'), '--project', `${OWNER}/${r.name}`, '--clone', r.dir, '--commit', head(r), '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', AT, '--run', '700', '--out', f('out')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: f('summary'), HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9', ...env } }); assert.equal(x.status, 0, x.stdout + x.stderr);
  const line = `${x.stdout}\n${x.stderr}`.split('\n').filter((l) => /^\{.*\}$/.test(l)); assert.equal(line.length, 1, 'the setting: the maker prints one line of facts'); return { dir: f('out'), names: fs.readdirSync(f('out')).sort(), line: JSON.parse(line[0]), raw: line[0], out: x.stdout, err: x.stderr, summary: fs.readFileSync(f('summary'), 'utf8') };
}
let made = null; export const sets = () => (made ||= (async () => { const s = story(); const { r } = s; const pulls = pullsOf(s); const cut = { READY_NEW_RECORDS_MOST: String(await cutLimit(r, { pulls })) }; const good = run(r, pulls, cut); const failed = run(r, pulls, { ...cut, READY_LEAVE_OUT: 's' }); assert.deepEqual([good.line.unproved, failed.line.unproved], [null, 's'], 'the setting: what the maker says of the two');
  // The same project a commit later, with its good set; and the first commit's set as it is where nothing is cut.
  const later = { ...r, dir: path.join(fs.mkdtempSync(path.join(scratch(), 'later-')), 'x') }; fs.cpSync(r.dir, later.dir, { recursive: true }); append(later.dir, [{ branch: 'main', at: T0 + 2000 * HOUR, message: 'One commit more', files: { 'docs/one-more.md': 'One more.\n' } }]); assert.notEqual(head(later), head(r)); const next = run(later, pulls, cut); assert.equal(next.line.unproved, null, 'the setting: the next set passes');
  const whole = run(r, pulls, {}); assert.ok(!whole.names.some((n) => /-new\./.test(n)) && !('unproved' in whole.line), 'the setting: a set not cut'); return { r, later, good, failed, next, whole }; })());
// A set as the maker gave it, but its line saying otherwise. `f(line)`: the line, or any text in its place.
export const saying = (set, f) => { const l = f(structuredClone(set.line)); const t = (x) => x.replace(set.raw, () => (typeof l === 'string' ? l : JSON.stringify(l))); return { ...set, out: t(set.out), err: t(set.err) }; };

export function job(text, project, version = 3) {
  const d = parse(text); const [one, two] = [Object.keys(d.jobs).find((k) => !d.jobs[k].needs), Object.keys(d.jobs).find((k) => d.jobs[k].needs)]; assert.ok(one && two, 'the setting: a job of two halves'); const H = fs.mkdtempSync(path.join(scratch(), 'hand-')); fs.mkdirSync(path.join(H, 'bytes')); fs.mkdirSync(path.join(H, 'bin')); for (const n of ['gh', 'curl', 'node']) fs.writeFileSync(path.join(H, 'bin', n), `#!/bin/bash\nexec ${process.execPath} ${HAND} ${n} "$@"\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(H, 'release.json'), JSON.stringify({ there: false, assets: [], n: 100, log: [] })); let run = 700;
  // One start by `event`. `maker`: the set it gives, or { code }: it falls. `down`: parts of a set that the release doesn't give this time.
  const go = ({ maker, event = 'push', down = [], stop = stopRecord(), at: from = project }) => {
    run += 1; fs.writeFileSync(path.join(H, 'plan.json'), JSON.stringify({ maker, down, stop })); fs.writeFileSync(path.join(H, 'called'), ''); const ctx0 = context('Service-Desk', event, {}, String(run)); const store = {}; const needs = {}; const res = {}; let said = '';
    for (const name of [one, two]) {
      const j = d.jobs[name]; const cx = { ...ctx0, needs, steps: {}, job: {}, runner: { temp: '/tmp', os: 'Linux' } }; let ok = true; const lead = name === two ? needs[one].result === 'success' : true; const yes = (c, good) => { const e = c === undefined ? 'success()' : String(c).trim().replace(/^\$\{\{([\s\S]*)\}\}$/, '$1').trim(); const full = /\b(success|failure|always|cancelled)\(\)/.test(e) ? e : `success() && (${e})`; return !!evaluate(full.replace(/\bsuccess\(\)/g, String(good)).replace(/\bfailure\(\)/g, String(!good)), cx) && evaluate(full.replace(/\bsuccess\(\)/g, String(good)).replace(/\bfailure\(\)/g, String(!good)), cx) !== ''; };
      if (!yes(j.if, lead)) { needs[name] = { result: 'skipped', outputs: {} }; res[name] = { result: 'skipped', steps: [] }; continue; }
      const dir = fs.mkdtempSync(path.join(scratch(), 'job-')); const steps = []; cx.env = Object.fromEntries(Object.entries({ ...d.env, ...j.env }).map(([k, v]) => [k, fill(v, cx)])); const envFile = path.join(dir, '.env-file'); fs.writeFileSync(envFile, '');
      for (const [i, s] of j.steps.entries()) {
        const env = { ...cx.env, ...Object.fromEntries(Object.entries(s.env || {}).map(([k, v]) => [k, fill(v, cx)])) }; const mark = (outcome, outputs = {}) => { const soft = outcome === 'failure' && !!s['continue-on-error']; if (outcome === 'failure' && !soft) ok = false; steps.push({ name: s.name || s.uses || s.id || `step ${i + 1}`, outcome }); if (s.id) cx.steps[s.id] = { outcome, conclusion: soft ? 'success' : outcome, outputs }; };
        if (!yes(s.if, ok)) { mark('skipped'); continue; }
        if (s.uses) { const w = Object.fromEntries(Object.entries(s.with || {}).map(([k, v]) => [k, fill(v, cx)])); const at = path.join(dir, w.path || '.');
          if (/^actions\/checkout@/.test(s.uses)) { if (w.repository && w.path === 'desk') { fs.mkdirSync(path.join(at, 'src/lib'), { recursive: true }); fs.writeFileSync(path.join(at, 'package.json'), '{"type":"module"}'); fs.writeFileSync(path.join(at, 'src/lib/ready.js'), `export const READY_VERSION = ${version};\n`); } else execFileSync('git', ['clone', '-q', from.dir, at]); mark('success'); } else if (/^actions\/setup-node@/.test(s.uses)) mark('success'); else if (/^actions\/upload-artifact@/.test(s.uses)) { if (!fs.existsSync(at) || !fs.readdirSync(at).length) { mark('failure'); said += 'no files were found to hand on\n'; } else { const k = fs.mkdtempSync(path.join(scratch(), 'art-')); fs.cpSync(at, k, { recursive: true }); store[w.name] = k; mark('success'); } } else if (/^actions\/download-artifact@/.test(s.uses)) { if (!store[w.name]) mark('failure'); else { fs.cpSync(store[w.name], at, { recursive: true }); mark('success'); } } else assert.fail(`the setting: this check doesn't know ${s.uses}`); continue; }
        const o = path.join(dir, `.out-${i}`); fs.writeFileSync(o, ''); const r = spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', fill(s.run, cx)], { cwd: s['working-directory'] ? path.join(dir, fill(s['working-directory'], cx)) : dir, encoding: 'utf8', timeout: 60000, env: { PATH: `${path.join(H, 'bin')}:${process.env.PATH}`, HOME: dir, RUNNER_TEMP: dir, S038_HAND: H, GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: 'shumpmaster/Service-Desk', GITHUB_RUN_ID: String(run), GITHUB_EVENT_NAME: event, GITHUB_REF: 'refs/heads/main', GITHUB_STEP_SUMMARY: path.join(dir, '.summary'), GITHUB_OUTPUT: o, GITHUB_ENV: envFile, ...env } });
        said += `--- ${s.name || s.id}\n${r.stdout}${r.stderr}`; assert.ok(!/the setting:/.test(r.stdout + r.stderr), r.stdout + r.stderr); const outputs = {}; const t = fs.readFileSync(o, 'utf8').split('\n'); for (let k = 0; k < t.length; k += 1) { const h = t[k].match(/^([\w-]+)<<(.+)$/); if (h) { const l = []; for (k += 1; t[k] !== h[2] && k < t.length; k += 1) l.push(t[k]); outputs[h[1]] = l.join('\n'); } else if (t[k].includes('=')) outputs[t[k].slice(0, t[k].indexOf('='))] = t[k].slice(t[k].indexOf('=') + 1); } mark(r.status === 0 ? 'success' : 'failure', outputs);
      }
      const outputs = Object.fromEntries(Object.entries(j.outputs || {}).map(([k, v]) => [k, fill(v, cx)])); needs[name] = { result: ok ? 'success' : 'failure', outputs }; res[name] = { result: needs[name].result, steps, outputs }; const m = path.join(dir, '.summary'); if (fs.existsSync(m)) said += `--- summary\n${fs.readFileSync(m, 'utf8')}`;
    }
    const st = JSON.parse(fs.readFileSync(path.join(H, 'release.json'), 'utf8')); const log = st.log.splice(0); fs.writeFileSync(path.join(H, 'release.json'), JSON.stringify(st)); const called = fs.readFileSync(path.join(H, 'called'), 'utf8').split('\n').filter(Boolean);
    return { run: String(run), first: res[one], second: res[two], red: Object.values(res).some((x) => x.result === 'failure'), names: st.assets.map((x) => x.name), labels: Object.fromEntries(st.assets.map((x) => [x.name, x.label])), log, called, said, made: called.some((c) => /ready-list\.mjs/.test(c) && / --clone /.test(c)) };
  };
  // Other bytes for the release's files whose names match.
  const spoil = (re, b) => { const l = JSON.parse(fs.readFileSync(path.join(H, 'release.json'), 'utf8')).assets.filter((x) => re.test(x.name)); assert.ok(l.length, `the setting: no file like ${re}`); for (const x of l) fs.writeFileSync(path.join(H, 'bytes', String(x.id)), b); };
  return { go, spoil };
}
