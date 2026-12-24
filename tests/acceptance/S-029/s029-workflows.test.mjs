// S-029 AC2 and AC3 in the two workflows and the risk class. Everything but what the plan adds is held to what the
// workflows were at the freeze (s029-workflows.json, read from desk-build.yml and desk-deploy.yml at ca80b2c0); the new
// step that looks for changed files is run, by the shell GitHub gives it, in small repositories merged as GitHub merges
// a pull request. Check author, from specs/S-029.md (frozen 2026-12-23), before any work exists.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { HERE, copy, read, scratch, run } from './s029-copy.mjs';

const WAS = JSON.parse(fs.readFileSync(path.join(HERE, 's029-workflows.json'), 'utf8'));
const python = (code, input) => execFileSync('python3', ['-c', code], { input, encoding: 'utf8' });
const yaml = (text) => JSON.parse(python('import sys, json, yaml\nd = yaml.safe_load(sys.stdin.read())\nprint(json.dumps({("on" if k is True else k): v for k, v in d.items()}))', text));
const LOOK = 'git diff --no-renames --name-only HEAD^1 HEAD -- src tests';

// GitHub's `if:`, as far as such a step needs it: names, strings, == != && || ! and brackets. Anything else is refused.
function holds(expression, context) {
  if (expression === undefined) return true; if (typeof expression === 'boolean') return expression;
  const js = String(expression).trim().replace(/^\$\{\{([\s\S]*)\}\}$/, '$1').replace(/'(?:[^']|'')*'|[A-Za-z_][\w-]*(?:\.[\w-]+)*(?:\(\))?|==|!=|&&|\|\||[!()\s]|[\s\S]/g, (t) => {
    if (/^'/.test(t)) return JSON.stringify(t.slice(1, -1).replaceAll('\'\'', '\'')); if (/^(==|!=|&&|\|\||[!()\s])$/.test(t)) return t; if (t === 'success()' || t === 'true') return 'true'; if (t === 'false') return 'false';
    if (/^(github|steps|env)\./.test(t)) return JSON.stringify(t.split('.').reduce((o, k) => (o == null ? o : o[k]), context) ?? ''); throw new Error(`this check cannot read "${t}" in the if: ${expression}`);
  });
  return !!new Function(`return (${js});`)(); // eslint-disable-line no-new-func
}
const git = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=x', '-c', 'user.email=x@example.invalid', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
// The checkout of a pull request: a merge of `change`'s branch into its base, the base first.
function pull(change) {
  const dir = fs.mkdtempSync(path.join(scratch(), 'g-')); const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  git(dir, 'init', '-q', '-b', 'main'); const long = Array.from({ length: 60 }, (_, i) => `line ${i}\n`).join(''); for (const f of ['src/public/app.js', 'src/public/stays.js', 'tests/desk/a.test.mjs', 'docs/LEDGER.md', 'questions/q.md']) put(f, `${f}\n${long}`); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'base');
  git(dir, 'checkout', '-qb', 'work'); change({ put, rm: (f) => git(dir, 'rm', '-q', f), mv: (a, b) => { fs.mkdirSync(path.dirname(path.join(dir, b)), { recursive: true }); git(dir, 'mv', a, b); } }); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'work');
  git(dir, 'checkout', '-q', 'main'); put('src/public/other.js', 'main moved on\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'main moves on'); git(dir, 'merge', '-q', '--no-ff', '-m', 'merge', 'work'); return dir;
}
async function step(s, dir) { // runs a step's script as GitHub does and gives its outcome and what it noted
  const [f, out, env] = ['s.sh', 'out', 'env'].map((x) => path.join(fs.mkdtempSync(path.join(scratch(), 's-')), x)); fs.writeFileSync(f, s.run); fs.writeFileSync(out, ''); fs.writeFileSync(env, '');
  const args = s.shell === 'bash' ? ['--noprofile', '--norc', '-eo', 'pipefail', f] : ['-e', f]; const r = await run('bash', args, { cwd: dir, env: { ...(s.env || {}), GITHUB_OUTPUT: out, GITHUB_ENV: env } });
  const notes = (x) => Object.fromEntries([...fs.readFileSync(x, 'utf8').matchAll(/^([\w-]+)<<(\S+)\n([\s\S]*?)\n?^\2$|^([\w-]+)=(.*)$/gm)].map((m) => (m[1] ? [m[1], m[3]] : [m[4], m[5]]))); return { ...r, outputs: notes(out), env: notes(env) };
}

