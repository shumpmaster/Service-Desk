// S-034 AC5, and the weekly sample's end of J1: the week of 21 December run again, on the real records GitHub gave of its
// 42 pull requests (s034-week.json), with `src/tools/weekly-sample.mjs` as the Chief of Staff runs it. The project's own
// history is a small sample, so only the pull requests are compared. Check author, from the frozen spec, before any work
// exists. Red today: not one of the 22 release pull requests is in it.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main } from '../../../src/tools/weekly-sample.mjs';
import { CONFIG } from '../../desk/helpers.mjs';
import { KIND } from './s034-trial.mjs';
import { WEEK, SD, OWNER, show, ready, drafted, service, ORDINARY, RELEASE, iso } from './s034-lib.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's034-week-')); after(() => fs.rmSync(dir, { recursive: true, force: true }));
const clones = path.join(dir, 'clones'); const hub = path.join(dir, 'hub', OWNER, SD); fs.mkdirSync(clones); fs.mkdirSync(path.dirname(hub), { recursive: true });
execFileSync('git', ['clone', '-q', '--bare', service(true).dir, hub], { stdio: 'pipe' }); execFileSync('git', ['clone', '-q', '-b', 'main', hub, path.join(clones, SD)], { stdio: 'pipe' });
const T = (s) => Date.parse(`2026-12-${s}:00Z`);
// Made up, beside the real ones: an ordinary one drafted and marked ready twice, a release still a draft, and a release into another branch.
const done = (n, o, end) => ({ pull: { ...show(n, { ...o, state: 'closed', updated: end }), merged_at: iso(end), merge_commit_sha: null }, events: [...o.events, { event: 'merged', created_at: iso(end) }, { event: 'closed', created_at: iso(end) }] });
const MORE = [done(9001, { ref: ORDINARY, opened: T('22T09:00'), events: [ready(T('22T10:00')), drafted(T('22T11:00')), ready(T('22T15:00'))] }, T('22T18:00')), { pull: show(9002, { ref: RELEASE, opened: T('23T09:00'), draft: true }), events: [] }, done(9003, { ref: RELEASE, base: 'item/P-004', opened: T('23T09:00'), events: [] }, T('23T18:00'))];
// The proof (README.md): GitHub's story told so that today's script gives the new plan's answer.
const told = (x) => (KIND ? { ...x, pull: { ...x.pull, head: { ...x.pull.head, ref: ORDINARY }, created_at: KIND === 'opening' ? x.pull.created_at : move(x) } } : x);
let n = 0;
async function sample() {
  const all = [...WEEK, ...MORE].map(told); const root = `/repos/${OWNER}/${SD}`; const said = []; const out = path.join(dir, `out${n += 1}`);
  const get = (p) => {
    const u = new URL(p, 'https://api.github.com/'); const q = u.searchParams; const say = (v, status = 200) => ({ status, headers: {}, body: Buffer.from(JSON.stringify(v)) }); const rest = u.pathname.startsWith(root) ? u.pathname.slice(root.length) : null; let m;
    if (u.pathname === '/rate_limit') return say({ resources: { core: { remaining: 5000 } } });
    if (rest === '') return say({ private: false, full_name: `${OWNER}/${SD}`, default_branch: 'main' });
    if (rest === '/pulls') { const st = q.get('state') || 'open'; const per = Number(q.get('per_page')) || 30; const l = all.map((x) => x.pull).filter((x) => st === 'all' || x.state === st).sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at)); const k = Number(q.get('page')) || 1; return say(l.slice((k - 1) * per, k * per)); }
    if ((m = (rest || '').match(/^\/issues\/(\d+)\/events$/))) return say((all.find((x) => x.pull.number === Number(m[1])) || { events: [] }).events);
    if ((m = (rest || '').match(/^\/pulls\/(\d+)$/))) return say(all.find((x) => x.pull.number === Number(m[1])).pull);
    if (/^\/actions\//.test(rest || '')) return say({ total_count: 0, workflow_runs: [] });
    if (/^\/(deployments|pulls\/|commits\/)/.test(rest || '')) return say([]);
    return say({ message: 'Not Found' }, 404);
  };
  const config = { ownerLogin: OWNER, ownerTimeZone: 'America/Chicago', projects: CONFIG.projects.filter((p) => p.name === SD) };
  const code = await main(['--week', '2026-12-21', '--clones', clones, '--out', out], { get, log: (l) => said.push(l), config, now: Date.parse('2026-12-25T20:10:00Z') });
  assert.equal(code, 0, said.join('\n')); const text = fs.readdirSync(out).filter((f) => !/PRIVATE/.test(f)).map((f) => fs.readFileSync(path.join(out, f), 'utf8')).join('\n');
  // The waits: { number, since, spells: [[from, to]] }, to the second, as the sample writes them.
  const rows = text.split(/^PART /m).find((x) => x.startsWith('2:')).split(/^(?=\d+\. )/m).slice(1).map((r) => { const id = r.match(/Its id: pr:(\d+)/); if (!id) return null; const at = (l) => [...l.matchAll(/\((\d{4}-[^)]+Z)\)/g)].map((m) => m[1]); return { number: Number(id[1]), since: at(r.match(/Waiting since:.*/)?.[0] || '')[0], on: r.split('\n').filter((l) => /from \d+ \w+|already waiting|still waiting/.test(l)).map(at), text: r }; }).filter(Boolean);
  return { text, rows, row: (k) => rows.filter((r) => r.number === k) };
}
let once = null; const run = () => (once ||= sample());
const releases = WEEK.filter((x) => /^item\//.test(x.pull.head.ref)); const others = WEEK.filter((x) => !/^item\//.test(x.pull.head.ref));
const move = (x) => x.events.filter((e) => e.event === 'ready_for_review').at(-1)?.created_at || x.pull.created_at;

// join-test: S-034/J1
test('AC5, J1: the week of 21 December lists all 22 release pull requests, each from GitHub\'s own ready to its own merge', async () => {
  assert.equal(releases.length, 22); const r = await run(); const errs = [];
  for (const x of releases) { const l = r.row(x.pull.number); if (l.length !== 1) { errs.push(`#${x.pull.number}: ${l.length} rows`); continue; } const [from, to] = l[0].on[0] || []; if (l[0].on.length !== 1 || from !== move(x) || Math.abs(Date.parse(to) - Date.parse(x.pull.merged_at)) > 1000) errs.push(`#${x.pull.number}: ${from} to ${to}, GitHub says ${move(x)} to ${x.pull.merged_at}`); if (l[0].since !== move(x)) errs.push(`#${x.pull.number} waits since ${l[0].since}, GitHub says ${move(x)}`); }
  assert.deepEqual(errs, []);
});
test('AC5, AC4: an ordinary one drafted and marked ready again is said to wait since its last move to ready', async () => { const [x] = (await run()).row(9001); assert.equal(x.since, '2026-12-22T15:00:00Z', x.text); });
// Green before and after.
test('AC5: every other pull request\'s wait is as it was: from its opening, never having been a draft, to its merge', async () => {
  const r = await run(); const errs = []; for (const x of others) { const l = r.row(x.pull.number); const [from, to] = (l[0] || { on: [] }).on[0] || []; if (l.length !== 1 || l[0].since !== x.pull.created_at || from !== x.pull.created_at || (x.pull.merged_at && Math.abs(Date.parse(to) - Date.parse(x.pull.merged_at)) > 1000)) errs.push(`#${x.pull.number}: ${l.map((y) => y.text)}`); }
  assert.deepEqual(errs, []); assert.equal(others.length, 20);
});
test('AC5: a draft and one into another branch are not in it, and the ordinary one\'s two waits are both there', async () => { const r = await run(); assert.equal(r.row(9002).length + r.row(9003).length, 0); assert.deepEqual(r.row(9001)[0].on, [['2026-12-22T10:00:00Z', '2026-12-22T11:00:00Z'], ['2026-12-22T15:00:00Z', '2026-12-22T18:00:00Z']]); });
