// The desk function's request handling (spec S-001, J6 request checks, J8, AC13).
// Order: the Access check (403, before anything else and before any GitHub call), then the
// method (405), the content type (415), the Origin (403), then the body (400). No CORS headers
// are ever sent, so no other origin can read a response.

import { checkAccess } from './access.js';
import { pollProject, readBlobs, BLOB_BATCH, SHA_RE, HISTORY_PATH_RE, PULLS_COST, PULLS_CURSOR_RE, USAGE_COST, CLOSED_COST, MAX_FILES_PRS, PR_COST, MAX_PRS, MOVES_COST, MAX_MOVES_PRS,
  COMMITS_COST, MAX_COMMITS_PRS,
  JOBS_MAX_HEADS, JOB_LISTS, OWNER_CHECK_MAX, COMMIT_TIME_COST, JOB_LOG_COST, MAX_COMMIT_TIMES, MAX_JOB_LOGS,
  PORTFOLIO_TARGET, PORTFOLIO_HISTORY_RE, portfolioUrls, pollPortfolio, readPortfolioBlobs, BRANCHES_CURSOR_RE, ACTIVE_STATUSES } from './github.js';
import { portfolioProblems } from './configcheck.js';
import CONFIG from './config.js';
import { usageEntry } from './usage.js';

// J6: the branch, up to 3 PR pages and up to 3 pages for each of J1's 3a and 3b: at most 10
// entries, under 3 KB.
export const MAX_ETAGS = 10;
export const MAX_ETAG_BYTES = 3072;
const MAX_BODY_BYTES = 16384;

