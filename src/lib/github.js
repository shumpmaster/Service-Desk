// The desk function's GitHub reader (spec S-001, J1). It makes conditional REST reads with the
// read token and hands the raw bodies back; the only body it parses is the branch's (and a
// blob's JSON form, when GitHub ignores the raw media type, a compare answer, which it cuts
// down to its status before returning it, and AC77's closed and single pull requests, cut to the
// fields the page reads). It never retries.

import { readUsage } from './usage.js';
import { CLOSED_MAX_PAGES, closedNeedsNext } from './prfiles.js';
import { logLines, ASKS_MERGE_RUNS } from './jobcand.js';

export const API = 'https://api.github.com';
export const BLOB_BATCH = 25; // EXP-001 may lower it to 12, then 6.
export const MAX_PAGES = 3;
export const MAX_PARALLEL = 6;
// One check for every sha the desk takes from the page: blob shas, the poll's head and compare's
// base and head alike (review N4 on the M2 amendment): 40 lowercase hex digits.
export const SHA_RE = /^[0-9a-f]{40}$/;
// J6: owner questions and their rulings (J2), and from M2 the Orchestrator's hold cards (AC46). From S-023 (J1, the
// timeline's due times): every card in queue/ (the commit adding it) and an item's status file (when it began waiting
// on a card whose file is not on main), and a decision card's notes (the commit adding them), file-history reads of the
// kind S-020:553 allows; and a waiting run's deployments and their statuses (readBlobs' `deployments`).
export const HISTORY_PATH_RE = /^((decisions\/)?questions\/[^/]+\.md|queue\/ci-hold-[0-9a-f]{12}\.md|queue\/(?!README\.md$|ci-hold-)[^/_.][^/]*\.md|status\/[A-Z]+-[0-9]+\.toml|decisions\/[A-Z]+-[0-9]+\/[a-z][a-z-]*-[0-9]+-notes\.md)$/;
// J20 (2026-10-18): open pull requests' files, one page counting 1 of the blob call's budget.
export const FILES_PAGES = 3;
export const MAX_FILES_PRS = 25;
// J24 (2026-10-20, AC82): an open pull request's commits, `pulls/{n}/commits?per_page=100`, at most 3
// pages (GitHub lists at most 250 commits for a pull request), each page 1 of the blob call's budget of
// 25: a read counts its 3, so it never runs short of budget part way (C).
export const COMMITS_PAGES = 3;
export const COMMITS_COST = COMMITS_PAGES;
export const MAX_COMMITS_PRS = 8;
// AC77 (draft 6; draft 7, finding 5): the closed pull requests, newest updated first, 1 to 3 pages,
// counting 3 (its worst case); and (finding 2b) single pull requests read by number, each counting 1.
export const CLOSED_COST = CLOSED_MAX_PAGES;
export const PR_COST = 1;
export const MAX_PRS = 10;
// S-034: a listed pull request's moves to ready, the first page of its events and the last, and the most a call asks.
export const MOVES_COST = 2;
export const MAX_MOVES_PRS = 8;
// J21 (draft 4): the account's Actions use, 3 to 5 requests, counting 5.
export const USAGE_COST = 5;
// J1 3a and 3b: the workflow-run lists read for the head (AC29), push runs then dispatch runs.
export const RUN_EVENTS = ['push', 'workflow_dispatch'];
// J1's own limit (C): at most 30 GitHub requests per invocation, under the 50 subrequests Free allows.
// From 2026-10-19 the poll call enforces it for AC79's `jobs` part, read last (the plan review's note 1,
// round 3): that part is answered `null` when it would take the call past 30; the core reads are never cut.
export const J1_REQUEST_LIMIT = 30;
// AC79 (J6): the poll call's optional `jobs` part: at most 5 candidate heads, each with its check runs,
// statuses and workflow runs, and the project's latest 30 asks-merge runs, first pages only, each a
// conditional request; a sixth head is answered `null`.
export const JOBS_MAX_HEADS = 5;
// AC80, J22: the owner check (`commits/{sha}/status`) for at most 3 heads a project, in the poll call
// after the core reads and before AC79's `jobs` part, so J1's 30 holds (11 + 3 + 16).
export const OWNER_CHECK_MAX = 3;
export const JOB_LISTS = ['checkRuns', 'statuses', 'workflowRuns'];
// AC79 (J6): the blob call's `commitTime` (each 1 of the budget) and `jobLog` (each 3: the run's jobs, the
// merge job's log, and the address the log is sent to), at most 5 of each; a sixth is answered `null`.
export const COMMIT_TIME_COST = 1;
export const JOB_LOG_COST = 3;
export const MAX_COMMIT_TIMES = 5;
export const MAX_JOB_LOGS = 5;
// AC79's log form (the Critic's R, round 2): at most this many characters of a job log are read, as the
// compare answer's scan cap, so the Worker's CPU stays far from Error 1102; a longer log is "too large".
export const JOB_LOG_CHARS = 65536;
const RUN_ID_RE = /^[0-9]{1,20}$/;
// The lines AC79's log form keeps, in their order: a pull request's verdict and the job's grant line.
export const KEPT_LOG_PREFIXES = ['PR #', 'NOTE: the asks-merge grant is ', 'NOTE: no asks-merge grant stands'];

// J12 (2026-10-16, AC60, AC61, AC72): the one GraphQL query, its text fixed here; the page sends only
// its cursor. The default branch's pull requests, the last changed first (S-036 AC6), 100 to a page, with the
// fields the Timeline and the Queue's deploy check use, and the check rollup of each one's last commit.
export const GRAPHQL_URL = `${'https://api.github.com'}/graphql`;
export const PULLS_PAGE = 100;
export const PULLS_COST = 5; // J12: the read counts 5 against the blob call's budget of 25 (C)
export const PULLS_CURSOR_RE = /^[A-Za-z0-9+/=_-]{1,200}$/;
export const PULLS_QUERY = `query($owner: String!, $name: String!, $base: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequests(baseRefName: $base, first: ${PULLS_PAGE}, after: $after, orderBy: {field: UPDATED_AT, direction: DESC}) {
      pageInfo { hasNextPage endCursor }
      nodes {
        number title body state createdAt updatedAt mergedAt closedAt headRefName
        mergeCommit { oid message author { name } }
        changedFiles files(first: 2) { nodes { path } }
        commits(last: 1) { nodes { commit { statusCheckRollup { state } } } }
      }
    }
  }
}`;

// S-020 piece 10 (S-020:553's "branches and their commits"; Reviewer B2): a project's page reads the main line's commits,
// newest first, 100 to a page (`commits?sha=<head>`), each page 1 of the blob call's 25, at most MAX_MAIN_PAGES a call;
// its branches by the one fixed GraphQL query below, 100 to a page with each branch's head commit, each page 1, at
// most BRANCH_PAGES; and J15's runs at work, one conditional request for each of GitHub's three statuses, in the poll
// call after AC79's `jobs` part, answered `null` when they would take it past J1's 30.
export const MAIN_PAGE = 100;
export const MAX_MAIN_PAGES = 5;
export const BRANCH_PAGES = 3;
export const ACTIVE_STATUSES = ['queued', 'in_progress', 'waiting'];
export const BRANCHES_CURSOR_RE = PULLS_CURSOR_RE;
export const BRANCHES_QUERY = `query($owner: String!, $name: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    refs(refPrefix: "refs/heads/", first: 100, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes { name target { ... on Commit { oid message committedDate author { name date } parents(first: 2) { nodes { oid } } } } }
    }
  }
}`;

