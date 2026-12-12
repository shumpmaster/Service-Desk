// The first-open request count for Service-Desk (S-023 Risks; S-020:553; the round-2 brief, ruling 1), measured with a
// mocked read: the page's real scheduler (src/lib/scheduler.js) calls the desk function's real code (src/lib/api.js
// `handle`, src/lib/github.js), whose GitHub is a fake served from a local copy of Service-Desk at origin/main: its
// tree, blobs, file histories, main-line commits and branches as git holds them. GitHub's pull requests are answered as
// three pages of none (J12 reads its 3 on a first open), and the run lists, deployments and runs at work as empty.
// Counted: every request the function makes to GitHub, and every call the page makes to the function, until the first
// read is complete; then the project's page is shown and the page's own reads are counted on their own.
// Runs only where S018_CLONES names the directory holding the copies (as the locked checks do); skipped elsewhere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { makeKey, signJwt, goodClaims, certsRoute, request, ENV, CONFIG, fakeClock, response, NOW } from './helpers.mjs';

const CLONE = process.env.S018_CLONES ? join(process.env.S018_CLONES, 'Service-Desk') : null;
const REF = 'origin/main';
const have = CLONE && existsSync(join(CLONE, '.git'));

function fakeGithub(dir, repo) {
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const head = git('rev-parse', REF).trim();
  const treeSha = git('rev-parse', `${REF}^{tree}`).trim();
  const headDate = git('log', '-1', '--format=%cI', REF).trim();
  const entries = git('ls-tree', '-r', '-l', REF).split('\n').filter(Boolean).map((l) => {
    const [meta, path] = l.split('\t');
    const [mode, type, sha, size] = meta.split(/\s+/);
    return { path, mode, type, sha, size: Number(size) || 0 };
  });
  const SEP = '\u001f';
  const commitsOf = (args) => git('log', `--format=%H${SEP}%P${SEP}%an${SEP}%aI${SEP}%cI${SEP}%B%x1e`, ...args).split('\u001e').map((x) => x.replace(/^\n/, '')).filter(Boolean).map((x) => {
    const [sha, parents, name, adate, cdate, ...msg] = x.split(SEP);
    return { sha, parents: parents.split(' ').filter(Boolean).map((p) => ({ sha: p })), commit: { message: msg.join(SEP).trim(), author: { name, email: 'e', date: adate }, committer: { name, email: 'e', date: cdate } } };
  });
  const refs = git('for-each-ref', '--format=%(refname:lstrip=3)\t%(objectname)', 'refs/remotes/origin').split('\n').filter((l) => l && !l.startsWith('HEAD\t'));
  const base = `https://api.github.com/repos/${repo}`;
  const counts = { github: 0, byKind: {} };
  const kind = (k) => { counts.github += 1; counts.byKind[k] = (counts.byKind[k] || 0) + 1; };
  const json = (v) => response({ body: JSON.stringify(v) });
  const certs = certsRoute(globalThis.__keys);
  const f = async (url, init = {}) => {
    url = String(url);
    const c = certs(url);
    if (c) return response(c);
    const u = new URL(url);
    const p = u.pathname.replace(`/repos/${repo}`, '');
    if (url === 'https://api.github.com/graphql') {
      const body = JSON.parse(init.body);
      if (/refs\(refPrefix/.test(body.query)) {
        kind('branches');
        const from = body.variables.after ? Number(Buffer.from(body.variables.after, 'base64').toString()) : 0;
        const page = refs.slice(from, from + 100).map((l) => { const [name, sha] = l.split('\t'); const [c0] = commitsOf(['-1', sha]); return { name, target: { oid: sha, message: c0.commit.message, committedDate: c0.commit.committer.date, author: { name: c0.commit.author.name, date: c0.commit.author.date }, parents: { nodes: c0.parents.map((x) => ({ oid: x.sha })) } } }; });
        const next = from + 100 < refs.length;
        return json({ data: { repository: { refs: { pageInfo: { hasNextPage: next, endCursor: next ? Buffer.from(String(from + 100)).toString('base64') : null }, nodes: page } } } });
      }
      kind('pulls');
      const n = body.variables.after ? Number(body.variables.after.replace(/\D/g, '')) || 1 : 0;
      return json({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: n < 2, endCursor: `c${n + 1}` }, nodes: [] } } } });
    }
    if (!u.hostname.endsWith('github.com')) return response({ status: 404 });
    if (p === '/branches/main') { kind('branch'); return json({ name: 'main', commit: { sha: head, commit: { tree: { sha: treeSha }, committer: { date: headDate } } } }); }
    if (p === '/pulls') { kind('pulls-open'); return json([]); }
    if (p.startsWith(`/git/trees/`)) { kind('tree'); return json({ sha: treeSha, truncated: false, tree: entries.map((e) => ({ path: e.path, mode: e.mode, type: e.type, sha: e.sha, size: e.size })) }); }
    if (p.startsWith('/git/blobs/')) { kind('blob'); return response({ body: git('cat-file', '-p', p.split('/').pop()) }); }
    if (p === '/commits' && u.searchParams.get('path')) {
      kind('history');
      return json(commitsOf([REF, '-n', '100', '--', u.searchParams.get('path')]).map((c) => ({ sha: c.sha, commit: { committer: { date: c.commit.committer.date } } })));
    }
    if (p === '/commits') {
      kind('main line');
      const n = Number(u.searchParams.get('page') || 1);
      return json(commitsOf([u.searchParams.get('sha'), '--skip', String((n - 1) * 100), '-n', '100']));
    }
    if (p === '/actions/runs') {
      kind(u.searchParams.get('status') ? 'runs at work' : 'runs');
      return json({ total_count: 0, workflow_runs: [] });
    }
    if (/\/deployments/.test(p)) { kind('deployments'); return json([]); }
    if (/\/compare\//.test(p)) { kind('compare'); return json({ status: 'ahead' }); }
    kind(`other ${p.split('/').slice(0, 3).join('/')}`);
    return response({ status: 404 });
  };
  return { f, counts, head };
}