describe('S-029 the workflows', { concurrency: 1 }, () => {
  let dir; const build = () => yaml(read(dir, '.github/workflows/desk-build.yml')); const at = (steps) => steps.findIndex((s) => s.name === 'Build and test');
  test('the copy', async () => { dir = await copy(); });

  test('AC2: desk-build gains fetch-depth 2, a step after "Build and test" and a last step "Browser check"; its triggers, rights, one job and other steps stay', () => {
    const is = build(); const steps = is.jobs.build.steps; const i = at(steps); assert.equal(steps.length, WAS.build.jobs.build.steps.length + 2, 'two steps more'); assert.equal(i, steps.length - 3, '"Build and test", then the two');
    const [look, check] = steps.slice(-2); assert.equal(steps[0].with['fetch-depth'], 2, 'the checkout\'s fetch-depth');
    const rest = structuredClone(is); rest.jobs.build.steps = steps.slice(0, -2).map((s, k) => { if (k) return s; const w = { ...s.with }; delete w['fetch-depth']; return { ...s, with: w }; }); assert.deepEqual(rest, WAS.build);
    assert.ok(look.run.includes(LOOK), `the step runs \`${LOOK}\``); assert.equal(check.name, 'Browser check'); assert.equal(String(check.run).trim(), 'node tests/desk/browser/s029-joined.mjs');
    for (const s of [look, check]) { assert.ok(!('continue-on-error' in s), `${s.name}: its failure must fail the job`); assert.doesNotMatch(JSON.stringify(s), /secrets\./); assert.ok(!('uses' in s)); }
    // Nothing else may be on them: with `working-directory: src`, git would find no changed file and the check would be skipped each time, unseen.
    for (const s of [look, check]) { assert.deepEqual(Object.keys(s).filter((k) => !['name', 'id', 'if', 'run', 'shell'].includes(k)), [], `"${s.name}" carries more than a name, an id, a condition, its command and its shell`); assert.ok(s.shell === undefined || s.shell === 'bash', `"${s.name}": shell`); }
  });
  test('AC2: the browser check runs on a pull request that changes src/** or tests/**, and is skipped, the job passing, on any other and on a push to main', async () => {
    const [look, check] = build().jobs.build.steps.slice(-2); assert.equal(check.name, 'Browser check'); const errs = [];
    const cases = [
      ['a page file changed', true, ({ put }) => put('src/public/app.js', 'x')], ['a test changed', true, ({ put }) => put('tests/desk/a.test.mjs', 'x')], ['a file added under src/, its name with spaces', true, ({ put }) => put('src/public/a b.js', 'x')],
      ['a file taken out of src/', true, ({ rm }) => rm('src/public/app.js')], ['a file moved from src/ to docs/', true, ({ mv }) => mv('src/public/app.js', 'docs/app.js')], ['two thousand files changed', true, ({ put }) => { for (let i = 0; i < 2000; i += 1) put(`tests/desk/fixtures/a-file-with-a-long-name-so-that-the-list-is-long-${i}.txt`, `${i}`); }],
      ['only a question filed', false, ({ put }) => put('questions/new.md', 'x')], ['only records and a workflow', false, ({ put }) => { put('docs/LEDGER.md', 'x'); put('.github/workflows/x.yml', 'x'); put('docs/src/a.md', 'x'); }],
    ];
    for (const [what, want, change] of cases) {
      const d = pull(change); const github = { event_name: 'pull_request' }; assert.ok(holds(look.if, { github, steps: {}, env: {} }), 'the step that looks runs on a pull request');
      const r = await step(look, d); if (r.code !== 0) errs.push(`${what}: the step that looks ended with ${r.code}: ${r.out}`);
      const runs = holds(check.if, { github, steps: look.id ? { [look.id]: { outputs: r.outputs, outcome: 'success', conclusion: 'success' } } : {}, env: r.env }); if (runs !== want) errs.push(`${what}: the browser check ${runs ? 'runs' : 'is skipped'}`);
    }
    const github = { event_name: 'push' }; if (holds(look.if, { github, steps: {}, env: {} })) errs.push('the step that looks runs on a push to main'); if (holds(check.if, { github, steps: look.id ? { [look.id]: { outputs: {}, outcome: 'skipped', conclusion: 'skipped' } } : {}, env: {} })) errs.push('the browser check runs on a push to main');
    assert.deepEqual(errs, []);
  });
  test('AC2: if git fails, the step that looks fails, and the job with it', async () => {
    const look = build().jobs.build.steps.at(-2); assert.ok(look.run.includes(LOOK)); const d = fs.mkdtempSync(path.join(scratch(), 'g-')); git(d, 'init', '-q'); fs.writeFileSync(path.join(d, 'a'), 'x'); git(d, 'add', '-A'); git(d, 'commit', '-qm', 'one commit, with no base beside it');
    const r = await step(look, d); assert.match(r.out, /HEAD\^1/, 'git itself said it has no base'); assert.notEqual(r.code, 0, 'git failed and the step passed');
  });
  test('AC3: the preview and production jobs each gain the join, holding no secret, between the pinned wrangler and the deploy; nothing else in desk-deploy changes', () => {
    const is = yaml(read(dir, '.github/workflows/desk-deploy.yml'));
    for (const j of ['preview', 'production']) {
      const steps = is.jobs[j].steps; const k = steps.findIndex((s) => /src\/tools\/join\.mjs/.test(s.run || '')); assert.ok(k > 0, `${j} runs no join`);
      assert.deepEqual(Object.keys(steps[k]).filter((x) => !['name', 'id', 'run'].includes(x)), [], `${j}: the join's step has a name and its command, no env, no secret, no condition`); assert.equal(steps[k].run.trim(), 'node src/tools/join.mjs --write --tool .github/deploy-tools/node_modules/esbuild');
      assert.equal(steps[k - 1].name, 'Install the pinned wrangler'); assert.match(steps[k + 1].name, /^Deploy to /); steps.splice(k, 1);
    }
    assert.deepEqual(is, WAS.deploy);
  });
  test('AC3: src/tools/join.mjs is class R3', () => {
    const list = JSON.parse(python('import sys, json, tomllib\nprint(json.dumps(tomllib.loads(sys.stdin.read())["classes"]["R3"]))', read(dir, 'governance/risk-paths.toml')));
    assert.ok(list.includes('src/tools/join.mjs')); assert.ok(list.includes('src/notify/**'), 'the rest of the list stands');
  });
});
