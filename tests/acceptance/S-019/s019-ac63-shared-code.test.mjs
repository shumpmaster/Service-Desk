// join-test: S-019/AC63
// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9) before any work
// exists. Stdlib only.
// AC63 (specs/S-019.md:455; :742): "loads each such file, the list taken from src/notify/**'s imports when the check
// runs, in a process with no network (every socket refused, as d3-trap.mjs refuses them) and an environment that
// records every read of a variable, runs the waiting list on sample records holding every waiting kind and a project
// connected later, and fails on any socket opened, any variable read, any file read by the code itself, and any
// import of `node:net`, `node:http`, `node:https`, `node:child_process` or `node:fs`, or any call of the global
// `fetch`, in those files' code."
// The Check author never opened src/; the list is worked out here, when the check runs, from the import and
// require statements of every file under src/notify/, followed through src/lib/. Each file is loaded in the
// adapter's process; the adapter runs J4's list (kind `waiting-list`) on records that hold all nine kinds between
// them and runs the alert job (kind `alert-job`) on AC62's records, whose fifth project is connected later, each
// with S-018's d3-trap.mjs (no network) and s019-ac63-probe.mjs (every variable, file and global fetch read by those
// files' own code, recorded).
// Real-on-real: S-018's cases/d3-j4 (Service-Desk's main on 13 November and 3 December, its two deploy runs, the batch 1
// handover sample, Personal-Org-Operating-Model's open question) and S-019's cases/j4 and cases/ac62, each naming its
// sources (README.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, ADAPTER, NotYet, caseByName, clone } from './d3-lib.mjs';
import { HERE19, srcFiles, case19, ac62Reads, show } from './s019-lib.mjs';