test('S-023 Risks, S-020:553: the first-open request count for Service-Desk, with a mocked read from its main branch', { skip: !have && 'S018_CLONES does not hold Service-Desk' }, async (t) => {
  const key = await makeKey('kid-1');
  globalThis.__keys = [key];
  _resetKeyCache();
  const jwt = await signJwt(key, goodClaims());
  const SD = CONFIG.projects.find((p) => p.name === 'Service-Desk');
  const config = { ...CONFIG, projects: [SD] };
  const gh = fakeGithub(CLONE, SD.repo);
  const start = NOW; // the Access token's time (helpers.mjs); the read's records are origin/main's as they are
  const clock = fakeClock(start);
  let calls = 0;
  const call = async (path, body) => {
    calls += 1;
    const kind = path === '/api/poll' ? 'poll' : 'blobs';
    const res = await handle({ request: request(path, { jwt, body }), env: ENV }, kind, { fetch: gh.f, now: () => clock.now(), config });
    const text = await res.text();
    if (res.status !== 200) return { ok: false, status: res.status, reason: 'cloudflare', words: text };
    const j = JSON.parse(text);
    return { ok: true, status: 200, json: j };
  };
  const desk = createDesk({ config, call, clock, store: createStore(null), isVisible: () => true, onChange: () => {}, j11: true });
  desk.start();
  // the desk's own first read: cycles a minute apart until a cycle completes and nothing is left to read
  // (a minute whose cycle made only its poll call, after a successful read, ends it; that steady poll is not counted)
  let minutes = 0;
  let before = { calls: 0, github: 0, byKind: {} };
  // each minute's cycle runs to its end in real time before the clock moves on (the fake GitHub is synchronous git)
  const settle = async () => { for (;;) { const c = calls; await new Promise((r) => setTimeout(r, 150)); if (c === calls) return; } };
  for (; minutes < 55; minutes += 1) {
    before = { calls, github: gh.counts.github, byKind: { ...gh.counts.byKind } };
    await clock.runUntil(start + minutes * 60_000 + 1000);
    await settle();
    if (minutes > 0 && desk.snapshot(SD.name).lastSuccessAt != null && calls - before.calls <= 1) break;
  }
  const desk1 = before;
  // the project's page shown: its own reads (the main line's newest page, the branches, the runs at work)
  const { deskWorld } = await import('../../src/public/timeline.js');
  deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now()).shown(SD.repo);
  await settle();
  // round 3: then the minutes until the page's record files are all read (the plans and spec headers first)
  let pageMinutes = 0;
  let planAt = null;
  for (; pageMinutes < 60; pageMinutes += 1) {
    const q = desk.pageReads(SD.name);
    if (planAt == null && q.planUnread === 0) planAt = pageMinutes;
    if (pageMinutes >= 4 && q.filesUnread === 0 && q.branches) break;
    await clock.runUntil(clock.now() + 60_000);
    await settle();
  }
  const pr = desk.pageReads(SD.name);
  // the page drawn from them: the reader's time over every page file, then a redraw from the kept answer
  const t0 = Date.now();
  const w = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const t1 = Date.now();
  deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  t.diagnostic(`the page's events: ${w.pages[SD.repo].events ? w.pages[SD.repo].events.length : null} (unread ${JSON.stringify(w.pages[SD.repo].unread)}); read in ${t1 - t0} ms, redrawn in ${Date.now() - t1} ms`);
  desk.stop();
  const page = { calls: calls - desk1.calls, github: gh.counts.github - desk1.github,
    byKind: Object.fromEntries(Object.entries(gh.counts.byKind).map(([k, v]) => [k, v - (desk1.byKind[k] || 0)]).filter(([, v]) => v)) };
  t.diagnostic(`desk's first read: ${desk1.calls} function calls, ${desk1.github} GitHub requests ${JSON.stringify(desk1.byKind)} over ${minutes} min`);
  t.diagnostic(`page shown, ${pageMinutes} more minutes: ${page.calls} function calls, ${page.github} GitHub requests ${JSON.stringify(page.byKind)}`);
  t.diagnostic(`page reads held: main line ${pr.mainLine ? pr.mainLine.length : null} commits (more: ${pr.more}), branches ${pr.branches ? pr.branches.list.length : null}, runs at work ${pr.active ? pr.active.length : null}, page files ${Object.keys(pr.files).length} read (${pr.filesUnread} unread; plans and specs read by minute ${planAt})`);
  assert.equal(pr.filesUnread, 0, 'every page file is read');
  assert.ok(pr.mainLine && pr.mainLine.length >= 100, 'the main line\'s newest page is read, and further back while a branch head is unplaced');
  assert.deepEqual(w.pages[SD.repo].unread, { plan: false, records: false, branches: false }, 'every part of the page is read');
  assert.ok(pr.branches && pr.branches.list.length > 0, 'the branches are read');
  assert.ok(Array.isArray(pr.active), 'the runs at work are read');
});
