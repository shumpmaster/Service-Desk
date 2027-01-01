// S-027's stand-in for GitHub: S-025's fake (tests/acceptance/S-025/s025-github.mjs), one for each sample project, with
// what S-027 reads besides laid over it: pull requests, runs, deployments and their statuses, and releases with their
// files, record, SHA-256, uploader and redirect. Any answer can be held back, failed or refused. Check author, written
// from specs/S-027.md (frozen 2026-12-22) before any work exists. Stdlib only. Not a test file.
import crypto from 'node:crypto';
import { createFakeGitHub } from '../S-025/s025-github.mjs';
import { OWNER, SD, ML, PO, PF, git, head } from './s027-projects.mjs';

const API = 'https://api.github.com';
export const FILES_HOST = 'release-assets.githubusercontent.com'; // where GitHub sends a request for a release's file
const user = (login, type = 'User') => ({ login, id: login.length * 1000 + 1, type, html_url: `https://github.com/${login}`, site_admin: false });
export const JOB_ACCOUNT = user('github-actions[bot]', 'Bot');

export function pull(repo, { number, title, branch, sha, at, author = OWNER, association = 'OWNER', state = 'open', body = '## What this means for you\nA sample.\n\nMilestone: M1\n' }) {
  const r = { id: 1, name: repo, full_name: `${OWNER}/${repo}`, private: false, owner: user(OWNER), html_url: `https://github.com/${OWNER}/${repo}` };
  return { id: number * 10, number, state, title, body, draft: false, locked: false, user: user(author), author_association: association, created_at: at, updated_at: at, closed_at: state === 'open' ? null : at, merged_at: null, html_url: `https://github.com/${OWNER}/${repo}/pull/${number}`, url: `${API}/repos/${OWNER}/${repo}/pulls/${number}`, head: { ref: branch, sha, label: `${OWNER}:${branch}`, repo: r, user: user(OWNER) }, base: { ref: 'main', sha: 'b'.repeat(40), label: `${OWNER}:main`, repo: r, user: user(OWNER) }, labels: [], assignees: [], requested_reviewers: [], milestone: null };
}
export function run(repo, o) {
  const r = { name: 'governance', path: '.github/workflows/governance.yml', event: 'push', status: 'completed', conclusion: 'success', run_number: 7, run_attempt: 1, head_branch: 'main', ...o };
  return { ...r, display_title: r.display_title || r.name, workflow_id: r.path.length, created_at: r.at, updated_at: r.at, run_started_at: r.at, pull_requests: [], actor: user(OWNER), triggering_actor: user(OWNER), html_url: `https://github.com/${OWNER}/${repo}/actions/runs/${r.id}`, url: `${API}/repos/${OWNER}/${repo}/actions/runs/${r.id}`, repository: { name: repo, full_name: `${OWNER}/${repo}`, private: false } };
}
// A merged pull request as GitHub's GraphQL gives it (the fields the desk names), and as its REST list does.
const node = (r) => ({ number: r.number, title: r.title, body: r.body, state: 'MERGED', createdAt: r.created_at, mergedAt: r.merged_at, closedAt: r.closed_at, headRefName: r.head.ref, mergeCommit: { oid: r.merge_commit_sha, message: r.merge_message, author: { name: OWNER } }, changedFiles: 1, files: { nodes: r.files.map((f) => ({ path: f.filename })) }, commits: { nodes: [{ commit: { statusCheckRollup: { state: 'SUCCESS' } } }] } });
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