const FORBIDDEN = /^(node:)?(net|http|https|child_process|fs|fs\/promises)$/;
const SPEC_RE = /(?:\bimport\s+(?:[^'"]*?\s+from\s+)?|\bexport\s+[^'"]*?\s+from\s+|\bimport\s*\(\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g;
const specsOf = (text) => [...text.matchAll(SPEC_RE)].map((m) => m[1]);
function resolveRel(from, spec) {
  const base = path.resolve(path.dirname(from), spec);
  for (const c of [base, `${base}.js`, `${base}.mjs`, `${base}.cjs`, path.join(base, 'index.js'), path.join(base, 'index.mjs')]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
}
// Every src/lib/ file src/notify/** imports, directly or through another src/lib/ file.
function closure() {
  const lib = path.join(ROOT, 'src/lib') + path.sep;
  const seen = new Set();
  const todo = [];
  for (const f of srcFiles('src/notify')) for (const s of specsOf(fs.readFileSync(f, 'utf8'))) {
    if (!s.startsWith('.')) continue;
    const r = resolveRel(f, s);
    if (r && r.startsWith(lib)) todo.push(r);
  }
  while (todo.length) {
    const f = todo.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    for (const s of specsOf(fs.readFileSync(f, 'utf8'))) {
      if (!s.startsWith('.')) continue;
      const r = resolveRel(f, s);
      if (r && r.startsWith(lib)) todo.push(r);
    }
  }
  return [...seen].sort();
}

test('AC63: no file of the shared code src/notify/** imports, directly or not, imports node:net, node:http, node:https, node:child_process or node:fs', () => {
  const files = closure();
  assert.ok(files.length > 0, 'src/notify/** imports no file under src/lib/, so the card-making code it runs could not be found (AC63 names seventeen today)');
  const errs = [];
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    for (const s of specsOf(t)) if (FORBIDDEN.test(s)) errs.push(`${path.relative(ROOT, f)} imports ${s}`);
  }
  assert.deepEqual(errs, []);
});

// The runs: J4's list on records holding the nine kinds between them, and the alert job with a project connected later.
function runsForProbe() {
  const c = [];
  for (const n of ['S018-D3-J4-sd-2026-11-13', 'S018-D3-J4-sd-main-pulls', 'S018-D3-J4-deploy-waiting', 'S018-D3-J4-sd-handover-sample', 'S018-D3-J4-po-q033-open', 'S018-D3-J4-sd-2026-11-17']) c.push(clone(caseByName('d3-j4', n)));
  for (const n of ['S019-J4-sd-hold-open', 'S019-J4-sd-merge-by-hand', 'S019-J4-sd-missing-card', 'S019-J4-pf-card']) c.push(clone(case19('j4', n)));
  const a = case19('ac62', 'S019-AC62-five');
  const reads = ac62Reads(a);
  c.push({ case: 'S019-AC63-alert-job', kind: 'alert-job', run: 'p1', at: '2026-12-03T18:05:00Z', now: a.now, interruption: 'allowed',
    config: { projects: [...a.four, a.fifth].map((repo) => ({ repo, deploysNeedOwner: repo === 'shumpmaster/Service-Desk' })) }, state_key: 's019-ac63-test-state-key-not-a-secret-01', sealed: [], reads,
    about: 'the alert job on the four projects and a fifth connected later', spec: ['AC63 specs/S-019.md:455', 'AC62 :429'] });
  return c;
}

test('AC63: run on records holding every waiting kind and a project connected later, the shared code opens no socket, reads no variable, reads no file and calls no global fetch of its own', () => {
  const abs = path.join(ROOT, ADAPTER);
  if (!fs.existsSync(abs)) throw new NotYet(`does not exist yet: the S-018 adapter ${ADAPTER} is not there yet (README, "The adapter contract"; d3-README.md)`);
  const files = closure();
  assert.ok(files.length > 0, 'no shared code found (see the test above)');
  const trap = pathToFileURL(path.join(HERE19, '../S-018/d3-trap.mjs')).href;
  const probe = pathToFileURL(path.join(HERE19, 's019-ac63-probe.mjs')).href;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's019-ac63-'));
  const errs = [];
  const kinds = new Set();
  for (const c of runsForProbe()) {
    const cf = path.join(dir, `${c.case}.json`), of = path.join(dir, `${c.case}.out.json`), log = path.join(dir, `${c.case}.probe.log`), nl = path.join(dir, `${c.case}.net.log`);
    fs.writeFileSync(cf, JSON.stringify(c));
    const dead = 'http://127.0.0.1:9';
    const env = { ...process.env, S018_D3_NETLOG: nl, S019_AC63_LOG: log, S019_AC63_CLOSURE: JSON.stringify(files), HTTPS_PROXY: dead, HTTP_PROXY: dead, https_proxy: dead, http_proxy: dead, NO_PROXY: '', no_proxy: '' };
    // Each shared file is loaded in the adapter's process before the adapter runs, so a read at load time is seen too.
    const pre = files.map((f) => ['--import', pathToFileURL(f).href]).flat();
    let p = spawnSync(process.execPath, ['--import', trap, '--import', probe, ...pre, abs, cf, of], { cwd: ROOT, env, encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 26 });
    if (p.status !== 0 && /ERR_REQUIRE_ESM|ERR_UNKNOWN_FILE_EXTENSION|Cannot use import statement|is not defined in ES module scope/.test(p.stderr || '')) {
      p = spawnSync(process.execPath, ['--import', trap, '--import', probe, abs, cf, of], { cwd: ROOT, env, encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 26 });
    }
    if (p.status !== 0) { errs.push(`${c.case}: the adapter failed (exit ${p.status}): ${(p.stderr || '').slice(-600)}`); continue; }
    const net = fs.existsSync(nl) ? fs.readFileSync(nl, 'utf8').trim() : '';
    if (net) errs.push(`${c.case}: a socket or fetch was attempted:\n    ${net.split('\n').slice(0, 5).join('\n    ')}`);
    const seen = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
    for (const s of seen) errs.push(`${c.case}: ${path.relative(ROOT, s.file)}:${s.line}: ${s.what} ${show(s.detail)}`);
    try { const out = JSON.parse(fs.readFileSync(of, 'utf8')); for (const e of (out.result && out.result.waiting) || []) kinds.add(e.kind); } catch { errs.push(`${c.case}: no output`); }
  }
  for (const k of ['card', 'question', 'gate', 'pull request', 'deploy', 'handover', 'hold', 'merge', 'missing card']) if (!kinds.has(k)) errs.push(`no run's list held a ${k}, so the code that makes it was not run (AC63: "holding every waiting kind")`);
  assert.deepEqual(errs.slice(0, 60), []);
});
