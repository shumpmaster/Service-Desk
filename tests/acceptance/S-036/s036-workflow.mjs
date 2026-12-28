// The job's workflow, read as GitHub reads it: when a start goes on, in which queue, and what its second half puts up and
// clears. Check author, from specs/S-036.md (AC5, "When a check of main fails"; J2). Not a test file.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { scratch, OWNER } from './s036-repo.mjs';

const py = 'import sys,yaml,json\nd=yaml.safe_load(sys.stdin)\nd["on"]=d.pop(True,d.get("on"))\nprint(json.dumps(d,default=str))';
export const parse = (t) => JSON.parse(execFileSync('python3', ['-c', py], { input: t, encoding: 'utf8' }));

// ---------- GitHub's expressions ----------
// One expression over a context. Comparison ignores case, as GitHub's does; a missing property is null, which equals ''.
export function evaluate(src, ctx) {
  const t = src.match(/'(?:[^']|'')*'|&&|\|\||[=!<>]=|[<>!()[\].,*]|-?\d+(?:\.\d+)?|[A-Za-z_][\w-]*/g) || []; let i = 0; const num = (v) => (v === null || v === false || v === '' ? 0 : v === true ? 1 : Number(v));
  const eq = (a, b) => (typeof a === 'string' && typeof b === 'string' ? a.toLowerCase() === b.toLowerCase() : typeof a === typeof b ? a === b : num(a) === num(b)); const str = (v) => (v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)); const truthy = (v) => !(v === null || v === undefined || v === false || v === 0 || v === '' || Number.isNaN(v));
  const F = { contains: (a, b) => (Array.isArray(a) ? a.some((x) => eq(x, b)) : str(a).toLowerCase().includes(str(b).toLowerCase())), startsWith: (a, b) => str(a).toLowerCase().startsWith(str(b).toLowerCase()), endsWith: (a, b) => str(a).toLowerCase().endsWith(str(b).toLowerCase()), format: (f, ...a) => str(f).replace(/\{(\d+)\}/g, (_, k) => str(a[k])), fromJSON: (s) => JSON.parse(s), toJSON: (v) => JSON.stringify(v), join: (a, s = ',') => [].concat(a).map(str).join(s), success: () => true, always: () => true, failure: () => false, cancelled: () => false };
  const prim = () => { const x = t[i++]; if (x === '(') { const v = or(); assert.equal(t[i++], ')'); return v; } if (x === '!') return !truthy(post()); if (x[0] === "'") return x.slice(1, -1).replace(/''/g, "'"); if (/^-?\d/.test(x)) return Number(x); if (['true', 'false', 'null'].includes(x)) return JSON.parse(x); if (t[i] === '(') { assert.ok(F[x], `the setting: the function ${x} (s036-workflow.mjs)`); i += 1; const a = []; while (t[i] !== ')') { a.push(or()); if (t[i] === ',') i += 1; } i += 1; return F[x](...a); } assert.ok(x in ctx, `the setting: the context ${x} (s036-workflow.mjs) in ${src}`); return ctx[x]; };
  const post = () => { let v = prim(); for (;;) { if (t[i] === '.') { i += 1; const k = t[i++]; v = k === '*' ? Object.values(v || {}) : v === null || v === undefined ? null : v[k] ?? null; } else if (t[i] === '[') { i += 1; const k = or(); assert.equal(t[i++], ']'); v = v === null || v === undefined ? null : v[k] ?? null; } else return v; } };
  const cmp = () => { let a = post(); while (['==', '!=', '<', '>', '<=', '>='].includes(t[i])) { const o = t[i++]; const b = post(); a = o === '==' ? eq(a, b) : o === '!=' ? !eq(a, b) : o === '<' ? num(a) < num(b) : o === '>' ? num(a) > num(b) : o === '<=' ? num(a) <= num(b) : num(a) >= num(b); } return a; };
  const and = () => { let a = cmp(); while (t[i] === '&&') { i += 1; const b = cmp(); a = truthy(a) ? b : a; } return a; }; const or = () => { let a = and(); while (t[i] === '||') { i += 1; const b = and(); a = truthy(a) ? a : b; } return a; };
  const v = or(); assert.equal(i, t.length, `the setting: this check can't read ${src}`); return v;
}
export const fill = (s, ctx) => String(s).replace(/\$\{\{([\s\S]*?)\}\}/g, (_, e) => { const v = evaluate(e.trim(), ctx); return v === null || v === undefined ? '' : String(v); });
export const yes = (cond, ctx) => { if (cond === undefined) return true; const s = String(cond).trim(); const v = evaluate(s.replace(/^\$\{\{([\s\S]*)\}\}$/, '$1').trim(), ctx); return !(v === null || v === false || v === '' || v === 0); };

