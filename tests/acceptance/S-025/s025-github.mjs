// S-025's fake GitHub, from a clone (specs/S-025.md, "What changes in the locked checks", item 1; J2). Check author,
// written from the frozen spec (2026-12-18, draft 5) before any work exists. Stdlib only. Not a test file.
//
// It answers, from a clone at a named commit, the reads the desk makes, in GitHub's forms as specs/_S-025-github-checks.md
// records them, and agrees with git by construction (so it cannot find a difference between GitHub and git: that is the
// Facts' live checks' and the Reviewer's, item 4). The adapter's `reads` kind (J2) builds one per run:
//
//     const { createFakeGitHub } = await import(input.fetch.module);
//     const gh = createFakeGitHub({ ...input.fetch, clone: input.clone, ref: input.ref,
//                                   head_moves: input.head_moves, clock });   // clock: { now() } in ms, the desk's own
//     gh.fetch(url, init)           // the desk's fetch: a WHATWG Response, as globalThis.fetch gives
//     gh.beginCall({ cycle, kind }) // the adapter marks each call of the desk's function (kind "poll" or "blob")
//
// and tells it, on each request, whose read it is: `init.headers['x-s025-for']` (or `init.s025For`) "page" for the
// page's reads (the branches query among them, Words, "The desk's own read") and "desk" for the desk's own. The fake
// logs every request (`gh.log`, and one JSON line each to `log_file` when given) with its call, its cycle, its read kind
// (J2's keys: head, tree, blob, history, commits, compare, branches, runs, ledger, other), whose it is, and whether it
// was counted, with the log's length when its call was marked (`call_began`) and the key's hour (`hour`, counted up at
// each reset). The checks read that log, not only the adapter's, and hold the two to each other (s025-lib.mjs).
//
// Options (all but clone, ref and clock optional):
//   clone, ref                 the clone and the commit main stands at from minute 0
//   owner, repo                the repository's name in URLs (shumpmaster, the clone's folder name)
//   clock                      { now(): ms }, shared with the desk; minute 0 is `start_ms`, or clock.now() at creation
//   head_moves                 [ { at: <minute>, ref } ]: main's head moves to ref at that minute of the clock
//   rate                       { remaining: 5000, reset_at: <minute> }: the key's hour as the test sets it; with no
//                              reset_at the hour resets an hour after its first counted request (spec item 1)
//   gone                       [ sha ]: commits GitHub no longer has (a 404 for any read naming one)
//   faults                     [ { kind, path, url, status, times, refuse } ]: answer the matching request with an error
//                              `times` times (`refuse: true`: a refusal, 401, as for a token GitHub will not take)
//   branches                   [ { name, sha } ]: the branches the query lists; by default every ref under
//                              refs/remotes/origin/ of the clone, main standing at the moved head
//   log_file                   a file to append one JSON line per request to
//
// E3 (experiments/P-005-E3.md) has not run. Until its result is in, the branches query's answers carry no x-ratelimit-*
// headers and do not move the REST hour's remaining; they are logged as counted all the same (Words, "Counted requests":
// every GraphQL request counts, whichever limit GitHub counts it against). That part waits for E3 (README.md).
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const E3 = 'pending'; // experiments/P-005-E3.md's result; the GraphQL rate-limit part is built from it once in
export const LIMIT = 5000;
const API = 'https://api.github.com';
const KINDS = ['head', 'tree', 'blob', 'history', 'commits', 'compare', 'branches', 'runs', 'ledger', 'other'];
export { KINDS };
const LEDGER = 'docs/LEDGER.md';

