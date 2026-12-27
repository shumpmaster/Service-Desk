// The ready-made list's fixed records (spec S-027, J2): a small repository made afresh by a test, its commits, times and
// writers all given, so its fingerprints are the same on every machine; its pull requests; and GitHub over any such copy
// (this one's, or a real project's), answering the desk's own scheduler and server as GitHub does.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { createDesk, pageStoreName } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { READY_VERSION } from '../../src/lib/ready.js';
import { BUILT_FORM, deskWorld } from '../../src/public/timeline.js';
import { CONFIG, ENV, certsRoute, fakeClock, goodClaims, makeKey, request, signJwt } from './helpers.mjs';

const GIT_ENV = { PATH: process.env.PATH, HOME: '/nonexistent', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', TZ: 'UTC', LC_ALL: 'C.UTF-8' };
const SID = 'session_01FixedFixedFixedFixed0';
const spec = (status) => `# Spec S-001 — Café times, told plainly\n\n${status}   workstream: P-001 (the desk)\nwork-type: feature   design_id: P-001   lineage: []\nmilestones: M1\n\n## Acceptance criteria\n- **AC1** the times are right\n`;
const ledger = (n) => `# Ledger\n\n${Array.from({ length: n }, (_, i) => `## L-000${i + 1} — Ruling ${i + 1}\ndate: 2026-10-0${i + 1}\ntype: ruling\ndecided_by: owner\nreversibility: reversible\n`).join('\n')}`;
const line = (o) => `${JSON.stringify(o)}\n`;
const LOG = [
  { action: 'dispatch', gate: null, item: 'P-001', iteration: 1, role: 'critic', route: 'plan-to-critic', spec: 'S-001', stage: 3, time: '2026-10-02T10:00:00Z', trigger: 'step' },
  { item: 'P-001', record: 'reviews/S-001/plan.md', result: 'ok', role: 'critic', session: 'P-001:plan-to-critic:2026-10-02T10:00:00Z', time: '2026-10-02T10:20:00Z', trigger: 'outcome', verdict: 'FAIL' },
  { action: 'card', item: 'P-001', gate: 'criteria', card: 1, time: '2026-10-02T11:00:00Z' },
  { action: 'dispatch', gate: null, item: 'P-001', iteration: 1, role: 'builder', route: 'checks-pass', spec: 'S-001', stage: 5, time: '2026-10-06T11:30:00Z', trigger: 'step' },
].map(line).join('');

/** Each step: { on (branch), from (a new branch's start), files, bytes, merge (a branch), by, at, message }. */
const STEPS = [
  { on: 'main', by: 'Owner', at: '2026-10-01T09:00:00Z', message: 'Start the project', files: { 'AGENTS.md': 'tier: T1\n', 'docs/LEDGER.md': ledger(1),
    'docs/projects/P-001.md': '# Project document — the desk (P-001)\n\n# Part 1 — The brief\n\n## 6. Milestones\n- **M1 — A first look.** The owner sees the desk.\n- **M2 — The rest.** Everything else.\n' } },
  { on: 'main', by: 'definer', at: '2026-10-02T09:00:00Z', message: `S-001 drafted\n\nAgent-Session: ${SID}/definer-1\nSpec: S-001`, files: { 'specs/S-001.md': spec('status: draft   frozen_at: —'), 'intake/later-work.md': '# Later work\n\n- A quieter bell (P-001)\n' } },
  { on: 'main', by: 'orchestrator', at: '2026-10-02T11:00:00Z', message: `Orchestrator run 1\n\nAgent-Session: ${SID}`, files: { 'dispatch-log/2026-10.jsonl': LOG, 'reviews/S-001/plan.md': '# The plan review\n\nVerdict: FAIL\nOutcome: AC1 names no time zone.\n',
    'queue/P-001-criteria-1.md': '# Decision card — P-001 criteria-1\n\nitem: P-001   kind: project   gate: criteria   card: 1   route: gate\nMilestone: M1\n\n## 1. The decision\nMay the build start?\n' } },
  { on: 'main', by: 'Owner', at: '2026-10-03T08:00:00Z', message: 'Decision', files: { 'decisions/P-001/criteria-1.md': 'Decision: proceed\n\nYes.\n', 'docs/LEDGER.md': ledger(2) } },
  { on: 'main', by: 'definer', at: '2026-10-03T09:00:00Z', message: `S-001 frozen\n\nAgent-Session: ${SID}/definer-2\nSpec: S-001`, files: { 'specs/S-001.md': spec('status: frozen   frozen_at: 2026-10-03') } },
  { on: 'build/times', from: 'main', by: 'builder', at: '2026-10-04T09:00:00Z', message: `The times are told\n\nOutcome: Times read right.\nAgent-Session: ${SID}/builder-1\nSpec: S-001`, files: { 'src/times.js': 'export const t = 1;\n' } },
  { on: 'build/times', by: 'builder', at: '2026-10-04T10:00:00Z', message: 'And the time zone', files: { 'src/times.js': 'export const t = 2;\n' } },
  { on: 'main', by: 'chief-of-staff', at: '2026-10-04T11:00:00Z', message: 'Research and session lines', files: { 'research/Q-001.md': '# Research question Q-001 — which zone\n\nasked: 2026-10-04\n', 'docs/LEDGER.md': ledger(3),
    [`sessions/chief-of-staff/${SID}.jsonl`]: line({ event: 'start', session: SID, time: '2026-10-04T10:30:00Z', doing: 'Asking which zone' }) + line({ event: 'end', session: SID, time: '2026-10-04T10:50:00Z', usage: null }) },
    // a verdict file that is not UTF-8 as written: the phone could not check it, so the set leaves it out
    bytes: { 'reviews/1/owner.md': Buffer.from('566572646963743a20504153530a0a4e61efe7650a', 'hex') } },
  { on: 'main', merge: 'build/times', by: 'orchestrator', at: '2026-10-05T09:00:00Z', message: `Merge pull request #1 from o/build/times\n\nThe times are told\n\nAgent-Session: ${SID}` },
  { on: 'main', by: 'reviewer', at: '2026-10-05T10:00:00Z', message: 'A verdict, late', files: { 'reviews/1/reviewer.md': '# Review\n\nVerdict: PASS\nOutcome: The times are right.\n' } },
  { on: 'build/bell', from: 'main', by: 'builder', at: '2026-10-06T10:00:00Z', message: `A quieter bell\n\nAgent-Session: ${SID}/builder-2`, files: { 'src/bell.js': '1;\n' } },
];
export const FIXED_AT = '2026-10-06T12:00:00Z';

/** Makes the fixed repository in `dir`, with any steps in `more` after its own, its branches where a full copy holds them (refs/remotes/origin). */
export function makeRepo(dir, more = []) {
  const git = (args, env = {}) => execFileSync('git', ['-C', dir, ...args], { env: { ...GIT_ENV, ...env }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  git(['init', '-q', '-b', 'main']);
  for (const s of [...STEPS, ...more]) {
    const who = { GIT_AUTHOR_NAME: s.by, GIT_AUTHOR_EMAIL: `${s.by.toLowerCase().replace(/[^a-z-]/g, '')}@agents.invalid`, GIT_AUTHOR_DATE: s.at, GIT_COMMITTER_NAME: s.by, GIT_COMMITTER_EMAIL: `${s.by.toLowerCase().replace(/[^a-z-]/g, '')}@agents.invalid`, GIT_COMMITTER_DATE: s.at };
    if (s.from) git(['checkout', '-q', '-b', s.on, s.from]); else if (s !== STEPS[0]) git(['checkout', '-q', s.on]);
    if (s.merge) { git(['merge', '-q', '--no-ff', '-m', s.message, s.merge], who); continue; }
    for (const [path, body] of [...Object.entries(s.files || {}), ...Object.entries(s.bytes || {})]) { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), body); }
    for (const path of s.gone || []) rmSync(join(dir, path));
    git(['add', '-A']);
    git(['commit', '-q', '-m', s.message], who);
  }
  for (const b of new Set([...STEPS, ...more].map((s) => s.on))) git(['update-ref', `refs/remotes/origin/${b}`, b]);
  return git;
}

/** The fixed repository's pull requests, as readPulls gives them: one merged, one open. */
export function fixedPulls(project, git) {
  const body = 'x\n\n## What this means for you\nThe times read right.\n\nMilestone: M1\n\n## Purpose\nTell the times.\n';
  const merge = git(['log', '--merges', '--grep=^Merge pull request #1 ', '-1', '--format=%H', 'main']).trim();
  const node = (n, title, head, over) => ({ number: n, title, body, state: 'OPEN', createdAt: `2026-10-0${n + 3}T09:30:00Z`, mergedAt: null, closedAt: null, headRefName: head, mergeCommit: null,
    changedFiles: 1, files: { nodes: [{ path: 'src/times.js' }] }, commits: { nodes: [] }, ...over });
  const nodes = [node(2, 'A quieter bell', 'build/bell'), node(1, 'The times are told', 'build/times', { state: 'MERGED', mergedAt: '2026-10-05T09:00:00Z', closedAt: '2026-10-05T09:00:00Z',
    mergeCommit: { oid: merge, message: git(['log', '-1', '--format=%B', merge]).trimEnd(), author: { name: 'orchestrator' } } })];
  const open = [{ number: 2, title: 'A quieter bell', body, state: 'open', created_at: nodes[0].createdAt, updated_at: nodes[0].createdAt, draft: false, user: { login: 'owner' }, base: { ref: 'main', repo: { default_branch: 'main' } },
    head: { ref: 'build/bell', sha: git(['rev-parse', 'build/bell']).trim() } }];
  return { project: project.repo, open: [JSON.stringify(open)], pages: [JSON.stringify({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: false, endCursor: null }, nodes } } } })] };
}