function answer(status, body, type) {
  return new Response(body, { status, headers: { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

const JSON_TYPE = 'application/json; charset=utf-8';

function reply(status, body) {
  return typeof body === 'string' ? answer(status, body, 'text/plain; charset=utf-8') : answer(status, JSON.stringify(body), JSON_TYPE);
}

/**
 * An answer with its cost last: { github, bytes }, where `bytes` is the answer's length without the cost (J6). Written out
 * once (S-047 AC1: Cloudflare's free plan allows 10 ms a call): the cost is put on the end of the bytes that were counted.
 */
function replyWithCost(out, github) {
  const enc = new TextEncoder();
  const own = enc.encode(JSON.stringify(out));
  const cost = enc.encode(`,"cost":{"github":${github},"bytes":${own.length}}}`);
  const all = new Uint8Array(own.length - 1 + cost.length); // the cost takes the closing brace's place and brings its own
  all.set(own);
  all.set(cost, own.length - 1);
  return answer(200, all, JSON_TYPE);
}

function bad(why) {
  return reply(400, { error: why });
}

function projectByName(name, config) {
  return config.projects.find((p) => p.name === name) || null;
}

function validatePoll(body, config) {
  const project = projectByName(body.project, config);
  if (!project) return { error: 'unknown project' };
  if (body.head !== null && body.head !== undefined && !SHA_RE.test(body.head)) return { error: 'bad head' };
  const etags = body.etags == null ? {} : body.etags;
  if (typeof etags !== 'object' || Array.isArray(etags)) return { error: 'bad etags' };
  const entries = Object.entries(etags);
  if (entries.length > MAX_ETAGS) return { error: 'too many etags' };
  if (entries.some(([k, v]) => typeof k !== 'string' || typeof v !== 'string')) return { error: 'bad etags' };
  if (new TextEncoder().encode(JSON.stringify(etags)).length > MAX_ETAG_BYTES) return { error: 'etags too large' };
  const req = { project, head: body.head || null, etags };
  // AC79 (J6): the optional `jobs` part, never refused: a malformed one is answered `null`.
  if (body.jobs !== undefined) req.jobs = jobsPart(body.jobs, project);
  // AC80, J22 (J6): the optional `ownerChecks` part, never refused: malformed, it reads nothing.
  if (body.ownerChecks !== undefined) req.ownerChecks = ownerChecksPart(body.ownerChecks, project);
  // S-020 piece 10 (J15): the optional `active` part, { etags: { queued, in_progress, waiting } }, never refused: a
  // malformed one reads nothing (answered `null`).
  if (body.active !== undefined) {
    const a = body.active;
    const et = plain(a) && Object.keys(a).every((k) => k === 'etags') ? (a.etags == null ? {} : a.etags) : null;
    req.active = plain(et) && Object.keys(et).every((k) => ACTIVE_STATUSES.includes(k)) && Object.values(et).every(ETAG_OK)
      ? { etags: Object.fromEntries(ACTIVE_STATUSES.map((k) => [k, et[k] || null])) } : null;
  }
  return { req };
}

const ETAG_OK = (v) => v == null || (typeof v === 'string' && v.length <= 200);
const plain = (v) => v != null && typeof v === 'object' && !Array.isArray(v);

/**
 * AC79's `jobs` part (J6): `{ "runs": { "etag" }, "heads": [{ "sha", "etags": { checkRuns, statuses,
 * workflowRuns } }] }`, both optional, for a v3 project. Returns { runs, heads (the first 5), extra (the
 * sixth and later shas, answered null) }, or null when malformed (answered null, never refused).
 */
export function jobsPart(jobs, project) {
  if (!plain(jobs) || project.model !== 'v3' || Object.keys(jobs).some((k) => k !== 'runs' && k !== 'heads')) return null;
  let runs = null;
  if (jobs.runs != null) {
    if (!plain(jobs.runs) || Object.keys(jobs.runs).some((k) => k !== 'etag') || !ETAG_OK(jobs.runs.etag)) return null;
    runs = { etag: jobs.runs.etag == null ? null : jobs.runs.etag };
  }
  const heads = [];
  const extra = [];
  if (jobs.heads != null) {
    if (!Array.isArray(jobs.heads)) return null;
    const seen = new Set();
    for (const hd of jobs.heads) {
      if (!plain(hd) || Object.keys(hd).some((k) => k !== 'sha' && k !== 'etags') || typeof hd.sha !== 'string' || !SHA_RE.test(hd.sha)) return null;
      const et = hd.etags == null ? {} : hd.etags;
      if (!plain(et) || Object.keys(et).some((k) => !JOB_LISTS.includes(k)) || !Object.values(et).every(ETAG_OK)) return null;
      if (seen.has(hd.sha)) continue;
      seen.add(hd.sha);
      if (heads.length < JOBS_MAX_HEADS) heads.push({ sha: hd.sha, etags: Object.fromEntries(JOB_LISTS.map((l) => [l, et[l] || null])) });
      else extra.push(hd.sha);
    }
  }
  return { runs, heads, extra };
}

/**
 * AC80's `ownerChecks` part (J6, J22): `[{ "sha", "etag" }]`, at most 3 heads of 40 hex characters,
 * for a v3 project. Returns null for a non-v3 project (the whole part answered `null`), else { heads
 * (the first 3, each { sha, etag }), extra (every other well-formed sha, answered `false`) }; a
 * malformed part reads nothing (its well-formed shas answered `false`), never refused.
 */
export function ownerChecksPart(part, project) {
  if (project.model !== 'v3') return null;
  const heads = [];
  const extra = [];
  if (!Array.isArray(part)) return { heads, extra };
  const ok = part.every((x) => plain(x) && Object.keys(x).every((k) => k === 'sha' || k === 'etag') && typeof x.sha === 'string'
    && SHA_RE.test(x.sha) && ETAG_OK(x.etag));
  const seen = new Set();
  for (const x of part) {
    if (!plain(x) || typeof x.sha !== 'string' || !SHA_RE.test(x.sha) || seen.has(x.sha)) continue;
    seen.add(x.sha);
    if (ok && heads.length < OWNER_CHECK_MAX) heads.push({ sha: x.sha, etag: x.etag == null ? null : x.etag });
    else extra.push(x.sha);
  }
  return { heads, extra };
}

/**
 * The portfolio's read target (stage 6b; J23, J7's `portfolio`): `{ "target": "portfolio", "head", "etags" }`
 * for the poll call and `{ "target": "portfolio", "blobs": [sha], "history": [path] }` for the blob call, and no other
 * key: no `project`, compare, pull requests, files, commits, closed, usage, jobs or owner checks. `history` (S-020 :409,
 * :553; S-023 AC1) takes only a card in queue/ or a question, each 2 of the call's 25, as J6's blob call counts one. The
 * repository and its branch are J7's only, never the page's; with no `portfolio` in J7 it is refused.
 */
export const PORTFOLIO_POLL_KEYS = Object.freeze(['target', 'head', 'etags']);
export const PORTFOLIO_BLOB_KEYS = Object.freeze(['target', 'blobs', 'history']);

export function validatePortfolio(body, config, kind) {
  if (body.target !== PORTFOLIO_TARGET) return { error: 'unknown target' };
  const pf = config.portfolio;
  if (!pf || typeof pf !== 'object' || portfolioProblems(config).length) return { error: 'no portfolio in J7' };
  const allowed = kind === 'poll' ? PORTFOLIO_POLL_KEYS : PORTFOLIO_BLOB_KEYS;
  const extra = Object.keys(body).filter((k) => !allowed.includes(k));
  if (extra.length) return { error: `a portfolio ${kind === 'poll' ? 'poll' : 'blob call'} takes only ${allowed.join(', ')}` };
  const portfolio = { repo: pf.repo, defaultBranch: pf.defaultBranch };
  if (kind === 'poll') {
    if (body.head !== null && body.head !== undefined && !SHA_RE.test(body.head)) return { error: 'bad head' };
    const etags = body.etags == null ? {} : body.etags;
    if (!plain(etags)) return { error: 'bad etags' };
    const branch = portfolioUrls(portfolio).branch;
    const entries = Object.entries(etags);
    // Only the branch's ETag: the portfolio's poll reads nothing else that takes one.
    if (entries.some(([k, v]) => k !== branch || typeof v !== 'string' || v.length > 200)) return { error: 'bad etags' };
    return { req: { portfolio, head: body.head || null, etags } };
  }
  const blobs = body.blobs == null ? [] : body.blobs;
  if (!Array.isArray(blobs)) return { error: 'bad lists' };
  if (blobs.some((s) => typeof s !== 'string' || !SHA_RE.test(s))) return { error: 'bad sha' };
  const history = body.history == null ? [] : body.history;
  if (!Array.isArray(history)) return { error: 'bad lists' };
  if (history.some((p) => typeof p !== 'string' || !PORTFOLIO_HISTORY_RE.test(p))) return { error: 'bad history path' };
  const uniq = [...new Set(blobs)];
  const paths = [...new Set(history)];
  const budget = uniq.length + 2 * paths.length;
  if (budget > BLOB_BATCH) return { error: `budget ${budget} is over ${BLOB_BATCH}` };
  return { req: { portfolio, blobs: uniq, history: paths } };
}

const ISO_RE = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,9})?Z$/;

// S-025: the page part's items (validateBlobs). A path is a repository path of plain parts, never `..`; a space may stand inside it.
const PAGE_PATH_RE = /^(?!.*(?:^|\/)\.\.?(?:\/|$))[A-Za-z0-9._@+-][A-Za-z0-9._@+\/ -]{0,299}(?<! )$/;
const PAGE_LAST = 100_000;
const STATUS_FILE_RE = /^status\/[A-Z]+-[0-9]+\.toml$/;
const DATED_FILE_RE = /^(?:specs\/S-\d+(?:-[A-Za-z0-9._-]*)?|experiments\/[A-Za-z0-9][A-Za-z0-9._-]*)\.md$/;
export function pageItemOf(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const sha = (v) => typeof v === 'string' && SHA_RE.test(v);
  const pg = (v) => Number.isInteger(v) && v >= 1 && v <= PAGE_LAST;
  const keys = (...ks) => Object.keys(x).every((k) => k === 'k' || ks.includes(k));
  switch (x.k) {
    case 'list': return keys('sha', 'page') && sha(x.sha) && pg(x.page) ? { k: 'list', sha: x.sha, page: x.page } : null;
    case 'branches': return keys('after') && (x.after == null || (typeof x.after === 'string' && BRANCHES_CURSOR_RE.test(x.after))) ? { k: 'branches', after: x.after == null ? null : x.after } : null;
    case 'tree': return keys('sha') && sha(x.sha) ? { k: 'tree', sha: x.sha } : null;
    case 'blob': return keys('sha') && sha(x.sha) ? { k: 'blob', sha: x.sha } : null;
    case 'history': return keys('path', 'sha', 'page') && typeof x.path === 'string' && PAGE_PATH_RE.test(x.path) && sha(x.sha) && pg(x.page)
      ? { k: 'history', path: x.path, sha: x.sha, page: x.page } : null;
    case 'ledgerAt': return keys('ref') && sha(x.ref) ? { k: 'ledgerAt', ref: x.ref } : null;
    // S-023 AC2: a missing card's status file as it stood at a commit; S-036 AC2: a spec or an experiment, as main got it; nothing else
    case 'fileAt': return keys('path', 'ref') && typeof x.path === 'string' && (STATUS_FILE_RE.test(x.path) || DATED_FILE_RE.test(x.path)) && sha(x.ref) ? { k: 'fileAt', path: x.path, ref: x.ref } : null;
    case 'compare': return keys('base', 'head', 'page') && sha(x.base) && sha(x.head) && pg(x.page) ? { k: 'compare', base: x.base, head: x.head, page: x.page } : null;
    default: return null;
  }
}

function validateBlobs(body, config) {
  const project = projectByName(body.project, config);
  if (!project) return { error: 'unknown project' };
  const blobs = body.blobs == null ? [] : body.blobs;
  const history = body.history == null ? [] : body.history;
  const compare = body.compare == null ? [] : body.compare;
  if (!Array.isArray(blobs) || !Array.isArray(history) || !Array.isArray(compare)) return { error: 'bad lists' };
  if (blobs.some((s) => typeof s !== 'string' || !SHA_RE.test(s))) return { error: 'bad sha' };
  if (history.some((p) => typeof p !== 'string' || !HISTORY_PATH_RE.test(p))) return { error: 'bad history path' };
  // AC47: compare's base and head go through the same 40-lowercase-hex check as blob shas (N4).
  if (compare.some((c) => !c || typeof c !== 'object' || Array.isArray(c) || typeof c.base !== 'string'
    || typeof c.head !== 'string' || !SHA_RE.test(c.base) || !SHA_RE.test(c.head))) return { error: 'bad compare' };
  const pairs = [...new Map(compare.map((c) => [`${c.base}...${c.head}`, { base: c.base, head: c.head }])).values()];
  // J12 (2026-10-16): the optional `pulls` field, { after: null | "<cursor>" }; any project's (S-036 AC6).
  let pulls = null;
  if (body.pulls != null) {
    const pl = body.pulls;
    if (typeof pl !== 'object' || Array.isArray(pl) || Object.keys(pl).some((k) => k !== 'after')) return { error: 'bad pulls' };
    if (pl.after != null && (typeof pl.after !== 'string' || !PULLS_CURSOR_RE.test(pl.after))) return { error: 'bad pulls cursor' };
    pulls = { after: pl.after == null ? null : pl.after };
  }
  // J20 (2026-10-18): the optional `files` field, open pull requests' numbers, each one page of its
  // files counting 1 (a second or third page uses what the call's budget has left).
  let files = null;
  if (body.files != null) {
    if (!Array.isArray(body.files) || body.files.some((n) => !Number.isInteger(n) || n < 1 || n > 1e9)) return { error: 'bad files' };
    files = [...new Set(body.files)];
    if (files.length > MAX_FILES_PRS) return { error: 'too many files' };
  }
  // J24 (2026-10-20, AC82): the optional `commits` field, open pull requests' numbers, each read's 1 to 3
  // pages counting 3 (its worst case).
  let commits = null;
  if (body.commits != null) {
    if (!Array.isArray(body.commits) || body.commits.some((n) => !Number.isInteger(n) || n < 1 || n > 1e9)) return { error: 'bad commits' };
    commits = [...new Set(body.commits)];
    if (commits.length > MAX_COMMITS_PRS) return { error: 'too many commits' };
  }
  // AC77 (draft 6; draft 7, Critic round 5, finding 5): the optional `closed` field, { since: <ISO
  // instant> }, the earliest held question's raised time: the closed pull requests, 1 to 3 pages,
  // counting 3 (its worst case).
  let closed = null;
  if (body.closed != null) {
    const c = body.closed;
    if (typeof c !== 'object' || Array.isArray(c) || Object.keys(c).some((k) => k !== 'since') || typeof c.since !== 'string'
      || !ISO_RE.test(c.since) || !Number.isFinite(Date.parse(c.since))) return { error: 'bad closed' };
    closed = { sinceMs: Date.parse(c.since) };
  }
  // AC77 (draft 7, finding 2b): the optional `prs` field, pull request numbers each read alone
  // (`GET pulls/<n>`), each counting 1: a recorded answer's pull request that left the open list.
  let prs = null;
  if (body.prs != null) {
    if (!Array.isArray(body.prs) || body.prs.some((n) => !Number.isInteger(n) || n < 1 || n > 1e9)) return { error: 'bad prs' };
    prs = [...new Set(body.prs)];
    if (prs.length > MAX_PRS) return { error: 'too many prs' };
  }
  // S-034 J2: the optional `moves` field, listed pull requests' numbers, each its events' first page and last, counting 2.
  let moves = null;
  if (body.moves != null) {
    if (!Array.isArray(body.moves) || body.moves.some((n) => !Number.isInteger(n) || n < 1 || n > 1e9)) return { error: 'bad moves' };
    moves = [...new Set(body.moves)];
    if (moves.length > MAX_MOVES_PRS) return { error: 'too many moves' };
  }
  // AC79 (J6): the optional `commitTime` (head commits' times, each 1) and `jobLog` (the log form for a
  // run id, each 3), at most 5 of each; a sixth, a commitTime entry that is not a sha and a jobLog entry
  // that is not digits are answered null, never refused.
  let commitTime = null;
  let commitTimeNull = [];
  // An entry that is not a string, or is over 100 characters, answers null under its own text, never a
  // refusal of the call (J6; security review round 1, G); a v2.5 project's jobLog entries all answer null.
  const entryKey = (x) => String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 100);
  if (body.commitTime != null) {
    if (!Array.isArray(body.commitTime)) return { error: 'bad commitTime' };
    const ok = [...new Set(body.commitTime.filter((x) => typeof x === 'string' && x.length <= 100 && SHA_RE.test(x)))];
    commitTime = ok.slice(0, MAX_COMMIT_TIMES);
    commitTimeNull = [...new Set(body.commitTime.map(entryKey))].filter((k) => !commitTime.includes(k));
  }
  let jobLog = null;
  let jobLogNull = [];
  if (body.jobLog != null) {
    if (!Array.isArray(body.jobLog)) return { error: 'bad jobLog' };
    const ok = project.model === 'v3' ? [...new Set(body.jobLog.filter((x) => typeof x === 'string' && /^[0-9]{1,20}$/.test(x)))] : [];
    jobLog = ok.slice(0, MAX_JOB_LOGS);
    jobLogNull = [...new Set(body.jobLog.map(entryKey))].filter((k) => !jobLog.includes(k));
  }
  // S-023 J1: the optional `deployments` (a waiting run's commit, 40 hex) and `deploymentStatuses` (a deployment's id,
  // digits) fields, each read one page counting 1, at most 8 of each.
  const ids = (v, re) => (Array.isArray(v) && v.every((x) => typeof x === 'string' && re.test(x)) ? [...new Set(v)] : null);
  const deployments = body.deployments == null ? null : ids(body.deployments, SHA_RE);
  const deploymentStatuses = body.deploymentStatuses == null ? null : ids(body.deploymentStatuses, /^[0-9]{1,20}$/);
  if ((body.deployments != null && !deployments) || (body.deploymentStatuses != null && !deploymentStatuses)) return { error: 'bad deployments' };
  if ((deployments && deployments.length > 8) || (deploymentStatuses && deploymentStatuses.length > 8)) return { error: 'too many deployments' };
  // S-025 (AC1 to AC4, J2): the optional `page` part, the project's page's own reads, one GitHub request an item, each 1
  // of the call's 25 (S-026 AC1, "A request's price"): a page of the commit list at a sha, a page of the branches query,
  // a tree, a blob, a page of a path's history at a sha, the ledger at a commit, a page of a compare.
  let page = null;
  if (body.page != null) {
    page = Array.isArray(body.page) ? body.page.map(pageItemOf) : null;
    if (!page || page.some((x) => !x)) return { error: 'bad page' };
    if (page.length > BLOB_BATCH) return { error: 'too many page reads' };
  }
  // J21 (2026-10-18, draft 4): the optional `usage` field, the account's Actions use, counting 5.
  if (body.usage != null && body.usage !== true) return { error: 'bad usage' };
  const usage = body.usage === true;
  const budget = new Set(blobs).size + 2 * new Set(history).size + pairs.length + (pulls ? PULLS_COST : 0)
    + (files ? files.length : 0) + (commits ? commits.length * COMMITS_COST : 0) + (closed ? CLOSED_COST : 0) + (prs ? prs.length * PR_COST : 0) + (moves ? moves.length * MOVES_COST : 0) + (usage ? USAGE_COST : 0)
    + (commitTime ? commitTime.length * COMMIT_TIME_COST : 0) + (jobLog ? jobLog.length * JOB_LOG_COST : 0)
    + (deployments ? deployments.length : 0) + (deploymentStatuses ? deploymentStatuses.length : 0)
    + (page ? page.length : 0);
  if (budget > BLOB_BATCH) return { error: `budget ${budget} is over ${BLOB_BATCH}` };
  return { req: { project, blobs: [...new Set(blobs)], history: [...new Set(history)], compare: pairs, ...(pulls ? { pulls } : {}),
    ...(files ? { files } : {}), ...(commits ? { commits } : {}), ...(closed ? { closed } : {}), ...(prs ? { prs } : {}), ...(moves ? { moves } : {}), ...(usage ? { usage: { config: usageEntry(config) ? usageEntry(config).cfg : null } } : {}),
    ...(commitTime ? { commitTime, commitTimeNull } : {}), ...(jobLog ? { jobLog, jobLogNull } : {}),
    ...(deployments ? { deployments } : {}), ...(deploymentStatuses ? { deploymentStatuses } : {}),
    ...(page ? { page } : {}),
    spare: BLOB_BATCH - budget } };
}

/**
 * S-026 AC1 ("the remaining"): GitHub's `x-ratelimit-remaining` on the answers of one call, the `core` resource's (an
 * answer counted against another resource, or one with no resource named and no remaining, does not move it), as
 * { remaining (the lowest reported for the latest hour seen), reset (that hour's reset, epoch seconds) }; or
 * { unreported: true } when GitHub answered and no answer carried the headers; null when nothing was answered.
 */
export function rateWatch(fetchImpl) {
  let low = null; let reset = null; let answered = false;
  const fetch = async (url, init) => {
    const res = await fetchImpl(url, init);
    try {
      if (res && res.headers) {
        answered = true;
        const h = (k) => res.headers.get(k);
        const rem = h('x-ratelimit-remaining');
        const resource = h('x-ratelimit-resource');
        if (rem != null && /^[0-9]+$/.test(rem.trim()) && (resource == null || resource === 'core')) {
          const v = Number(rem.trim());
          const rs = /^[0-9]+$/.test(String(h('x-ratelimit-reset') || '').trim()) ? Number(h('x-ratelimit-reset').trim()) : null;
          if (low == null || (rs != null && reset != null && rs > reset + 60)) { low = v; reset = rs; } else if (rs == null || reset == null || rs >= reset - 60) low = Math.min(low, v);
        }
      }
    } catch {
      // headers that can't be read say nothing of the hour
    }
    return res;
  };
  return { fetch, summary: () => (low != null ? { remaining: low, reset } : answered ? { unreported: true } : null) };
}

/**
 * Handle one Pages Function request. kind: 'poll' | 'blobs'.
 * deps (tests): { fetch, now, config }.
 */
export async function handle(context, kind, deps = {}) {
  const { request, env = {} } = context;
  const fetchImpl = deps.fetch || fetch;
  const now = deps.now || Date.now;
  const config = deps.config || CONFIG;

  const access = await checkAccess(request, env, { fetch: fetchImpl, now });
  if (!access.ok) return reply(403, 'Forbidden');

  if (request.method !== 'POST') return reply(405, 'Method Not Allowed');
  const type = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') return reply(415, 'Unsupported Media Type');
  const origin = request.headers.get('Origin');
  if (origin !== null && origin !== new URL(request.url).origin) return reply(403, 'Forbidden');

  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return bad('body too large');
    body = JSON.parse(text);
  } catch {
    return bad('body is not JSON');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return bad('body is not an object');

  const token = env.GITHUB_READ_TOKEN;
  // Stage 6b (J23): a body naming a `target` is the portfolio's, checked by its own allow-list; it never
  // reaches a project's reads, and a project's body never reaches the portfolio's.
  if (Object.prototype.hasOwnProperty.call(body, 'target')) {
    const pv = validatePortfolio(body, config, kind);
    if (pv.error) return bad(pv.error);
    if (typeof token !== 'string' || token === '') {
      return reply(200, { target: PORTFOLIO_TARGET, readAt: new Date(now()).toISOString(), state: 'cant-read', reason: 'token', retryAfter: null, cost: { github: 0, bytes: 0 } });
    }
    const pdeps = { token, fetch: fetchImpl, now };
    const pout = kind === 'poll' ? await pollPortfolio(pv.req, pdeps) : await readPortfolioBlobs(pv.req, pdeps);
    const pgithub = pout.githubRequests;
    delete pout.githubRequests;
    return replyWithCost(pout, pgithub);
  }
  const v = kind === 'poll' ? validatePoll(body, config) : validateBlobs(body, config);
  if (v.error) return bad(v.error);
  if (typeof token !== 'string' || token === '') {
    return reply(200, { project: v.req.project.name, readAt: new Date(now()).toISOString(), state: 'cant-read',
      reason: 'token', retryAfter: null, cost: { github: 0, bytes: 0 } });
  }
  // GITHUB_BILLING_TOKEN (Setup N12) is read only for J21's usage read, never sent back or logged.
  const rate = rateWatch(fetchImpl);
  const ghDeps = { token, fetch: rate.fetch, now, billingToken: typeof env.GITHUB_BILLING_TOKEN === 'string' ? env.GITHUB_BILLING_TOKEN.trim() : '' };
  const out = kind === 'poll' ? await pollProject(v.req, ghDeps) : await readBlobs(v.req, ghDeps);
  const github = out.githubRequests;
  delete out.githubRequests;
  // S-026 AC1: what GitHub reported of the key's hour in this call, for the page to size its own reads by
  const r = rate.summary();
  out.rate = r || null; // null: no request reached GitHub in this call
  return replyWithCost(out, github);
}