// ---------- git, cached per clone across fakes in one process ----------
const stores = new Map();
function store(clone) {
  if (!stores.has(clone)) stores.set(clone, { commits: new Map(), revs: new Map(), hist: new Map(), trees: new Map(), resolve: new Map(), ledgerBlobs: null, diffs: new Map(), blobs: new Map() });
  return stores.get(clone);
}
function git(clone, args, input) {
  const p = spawnSync('git', ['-C', clone, ...args], { encoding: 'utf8', input, maxBuffer: 1 << 30, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' } });
  return p.status === 0 ? p.stdout : null;
}
function gitBuf(clone, args) {
  if (args[0] === 'cat-file' && args[1] === 'blob') {
    const s = store(clone);
    if (s.blobs.has(args[2])) return s.blobs.get(args[2]);
    const p = spawnSync('git', ['-C', clone, ...args], { maxBuffer: 1 << 30, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    const b = p.status === 0 ? p.stdout : null;
    if (b && b.length < (1 << 20)) s.blobs.set(args[2], b);
    return b;
  }
  const p = spawnSync('git', ['-C', clone, ...args], { maxBuffer: 1 << 30, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  return p.status === 0 ? p.stdout : null;
}
const lines = (s) => (s || '').split('\n').filter(Boolean);
const utc = (iso) => new Date(iso).toISOString().replace(/\.\d{3}Z$/, 'Z');
const PERSONAL = (e) => (/@agents\.invalid$|noreply\.github\.com$|^noreply@/.test(e) ? e : 'redacted@invalid');

function commitObjs(clone, shas, { owner, repo }) {
  const s = store(clone);
  const want = [...new Set(shas.filter((x) => !s.commits.has(x)))];
  for (let i = 0; i < want.length; i += 2000) {
    const chunk = want.slice(i, i + 2000);
    const out = git(clone, ['log', '--no-walk=unsorted', '--stdin', '--format=%x1e%H%x1f%P%x1f%T%x1f%an%x1f%ae%x1f%aI%x1f%cn%x1f%ce%x1f%cI%x1f%B'], chunk.join('\n') + '\n');
    for (const rec of (out || '').split('\x1e').slice(1)) {
      const [sha, parents, tree, an, ae, ad, cn, ce, cd, msg] = rec.split('\x1f');
      s.commits.set(sha, {
        sha, node_id: `C_${sha.slice(0, 12)}`,
        commit: {
          author: { name: an, email: PERSONAL(ae), date: utc(ad) },
          committer: { name: cn, email: PERSONAL(ce), date: utc(cd) },
          message: (msg || '').replace(/\n+$/, ''), tree: { sha: tree, url: `${API}/repos/${owner}/${repo}/git/trees/${tree}` },
          url: `${API}/repos/${owner}/${repo}/git/commits/${sha}`, comment_count: 0,
        },
        url: `${API}/repos/${owner}/${repo}/commits/${sha}`, html_url: `https://github.com/${owner}/${repo}/commit/${sha}`,
        author: null, committer: null,
        parents: lines(parents.replace(/ /g, '\n')).map((p) => ({ sha: p, url: `${API}/repos/${owner}/${repo}/commits/${p}`, html_url: `https://github.com/${owner}/${repo}/commit/${p}` })),
      });
    }
  }
  return shas.map((x) => s.commits.get(x));
}
function resolveSha(clone, ref) {
  const s = store(clone);
  if (s.resolve.has(ref)) return s.resolve.get(ref);
  const out = git(clone, ['rev-parse', '--verify', '-q', `${ref}^{commit}`]);
  const r = out ? out.trim() : null;
  s.resolve.set(ref, r);
  return r;
}
// A full tree sha of the clone, or null (a commit, a blob, or nothing).
function treeObject(clone, r) {
  if (!/^[0-9a-f]{40}$/.test(r)) return null;
  const s = store(clone);
  const k = `tree:${r}`;
  if (!s.resolve.has(k)) { const t = git(clone, ['cat-file', '-t', r]); s.resolve.set(k, t && t.trim() === 'tree' ? r : null); }
  return s.resolve.get(k);
}
function revList(clone, sha) {
  const s = store(clone);
  if (!s.revs.has(sha)) s.revs.set(sha, lines(git(clone, ['rev-list', sha])));
  return s.revs.get(sha);
}
function history(clone, sha, p) {
  const s = store(clone);
  const k = `${sha}|${p}`;
  if (!s.hist.has(k)) s.hist.set(k, lines(git(clone, ['log', '--format=%H', sha, '--', p])));
  return s.hist.get(k);
}
function tree(clone, sha) {
  const s = store(clone);
  if (!s.trees.has(sha)) {
    const out = git(clone, ['ls-tree', '-r', '-t', '-l', '--full-tree', sha]);
    const entries = lines(out).map((l) => {
      const [meta, p] = l.split('\t');
      const [mode, type, osha, size] = meta.split(/\s+/);
      const e = { path: p, mode, type, sha: osha };
      if (type === 'blob') e.size = Number(size);
      return e;
    });
    s.trees.set(sha, { entries, byPath: new Map(entries.filter((e) => e.type === 'blob').map((e) => [e.path, e.sha])) });
  }
  return s.trees.get(sha);
}
function ledgerBlobs(clone) {
  const s = store(clone);
  if (!s.ledgerBlobs) {
    const cs = lines(git(clone, ['log', '--all', '--format=%H', '--', LEDGER]));
    const out = git(clone, ['cat-file', '--batch-check'], cs.map((c) => `${c}:${LEDGER}`).join('\n') + '\n');
    s.ledgerBlobs = new Set(lines(out).map((l) => l.split(' ')).filter((x) => x[1] === 'blob').map((x) => x[0]));
  }
  return s.ledgerBlobs;
}
function rawDiff(clone, a, b) {
  const s = store(clone);
  const k = `${a}|${b}`;
  if (!s.diffs.has(k)) {
    const out = git(clone, ['diff', '--raw', '-M', '--no-abbrev', a, b]);
    s.diffs.set(k, lines(out).map((l) => {
      const [meta, ...ps] = l.split('\t');
      const f = meta.split(' ');
      const st = f[4];
      const status = { A: 'added', D: 'removed', M: 'modified', R: 'renamed', C: 'copied', T: 'changed' }[st[0]] || 'changed';
      const e = { sha: st[0] === 'D' ? null : f[3], filename: ps[ps.length - 1], status, additions: 0, deletions: 0, changes: 0 };
      if (st[0] === 'R' || st[0] === 'C') e.previous_filename = ps[0];
      return e;
    }));
  }
  return s.diffs.get(k);
}

// ---------- the fake ----------
export function createFakeGitHub(opts) {
  const clone = opts.clone;
  if (!clone || !fs.existsSync(clone)) throw new Error(`fake GitHub: no clone at ${clone}`);
  const owner = opts.owner || 'shumpmaster';
  const repo = opts.repo || path.basename(clone).replace(/\.git$/, '');
  const names = { owner, repo };
  const clock = opts.clock || { now: () => Date.now() };
  const start = Number.isFinite(opts.start_ms) ? opts.start_ms : clock.now();
  const ref0 = resolveSha(clone, opts.ref);
  if (!ref0) throw new Error(`fake GitHub: ${opts.ref} is not a commit of ${clone}`);
  const moves = (opts.head_moves || []).map((m) => ({ at: Number(m.at), sha: resolveSha(clone, m.ref) })).sort((a, b) => a.at - b.at);
  for (const m of moves) if (!m.sha) throw new Error('fake GitHub: a head move names no commit of the clone');
  const gone = new Set((opts.gone || []).map((g) => resolveSha(clone, g) || g));
  const faults = (opts.faults || []).map((f) => ({ ...f, left: f.times == null ? 1 : f.times }));
  const rate = { remaining: opts.rate && Number.isFinite(opts.rate.remaining) ? opts.rate.remaining : LIMIT, resetAt: opts.rate && Number.isFinite(opts.rate.reset_at) ? start + opts.rate.reset_at * 60000 : null };
  const logFile = opts.log_file || null;
  const log = [];
  let call = 0; let cycle = null; let callKind = null;
  // `call_began`: the log's length when the call was marked, so the answers that arrived before the call began are the
  // entries below it; `hour`: the key's hour, counted up at each reset, so a check can read the remaining reported for
  // the hour (S-026 AC1's Words, "the remaining"; the raised floor's bound, s025-lib.mjs raisedFloorErrors).
  let callBegan = 0; let hour = 0;
  const rollHour = () => { if (rate.resetAt != null && clock.now() >= rate.resetAt) { rate.remaining = LIMIT; rate.resetAt = null; hour += 1; } };

  const minute = () => (clock.now() - start) / 60000;
  const head = () => { let h = ref0; const m = minute(); for (const x of moves) if (x.at <= m) h = x.sha; return h; };
  const branchList = () => {
    const h = head();
    if (opts.branches) return opts.branches.map((b) => ({ name: b.name, sha: b.name === 'main' ? h : resolveSha(clone, b.sha) }));
    const out = git(clone, ['for-each-ref', '--format=%(refname)%09%(objectname)', 'refs/remotes/origin/']);
    const list = lines(out).map((l) => l.split('\t')).filter(([r]) => !/\/HEAD$/.test(r)).map(([r, sha]) => ({ name: r.replace(/^refs\/remotes\/origin\//, ''), sha }));
    if (!list.some((b) => b.name === 'main')) list.push({ name: 'main', sha: h });
    return list.map((b) => (b.name === 'main' ? { ...b, sha: h } : b)).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  };
  const resolve = (ref) => {
    if (ref == null) return head();
    const r = decodeURIComponent(String(ref));
    if (['main', 'heads/main', 'refs/heads/main', 'HEAD'].includes(r)) return head();
    if (gone.has(r)) return null;
    if (/^[0-9a-f]{4,40}([~^]\d*)*$/.test(r)) { const s = resolveSha(clone, r); return s && !gone.has(s) ? s : null; }
    const b = branchList().find((x) => x.name === r.replace(/^(refs\/)?heads\//, ''));
    return b ? b.sha : null;
  };

  function rateHeaders(h) {
    rollHour();
    const reset = rate.resetAt != null ? rate.resetAt : clock.now() + 3600000;
    h['x-ratelimit-limit'] = String(LIMIT);
    h['x-ratelimit-remaining'] = String(rate.remaining);
    h['x-ratelimit-used'] = String(LIMIT - rate.remaining);
    h['x-ratelimit-reset'] = String(Math.ceil(reset / 1000));
    h['x-ratelimit-resource'] = 'core';
  }
  function spend() {
    rollHour();
    if (rate.resetAt == null) rate.resetAt = clock.now() + 3600000;
    rate.remaining = Math.max(0, rate.remaining - 1);
  }
  const linkHeader = (u, pageNo, last) => {
    const at = (n) => { const x = new URL(u.href); x.searchParams.set('page', String(n)); return `<${x.href}>`; };
    const parts = [];
    if (pageNo < last) parts.push(`${at(pageNo + 1)}; rel="next"`, `${at(last)}; rel="last"`);
    if (pageNo > 1) parts.push(`${at(1)}; rel="first"`, `${at(pageNo - 1)}; rel="prev"`);
    return parts.length ? parts.join(', ') : null;
  };
  // `maxPer`: the most a page holds, 100, but 250 for a compare's commits (checks file, section 3: `per_page=250` gave
  // 250, and `page=` with no `per_page` pages at 250, the compare's default).
  const paged = (u, list, defPer, maxPer = 100) => {
    const per = Math.max(1, Math.min(maxPer, Number(u.searchParams.get('per_page')) || defPer));
    const pageNo = Math.max(1, Number(u.searchParams.get('page')) || 1);
    const last = Math.max(1, Math.ceil(list.length / per));
    return { items: list.slice((pageNo - 1) * per, pageNo * per), link: linkHeader(u, pageNo, last), pageNo, per, last };
  };

  // Routes one GET; returns { kind, status, body (object or string), link, meta }.
  function route(u, accept) {
    const m = u.pathname.match(/^\/repos\/([^/]+)\/([^/]+)(\/.*)?$/);
    if (u.pathname === '/rate_limit') return { kind: 'other', status: 200, body: { resources: { core: { limit: LIMIT, remaining: rate.remaining } } }, free: true, meta: {} };
    if (!m || m[1] !== owner || m[2] !== repo) return { kind: 'other', status: 404, body: { message: 'Not Found' }, meta: {} };
    const rest = m[3] || '';
    const nf = (kind, meta = {}) => ({ kind, status: 404, body: { message: 'Not Found' }, meta });
    let x;
    if (rest === '') return { kind: 'other', status: 200, body: { name: repo, full_name: `${owner}/${repo}`, default_branch: 'main', private: true }, meta: {} };
    if ((x = rest.match(/^\/commits\/([^/]+)$/))) {
      const isHead = ['main', 'heads/main', 'refs/heads/main', 'HEAD'].includes(decodeURIComponent(x[1]));
      const sha = resolve(x[1]);
      const kind = isHead ? 'head' : 'other';
      if (!sha) return nf(kind, { ref: x[1] });
      if (/vnd\.github(\.v3)?\.sha/.test(accept)) return { kind, status: 200, body: sha, meta: { sha } };
      const c = { ...commitObjs(clone, [sha], names)[0] };
      const p = c.parents[0] ? c.parents[0].sha : null;
      c.files = (p ? rawDiff(clone, p, sha) : []).slice(0, 300);
      return { kind, status: 200, body: c, meta: { sha } };
    }
    if ((x = rest.match(/^\/git\/refs?\/heads\/(.+)$/))) {
      const sha = resolve(x[1]);
      const kind = x[1] === 'main' ? 'head' : 'other';
      if (!sha) return nf(kind);
      return { kind, status: 200, body: { ref: `refs/heads/${x[1]}`, object: { sha, type: 'commit' } }, meta: { sha } };
    }
    if ((x = rest.match(/^\/branches\/(.+)$/))) {
      const sha = resolve(x[1]);
      const kind = x[1] === 'main' ? 'head' : 'other';
      if (!sha) return nf(kind);
      return { kind, status: 200, body: { name: decodeURIComponent(x[1]), commit: commitObjs(clone, [sha], names)[0], protected: false }, meta: { sha } };
    }
    if (rest === '/branches') {
      const pg = paged(u, branchList(), 30);
      return { kind: 'branches', status: 200, body: pg.items.map((b) => ({ name: b.name, commit: { sha: b.sha, url: `${API}/repos/${owner}/${repo}/commits/${b.sha}` }, protected: false })), link: pg.link, meta: { page: pg.pageNo } };
    }
    if ((x = rest.match(/^\/git\/trees\/([^/]+)$/))) {
      // `<x>` is resolved to a tree (round 4, the owner's "Correct the three", decisions/questions/P-005-s025-checks-fix.md):
      // a tree sha, as S-001 J1's poll asks it (`commit.commit.tree.sha` from the branch answer, specs/S-001.md:14541 to
      // :14552), or a commit sha or ref, whose tree it gives; the same body either way. `sha` in the log is the commit
      // asked for (null when a tree sha was asked), `tree` the tree answered.
      const sha = resolve(x[1]);
      const treeSha = sha ? git(clone, ['rev-parse', `${sha}^{tree}`]).trim() : treeObject(clone, decodeURIComponent(x[1]));
      if (!treeSha) return nf('tree');
      const t = tree(clone, treeSha);
      const rec = u.searchParams.has('recursive');
      const entries = rec ? t.entries : t.entries.filter((e) => !e.path.includes('/'));
      return { kind: 'tree', status: 200, body: { sha: treeSha, url: `${API}/repos/${owner}/${repo}/git/trees/${treeSha}`, tree: entries.map((e) => ({ ...e, url: `${API}/repos/${owner}/${repo}/git/${e.type}s/${e.sha}` })), truncated: false }, meta: { sha: sha || null, tree: treeSha } };
    }
    if ((x = rest.match(/^\/git\/blobs\/([0-9a-f]{40})$/))) {
      const isLedger = ledgerBlobs(clone).has(x[1]);
      const buf = gitBuf(clone, ['cat-file', 'blob', x[1]]);
      if (!buf) return nf(isLedger ? 'ledger' : 'blob', { blob: x[1] });
      if (/vnd\.github(\.v3)?\.raw/.test(accept)) return { kind: isLedger ? 'ledger' : 'blob', status: 200, body: buf.toString('utf8'), meta: { blob: x[1] } };
      return { kind: isLedger ? 'ledger' : 'blob', status: 200, body: { sha: x[1], node_id: `B_${x[1].slice(0, 12)}`, size: buf.length, url: `${API}/repos/${owner}/${repo}/git/blobs/${x[1]}`, content: buf.toString('base64').replace(/(.{60})/g, '$1\n'), encoding: 'base64' }, meta: { blob: x[1] } };
    }
    if ((x = rest.match(/^\/contents\/(.+)$/))) {
      const p = decodeURIComponent(x[1]);
      const sha = resolve(u.searchParams.get('ref'));
      const kind = p === LEDGER ? 'ledger' : 'blob';
      if (!sha) return nf(kind, { path: p });
      const blob = tree(clone, sha).byPath.get(p);
      if (!blob) return nf(kind, { path: p, sha });
      const buf = gitBuf(clone, ['cat-file', 'blob', blob]);
      if (/vnd\.github(\.v3)?\.raw/.test(accept)) return { kind, status: 200, body: buf.toString('utf8'), meta: { path: p, sha, blob } };
      return { kind, status: 200, body: { type: 'file', encoding: 'base64', size: buf.length, name: path.basename(p), path: p, sha: blob, content: buf.toString('base64').replace(/(.{60})/g, '$1\n'), url: `${API}/repos/${owner}/${repo}/contents/${p}?ref=${sha}` }, meta: { path: p, sha, blob } };
    }
    if (rest === '/commits') {
      const p = u.searchParams.get('path');
      const shaParam = u.searchParams.get('sha');
      const sha = resolve(shaParam);
      const kind = p ? (p.replace(/^\//, '') === LEDGER ? 'ledger' : 'history') : 'commits';
      const meta = { sha_param: shaParam, sha, path: p ? p.replace(/^\//, '') : undefined };
      if (!sha) return nf(kind, meta);
      const list = p ? history(clone, sha, meta.path) : revList(clone, sha);
      const pg = paged(u, list, 30);
      return { kind, status: 200, body: commitObjs(clone, pg.items, names), link: pg.link, meta: { ...meta, page: pg.pageNo, per_page: pg.per, last: pg.last } };
    }
    if ((x = rest.match(/^\/compare\/(.+?)(\.\.\.?)(.+)$/))) {
      const a = resolve(x[1]); const b = resolve(x[3]);
      const meta = { base: decodeURIComponent(x[1]), head: decodeURIComponent(x[3]) };
      if (!a || !b) return nf('compare', meta);
      const anc = (p, q) => spawnSync('git', ['-C', clone, 'merge-base', '--is-ancestor', p, q]).status === 0;
      const status = a === b ? 'identical' : anc(a, b) ? 'ahead' : anc(b, a) ? 'behind' : 'diverged';
      const mb = (git(clone, ['merge-base', a, b]) || '').trim();
      const commits = lines(git(clone, ['rev-list', '--reverse', b, `^${a}`]));
      const behindBy = Number(git(clone, ['rev-list', '--count', a, `^${b}`]).trim());
      const pagedAsked = u.searchParams.has('per_page') || u.searchParams.has('page');
      let items; let link = null; let pageNo = 1; let last = 1;
      if (pagedAsked) { const pg = paged(u, commits, 250, 250); items = pg.items; link = pg.link; pageNo = pg.pageNo; last = pg.last; } else items = commits.slice(0, 250);
      const files = pageNo === 1 ? rawDiff(clone, mb, b).slice(0, 300) : [];
      const body = {
        url: `${API}/repos/${owner}/${repo}/compare/${x[1]}...${x[3]}`, status, ahead_by: commits.length, behind_by: behindBy, total_commits: commits.length,
        base_commit: commitObjs(clone, [a], names)[0], merge_base_commit: commitObjs(clone, [mb], names)[0],
        commits: commitObjs(clone, items, names), files,
      };
      return { kind: 'compare', status: 200, body, link, meta: { ...meta, base_sha: a, head_sha: b, compare_status: status, page: pageNo, last, files: files.length } };
    }
    if (/^\/actions\/runs(\/|$|\?)/.test(rest) || rest === '/actions/runs') return { kind: 'runs', status: 200, body: { total_count: 0, workflow_runs: [] }, meta: { status_param: u.searchParams.get('status') } };
    if (/^\/actions\//.test(rest)) return { kind: 'runs', status: 200, body: { total_count: 0, workflow_runs: [], jobs: [], artifacts: [] }, meta: {} };
    if (/^\/pulls(\/|$)/.test(rest) || /^\/deployments(\/|$)/.test(rest) || /^\/issues(\/|$)/.test(rest)) return { kind: 'other', status: 200, body: [], meta: {} };
    if ((x = rest.match(/^\/commits\/([^/]+)\/(statuses|status|check-runs|check-suites|pulls)$/))) {
      const sha = resolve(x[1]);
      if (!sha) return nf('other');
      const body = x[2] === 'status' ? { state: 'pending', statuses: [], sha, total_count: 0 } : x[2] === 'check-runs' ? { total_count: 0, check_runs: [] } : x[2] === 'check-suites' ? { total_count: 0, check_suites: [] } : [];
      return { kind: 'other', status: 200, body, meta: { sha } };
    }
    if ((x = rest.match(/^\/git\/commits\/([0-9a-f]{40})$/))) {
      const sha = resolve(x[1]);
      if (!sha) return nf('other');
      const c = commitObjs(clone, [sha], names)[0];
      return { kind: 'other', status: 200, body: { sha, ...c.commit, parents: c.parents }, meta: { sha } };
    }
    return { kind: 'other', status: 404, body: { message: 'Not Found' }, meta: { unknown: true } };
  }

  // The branches query (J12's GraphQL form, as built): refs under refs/heads/, 100 a page, each with its head commit.
  function graphql(body) {
    let q = {}; try { q = typeof body === 'string' ? JSON.parse(body) : body || {}; } catch { q = {}; }
    const text = String(q.query || '');
    const v = q.variables || {};
    const first = Math.min(100, Number(v.first) || Number((text.match(/first:\s*(\d+)/) || [])[1]) || 100);
    const after = v.after || v.cursor || (text.match(/after:\s*"([^"]*)"/) || [])[1] || null;
    const list = branchList();
    const from = after ? Number(Buffer.from(String(after), 'base64').toString('utf8').replace(/^cursor:/, '')) + 1 : 0;
    const items = list.slice(from, from + first);
    const objs = commitObjs(clone, items.map((b) => b.sha), names);
    const nodes = items.map((b, i) => {
      const c = objs[i];
      const [headline, ...bodyLines] = c.commit.message.split('\n');
      return {
        name: b.name, prefix: 'refs/heads/', id: `REF_${b.name}`,
        target: { __typename: 'Commit', oid: b.sha, abbreviatedOid: b.sha.slice(0, 7), committedDate: c.commit.committer.date, authoredDate: c.commit.author.date, pushedDate: null, message: c.commit.message, messageHeadline: headline, messageBody: bodyLines.join('\n').trim(), author: { ...c.commit.author, user: null }, committer: { ...c.commit.committer, user: null }, url: c.html_url, parents: { totalCount: c.parents.length, nodes: c.parents.map((p) => ({ oid: p.sha })) } },
        associatedPullRequests: { totalCount: 0, nodes: [] },
      };
    });
    const endIndex = from + items.length - 1;
    const cursor = (i) => Buffer.from(`cursor:${i}`).toString('base64');
    const edges = nodes.map((n, i) => ({ cursor: cursor(from + i), node: n }));
    const refs = { totalCount: list.length, pageInfo: { hasNextPage: from + items.length < list.length, endCursor: items.length ? cursor(endIndex) : null, hasPreviousPage: from > 0, startCursor: items.length ? cursor(from) : null }, nodes, edges };
    return { data: { repository: { refs, defaultBranchRef: { name: 'main', target: { oid: head() } } } }, meta: { first, from, page: Math.floor(from / Math.max(first, 1)) + 1, last: from + items.length >= list.length, total: list.length } };
  }

  function record(entry0) {
    const entry = { ...entry0, hour };
    log.push(entry);
    if (logFile) fs.appendFileSync(logFile, JSON.stringify(entry) + '\n');
  }

  async function fetch(input, init = {}) {
    const url = typeof input === 'string' ? input : input && (input.url || input.href || String(input));
    const method = String(init.method || (input && input.method) || 'GET').toUpperCase();
    const hdrs = new Headers(init.headers || (input && input.headers) || {});
    const forWhom = (init.s025For || hdrs.get('x-s025-for') || '').toLowerCase() || null;
    const u = new URL(url, API);
    const accept = hdrs.get('accept') || '';
    const inm = hdrs.get('if-none-match');
    const m = minute();
    const base = { i: log.length, minute: m, call, call_began: callBegan, cycle, call_kind: callKind, for: forWhom, method, url: u.pathname + u.search };
    const h = { 'content-type': 'application/json; charset=utf-8' };

    if (u.pathname === '/graphql' && method === 'POST') {
      let bodyIn = init.body; if (bodyIn == null && input && typeof input.text === 'function') bodyIn = await input.text();
      const g = graphql(bodyIn);
      const fault = faults.find((f) => f.left > 0 && f.kind === 'branches');
      if (fault) {
        fault.left -= 1;
        record({ ...base, kind: 'branches', status: fault.refuse ? 401 : (fault.status || 502), counted: true, fault: true, meta: g.meta, e3: E3 });
        return new Response(JSON.stringify({ message: fault.refuse ? 'Bad credentials' : 'Server Error' }), { status: fault.refuse ? 401 : (fault.status || 502), headers: h });
      }
      const text = JSON.stringify({ data: g.data });
      h.etag = `"${crypto.createHash('sha1').update(text).digest('hex')}"`;
      // E3 pending: no x-ratelimit-* headers, the REST hour untouched; counted all the same (Words).
      record({ ...base, kind: 'branches', status: 200, counted: true, meta: g.meta, e3: E3 });
      return new Response(text, { status: 200, headers: h });
    }
    if (method !== 'GET' && method !== 'HEAD') {
      record({ ...base, kind: 'other', status: 405, counted: false, write: true });
      return new Response(JSON.stringify({ message: 'the fake answers reads only' }), { status: 405, headers: h });
    }
    const r = route(u, accept);
    const meta = r.meta || {};
    const p = meta.path;
    rollHour();
    if (!r.free && rate.remaining <= 0) {
      rateHeaders(h);
      record({ ...base, kind: r.kind, status: 403, counted: false, limited: true, remaining: rate.remaining, ...meta });
      return new Response(JSON.stringify({ message: 'API rate limit exceeded' }), { status: 403, headers: h });
    }
    const fault = faults.find((f) => f.left > 0 && (!f.kind || f.kind === r.kind) && (!f.path || f.path === p) && (!f.url || (u.pathname + u.search).includes(f.url)));
    if (fault) {
      fault.left -= 1;
      const st = fault.refuse ? 401 : (fault.status || 502);
      if (!r.free) spend();
      rateHeaders(h);
      record({ ...base, kind: r.kind, status: st, counted: !r.free, fault: true, remaining: rate.remaining, ...meta });
      return new Response(JSON.stringify({ message: fault.refuse ? 'Bad credentials' : 'Server Error' }), { status: st, headers: h });
    }
    const text = typeof r.body === 'string' ? r.body : JSON.stringify(r.body);
    const etag = `"${crypto.createHash('sha1').update(`${r.status}|${text}`).digest('hex')}"`;
    h.etag = etag;
    if (r.link) h.link = r.link;
    if (typeof r.body === 'string') h['content-type'] = 'text/plain; charset=utf-8';
    if (inm && inm.split(',').map((s) => s.trim().replace(/^W\//, '')).includes(etag) && r.status === 200) {
      rateHeaders(h);
      record({ ...base, kind: r.kind, status: 304, counted: false, remaining: rate.remaining, ...meta });
      return new Response(null, { status: 304, headers: h });
    }
    if (!r.free) spend();
    rateHeaders(h);
    record({ ...base, kind: r.kind, status: r.status, counted: !r.free, remaining: rate.remaining, ...meta });
    return new Response(method === 'HEAD' ? null : text, { status: r.status, headers: h });
  }

  return {
    fetch,
    beginCall({ cycle: cy, kind } = {}) { call += 1; callBegan = log.length; cycle = cy == null ? null : cy; callKind = kind || null; return call; },
    log,
    head,
    minute,
    remaining: () => { rollHour(); return rate.remaining; },
    resetAt: () => rate.resetAt,
    branches: branchList,
    E3,
  };
}

// A clock the tests and the stand-in desk drive: minute 0 at `startMs`, moved only by `advance`.
export function makeClock(startMs) {
  let t = startMs;
  return { now: () => t, advance(ms) { t += ms; }, set(ms) { t = ms; } };
}