/** A commit (REST's list form) cut to what J1's reader uses: its sha, parents, message, author's name and times. */
const AGENT_EMAIL = /^[a-z0-9-]+@agents\.invalid$/i;
export function keptCommit(c) {
  if (!c || typeof c !== 'object' || typeof c.sha !== 'string') return null;
  const k = c.commit && typeof c.commit === 'object' ? c.commit : {};
  const str = (v) => (typeof v === 'string' ? v : null);
  return { sha: c.sha, parents: Array.isArray(c.parents) ? c.parents.filter((x) => x && typeof x.sha === 'string').map((x) => ({ sha: x.sha })) : [],
    commit: { message: str(k.message) || '', author: { name: str(k.author && k.author.name), date: str(k.author && k.author.date),
      // S-025 AC1: an agent's own address (`<id>@agents.invalid`, AGENTS.md §1) tells the Orchestrator's commits; no other
      // address is sent on
      ...(AGENT_EMAIL.test(str(k.author && k.author.email) || '') ? { email: k.author.email } : {}) },
      committer: { date: str(k.committer && k.committer.date) } } };
}

/** J12's variables for a project (J7) and a cursor: the repository's owner and name, its default branch, and `after`. */
export function pullsVariables(project, after) {
  const [owner, name] = String(project.repo).split('/');
  return { owner, name, base: project.defaultBranch, after: after == null ? null : after };
}

const JSON_ACCEPT = 'application/vnd.github+json';
const RAW_ACCEPT = 'application/vnd.github.raw+json';

function encPath(p) {
  return p.split('/').map(encodeURIComponent).join('/');
}

/** The URLs J1 reads for a project. Page N>1 adds `&page=N`. */
export function urlsFor(project) {
  const base = `${API}/repos/${encPath(project.repo)}`;
  return {
    branch: `${base}/branches/${encPath(project.defaultBranch)}`,
    pulls: `${base}/pulls?state=open&per_page=100`,
    runs: (sha, event) => `${base}/actions/runs?head_sha=${sha}&event=${event}&exclude_pull_requests=true&per_page=100`,
    tree: (sha) => `${base}/git/trees/${sha}?recursive=1`,
    blob: (sha) => `${base}/git/blobs/${sha}`,
    compare: (b, h) => `${base}/compare/${b}...${h}?per_page=1`,
    history: (path) => `${base}/commits?path=${encodeURIComponent(path)}&sha=${encodeURIComponent(project.defaultBranch)}&per_page=100`,
    files: (n) => `${base}/pulls/${n}/files?per_page=100`,
    commits: (n) => `${base}/pulls/${n}/commits?per_page=100`,
    closed: `${base}/pulls?state=closed&sort=updated&direction=desc&per_page=100`,
    pull: (n) => `${base}/pulls/${n}`,
    moves: (n) => `${base}/issues/${n}/events?per_page=100`,
    // AC79 (J1, J16's own reads): a candidate head's lists, the asks-merge runs, a commit, a run's jobs, a job's log.
    checkRuns: (sha) => `${base}/commits/${sha}/check-runs?per_page=100`,
    statuses: (sha) => `${base}/commits/${sha}/statuses?per_page=100`,
    // AC80, J22: GitHub's combined status at a head, whose `owner-verdict` entry is the owner check.
    status: (sha) => `${base}/commits/${sha}/status?per_page=100`,
    workflowRuns: (sha) => `${base}/actions/runs?head_sha=${sha}&per_page=100`,
    asksRuns: `${base}${ASKS_MERGE_RUNS}`,
    commit: (sha) => `${base}/commits/${sha}`,
    runJobs: (id) => `${base}/actions/runs/${id}/jobs?per_page=30`,
    jobLogs: (id) => `${base}/actions/jobs/${id}/logs`,
    // S-023 J1 (S-020:553's "deployments and their statuses"): a run's commit's deployments, and one deployment's statuses.
    deployments: (sha) => `${base}/deployments?sha=${sha}&per_page=100`,
    deploymentStatuses: (id) => `${base}/deployments/${id}/statuses?per_page=100`,
    // S-020 piece 10: the main line's commits at a head, and J15's runs at work by status.
    mainCommits: (sha) => `${base}/commits?sha=${sha}&per_page=${MAIN_PAGE}`,
    // S-025: a path's history at a sha (the sha and page added), the ledger at a commit, a compare's pages.
    pathCommits: (path) => `${base}/commits?path=${encodeURIComponent(path)}`,
    contents: (path) => `${base}/contents/${path.split('/').map(encodeURIComponent).join('/')}`,
    compareAll: (b, h) => `${base}/compare/${b}...${h}`,
    activeRuns: (status) => `${base}/actions/runs?status=${status}&per_page=100`,
  };
}

/**
 * A pull request (REST's form) cut to what AC77's reads use: never its title, body or any other text.
 */
export function keptPull(p) {
  if (!p || typeof p !== 'object') return null;
  const str = (v) => (typeof v === 'string' ? v : null);
  return { number: Number.isInteger(p.number) ? p.number : null, state: str(p.state), draft: typeof p.draft === 'boolean' ? p.draft : null,
    merged_at: str(p.merged_at), closed_at: str(p.closed_at), updated_at: str(p.updated_at),
    base: { ref: p.base ? str(p.base.ref) : null },
    head: { sha: p.head ? str(p.head.sha) : null, repo: p.head && p.head.repo ? { full_name: str(p.head.repo.full_name) } : null } };
}

export function pageUrl(base, n) {
  return n === 1 ? base : `${base}&page=${n}`;
}

/** rel → page number from a Link header (`<…&page=3>; rel="last"`), or null. */
export function linkPage(link, rel) {
  if (!link) return null;
  for (const part of link.split(',')) {
    const m = /<([^>]*)>\s*;\s*rel="([^"]+)"/.exec(part);
    if (m && m[2].split(/\s+/).includes(rel)) {
      const p = /[?&]page=([0-9]+)/.exec(m[1]);
      return p ? Number(p[1]) : 1;
    }
  }
  return null;
}

/** Why a non-2xx, non-304 answer failed: { reason, retryAfter }. */
export function failureOf(res, nowMs) {
  const h = (k) => res.headers.get(k);
  const remaining = h('X-RateLimit-Remaining');
  const retry = h('Retry-After');
  if ((res.status === 403 || res.status === 429) && (remaining === '0' || retry != null || res.status === 429)) {
    let after = null;
    if (retry != null && /^[0-9]+$/.test(retry.trim())) after = Number(retry.trim());
    else if (h('X-RateLimit-Reset') && /^[0-9]+$/.test(h('X-RateLimit-Reset'))) {
      after = Math.max(0, Number(h('X-RateLimit-Reset')) - Math.floor(nowMs / 1000));
    }
    return { reason: 'rate-limit', retryAfter: after == null ? 60 : Math.max(after, 1) };
  }
  if (res.status === 401 || res.status === 403) return { reason: 'token', retryAfter: null };
  return { reason: 'github', retryAfter: null };
}

