// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9) before any work
// exists. Stdlib only.
// AC40's case for the three kinds S-019 adds (specs/S-019.md:469, :473, :742): "The three kinds S-019 adds to the
// waiting list (a hold card, a merge card and a card that went missing, J4) are listed apart, each with its `id`
// and start, with the reason "a kind S-019 adds to the waiting list; E1's rule, fixed before it, does not time it",
// and are never timed or put in a median". d3-ac40-wait-count.test.mjs and d3-ac40b-wait-count.test.mjs stand and
// run from S-018 (spec :742: "a case is added"); this is the case added.
// Kind `wait-count` (d3-README.md, with brief 3c's and 3d's `scratch`). The three are listed in the result's list
// `apart`, never in `waits` (settled by the Chief of Staff under the owner's ruling on pace, L-0070; README.md, open
// point S19-6): AC40 says "listed apart" (:469), and :742 and :744 keep d3-ac40 and d3-ac40b standing, which reject a
// kind outside the six in `waits` (d3-ac40-wait-count.test.mjs:39).
// Real-on-real: cases/ac40/S019-AC40-new-kinds.json: Service-Desk's full history to 821406df with three SAMPLE
// commits after it, each named in the case (no main has held a merge card or a missing card), and the real
// governance run 46654567598, altered to stand on the scratch head.
// Clones (the critic's review of these checks, finding 2): the case needs a full clone of Service-Desk under
// S018_CLONES. There is no machine-local default. While the adapter is absent, the test fails "does not exist yet"
// like every check that runs code. Once it is there:
//  - S018_CLONES not set: the test is reported as TODO ("not run: S018_CLONES is not set"). It passes nothing and
//    claims nothing for AC40.
//  - S018_CLONES set but the clone or its commit missing: the test fails "does not exist here".
//  - With the clone: every failure is the build's.
// The rule matches the one s019-supersede.mjs's KNOWN_RED applies to S-018's standing AC40 tests (README.md,
// "Which tests may be red").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { runD3, clone, instant, ROOT, ADAPTER, NotYet } from './d3-lib.mjs';
import { case19, show, NEW3 } from './s019-lib.mjs';

const CLONES = process.env.S018_CLONES || '';
class NoClones extends Error {}
// Runs a test body; with S018_CLONES not set, its NoClones is reported as TODO, not as a pass or a failure.
const run = (fn) => async (t) => {
  try { await fn(t); } catch (e) {
    if (!(e instanceof NoClones)) throw e;
    t.todo(e.message);
  }
};

// The scratch repository, as d3-ac40b-wait-count.test.mjs builds one, with two additions for this case: `remove`
// (paths a commit deletes), and in a file's text `{{head}}` (main's head before the commit) and `{{tip:<branch>}}`.
function scratchRepo(name, commits) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's019-ac40-scratch-'));
  const git = (args, env = {}) => {
    const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
    if (r.status !== 0) throw new Error(`scratch repository for ${name}: git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const b = commits[0].base;
  if (!CLONES) throw new NoClones(`not run: S018_CLONES is not set, and AC40's case for the three kinds needs a full clone of ${b.clone} holding ${b.commit} under it (README.md, "Which tests may be red")`);
  const src = path.join(CLONES, b.clone);
  fs.rmSync(dir, { recursive: true, force: true });
  const r = spawnSync('git', ['clone', '-q', '--shared', '--no-checkout', src, dir], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`does not exist here: the scratch for ${name} needs a full clone at ${src} (${r.stderr})`);
  if (spawnSync('git', ['-C', dir, 'cat-file', '-e', `${b.commit}^{commit}`]).status !== 0) throw new Error(`does not exist here: ${src} does not hold ${b.commit} (S018_CLONES is ${CLONES})`);
  git(['checkout', '-q', '-B', 'main', b.commit]);
  for (const c of commits.slice(1)) {
    const env = { GIT_AUTHOR_DATE: c.at, GIT_COMMITTER_DATE: c.at, GIT_AUTHOR_NAME: c.by.name, GIT_AUTHOR_EMAIL: c.by.email, GIT_COMMITTER_NAME: c.by.name, GIT_COMMITTER_EMAIL: c.by.email };
    const id = ['-c', `user.name=${c.by.name}`, '-c', `user.email=${c.by.email}`];
    const head = git(['rev-parse', 'HEAD']);
    if (c.branch) git(['checkout', '-q', '-B', c.branch]);
    const fill = (t) => t.replace(/\{\{head\}\}/g, head).replace(/\{\{tip:([^}]+)\}\}/g, (_, br) => git(['rev-parse', br]));
    for (const [f, text] of Object.entries(c.files || {})) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), fill(text)); }
    for (const f of c.remove || []) git(['rm', '-q', f]);
    git(['add', '-A']);
    git([...id, 'commit', '-q', '--allow-empty', '-m', c.message], env);
    if (c.branch) git(['checkout', '-q', 'main']);
  }
  return { dir, head: git(['rev-parse', 'HEAD']) };
}

