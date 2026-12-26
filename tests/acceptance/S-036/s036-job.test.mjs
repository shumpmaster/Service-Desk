// join-test: S-036/J2
// S-036 AC5 and J2, the job that makes the lists and the small file: what starts it, what it may read, its queue, and what
// it puts up and clears. Check author, from the frozen spec, before any work exists. The workflow is outside the Builder's
// lane: each project's change is put to the owner on its own, so this file is red until Service-Desk's is in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../S-027/s027-desk.mjs';
import { parse, context, begin, publisher, evaluate } from './s036-workflow.mjs';

const W = '.github/workflows/desk-ready-list.yml'; const sd = () => parse(fs.readFileSync(process.env.S036_WORKFLOW || path.join(ROOT, W), 'utf8'));
const COUNTED = { 'Service-Desk': ['desk-build', 'governance', 'scrub-proof'], 'Model-Lab': ['governance', 'scrub-proof'] };
const clones = process.env.S018_CLONES; const projects = () => [['Service-Desk', sd()], ...(clones ? [['Model-Lab', parse(execFileSync('git', ['-C', path.join(clones, 'Model-Lab'), 'show', `origin/main:${W}`], { encoding: 'utf8' }))]] : [])];
const each = (f) => { const errs = projects().flatMap(([n, d]) => f(n, d).map((x) => `${n}: ${x}`)); assert.deepEqual(errs, []); };