// S-025 (J2): each request says whose read it is, the page's or the desk's own (`s025For`, an init field fetch itself
// ignores), so that the desk can price the page's part apart and a test's GitHub can tell the two.
function makeGetter(token, fetchImpl, counter) {
  return async (url, { etag = null, accept = JSON_ACCEPT, redirect = null, forWhom = 'desk' } = {}) => {
    counter.n++;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: accept,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'service-desk',
    };
    if (etag) headers['If-None-Match'] = etag;
    try {
      const res = await fetchImpl(url, redirect ? { method: 'GET', headers, redirect, s025For: forWhom } : { method: 'GET', headers, s025For: forWhom });
      // J1: redirect hops count too (F-cf-workers-02); a followed redirect is at least one more.
      if (res && res.redirected) counter.n++;
      return res;
    } catch {
      return null; // network failure reaching GitHub
    }
  };
}

/** The one POST the function makes (J12): the fixed query to GitHub's GraphQL endpoint, with the read token. */
function makePoster(token, fetchImpl, counter) {
  return async (url, body, forWhom = 'desk') => {
    counter.n++;
    try {
      return await fetchImpl(url, { method: 'POST', headers: {
        Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'service-desk',
      }, body: JSON.stringify(body), s025For: forWhom });
    } catch {
      return null;
    }
  };
}

class Failure extends Error {
  constructor(reason, retryAfter = null, words = null, status = null) {
    super(reason);
    this.reason = reason;
    this.retryAfter = retryAfter;
    this.words = words;
    this.status = status; // GitHub's HTTP status, when GitHub answered
  }
}

function failFrom(res, nowMs) {
  if (res == null) return new Failure('github');
  const f = failureOf(res, nowMs);
  return new Failure(f.reason, f.retryAfter, null, res.status);
}

/**
 * Read every page of a list (J1 paging). Page N+1 is requested when page N's Link names a next
 * page, or, when page N answered 304 (which carries no Link), when the page sent an ETag for page
 * N+1. Returns { pages, urls, next, etags, all304, tooMany }.
 */
async function readList(get, base, etagsIn, nowMs) {
  const pages = [];
  const urls = [];
  const next = [];
  const etags = {};
  let all304 = true;
  let tooMany = false;
  for (let n = 1; n <= MAX_PAGES; n++) {
    const url = pageUrl(base, n);
    const etag = etagsIn[url] || null;
    const res = await get(url, { etag });
    if (res && res.status === 304) {
      urls.push(url);
      pages.push(null);
      next.push(null);
      etags[url] = res.headers.get('ETag') || etag;
      if (etagsIn[pageUrl(base, n + 1)] && n < MAX_PAGES) continue;
      break;
    }
    if (!res || !res.ok) throw failFrom(res, nowMs);
    all304 = false;
    urls.push(url);
    pages.push(await res.text());
    const tag = res.headers.get('ETag');
    if (tag) etags[url] = tag;
    const hasNext = linkPage(res.headers.get('Link'), 'next') != null;
    next.push(hasNext);
    if (!hasNext) break;
    if (n === MAX_PAGES) tooMany = true;
  }
  return { pages, urls, next, etags, all304, tooMany };
}

/**
 * The poll call (J1, J6). req: { project (J7 entry), head: sha|null, etags: {url: etag} }.
 * deps: { token, fetch, now }. Returns the J6 poll response (without `cost`, which the caller
 * adds) plus `githubRequests`.
 */
export async function pollProject(req, deps) {
  const { project } = req;
  const nowMs = deps.now();
  const counter = { n: 0 };
  const get = makeGetter(deps.token, deps.fetch, counter);
  const u = urlsFor(project);
  const etagsIn = req.etags || {};
  const out = {
    project: project.name, readAt: new Date(nowMs).toISOString(), state: 'ok', reason: null,
    retryAfter: null, head: null, etags: {}, pulls: [], pullUrls: [], pullNext: [],
    checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: null,
  };
  const failWith = (f) => {
    out.state = 'cant-read';
    out.reason = f.reason;
    out.retryAfter = f.retryAfter;
    out.words = f.words;
    out.githubRequests = counter.n;
    return out;
  };
  try {
    // 1. The branch: the only body the function parses.
    const branchEtag = req.head ? etagsIn[u.branch] || null : null;
    const bres = await get(u.branch, { etag: branchEtag });
    let headSha;
    let treeSha = null;
    let branch304 = false;
    if (bres && bres.status === 304) {
      branch304 = true;
      headSha = req.head;
      out.etags[u.branch] = bres.headers.get('ETag') || branchEtag;
    } else if (bres && bres.ok) {
      const tag = bres.headers.get('ETag');
      if (tag) out.etags[u.branch] = tag;
      let body;
      try {
        body = await bres.json();
      } catch {
        throw new Failure('github');
      }
      const c = body && body.commit;
      headSha = c && c.sha;
      treeSha = c && c.commit && c.commit.tree && c.commit.tree.sha;
      if (!SHA_RE.test(headSha || '') || !SHA_RE.test(treeSha || '')) throw new Failure('github');
      out.head = { sha: headSha, treeSha, committedAt: (c.commit.committer && c.commit.committer.date) || null };
    } else if (bres && bres.status === 404) {
      throw new Failure('config', null, `default branch ${project.defaultBranch} not found`);
    } else {
      throw failFrom(bres, nowMs);
    }

    // 2. Open pull requests.
    const pl = await readList(get, u.pulls, etagsIn, nowMs);
    Object.assign(out.etags, pl.etags);
    out.pulls = pl.pages;
    out.pullUrls = pl.urls;
    out.pullNext = pl.next;

    // 3. Workflow runs on the head (AC29): 3a push runs, then 3b workflow_dispatch runs. Their
    // pages go back in `checks`, 3a's first, each named by its URL.
    const lists = [];
    for (const event of RUN_EVENTS) {
      let cl;
      try {
        cl = await readList(get, u.runs(headSha, event), etagsIn, nowMs);
      } catch (f) {
        // J1: a 403 (without rate-limit headers) on workflow runs only means the token lacks
        // Actions: read: CI can't be read, and the project stays readable. A 401 is the token
        // itself failing, as on every other request: the project can't be read, reason token.
        if (f instanceof Failure && f.reason === 'token' && f.status === 403) {
          lists.length = 0;
          out.checksState = 'cant-read';
          break;
        }
        throw f;
      }
      lists.push(cl);
    }
    for (const cl of lists) {
      Object.assign(out.etags, cl.etags);
      out.checks.push(...cl.pages);
      out.checkUrls.push(...cl.urls);
      out.checkNext.push(...cl.next);
    }
    const cl = lists.length ? { tooMany: lists.some((x) => x.tooMany), all304: lists.every((x) => x.all304) } : null;

    // 4. The tree, only when the head moved (or the page sent none), by its tree sha (J1).
    if (!branch304 && headSha !== req.head) {
      const tres = await get(u.tree(treeSha));
      if (!tres || !tres.ok) throw failFrom(tres, nowMs);
      out.tree = await tres.text();
    }

    if (pl.tooMany || (cl && cl.tooMany)) {
      out.state = 'partial';
      out.reason = 'too-many';
    } else if (branch304 && pl.all304 && (!cl || cl.all304)) {
      out.state = 'unchanged';
    }
  } catch (f) {
    if (f instanceof Failure) return failWith(f);
    return failWith(new Failure('github'));
  }
  // 5. AC80's `ownerChecks` part, after the core reads and before `jobs`; optional, so nothing in it
  // touches the state above.
  if (req.ownerChecks !== undefined) {
    const oc = await readOwnerChecks(get, u, req.ownerChecks);
    out.ownerChecks = oc ? oc.answers : null;
    if (oc) out.ownerCheckEtags = oc.etags;
  }
  // 6. AC79's `jobs` part, read last; optional, so nothing in it touches the state above.
  if (req.jobs !== undefined) out.jobs = await readJobs(get, u, req.jobs, counter);
  // 7. S-020 piece 10 (J15): the runs at work, read last; optional, `null` when it would take the call past 30.
  if (req.active !== undefined) out.active = await readActive(get, u, req.active, counter);
  out.githubRequests = counter.n;
  return out;
}