// projects: { "<name>": sample }. Returns { fetch, log, projects, hold, fail, release … }.
export function makeGitHub(samples, { now, rate = null }) {
  const clock = { now };
  const p = {};
  for (const [name, s] of Object.entries(samples)) {
    p[name] = { s, fake: createFakeGitHub({ clone: s.dir, ref: head(s), repo: name, clock }), at: head(s), pulls: [], runs: [], deployments: [], statuses: {}, merged: [], releases: [], older: [], spent: 0 };
  }
  const log = []; const holds = new Set(); const rules = [];
  let id = 5000;
  // The read key's one hour, across every project, as GitHub reports it on each answer.
  const key = { remaining: 5000, resetAt: null, ...(rate || {}) };
  const hour = () => { if (key.resetAt == null) key.resetAt = now() + 3600000; if (now() >= key.resetAt) { key.remaining = 5000; key.resetAt = now() + 3600000; } };
  const matches = (m, e) => (typeof m === 'function' ? m(e) : m instanceof RegExp ? m.test(`${e.repo} ${e.url}`) : `${e.repo} ${e.url}`.includes(m));
  const json = (body, status = 200, h = {}) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...h } });
  const page = (u, list, key) => {
    const per = Math.min(100, Number(u.searchParams.get('per_page')) || 30); const n = Number(u.searchParams.get('page')) || 1;
    const items = list.slice((n - 1) * per, n * per); const h = {};
    if (n * per < list.length) { const x = new URL(u); x.searchParams.set('page', n + 1); const y = new URL(u); y.searchParams.set('page', Math.ceil(list.length / per)); h.link = `<${x}>; rel="next", <${y}>; rel="last"`; }
    return [key ? { total_count: list.length, [key]: items } : items, h];
  };
  const assetRecord = (repo, a) => ({ id: a.id, node_id: `RA_${a.id}`, name: a.name, label: a.label, content_type: 'application/gzip', state: a.state || 'uploaded', size: a.size ?? a.bytes.length, digest: a.digest === undefined ? `sha256:${sha256(a.bytes)}` : a.digest, download_count: 0, created_at: a.at, updated_at: a.at, uploader: a.uploader || JOB_ACCOUNT, url: `${API}/repos/${OWNER}/${repo}/releases/assets/${a.id}`, browser_download_url: `https://github.com/${OWNER}/${repo}/releases/download/desk-ready-list/${a.name}` });
  const releaseRecord = (repo, r, u) => ({ id: r.id, tag_name: r.tag, name: r.tag, draft: false, prerelease: true, target_commitish: 'main', created_at: r.at, published_at: r.at, author: JOB_ACCOUNT, url: `${API}/repos/${OWNER}/${repo}/releases/${r.id}`, assets_url: `${API}/repos/${OWNER}/${repo}/releases/${r.id}/assets`, html_url: `https://github.com/${OWNER}/${repo}/releases/tag/${r.tag}`, body: '', assets: r.assets.map((a) => assetRecord(repo, a)) });

  async function answer(e, u, init) {
    if (u.hostname === FILES_HOST) {
      const a = Object.values(p).flatMap((x) => x.releases.flatMap((r) => r.assets)).find((x) => String(x.id) === u.pathname.split('/').pop());
      return a ? new Response(a.bytes, { status: 200, headers: { 'content-type': 'application/octet-stream', 'content-length': String(a.bytes.length) } }) : new Response('gone', { status: 404 });
    }
    const m = u.pathname.match(/^\/repos\/([^/]+)\/([^/]+)(\/.*)?$/);
    if (u.pathname === '/graphql') {
      const text = String(init.body || ''); const name = Object.keys(p).find((n) => text.includes(`"${n}"`) || text.includes(`\\"${n}\\"`)) || SD;
      e.repo = name;
      const res = await p[name].fake.fetch(u.href, init);
      const body = await res.json();
      const q = body.data && body.data.repository;
      if (q && /pullRequests/.test(text)) q.pullRequests = { totalCount: p[name].merged.length, pageInfo: { hasNextPage: false, endCursor: null }, nodes: p[name].merged.map(node) }; // none, unless a check merged one
      return json(body);
    }
    if (!m || m[1] !== OWNER || !p[m[2]]) return json({ message: 'Not Found' }, 404);
    const x = p[m[2]]; const rest = m[3] || ''; let k;
    const q = (n) => u.searchParams.get(n);
    if (rest === '/pulls') {
      const st = q('state') || 'open'; let l = [...x.pulls, ...x.older].filter((r) => st === 'all' || (st === 'open' ? r.state === 'open' : r.state !== 'open'));
      if (q('head')) l = l.filter((r) => `${OWNER}:${r.head.ref}` === q('head')); return json(...page2(u, l));
    }
    if ((k = rest.match(/^\/pulls\/(\d+)$/))) { const r = [...x.pulls, ...x.older].find((y) => y.number === Number(k[1])); return r ? json({ ...r, merged: x.merged.includes(r), commits: 1, changed_files: 1 }) : json({ message: 'Not Found' }, 404); }
    if ((k = rest.match(/^\/pulls\/(\d+)\/files$/))) { const r = [...x.pulls, ...x.older].find((y) => y.number === Number(k[1])); return json((r && r.files) || [{ sha: 'c'.repeat(40), filename: 'src/sample.txt', status: 'added', additions: 1, deletions: 0, changes: 1 }]); }
    if (/^\/pulls\/\d+\/(commits|reviews|comments)$/.test(rest) || /^\/issues\//.test(rest)) return json([]);
    if (rest === '/actions/runs' || /^\/actions\/workflows\/[^/]+\/runs$/.test(rest)) {
      let l = x.runs;
      if (q('head_sha')) l = l.filter((r) => r.head_sha === q('head_sha'));
      if (q('event')) l = l.filter((r) => r.event === q('event'));
      if (q('status')) l = l.filter((r) => r.status === q('status') || r.conclusion === q('status'));
      if (/workflows/.test(rest)) l = l.filter((r) => r.path.endsWith(`/${rest.split('/')[3]}`));
      return json(...page2(u, l, 'workflow_runs'));
    }
    if ((k = rest.match(/^\/actions\/runs\/(\d+)\/(approvals|pending_deployments)$/))) return json(k[2] === 'approvals' ? [] : x.runs.some((r) => String(r.id) === k[1] && r.status === 'waiting') ? [{ environment: { id: 1, name: 'preview' }, wait_timer: 0, current_user_can_approve: false, reviewers: [{ type: 'User', reviewer: user(OWNER) }] }] : []);
    if ((k = rest.match(/^\/actions\/runs\/(\d+)$/))) { const r = x.runs.find((y) => String(y.id) === k[1]); return r ? json(r) : json({ message: 'Not Found' }, 404); }
    if (rest === '/deployments') { let l = x.deployments; if (q('sha')) l = l.filter((d) => d.sha === q('sha')); if (q('environment')) l = l.filter((d) => d.environment === q('environment')); return json(...page2(u, l)); }
    if ((k = rest.match(/^\/deployments\/(\d+)\/statuses$/))) return json(x.statuses[k[1]] || []);
    if (rest === '/releases') return json(...page2(u, x.releases.map((r) => releaseRecord(m[2], r))));
    if (rest === '/releases/latest') return json({ message: 'Not Found' }, 404); // a pre-release is never "latest"
    if ((k = rest.match(/^\/releases\/tags\/(.+)$/))) { const r = x.releases.find((y) => y.tag === decodeURIComponent(k[1])); return r ? json(releaseRecord(m[2], r)) : json({ message: 'Not Found' }, 404); }
    if ((k = rest.match(/^\/releases\/(\d+)\/assets$/))) { const r = x.releases.find((y) => y.id === Number(k[1])); return r ? json(...page2(u, r.assets.map((a) => assetRecord(m[2], a)))) : json({ message: 'Not Found' }, 404); }
    if ((k = rest.match(/^\/releases\/assets\/(\d+)$/))) {
      const a = x.releases.flatMap((r) => r.assets).find((y) => y.id === Number(k[1]));
      if (!a) return json({ message: 'Not Found' }, 404);
      if (!/octet-stream/.test(new Headers(init.headers || {}).get('accept') || '')) return json(assetRecord(m[2], a));
      const to = `https://${FILES_HOST}/s027/${a.id}?sig=sample`;
      return new Response(null, { status: 302, headers: { location: to } });
    }
    return x.fake.fetch(u.href, init);
  }
  const page2 = (u, l, key) => { const [b, h] = page(u, l, key); return [b, 200, h]; };

  async function fetch(input, init = {}, call = null) {
    if (typeof input !== 'string' && !(input instanceof URL)) { init = { method: input.method, headers: input.headers, body: input.method === 'GET' ? undefined : await input.text(), redirect: input.redirect, ...init }; input = input.url; }
    const u = new URL(String(input), API); const h = new Headers(init.headers || {});
    const m = u.pathname.match(/^\/repos\/[^/]+\/([^/]+)/);
    const e = { at: now(), repo: m ? m[1] : null, host: u.hostname, url: u.pathname + u.search, method: init.method || 'GET', auth: h.get('authorization'), call, unkept: init.cache === 'no-store' || /no-store/.test(h.get('cache-control') || '') || !!(init.cf && (init.cf.cacheTtl <= 0 || init.cf.cacheEverything === false)), status: null };
    if (u.pathname === '/graphql') { const t = String(init.body || ''); e.repo = Object.keys(p).find((n) => t.includes(`"${n}"`) || t.includes(`\\"${n}\\"`)) || null; e.query = t.slice(0, 200); e.body = t; }
    if (u.hostname === FILES_HOST) e.asset = u.pathname.split('/').pop();
    log.push(e);
    for (const g of holds) if (matches(g.match, e)) { e.held = true; g.seen += 1; await g.gate; }
    const r = rules.find((y) => y.left > 0 && matches(y.match, e));
    let res;
    if (r) { r.left -= 1; r.at = [...(r.at || []), now()]; if (r.drop) { e.status = 'lost'; throw new TypeError('fetch failed'); } res = json({ message: r.message || 'Server Error' }, r.status || 502, r.headers || {}); } else res = await answer(e, u, { ...init, headers: h });
    if (u.hostname === new URL(API).hostname) {
      hour(); const h3 = new Headers(res.headers); let limited = false;
      if (key.remaining <= 0 && res.status !== 304) { limited = true; res = json({ message: 'API rate limit exceeded' }, 403); } else if (u.pathname !== '/rate_limit') key.remaining -= 1;
      const h4 = limited ? new Headers(res.headers) : h3;
      stamp(h4); e.limited = limited;
      res = new Response(res.body, { status: res.status, headers: h4 });
    }
    if (res.status === 302 && (init.redirect || 'follow') === 'follow') {
      // Cloudflare's fetch, by its older settings, sends Authorization on to the host it is redirected to; so does this
      // one, since the desk's settings are not this file's to know. A server that must not send it follows by hand.
      e.status = 302; e.remaining = key.remaining;
      return fetch(res.headers.get('location'), { ...init, headers: h }, call);
    }
    // conditional requests, for what is laid over
    const inm = h.get('if-none-match');
    if (res.status === 200 && !res.headers.get('etag') && u.hostname !== FILES_HOST) {
      const t = await res.text(); const tag = `"${sha256(t).slice(0, 40)}"`; const hs = new Headers(res.headers); hs.set('etag', tag);
      if (inm && inm.includes(tag)) { e.status = 304; key.remaining += 1; stamp(hs); e.remaining = key.remaining; return new Response(null, { status: 304, headers: hs }); }
      e.status = 200; e.remaining = key.remaining; return new Response(t, { status: 200, headers: hs });
    }
    if (res.status === 304 && u.hostname !== FILES_HOST) { key.remaining += 1; const h5 = new Headers(res.headers); stamp(h5); res = new Response(null, { status: 304, headers: h5 }); }
    e.status = res.status; e.remaining = key.remaining; return res;
  }
  const stamp = (h) => { h.set('x-ratelimit-limit', '5000'); h.set('x-ratelimit-remaining', String(key.remaining)); h.set('x-ratelimit-used', String(5000 - key.remaining)); h.set('x-ratelimit-reset', String(Math.ceil(key.resetAt / 1000))); h.set('x-ratelimit-resource', 'core'); };

  return {
    fetch, log, p,
    key,
    // main moves to the sample's head as it now is
    move(name) { const x = p[name]; x.at = head(x.s); x.fake = createFakeGitHub({ clone: x.s.dir, ref: x.at, repo: name, clock }); return x.at; },
    // A pull request merged on GitHub: `sha` its branch's tip, `merge` its merge commit on main, `file` what it adds.
    mergePull(name, { number, title, branch, sha, merge, message, at, file }) { const r = { ...pull(name, { number, title, branch, sha, at: new Date(at).toISOString().replace(/\.\d+Z/, 'Z'), state: 'closed' }), merged_at: new Date(at + 60000).toISOString().replace(/\.\d+Z/, 'Z'), merge_commit_sha: merge, merge_message: message, files: [{ sha: 'c'.repeat(40), filename: file, status: 'added', additions: 1, deletions: 0, changes: 1 }] }; r.closed_at = r.merged_at; r.updated_at = r.merged_at; p[name].older.push(r); p[name].merged.unshift(r); return r; },
    // main rewritten: `sha` is main, and `gone` commits are no longer held by main
    rewrite(name, sha) { const x = p[name]; git(x.s.dir, ['update-ref', 'refs/heads/main', sha]); git(x.s.dir, ['update-ref', 'refs/remotes/origin/main', sha]); return this.move(name); },
    hold(match) { let open; const g = { match, seen: 0, gate: new Promise((k) => { open = k; }) }; holds.add(g); const release = () => { holds.delete(g); open(); }; release.seen = () => g.seen; return release; },
    fail(match, o = {}) { const r = { match, left: 1, ...o }; rules.push(r); return () => { r.left = 0; }; },
    // A set's files on a project's release, as its job puts them up. `set` is { version, commit, list, reads, new } (gzipped
    // bytes); `new`, S-038's new records, only where the maker cut them off.
    putSet(name, set, o = {}) {
      const x = p[name]; let r = x.releases.find((y) => y.tag === 'desk-ready-list');
      const at = new Date(o.at || now()).toISOString().replace(/\.\d+Z/, 'Z');
      if (!r) { r = { id: id += 1, tag: 'desk-ready-list', at, assets: [] }; x.releases.push(r); }
      for (const part of ['reads', 'new', 'list']) if (set[part] && !(o.only && o.only !== part)) r.assets.push({ id: id += 1, name: `${set.version}-${set.commit}-${part}.json.gz`, bytes: set[part], at, label: set.label || '', ...(o[part] || {}) });
      return r;
    },
    dropSet(name, commit, part) { for (const r of p[name].releases) r.assets = r.assets.filter((a) => !(a.name.includes(commit) && (!part || a.name.includes(part)))); },
    stand: { pull, run },
  };
}