// ---------- one start ----------
const full = (owner, name) => ({ full_name: `${owner}/${name}`, name, fork: owner !== OWNER, owner: { login: owner } });
// The context of a start: by `event`, or by a workflow's run that ended (`of`).
export function context(repo, event, of = {}, run = '777') {
  const r = full(OWNER, repo); const w = event === 'workflow_run' ? { action: 'completed', repository: r, workflow: { name: of.name || 'governance' }, workflow_run: { id: 5, name: 'governance', event: 'push', status: 'completed', conclusion: 'failure', head_branch: 'main', head_sha: 'a'.repeat(40), run_attempt: 1, path: '.github/workflows/governance.yml', repository: r, head_repository: full(of.owner || OWNER, repo), pull_requests: [], actor: { login: OWNER }, ...of } } : { repository: r };
  return { github: { event_name: event, event: w, ref: 'refs/heads/main', ref_name: 'main', repository: `${OWNER}/${repo}`, repository_owner: OWNER, run_id: run, run_number: run.slice(-2), run_attempt: 1, workflow: 'desk-ready-list', sha: 'b'.repeat(40), token: 'sample', actor: OWNER }, vars: {}, inputs: {}, env: {} };
}
// { goes, group }: whether its first job runs, and the queue it enters.
export function begin(d, ctx) { const jobs = Object.values(d.jobs); const first = jobs.find((j) => !j.needs); const c = typeof d.concurrency === 'string' ? { group: d.concurrency } : d.concurrency || {}; return { goes: yes(first.if, ctx), group: fill(c.group || '', ctx) }; }

// ---------- its second half, run ----------
const GH = new URL('../S-033/s033d-gh.mjs', import.meta.url).pathname;
export function publisher(d) {
  const j = Object.values(d.jobs).find((x) => (x.permissions || {}).contents === 'write'); assert.ok(j, 'no job may write to the release'); const st = { there: false, assets: [], states: [], n: 100, up: 0, dies: null }; const bin = fs.mkdtempSync(path.join(scratch(), 'gh-')); fs.symlinkSync(GH, path.join(bin, 'gh')); const S = path.join(bin, 'state.json');
  // files: the names the first job hands on. An output this check doesn't know is "true" where its name speaks of checks or a small file and one is handed on.
  return (files, run) => {
    const dir = fs.mkdtempSync(path.join(scratch(), 'job-')); fs.mkdirSync(path.join(dir, 'set')); for (const f of files) fs.writeFileSync(path.join(dir, 'set', f), `${f} of run ${run}`); fs.writeFileSync(path.join(dir, 'set/withdrawn.json'), '[]'); Object.assign(st, { up: 0, dies: null, states: [] }); fs.writeFileSync(S, JSON.stringify(st)); const made = '2026-12-24T12:00:00Z'; const small = files.some((f) => /-checks-/.test(f)); const list = files.some((f) => /-list\.json/.test(f));
    const outputs = new Proxy({ made: String(list), withdrawn: 'false', at: made }, { get: (o, k) => (k in o ? o[k] : /check|small/i.test(String(k)) ? String(small) : '') }); const ctx = { ...context('Service-Desk', 'push', {}, run), needs: { make: { result: 'success', outputs } }, steps: {} }; const first = Object.keys(d.jobs).find((k) => !d.jobs[k].needs); ctx.needs[first] = ctx.needs.make;
    if (!yes(j.if, ctx)) return { ran: false, names: st.assets.map((x) => x.name), assets: st.assets }; let said = '';
    for (const s of j.steps) { if (!s.run || !yes(s.if, ctx)) continue; const env = Object.fromEntries(Object.entries({ ...j.env, ...s.env }).map(([k, v]) => [k, fill(v, ctx)])); const r = spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', fill(s.run, ctx)], { cwd: dir, encoding: 'utf8', env: { PATH: `${bin}:${process.env.PATH}`, HOME: dir, GH_STATE: S, GITHUB_REPOSITORY: `${OWNER}/Service-Desk`, GITHUB_RUN_ID: run, GITHUB_STEP_SUMMARY: path.join(dir, 'summary'), GITHUB_OUTPUT: path.join(dir, 'output'), ...env } }); said += r.stdout + r.stderr; assert.ok(!/the setting:/.test(said), said); assert.equal(r.status, 0, `the job ended with ${r.status}: ${said}`); }
    Object.assign(st, JSON.parse(fs.readFileSync(S, 'utf8'))); return { ran: true, names: st.assets.map((x) => x.name), assets: st.assets, made };
  };
}