/**
 * J15's part of the poll call: { etags: { queued, in_progress, waiting } } (already validated). One conditional
 * request for each status, first page only: `"<raw page>"` (200), `null` (304: the page keeps its last answer) or
 * `false` (failed); with each list's new ETag. The whole part is `null` when it would take the call past J1's 30.
 */
async function readActive(get, u, part, counter) {
  if (part == null || counter.n + ACTIVE_STATUSES.length > J1_REQUEST_LIMIT) return null;
  const out = { runs: {}, etags: {} };
  await pool(ACTIVE_STATUSES.map((status) => async () => {
    const etag = part.etags[status] || null;
    const res = await get(u.activeRuns(status), { etag, redirect: 'manual', forWhom: 'page' });
    if (res && res.status === 304) { out.runs[status] = null; out.etags[status] = res.headers.get('ETag') || etag; return; }
    if (!res || res.status !== 200) { out.runs[status] = false; out.etags[status] = null; return; }
    try {
      out.runs[status] = await res.text();
      out.etags[status] = res.headers.get('ETag') || null;
    } catch {
      out.runs[status] = false;
      out.etags[status] = null;
    }
  }), MAX_PARALLEL);
  return out;
}

// ---------------------------------------------------------------------------
// The portfolio (stage 6b; J23, J7's `portfolio`, AC87): a read target of its own, `"portfolio"`, never a
// project. Read only, with the same read token: its poll makes J1's request 1 (the branch) and, on a new
// head, request 4 (the tree), and nothing else (no pull request list, no workflow runs, no owner checks);
// its blob call reads blobs by sha (`git/blobs/<sha>`) and, from S-020 (:409, :553), the history of a file waiting there
// (a card in queue/, an owner question: S-023 AC1's adding commit), and nothing else. The repository and branch come
// from J7 only; the page sends only a head sha, the branch's ETag, blob shas and those files' paths.

export const PORTFOLIO_TARGET = 'portfolio';

/** The portfolio's paths whose history may be read: a card directly in queue/ or an owner question, no other file (S-020 J4). */
export const PORTFOLIO_HISTORY_RE = /^(?:queue\/(?!README\.md$)|questions\/)[^/_][^/]*\.md$/;

/** The only URLs the function ever reads for the portfolio: J1's request forms 1, 4, the blob form and a waiting file's history. */
export function portfolioUrls(pf) {
  const u = urlsFor({ repo: pf.repo, defaultBranch: pf.defaultBranch });
  return { branch: u.branch, tree: u.tree, blob: u.blob, history: u.history };
}

/**
 * The portfolio's poll call (J23). req: { portfolio: J7's entry, head: sha | null, etags: { <branch URL>:
 * etag } } (already validated). A 403 or a 404 on the branch that is not a rate limit is `no-access` (the
 * read token does not include the portfolio yet, Setup P1, or the repository moved); any other failure is
 * J1's reason. Returns { target, readAt, state, reason, retryAfter, head, etags, tree, githubRequests }.
 */
export async function pollPortfolio(req, deps) {
  const nowMs = deps.now();
  const counter = { n: 0 };
  const get = makeGetter(deps.token, deps.fetch, counter);
  const u = portfolioUrls(req.portfolio);
  const out = { target: PORTFOLIO_TARGET, readAt: new Date(nowMs).toISOString(), state: 'ok', reason: null, retryAfter: null, head: null, etags: {}, tree: null };
  const failWith = (f) => {
    Object.assign(out, { state: 'cant-read', reason: f.reason, retryAfter: f.retryAfter, head: null, tree: null, githubRequests: counter.n });
    return out;
  };
  try {
    const branchEtag = req.head ? (req.etags || {})[u.branch] || null : null;
    const bres = await get(u.branch, { etag: branchEtag });
    if (bres && bres.status === 304) {
      out.etags[u.branch] = bres.headers.get('ETag') || branchEtag;
      out.state = 'unchanged';
      out.githubRequests = counter.n;
      return out;
    }
    if (bres && !bres.ok && (bres.status === 403 || bres.status === 404)) {
      const f = failureOf(bres, nowMs);
      if (f.reason !== 'rate-limit') throw new Failure('no-access', null, null, bres.status);
    }
    if (!bres || !bres.ok) throw failFrom(bres, nowMs);
    const tag = bres.headers.get('ETag');
    if (tag) out.etags[u.branch] = tag;
    let body;
    try {
      body = await bres.json();
    } catch {
      throw new Failure('github');
    }
    const c = body && body.commit;
    const headSha = c && c.sha;
    const treeSha = c && c.commit && c.commit.tree && c.commit.tree.sha;
    if (!SHA_RE.test(headSha || '') || !SHA_RE.test(treeSha || '')) throw new Failure('github');
    out.head = { sha: headSha, treeSha, committedAt: (c.commit.committer && c.commit.committer.date) || null };
    if (headSha !== req.head) {
      const tres = await get(u.tree(treeSha));
      if (!tres || !tres.ok) throw failFrom(tres, nowMs);
      out.tree = await tres.text();
    }
  } catch (f) {
    return failWith(f instanceof Failure ? f : new Failure('github'));
  }
  out.githubRequests = counter.n;
  return out;
}

/**
 * The portfolio's blob call (J23): req: { portfolio, blobs: [sha], history: [path] } (already validated, at most
 * BLOB_BATCH, a history counting 2). Each blob read by sha with the raw media type, at most six at once; a failure stops
 * new requests, as J1's blob call does. A history is read as J1's blob call reads one (its first page and its last), but
 * a failed one is a null answer and leaves the blobs' read as it is: only a rate limit or a 401 stops the call. Returns
 * { target, readAt, state, reason, retryAfter, blobs: { sha: text | null }, history: { path: [raw page, …] | null } (only
 * where asked), githubRequests }.
 */