// The samples as GitHub shows them: the pull request, the failed governance run that holds the loop, and the deploy
// waiting for the owner on main's head.
export function fillServiceDesk(gh, sd) {
  const x = gh.p[SD]; const at = (h) => new Date(sd.at(sd.D + h)).toISOString().replace('.000Z', 'Z'); const h = head(sd);
  x.pulls.push(pull(SD, { number: 701, title: 'Sample pull request: change the sample', branch: 'build/builder/sample', sha: sd.prTip, at: at(34) }));
  x.runs.push(run(SD, { id: 9001, head_sha: h, conclusion: 'failure', at: at(41) }));
  const dep = run(SD, { id: 9002, name: 'desk-deploy', path: '.github/workflows/desk-deploy.yml', display_title: `deploy ${h}`, event: 'workflow_dispatch', status: 'waiting', conclusion: null, head_sha: h, at: at(44), run_number: 3 });
  x.runs.push(dep);
  x.deployments.push({ id: 7001, sha: h, ref: 'main', task: 'deploy', environment: 'preview', original_environment: 'preview', description: null, creator: user(OWNER), created_at: at(44), updated_at: at(44), url: `${API}/repos/${OWNER}/${SD}/deployments/7001`, statuses_url: `${API}/repos/${OWNER}/${SD}/deployments/7001/statuses`, payload: {} });
  x.statuses[7001] = [{ id: 1, state: 'waiting', environment: 'preview', creator: user(OWNER), created_at: at(44), updated_at: at(44), description: '', log_url: `${dep.html_url}/job/1`, target_url: `${dep.html_url}/job/1`, environment_url: '' }];
}
export { OWNER, SD, ML, PO, PF };