test('the setting: this check\'s reading of GitHub\'s expressions', () => {
  const c = context('Service-Desk', 'workflow_run', { conclusion: 'timed_out' }); for (const [e, v] of [["github.event_name == 'push' || github.event.workflow_run.conclusion == 'timed_out'", true], ["contains(fromJSON('[\"failure\",\"timed_out\"]'), github.event.workflow_run.conclusion)", true], ["github.event.workflow_run.head_repository.full_name == github.repository && 'a' || format('b-{0}', github.run_id)", 'a'], ["!(github.event.nothing.here)", true], ["(github.event_name != 'workflow_run' && 'x') || github['run_id']", '777']]) assert.equal(evaluate(e, c), v, e);
});
test('AC5: the job starts when a counted workflow of the project ends, by exactly those names; each hour by the clock in the public projects; on a push to main and by hand as before', () => {
  each((n, d) => { const e = []; const w = d.on.workflow_run; if (!w) e.push('nothing starts it when a check of main ends'); else { if (JSON.stringify([].concat(w.workflows).sort()) !== JSON.stringify(COUNTED[n])) e.push(`it starts after ${[].concat(w.workflows)}`); if (JSON.stringify([].concat(w.types || [])) !== '["completed"]') e.push(`on ${w.types}`); if (w.branches && !(JSON.stringify([].concat(w.branches)) === '["main"]')) e.push(`branches ${w.branches}`); } const cron = [].concat(d.on.schedule || []).map((x) => x.cron); if (cron.length !== 1 || !/^\d+ (\*|\*\/1|0-23) \* \* \*$/.test(cron[0])) e.push(`its clock: ${cron}`); if (JSON.stringify([].concat(d.on.push?.branches || [])) !== '["main"]' || !('workflow_dispatch' in d.on)) e.push('push and by hand'); return e; });
});
const FAIL = [['a check of a person\'s push failed', {}], ['it ran out of time', { conclusion: 'timed_out' }], ['by the clock', { event: 'schedule', name: 'scrub-proof' }], ['by hand', { event: 'workflow_dispatch' }]];
const NOT = [['it passed', { conclusion: 'success' }], ['it was cancelled', { conclusion: 'cancelled' }], ['it was skipped', { conclusion: 'skipped' }], ['a pull request\'s run', { event: 'pull_request', head_branch: 'build/builder/x' }], ['a pull request\'s run from a branch called main', { event: 'pull_request' }], ['a fork\'s run on its own main', { owner: 'someone-else' }], ['a fork\'s pull request run', { owner: 'someone-else', event: 'pull_request' }], ['another branch', { head_branch: 'orch/x' }], ['a pull_request_target run', { event: 'pull_request_target' }]];
test('AC5: it goes on only if that run failed or ran out of time, on this repository\'s own main, started by a push, by the clock or by hand', () => {
  each((n, d) => [...FAIL.map((x) => [...x, true]), ...NOT.map((x) => [...x, false])].filter(([, of, want]) => (!!d.on.workflow_run && begin(d, context(n, 'workflow_run', of)).goes) !== want).map(([name, , want]) => `${name}: it ${want ? "doesn't go" : 'goes'} on`).concat(['push', 'schedule', 'workflow_dispatch'].filter((e) => !begin(d, context(n, e)).goes).map((e) => `${e}: it doesn't go on`)));
});
test('AC5, J2: a start that goes no further has a queue of its own, so a check that passes can\'t push out a waiting run; all that go on share one, and none is cut short', () => {
  each((n, d) => { if (!d.on.workflow_run) return ['nothing starts it when a check of main ends']; const q = (ev, of, run) => begin(d, context(n, ev, of, run)).group; const main = q('push', {}, '701'); const e = []; if (!main) e.push('no queue'); [['schedule'], ['workflow_dispatch'], ...FAIL.map(([, of]) => ['workflow_run', of])].forEach(([ev, of], i) => { if (q(ev, of, `71${i}`) !== main) e.push(`${ev} ${JSON.stringify(of || {})}: another queue`); }); NOT.forEach(([name, of], i) => { const a = q('workflow_run', of, `72${i}`); const b = q('workflow_run', of, `73${i}`); if (a === main || a === b) e.push(`${name}: the queue ${a}`); }); const cut = d.concurrency?.['cancel-in-progress']; if (cut !== undefined && cut !== false) e.push(`cancel-in-progress: ${cut}`); return e; });
});
test('S-027 J3 as it now stands: the first job may only read: contents, pull requests, checks, statuses, deployments and runs; the second only writes the release', () => {
  each((n, d) => { const jobs = Object.values(d.jobs); const a = jobs.find((j) => !j.needs)?.permissions || {}; const b = jobs.find((j) => j.needs)?.permissions || {}; const e = []; for (const k of ['contents', 'pull-requests', 'statuses', 'actions']) if (a[k] !== 'read') e.push(`${k}: ${a[k]}`); /* `checks` and `deployments` only if it uses them */ for (const [k, v] of Object.entries(a)) if (v !== 'read' || !['contents', 'pull-requests', 'checks', 'statuses', 'deployments', 'actions'].includes(k)) e.push(`it may also ${v} ${k}`); if (JSON.stringify(b) !== '{"contents":"write"}') e.push(`the second: ${JSON.stringify(b)}`); return e; });
});
test('AC5: the small file is made on every start that goes on, also where main hasn\'t moved, and with the time taken before anything is read', () => {
  each((n, d) => { const j = Object.values(d.jobs).find((x) => !x.needs); const l = j.steps.filter((s) => /ready-checks\.mjs/.test(s.run || '')); if (l.length !== 1) return [`${l.length} steps run src/tools/ready-checks.mjs`]; const s = l[0]; const e = []; const at = j.steps.findIndex((x) => /date -u/.test(x.run || '')); if (at !== 0) e.push(`the time is noted in step ${at + 1}`); if (/there/.test(String(s.if || ''))) e.push(`only where main has moved: ${s.if}`); if (!/--now\s+"?\$/.test(s.run)) e.push('no --now'); const env = JSON.stringify(s.env || {}); if (!/github\.token/.test(env)) e.push('it has no token to read with'); return e; });
});
const C = (k) => k.toString(16).padStart(40, '0'); const set = (k, v = 2) => [`${v}-${C(k)}-list.json.gz`, `${v}-${C(k)}-reads.json.gz`]; const small = (run, v = 2) => `${v}-checks-${run}.json.gz`; const only = (r) => r.names.filter((x) => /-checks-/.test(x)).sort();
test('J4: the second job puts the small file up with its run and time as its label, with a set and alone, and keeps one and the one before it; the sets stay as they were', () => {
  const go = publisher(sd()); const a = go([...set(1), small(9001)], '9001'); assert.deepEqual(only(a), [small(9001)]); assert.equal(a.assets.find((x) => x.name === small(9001)).label, `9001 ${a.made}`); const b = go([small(9002)], '9002'); assert.ok(b.ran, 'main hasn\'t moved: the second job didn\'t run'); assert.deepEqual(only(b), [small(9001), small(9002)]); const c = go([small(9003)], '9003'); assert.deepEqual(only(c), [small(9002), small(9003)]); assert.deepEqual(c.names.filter((x) => !/-checks-/.test(x)).sort(), set(1).sort(), 'the set');
  const d = go([...set(2), small(9004)], '9004'); assert.deepEqual(only(d), [small(9003), small(9004)]); assert.equal(d.names.filter((x) => /-list\./.test(x)).length, 2);
});