export async function readPortfolioBlobs(req, deps) {
  const nowMs = deps.now();
  const counter = { n: 0 };
  const get = makeGetter(deps.token, deps.fetch, counter);
  const u = portfolioUrls(req.portfolio);
  const out = { target: PORTFOLIO_TARGET, readAt: new Date(nowMs).toISOString(), state: 'ok', reason: null, retryAfter: null, blobs: {} };
  let failure = null;
  const tasks = req.blobs.map((sha) => async () => {
    out.blobs[sha] = null;
    if (failure) return;
    const res = await get(u.blob(sha), { accept: RAW_ACCEPT });
    if (!res || !res.ok) {
      const f = failFrom(res, nowMs);
      if (!failure || f.reason === 'rate-limit') failure = f;
      return;
    }
    out.blobs[sha] = await blobText(res);
  });
  const stops = (res) => {
    const f = failFrom(res, nowMs);
    if ((f.reason === 'rate-limit' || (f.reason === 'token' && f.status === 401)) && (!failure || f.reason === 'rate-limit')) failure = f;
  };
  for (const path of req.history || []) {
    out.history = out.history || {};
    out.history[path] = null;
    tasks.push(async () => {
      if (failure) return;
      const base = u.history(path);
      const res = await get(base);
      if (!res || !res.ok) return stops(res);
      const pages = [await res.text()];
      const last = linkPage(res.headers.get('Link'), 'last');
      if (last && last > 1) {
        if (failure) return;
        const lres = await get(pageUrl(base, last));
        if (!lres || !lres.ok) return stops(lres);
        pages.push(await lres.text());
      }
      out.history[path] = pages;
    });
  }
  await pool(tasks, MAX_PARALLEL);
  if (failure) Object.assign(out, { state: 'cant-read', reason: failure.reason, retryAfter: failure.retryAfter });
  out.githubRequests = counter.n;
  return out;
}

/**
 * AC79's `jobs` part of the poll call (J1, J6), already validated: { runs: { etag } | null, heads:
 * [{ sha, etags }], extra: [sha] } or null (malformed). Each list is one conditional request, first
 * page only, with no redirect followed (a 3xx is a failed read, so each request is exactly one
 * subrequest). Answered: `"<raw page>"` (200), `null` (304), or `false` (failed or refused: that
 * candidate counts); `next` names each head list GitHub says has a next page; `etags` gives each list's
 * new ETag. The whole part is `null` when malformed, or when its requests would take the call past
 * J1's 30.
 */
async function readJobs(get, u, jobs, counter) {
  if (jobs == null) return null;
  const need = (jobs.runs ? 1 : 0) + JOB_LISTS.length * jobs.heads.length;
  if (counter.n + need > J1_REQUEST_LIMIT) return null;
  const out = { heads: {}, etags: { heads: {} }, next: {} };
  const one = async (url, etag) => {
    const res = await get(url, { etag, redirect: 'manual' });
    if (res && res.status === 304) return { page: null, etag: res.headers.get('ETag') || etag, next: false };
    if (!res || res.status !== 200) return { page: false, etag: null, next: false };
    let page;
    try {
      page = await res.text();
    } catch {
      return { page: false, etag: null, next: false };
    }
    return { page, etag: res.headers.get('ETag') || null, next: linkPage(res.headers.get('Link'), 'next') != null };
  };
  const tasks = [];
  if (jobs.runs) {
    tasks.push(async () => {
      const r = await one(u.asksRuns, jobs.runs.etag);
      out.runs = r.page;
      out.etags.runs = r.etag;
    });
  }
  for (const hd of jobs.heads) {
    out.heads[hd.sha] = {};
    out.etags.heads[hd.sha] = {};
    for (const list of JOB_LISTS) {
      tasks.push(async () => {
        const r = await one(u[list](hd.sha), hd.etags[list] || null);
        out.heads[hd.sha][list] = r.page;
        out.etags.heads[hd.sha][list] = r.etag;
        if (r.next) (out.next[hd.sha] = out.next[hd.sha] || []).push(list);
      });
    }
  }
  for (const sha of jobs.extra) if (!Object.prototype.hasOwnProperty.call(out.heads, sha)) out.heads[sha] = null;
  await pool(tasks, MAX_PARALLEL);
  return out;
}

/**
 * AC80's `ownerChecks` part (J1, J6, J22), already validated: { heads: [{ sha, etag }], extra: [sha] }
 * or null (a non-v3 project: the part answered `null`). Each head is one conditional request with no
 * redirect followed: answered `"<raw body>"` (200), `null` (304: the page keeps its last answer) or
 * `false` (not read: a failed or refused read, a fourth head). Returns { answers, etags } or null.
 */
async function readOwnerChecks(get, u, part) {
  if (part == null) return null;
  const answers = {};
  const etags = {};
  for (const sha of part.extra) answers[sha] = false;
  await pool(part.heads.map((hd) => async () => {
    const res = await get(u.status(hd.sha), { etag: hd.etag, redirect: 'manual' });
    if (res && res.status === 304) {
      answers[hd.sha] = null;
      etags[hd.sha] = res.headers.get('ETag') || hd.etag;
      return;
    }
    if (!res || res.status !== 200) {
      answers[hd.sha] = false;
      return;
    }
    try {
      answers[hd.sha] = await res.text();
      const tag = res.headers.get('ETag');
      if (tag) etags[hd.sha] = tag;
    } catch {
      answers[hd.sha] = false;
    }
  }), MAX_PARALLEL);
  return { answers, etags };
}

/** Read at most `cap` characters of a response's text: { text } or { tooLarge: true }. */
async function cappedText(res, cap) {
  const len = Number(res.headers.get('Content-Length'));
  if (Number.isFinite(len) && len > cap * 4) return { tooLarge: true };
  if (!res.body || typeof res.body.getReader !== 'function') {
    const t = await res.text();
    return t.length > cap ? { tooLarge: true } : { text: t };
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += dec.decode(value, { stream: true });
      if (text.length > cap) return { tooLarge: true };
    }
    text += dec.decode();
  } finally {
    try {
      await reader.cancel();
    } catch {
      // already closed
    }
  }
  return text.length > cap ? { tooLarge: true } : { text };
}

/** The lines AC79's log form keeps from a job log, in their order (J16's `logLines`, CRLF handled). */
export function keptLogLines(text) {
  return logLines(text).filter((l) => KEPT_LOG_PREFIXES.some((p) => l.startsWith(p)));
}

/**
 * AC79's log form for one asks-merge run (J6): the run's jobs, the one named `merge`, and, if it
 * completed and ran, its log, asked for with `redirect: 'manual'` and the address it is sent to fetched
 * with no `Authorization` header (as the sender, src/notify/gh.mjs `download`). At most
 * JOB_LOG_CHARS characters are read. Answers { job: { status, conclusion } | null, ran, lines,
 * tooLarge }, or null for a failed read (a rate limit or a 401 stops the call, as for every read).
 */