let R = null;
function result() {
  if (R) return R;
  const abs = path.join(ROOT, ADAPTER);
  if (!fs.existsSync(abs)) throw new NotYet(`does not exist yet: the S-018 adapter ${ADAPTER} is not there yet (README, "The adapter contract"; d3-README.md)`);
  const data = case19('ac40', 'S019-AC40-new-kinds');
  const c = clone(data);
  for (const [repo, list] of Object.entries(c.scratch)) {
    const s = scratchRepo(c.case, list);
    c.clones[repo] = s.dir; c.mains[repo] = s.head;
    for (const run of c.github[repo].runs) if ((c.run_on_head[repo] || []).includes(run.id)) run.head_sha = s.head;
  }
  for (const k of ['scratch', 'run_on_head', 'expect_apart', 'reason']) delete c[k];
  const r = runD3(c);
  if (!Array.isArray(r.waits) || !r.medians) throw new Error(`case ${c.case}: result is not { waits, medians } (d3-README.md, kind wait-count)`);
  if (!Array.isArray(r.apart)) throw new Error(`case ${c.case}: result has no list \`apart\`, where AC40 lists the three kinds S-019 adds (README.md, S-019's additions to wait-count)`);
  R = { data, r };
  return R;
}
const listed = (r) => (Array.isArray(r.apart) ? r.apart : []);

test('AC40: a hold card, a merge card and a card that went missing are each listed apart, in `apart` and not in `waits`, with J4\'s id, its start and the reason, untimed', run(() => {
  const { data, r } = result();
  const errs = [];
  for (const w of r.waits) if (NEW3.includes(w.kind)) errs.push(`${w.kind} ${w.id} is in \`waits\`, not listed apart (AC40 :469; d3-ac40-wait-count.test.mjs:39, which stands)`);
  for (const x of data.expect_apart) {
    const h = listed(r).filter((w) => w.kind === x.kind && w.id === x.id);
    if (h.length !== 1) { errs.push(`${x.kind} ${x.id}: listed ${h.length} times, not once`); continue; }
    const w = h[0];
    if (w.timed !== false) errs.push(`${x.id}: timed ${show(w.timed)}, not false`);
    if (w.reason !== data.reason) errs.push(`${x.id}: reason ${show(w.reason)}, not ${show(data.reason)}`);
    if (!w.start || instant(w.start.time) !== instant(x.start.time)) errs.push(`${x.id}: start ${show(w.start)}, not at ${x.start.time} — ${x.why}`);
    else if (!x.start.record.some((a) => String(w.start.record).includes(a))) errs.push(`${x.id}: start.record ${show(w.start.record)} names none of ${show(x.start.record)}`);
    if (!/^shumpmaster\/Service-Desk$|^Service-Desk$/.test(String(w.project))) errs.push(`${x.id}: project ${show(w.project)}`);
  }
  assert.deepEqual(errs, []);
}));

test('AC40: no wait of the three kinds is timed, so none is in a median (the medians are of timed waits, d3-ac40-wait-count.test.mjs, which stands)', run(() => {
  const { r } = result();
  const errs = [];
  for (const w of listed(r)) if (NEW3.includes(w.kind) && w.timed !== false) errs.push(`${w.kind} ${w.id} is timed`);
  for (const w of listed(r)) if (NEW3.includes(w.kind) && w.reason !== result().data.reason) errs.push(`${w.kind} ${w.id}: reason ${show(w.reason)}`);
  assert.deepEqual(errs, []);
}));

test('AC40: a second run of the same records and window at another clock time lists the three kinds the same', run(() => {
  const { data } = result();
  const c = clone(data);
  const first = listed(result().r).filter((w) => NEW3.includes(w.kind)).map((w) => `${w.kind}|${w.id}|${instant(w.start && w.start.time)}`).sort();
  for (const [repo, list] of Object.entries(c.scratch)) {
    const s = scratchRepo(c.case, list);
    c.clones[repo] = s.dir; c.mains[repo] = s.head;
    for (const run of c.github[repo].runs) if ((c.run_on_head[repo] || []).includes(run.id)) run.head_sha = s.head;
  }
  for (const k of ['scratch', 'run_on_head', 'expect_apart', 'reason']) delete c[k];
  const again = runD3(c, { shiftMs: 400 * 86400000 });
  if (!Array.isArray(again.apart)) throw new Error('the second run has no list `apart`');
  const second = listed(again).filter((w) => NEW3.includes(w.kind)).map((w) => `${w.kind}|${w.id}|${instant(w.start && w.start.time)}`).sort();
  assert.deepEqual(second, first);
}));