/** GitHub over a full copy at `dir` (its origin/main), for one project: its records from Git, its pull requests as given, everything else empty. */
export function githubOver(dir, project, pulls) {
  const run = (args) => execFileSync('git', ['-C', dir, '--literal-pathspecs', ...args], { maxBuffer: 1 << 30 });
  const git = (...args) => run(args).toString('utf8');
  const head = git('rev-parse', 'origin/main').trim();
  const treeSha = git('rev-parse', 'origin/main^{tree}').trim();
  const at = git('log', '-1', '--format=%cI', head).trim();
  const z = (d) => new Date(d).toISOString().replace('.000Z', 'Z');
  // each commit's own fields, ended by a NUL, which none of them can hold
  const commits = (args) => {
    const all = git('log', '-z', '--format=%H%x00%P%x00%an%x00%ae%x00%aI%x00%cI%x00%B', ...args).split('\0');
    return Array.from({ length: Math.floor(all.length / 7) }, (_, i) => all.slice(i * 7, i * 7 + 7)).map(([sha, parents, name, email, a, c, m]) => (
      { sha, parents: parents.split(' ').filter(Boolean).map((x) => ({ sha: x })), commit: { message: m.trimEnd(), author: { name, email, date: z(a) }, committer: { name: 'x', email: 'x', date: z(c) } } }));
  };
  const main = commits([head]);
  const refs = git('for-each-ref', '--format=%(refname:lstrip=3) %(objectname)', 'refs/remotes/origin').split('\n').filter((l) => l && !l.startsWith('HEAD ')).map((l) => l.split(' '));
  const tips = new Map([...main, ...commits(['--no-walk', ...new Set(refs.map((r) => r[1]))])].map((c) => [c.sha, c]));
  const treeOf = (ref) => git('ls-tree', '-r', '-l', '-z', ref).split('\0').filter(Boolean).map((l) => { const t = l.indexOf('\t'); const [meta, path] = [l.slice(0, t), l.slice(t + 1)]; const [mode, type, sha, size] = meta.split(/\s+/); return { path, mode, type, sha, size: Number(size) || 0 }; });
  const entries = treeOf(head);
  const J = (v, h = {}) => new Response(typeof v === 'string' ? v : JSON.stringify(v), { headers: h });
  return async (url, init = {}) => {
    const u = new URL(String(url));
    if (u.pathname === '/graphql') {
      const { query, variables } = JSON.parse(init.body);
      const from = variables.after ? Number(variables.after.replace(/\D/g, '')) : 0;
      if (!/refs\(refPrefix/.test(query)) return J(pulls.pages[from]);
      const nodes = refs.slice(from, from + 100).map(([name, sha]) => { const c = tips.get(sha); return { name, target: { oid: sha, message: c.commit.message, committedDate: c.commit.committer.date, author: { name: c.commit.author.name, date: c.commit.author.date }, parents: { nodes: c.parents.slice(0, 2).map((x) => ({ oid: x.sha })) } } }; });
      return J({ data: { repository: { refs: { pageInfo: { hasNextPage: from + 100 < refs.length, endCursor: `c${from + 100}` }, nodes } } } });
    }
    const p = u.pathname.replace(`/repos/${project.repo}`, '');
    const q = u.searchParams;
    const n = Number(q.get('page') || 1);
    const paged = (list) => { const last = Math.ceil(list.length / 100); return J(list.slice((n - 1) * 100, n * 100), last > 1 ? { Link: `<${u.href.replace(/&page=\d+/, '')}&page=${last}>; rel="last"` } : {}); };
    if (p === '/branches/main') return J({ name: 'main', commit: { sha: head, commit: { tree: { sha: treeSha }, committer: { date: at } } } });
    if (p === '/pulls') return J(q.get('state') === 'open' ? pulls.open[0] : []);
    if (/^\/pulls\/\d+\/(files|commits)$/.test(p)) return J([]);
    const c = /^\/compare\/([0-9a-f]{40})\.\.\.([0-9a-f]{40})$/.exec(p);
    if (c) {
      const got = commits(['--topo-order', `${c[1]}..${c[2]}`]).reverse();
      const behind = Number(git('rev-list', '--count', `${c[2]}..${c[1]}`));
      const files = git('diff', '--raw', '--no-abbrev', '--no-renames', `${c[1]}...${c[2]}`).split('\n').filter(Boolean).map((l) => { const [m, path] = l.split('\t'); const x = m.split(' '); return { filename: path, status: { A: 'added', D: 'removed' }[x[4]] || 'modified', sha: x[3] }; });
      const last = Math.ceil(got.length / 100) || 1;
      return J({ status: !got.length ? (behind ? 'behind' : 'identical') : behind ? 'diverged' : 'ahead', ahead_by: got.length, behind_by: behind, total_commits: got.length, commits: got.slice((n - 1) * 100, n * 100), files: n === 1 ? files : [] },
        last > 1 ? { Link: `<${u.href.replace(/&page=\d+/, '')}&page=${last}>; rel="last"` } : {});
    }
    if (p.startsWith('/git/trees/')) { const sha = p.split('/').pop(); return J(sha === head || sha === treeSha ? { sha: treeSha, truncated: false, tree: entries } : { sha, truncated: false, tree: treeOf(sha) }); }
    if (p.startsWith('/git/blobs/')) return new Response(run(['cat-file', 'blob', p.split('/').pop()]));
    if (p.startsWith('/contents/')) return new Response(run(['cat-file', 'blob', `${q.get('ref')}:${decodeURIComponent(p.slice(10))}`]));
    if (p === '/commits' && q.get('path')) return paged(commits([q.get('sha') === 'main' ? head : q.get('sha'), '--', q.get('path')]));
    if (p === '/commits') return paged(main);
    if (p === '/actions/runs') return J({ total_count: 0, workflow_runs: [] });
    if (/\/(statuses|deployments)$/.test(p)) return J([]);
    return new Response('{}', { status: 404 });
  };
}

/**
 * The desk's own read of a project, whole, as a phone makes it today: the real scheduler, server and page code over
 * githubOver, or, with `from` ({ packed: packSet's (null: none to be had), commit, run, at, kept (what the phone kept before) }), a phone that is offered that ready-made set.
 * Returns { read (the kept read, its built list in it), minutes, nowMs (when the list was built) }.
 */
export async function deskRead(project, dir, pulls, start, maxMinutes = 90, from = null) {
  const key = await makeKey('ready');
  _resetKeyCache();
  const jwt = await signJwt(key, goodClaims({ exp: Math.floor(start / 1000) + 864000, iat: Math.floor(start / 1000) - 60 }));
  const certs = certsRoute([key]);
  let github = githubOver(dir, project, pulls);
  const pushed = () => { github = githubOver(dir, project, pulls); }; // `dir` has moved
  const clock = fakeClock(start);
  const config = { ...CONFIG, projects: [project] };
  let open = 0;
  let calls = 0;
  const call = async (path, body) => {
    open += 1;
    calls += 1;
    if (path === '/api/blobs') asked.push(body);
    try {
      if (from && from.takes) await new Promise((r) => { setTimeout(r, from.takes(body)); });
      const res = await handle({ request: request(path, { jwt, body }), env: ENV }, path === '/api/poll' ? 'poll' : 'blobs', { config, now: () => clock.now(),
        fetch: async (u, i) => { const c = certs(String(u)); return c ? new Response(c.body) : github(u, i); } });
      return res.status === 200 ? { ok: true, status: 200, json: await res.json() } : { ok: false, status: res.status, reason: 'cloudflare', words: await res.text() };
    } finally { open -= 1; }
  };
  const pageStore = memoryPageStore();
  const asked = [];
  const took = [];
  if (from && from.kept) await pageStore.save(pageStoreName(project.name), structuredClone(from.kept));
  const ready = async ({ part }) => { took.push(part); return !from.packed ? { failed: true, none: true } : ({ ok: true, bytes: from.packed[part].bytes, named: { project: project.repo, version: READY_VERSION, part, commit: from.commit, run: from.run, made_at: from.at, sha256: from.packed[part].sha256 } }); };
  ready.begun = () => null;
  const desk = createDesk({ config, call, clock, store: createStore(null), pageStore, isVisible: () => true, onChange: () => { if (from && from.drawn) from.drawn(world); }, j11: true, ...(from && from.small ? { small: from.small } : {}), ...(from ? { ready, builtForm: BUILT_FORM, startedAt: start } : {}) });
  const settle = async () => { for (let still = 0, c = calls; still < 3; c = calls) { await new Promise((r) => setTimeout(r, 3)); still = open === 0 && c === calls ? still + 1 : 0; } };
  const pass = async (ms) => { await clock.runUntil(clock.now() + ms); await settle(); };
  const world = () => ((from && from.deskWorld) || deskWorld)([{ project, model: desk.model(project.name), snap: desk.snapshot(project.name) }], desk, clock.now());
  desk.start();
  if (from) world().shown(project.repo); // opened at the project's page, not on home first
  await clock.runUntil(start + 10);
  await settle();
  world().shown(project.repo);
  await settle();
  if (from && from.first) await from.first({ desk, world, name: project.name, repo: project.repo, pass });
  let minutes = 0;
  while (minutes < maxMinutes && !(desk.pageReads(project.name).done && !desk.snapshot(project.name).pulls.unread)) { if (from) world(); await clock.runUntil(clock.now() + 60_000); await settle(); minutes += 1; }
  if (from && from.then) await from.then({ desk, world, asked, pageStore, name: project.name, repo: project.repo, pass, pushed });
  const nowMs = clock.now();
  world();
  desk.keepPages();
  await settle();
  desk.stop();
  return { read: JSON.parse(JSON.stringify(Object.values(pageStore.dump())[0])), minutes, nowMs, asked, took, done: desk.pageReads(project.name).done };
}