async function jobLogForm(get, u, id, deps, counter, optionalFail) {
  const jr = await get(u.runJobs(id), { redirect: 'manual' }); // a redirect is a failed read (security F)
  if (!jr || !jr.ok) {
    optionalFail(jr);
    return null;
  }
  let jobs;
  try {
    const body = JSON.parse(await jr.text());
    jobs = body && Array.isArray(body.jobs) ? body.jobs : null;
  } catch {
    jobs = null;
  }
  if (!jobs) return null;
  const job = jobs.find((j) => j && j.name === 'merge');
  if (!job) return { job: null, ran: false, lines: null, tooLarge: false };
  const kept = { status: typeof job.status === 'string' ? job.status : null, conclusion: typeof job.conclusion === 'string' ? job.conclusion : null };
  if (kept.status !== 'completed' || kept.conclusion == null || kept.conclusion === 'skipped' || kept.conclusion === 'cancelled') {
    return { job: kept, ran: false, lines: null, tooLarge: false };
  }
  if (!Number.isInteger(job.id)) return null; // a job that ran but cannot be named: a failed read
  let res = await get(u.jobLogs(job.id), { redirect: 'manual' });
  if (!res) return null;
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get('Location');
    if (!loc || !/^https:\/\//.test(loc)) return null;
    counter.n++;
    try {
      // The address GitHub sends the log to is fetched with no credential.
      res = await deps.fetch(loc, { method: 'GET', headers: { 'User-Agent': 'service-desk' }, redirect: 'manual' });
    } catch {
      return null;
    }
  } else if (!res.ok) {
    optionalFail(res);
    return null;
  }
  if (!res || res.status !== 200) return null;
  const t = await cappedText(res, JOB_LOG_CHARS).catch(() => null);
  if (!t) return null;
  if (t.tooLarge) return { job: kept, ran: true, lines: null, tooLarge: true };
  return { job: kept, ran: true, lines: keptLogLines(t.text), tooLarge: false };
}

/**
 * AC79's `jobs` part alone, as the poll call reads it (for the tests that give the page and the sender
 * the same reads): jobs as jobsPart validates it; deps { token, fetch, now }. { jobs, githubRequests }.
 */
export async function readJobsPart(project, jobs, deps, used = 0) {
  const counter = { n: used };
  const get = makeGetter(deps.token, deps.fetch, counter);
  const out = await readJobs(get, urlsFor(project), jobs, counter);
  return { jobs: out, githubRequests: counter.n - used };
}

function decodeBase64Utf8(b64) {
  const bin = atob(String(b64).replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function blobText(res) {
  const type = (res.headers.get('Content-Type') || '').toLowerCase();
  const text = await res.text();
  if (type.startsWith('application/json')) {
    try {
      const v = JSON.parse(text);
      if (v && typeof v.content === 'string' && v.encoding === 'base64') return decodeBase64Utf8(v.content);
    } catch {
      // not the JSON blob form; fall through to the text as it came
    }
  }
  return text;
}

/**
 * A compare answer, cut down to what the page reads (reviews N1 and N4 on the amendment): GitHub's
 * body carries `files` with their patch text and a `commits` list, which can run to megabytes. The
 * top-level `status`, `ahead_by`, `behind_by` and `total_commits` come before `commits` and
 * `files`, so only the head of the text is scanned (at most COMPARE_SCAN_CHARS characters, cut at
 * the top-level `"commits":`); the body is never parsed whole. The answer is
 * `{"status", "ahead_by", "behind_by", "total_commits"}` as JSON, or null when no status is found
 * there (a failed read: the merge card stays flagged).
 */
export const COMPARE_SCAN_CHARS = 65536;
const COMPARE_STATUS_RE = /"status"\s*:\s*"(ahead|behind|identical|diverged)"/;
const COMPARE_COUNTS = ['ahead_by', 'behind_by', 'total_commits'];

export function compareBody(text) {
  let head = String(text == null ? '' : text).slice(0, COMPARE_SCAN_CHARS);
  const cut = head.indexOf('"commits"');
  if (cut >= 0) head = head.slice(0, cut);
  const st = COMPARE_STATUS_RE.exec(head);
  if (!st) return null;
  const keep = { status: st[1] };
  for (const k of COMPARE_COUNTS) {
    const m = new RegExp(`"${k}"\\s*:\\s*([0-9]+)`).exec(head);
    if (m) keep[k] = Number(m[1]);
  }
  return JSON.stringify(keep);
}

/** Read only as much of a compare response as compareBody needs, then stop the download. */
async function compareFromResponse(res) {
  if (!res.body || typeof res.body.getReader !== 'function') return compareBody(await res.text());
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let text = '';
  try {
    while (text.length < COMPARE_SCAN_CHARS) {
      const { done, value } = await reader.read();
      if (done) break;
      text += dec.decode(value, { stream: true });
      if (text.includes('"commits"')) break;
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // already closed
    }
  }
  return compareBody(text);
}

async function pool(tasks, limit) {
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (i < tasks.length) {
      const task = tasks[i++];
      await task();
    }
  });
  await Promise.all(workers);
}

/** A page of a pull request's events cut to its moves to ready and back to draft (S-034 J2), or null when it is no list. */
function movesOf(raw) {
  let v;
  try { v = JSON.parse(raw); } catch { return null; }
  return Array.isArray(v) ? v.filter((e) => e && ['ready_for_review', 'convert_to_draft'].includes(e.event)).map((e) => ({ event: e.event, created_at: e.created_at })) : null;
}

const LEDGER_PATH = 'docs/LEDGER.md';
// a spec file on a project's page (scheduler.js pageFileClass's class 1)
const SPEC_PATH_RE = /^specs\/S-\d+(?:-[^/]*)?\.md$/;
/** A commit's files as a compare lists them, cut to what the page's record set needs. */
const keptFile = (f) => (f && typeof f.filename === 'string' ? { filename: f.filename, status: typeof f.status === 'string' ? f.status : null,
  sha: typeof f.sha === 'string' ? f.sha : null, ...(typeof f.previous_filename === 'string' ? { previous_filename: f.previous_filename } : {}) } : null);

/**
 * S-025: one item of the page's part (api.js pageItemOf), one GitHub request, marked the page's: the answer cut to
 * what the page keeps. { ok: false, status } when GitHub did not answer it (a 404 among them: a commit it no longer has).
 */
async function pageItem(it, { get, post, u, project, optionalFail }) {
  const failed = (res) => { optionalFail(res); return { ok: false, status: res ? res.status : null }; };
  const json = async (res) => { try { return JSON.parse(await res.text()); } catch { return undefined; } };
  const lastOf = (res, n) => Math.max(n, linkPage(res.headers.get('Link'), 'last') || n);
  // a missing card's reads are the desk's own (S-023 AC3); every other item is the page's
  const opt = { forWhom: (it.k === 'fileAt' && /^status\//.test(it.path)) || (it.k === 'history' && /^status\//.test(it.path)) ? 'desk' : 'page' };
  if (it.k === 'branches') {
    // TRIAL: up to four pages in one answer, one after the other here, where GitHub is near
    const list = []; let { after } = it;
    for (let n = 0; n < 4; n += 1) {
    const [owner, name] = String(project.repo).split('/');
    const res = await post(GRAPHQL_URL, { query: BRANCHES_QUERY, variables: { owner, name, after } }, 'page');
    if (!res || !res.ok) return failed(res);
    const v = await json(res);
    const refs = v && v.data && v.data.repository && v.data.repository.refs;
    if (!refs || !Array.isArray(refs.nodes)) return { ok: false, status: res.status };
    after = refs.pageInfo && refs.pageInfo.hasNextPage ? refs.pageInfo.endCursor : null;
    list.push(...refs.nodes.filter((b) => b && typeof b.name === 'string').map((b) => {
        const t = b.target && typeof b.target.oid === 'string' ? b.target : null;
        return { name: b.name, commit: t ? { sha: t.oid, parents: ((t.parents && t.parents.nodes) || []).filter((x) => x && x.oid).map((x) => ({ sha: x.oid })),
          commit: { message: typeof t.message === 'string' ? t.message : '', author: { name: (t.author && t.author.name) || null, date: (t.author && t.author.date) || null },
            committer: { date: t.committedDate || null } } } : null };
      }));
    if (!after) break;
    }
    return { ok: true, next: after, list };
  }
  if (it.k === 'blob' || it.k === 'ledgerAt' || it.k === 'fileAt') {
    const url = it.k === 'blob' ? u.blob(it.sha) : `${u.contents(it.k === 'fileAt' ? it.path : LEDGER_PATH)}?ref=${it.ref}`;
    const res = await get(url, { ...opt, accept: RAW_ACCEPT });
    if (!res || !res.ok) return failed(res);
    const text = await blobText(res);
    return typeof text === 'string' ? { ok: true, text } : { ok: false, status: res.status };
  }
  if (it.k === 'tree') {
    const res = await get(u.tree(it.sha), opt);
    if (!res || !res.ok) return failed(res);
    const v = await json(res);
    if (!v || !Array.isArray(v.tree)) return { ok: false, status: res.status };
    return { ok: true, truncated: v.truncated === true, blobs: v.tree.filter((e) => e && e.type === 'blob' && typeof e.path === 'string' && typeof e.sha === 'string').map((e) => [e.path, e.sha]) };
  }
  const url = it.k === 'list' ? pageUrl(u.mainCommits(it.sha), it.page)
    : it.k === 'history' ? pageUrl(`${u.pathCommits(it.path)}&sha=${it.sha}&per_page=100`, it.page)
      : pageUrl(`${u.compareAll(it.base, it.head)}?per_page=100`, it.page);
  const res = await get(url, opt);
  if (!res || !res.ok) return failed(res);
  const v = await json(res);
  if (it.k === 'list') return Array.isArray(v) ? { ok: true, last: lastOf(res, it.page), commits: v.map(keptCommit).filter(Boolean) } : { ok: false, status: res.status };
  if (it.k === 'history') {
    if (!Array.isArray(v)) return { ok: false, status: res.status };
    // the oldest commit the page holds (its last), the adding commit when the page is the last; the ledger's and a spec's
    // whole page (a spec's changes date "A spec is frozen", S-020:510 and :120; no further request)
    return { ok: true, last: lastOf(res, it.page), oldest: v.length ? keptCommit(v[v.length - 1]) : null,
      // a status file's whole page of commits, its parents among them: a missing card's due time is walked back along it (S-023 AC2)
      ...(/^status\//.test(it.path) ? { commits: v.map(keptCommit).filter(Boolean) } : {}),
      ...(it.path === LEDGER_PATH || SPEC_PATH_RE.test(it.path) ? { shas: v.map((c) => c && c.sha).filter((x) => typeof x === 'string') } : {}) };
  }
  if (!v || typeof v !== 'object' || !Array.isArray(v.commits)) return { ok: false, status: res.status };
  return { ok: true, status: typeof v.status === 'string' ? v.status : null, last: lastOf(res, it.page), commits: v.commits.map(keptCommit).filter(Boolean),
    files: Array.isArray(v.files) ? v.files.map(keptFile).filter(Boolean) : [] };
}

/**
 * The blob call (J1, J6). req: { project, blobs: [sha], history: [path], compare: [{ base, head }],
 * pulls?: { after } } (already validated).
 * At most six requests wait at once. A failure stops new requests; nothing is retried.
 * J12's `pulls` (2026-10-16): the fixed GraphQL query, answered raw as `pulls` (the page judges the
 * answer, its errors included); `null` when GitHub could not be reached or the call stopped first. A
 * 401 (the token failing) stops the call as for every read; GraphQL's own rate limit is J12's alone,
 * so its answer goes back to the page like any other, and the REST reads are not stopped for it (C).
 */
export async function readBlobs(req, deps) {
  const { project } = req;
  const nowMs = deps.now();
  const counter = { n: 0 };
  const get = makeGetter(deps.token, deps.fetch, counter);
  const post = makePoster(deps.token, deps.fetch, counter);
  const u = urlsFor(project);
  const out = {
    project: project.name, readAt: new Date(nowMs).toISOString(), state: 'ok', reason: null,
    retryAfter: null, blobs: {}, history: {}, compare: {},
  };
  let failure = null;
  const fail = (f) => {
    if (!failure || f.reason === 'rate-limit') failure = f;
  };
  const tasks = [];
  if (req.pulls) {
    out.pulls = null;
    tasks.push(async () => {
      if (failure) return;
      const res = await post(GRAPHQL_URL, { query: PULLS_QUERY, variables: pullsVariables(project, req.pulls.after) });
      if (!res) return;
      if (res.status === 401) return fail(failFrom(res, nowMs));
      out.pulls = await res.text();
    });
  }
  for (const sha of req.blobs) {
    out.blobs[sha] = null;
    tasks.push(async () => {
      if (failure) return;
      const res = await get(u.blob(sha), { accept: RAW_ACCEPT });
      if (!res || !res.ok) return fail(failFrom(res, nowMs));
      out.blobs[sha] = await blobText(res);
    });
  }
  for (const path of req.history) {
    out.history[path] = null;
    tasks.push(async () => {
      if (failure) return;
      const base = u.history(path);
      const res = await get(base);
      if (!res || !res.ok) return fail(failFrom(res, nowMs));
      const first = await res.text();
      const last = linkPage(res.headers.get('Link'), 'last');
      if (last && last > 1) {
        if (failure) return;
        const lres = await get(pageUrl(base, last));
        if (!lres || !lres.ok) return fail(failFrom(lres, nowMs));
        out.history[path] = [first, await lres.text()];
      } else {
        out.history[path] = [first];
      }
    });
  }
  for (const { base, head } of req.compare || []) {
    const key = `${base}...${head}`;
    out.compare[key] = null;
    tasks.push(async () => {
      if (failure) return;
      const res = await get(u.compare(base, head));
      if (!res || !res.ok) {
        // J6: a failed compare is a null answer and the merge card stays flagged. Only a rate limit
        // or the token failing stops the call, as for every other read.
        const f = failFrom(res, nowMs);
        if (f.reason === 'rate-limit' || (f.reason === 'token' && f.status === 401)) fail(f);
        return;
      }
      out.compare[key] = await compareFromResponse(res);
    });
  }
  // J20: each pull request's files, raw pages; a second or third page only while the budget lasts.
  // A failed read is a null answer (the question stays ordinary); only a rate limit or a 401 stops the call.
  let spare = Number.isInteger(req.spare) ? req.spare : 0;
  const optionalFail = (res) => {
    const f = failFrom(res, nowMs);
    if (f.reason === 'rate-limit' || (f.reason === 'token' && f.status === 401)) fail(f);
  };
  for (const n of req.files || []) {
    out.files = out.files || {};
    out.files[n] = null;
    tasks.push(async () => {
      if (failure) return;
      const pages = [];
      for (let page = 1; page <= FILES_PAGES; page++) {
        if (page > 1) {
          if (spare < 1) return; // the budget is spent: no answer, read again later
          spare--;
        }
        const res = await get(pageUrl(u.files(n), page));
        if (!res || !res.ok) return optionalFail(res);
        pages.push(await res.text());
        if (linkPage(res.headers.get('Link'), 'next') == null) break;
      }
      out.files[n] = pages;
    });
  }
  // S-023 J1: a run commit's deployments and a deployment's statuses, each one page (1 of the budget), raw. A failed
  // read is a null answer (the entry stays "Checking"); only a rate limit or a 401 stops the call.
  for (const [key, list_, url] of [['deployments', req.deployments, u.deployments], ['deploymentStatuses', req.deploymentStatuses, u.deploymentStatuses]]) {
    for (const k of list_ || []) {
      out[key] = out[key] || {};
      out[key][k] = null;
      tasks.push(async () => {
        if (failure) return;
        const res = await get(url(k));
        if (!res || !res.ok) return optionalFail(res);
        out[key][k] = await res.text();
      });
    }
  }
  // S-034 J2: a pull request's moves to ready and back to draft, cut to those: { ok, moves }. `moves` is null where pages
  // between the first and the last were not read and the last shows no move to ready. A refused read is { ok: false };
  // only a rate limit or a 401 stops the call.
  for (const n of req.moves || []) {
    out.moves = out.moves || {};
    out.moves[n] = null;
    tasks.push(async () => {
      if (failure) return;
      const refused = (res) => { out.moves[n] = { ok: false, status: res ? res.status : null }; optionalFail(res); };
      const res = await get(u.moves(n));
      const first = res && res.ok ? movesOf(await res.text()) : null;
      if (!first) return refused(res);
      const last = linkPage(res.headers.get('Link'), 'last') || 1;
      const more = linkPage(res.headers.get('Link'), 'next') != null;
      if (last < 2) { out.moves[n] = { ok: true, moves: more ? null : first }; return; }
      if (failure) return;
      const lres = await get(pageUrl(u.moves(n), last));
      const end = lres && lres.ok ? movesOf(await lres.text()) : null;
      if (!end) return refused(lres);
      out.moves[n] = { ok: true, moves: last === 2 || end.some((e) => e.event === 'ready_for_review') ? [...first, ...end] : null };
    });
  }
  // S-025 (AC1 to AC4, J2): the page's part, one request an item, each the page's own read. An item that fails is
  // answered { ok: false, status } and asked again by the page; only a rate limit or a 401 stops the call.
  if (Array.isArray(req.page)) {
    out.page = req.page.map(() => null);
    req.page.forEach((it, i) => tasks.push(async () => {
      if (failure) return;
      out.page[i] = await pageItem(it, { get, post, u, project, optionalFail });
    }));
  }
  // J24: each pull request's commits, raw pages (the page takes the fields it reads), the next page only
  // while GitHub says there is one, at most 3. A failed read is a null answer (that pull request's
  // commits are left out); only a rate limit or a 401 stops the call, as for J20's files.
  for (const n of req.commits || []) {
    out.commits = out.commits || {};
    out.commits[n] = null;
    tasks.push(async () => {
      if (failure) return;
      const pages = [];
      for (let page = 1; page <= COMMITS_PAGES; page++) {
        const res = await get(pageUrl(u.commits(n), page));
        if (!res || !res.ok) return optionalFail(res);
        pages.push(await res.text());
        if (linkPage(res.headers.get('Link'), 'next') == null) break;
      }
      out.commits[n] = pages;
    });
  }
  // AC77's closed read (draft 7): 1 to 3 pages, the next only while a full page's last pull request
  // was updated after `since`; a fourth needed, a page that is not a list, or a failure is a null
  // answer (the hold stands), never a failed call. Each pull request cut to the fields the page reads.
  if (req.closed) {
    out.closed = null;
    tasks.push(async () => {
      if (failure) return;
      const pulls = [];
      for (let page = 1; page <= CLOSED_MAX_PAGES + 1; page++) {
        if (page > CLOSED_MAX_PAGES) return; // a fourth page needed: a failed read
        const res = await get(pageUrl(u.closed, page));
        if (!res || !res.ok) return optionalFail(res);
        let list;
        try {
          list = JSON.parse(await res.text());
        } catch {
          return;
        }
        if (!Array.isArray(list)) return;
        for (const p of list) pulls.push(keptPull(p));
        if (!closedNeedsNext(list, linkPage(res.headers.get('Link'), 'next') != null, req.closed.sinceMs)) break;
      }
      out.closed = { pulls };
    });
  }
  // AC77 (draft 7, finding 2b): each recorded answer's pull request that left the open list, alone.
  for (const n of req.prs || []) {
    out.prs = out.prs || {};
    out.prs[n] = null;
    tasks.push(async () => {
      if (failure) return;
      const res = await get(u.pull(n));
      if (!res || !res.ok) return optionalFail(res);
      try {
        const p = JSON.parse(await res.text());
        if (p && Number.isInteger(p.number)) out.prs[n] = keptPull(p);
      } catch {
        // not JSON: a null answer, read again at the next poll
      }
    });
  }
  // AC79 (J6): each head commit's time, the commit's `commit.committer.date`; a failure is a null answer.
  for (const sha of req.commitTime || []) {
    out.commitTime = out.commitTime || {};
    out.commitTime[sha] = null;
    tasks.push(async () => {
      if (failure) return;
      const res = await get(u.commit(sha), { redirect: 'manual' }); // a redirect is a failed read (security F)
      if (!res || !res.ok) return optionalFail(res);
      try {
        const c = JSON.parse(await res.text());
        const d = c && c.commit && c.commit.committer && c.commit.committer.date;
        if (typeof d === 'string' && Number.isFinite(Date.parse(d))) out.commitTime[sha] = d;
      } catch {
        // not JSON: a null answer
      }
    });
  }
  for (const k of req.commitTimeNull || []) {
    out.commitTime = out.commitTime || {};
    out.commitTime[k] = null;
  }
  // AC79 (J6): the log form, one per run id.
  for (const id of req.jobLog || []) {
    out.jobLog = out.jobLog || {};
    out.jobLog[id] = null;
    tasks.push(async () => {
      if (failure) return;
      out.jobLog[id] = await jobLogForm(get, u, id, deps, counter, optionalFail);
    });
  }
  for (const k of req.jobLogNull || []) {
    out.jobLog = out.jobLog || {};
    out.jobLog[k] = null;
  }
  if (req.usage) {
    out.usage = null;
    tasks.push(async () => {
      if (failure) return;
      const cfg = req.usage.config;
      const counted = (url, init) => {
        counter.n++;
        return deps.fetch(url, init);
      };
      const r = cfg ? await readUsage({ account: cfg.account, token: deps.billingToken || '', fetch: counted, nowMs, reported: cfg.reported })
        : { state: 'not-configured', asOf: new Date(nowMs).toISOString(), period: null, summary: { ok: false, items: [] }, usage: { ok: false, items: [] }, publicRepos: null };
      // The kept fields only (J21): never the token, and no status codes.
      out.usage = { state: r.state, asOf: r.asOf, period: r.period, summary: r.summary, usage: r.usage, publicRepos: r.publicRepos };
    });
  }
  await pool(tasks, MAX_PARALLEL);
  if (failure) {
    out.state = 'cant-read';
    out.reason = failure.reason;
    out.retryAfter = failure.retryAfter;
  }
  out.githubRequests = counter.n;
  return out;
}
