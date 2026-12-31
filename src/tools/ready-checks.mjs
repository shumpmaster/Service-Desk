// ready-checks.mjs — makes the small file of a project's checks and deploys (S-036 AC5, J4; lib/smallfile.js says its form).
// The project's job runs it with its own token, beside its list and also when main hasn't moved.
//
//   GITHUB_TOKEN=… node src/tools/ready-checks.mjs --project <owner/repo> --clone <a copy; nothing is read from it>
//       --stop <the stop record's file> --now <when the job began, before it read anything> --run <the job's run>
//       --out <folder> [--before <the small file before this one>] [--also <workflow file>]
//       makes <version>-checks-<run>.json.gz and prints a line of JSON. A project the stop record stops, or a stop record
//       that can't be read, gets none. `--also` names a workflow that checks the project's code beside those known here.
//   GITHUB_TOKEN=… node src/tools/ready-checks.mjs count --project <owner/repo> --now <…> [--also <workflow file>]
//       reads the same and makes nothing: it prints, for each kind of request, how many there were, GitHub's codes, their
//       points and seconds, how much each asked for and how many were halved; and how many of each word there are. A part
//       GitHub refuses is named by its kind, and the others are read all the same. No word of any record is printed, no name and no number of a pull request (S-036, first step 1).
//
// At most 40 requests a run, all reads: GitHub allows a job 1,000 an hour. A closed pull request whose checks ended over a
// week ago isn't read again: its line comes from the file before. An answer that takes GitHub too long is asked for in
// halves. Where 40 don't do, as they may not the first time, the file is made all the same: main's checks and the deploys,
// then the newest pull requests; it says how many are `left`, and the next run reads them. Where 40 don't do even for main
// and the deploys, none is made, and the next run would fare no better: so where the lists' version rises and the small file's form
// stays, a run goes on from the last version's file (`beforeOf`). Whatever GitHub refuses ends it with an error and no file: the phones keep the one before,
// and nothing is made up.
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import CONFIG from '../lib/config.js';
import { API, GRAPHQL_URL, linkPage } from '../lib/github.js';
import { READY_VERSION, isRun, stopRecordOf, timeOf } from '../lib/ready.js';
import { SHA_KEPT, SMALL_SINCE, hangsOn, judgeSmall, needsSteps, smallFile, wordOfChecks, wordOfDeploy } from '../lib/smallfile.js';

export const MAX_REQUESTS = 40;
/** The workflows that build or test a project's code on main, by their files; a project has those of them GitHub knows in it. */
export const MAIN_CHECKS = ['governance.yml', 'desk-build.yml', 'scrub-proof.yml'];
const DEPLOYS = 'desk-deploy.yml';
const ENVIRONMENTS = ['preview', 'production'];
const OWN_EVENTS = new Set(['push', 'schedule', 'workflow_dispatch']); // never a pull request's
const WEEK = 7 * 86_400;
/**
 * How much one GraphQL request asks for at first. GitHub gives up after 10 seconds, with a 502: on 27 December 2026 it did for
 * the jobs of 50 runs with every job's steps, room for 75,000 of them in one answer. So the jobs are asked for without steps
 * and 25 runs at a time, and steps by themselves, only of the one job in a run whose word hangs on them, 20 jobs of 50 steps
 * at most. No request here has room for more than 5,000 of anything. A size is only where a run begins: where GitHub still
 * gives up, half is asked for from there on (`inPieces`).
 */
export const SIZES = { pulls: 100, commits: 50, verdicts: 100, runs: 25, reviews: 50, steps: 20, deployments: 100 };
const PAGES = 20; // of a hundred pull requests or runs

const lower = (s) => (typeof s === 'string' ? s.toLowerCase() : null);
export const seconds = (t) => { const v = Date.parse(t); return Number.isFinite(v) ? Math.floor(v / 1000) : null; };
const short = (sha) => sha.slice(0, SHA_KEPT);
class Refused extends Error {}
/** Refused by this run itself, not by GitHub: it has made as many requests as it may. */
class Spent extends Refused {}

/** Refused because the answer took GitHub too long: less of it, asked at once, may do. */
class TooMuch extends Refused {}
const SLOW_CODES = new Set([502, 504]);
const tooLong = (e) => e?.type === 'RESOURCE_LIMITS_EXCEEDED' || (!e?.type && /timeout|something went wrong while executing/i.test(e?.message || ''));

/** GitHub as the job's token reads it. `log` holds a line for each request: its kind, GitHub's code, what it cost, its seconds, how many things it asked for and whether they were then asked for in halves. */
export function reading({ token, api = API, graphqlUrl = GRAPHQL_URL, fetch: fetchImpl = fetch, limit = MAX_REQUESTS }) {
  const log = [];
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'service-desk-ready-checks', 'X-GitHub-Api-Version': '2022-11-28' };
  /** `size`: how many things it asks for. One that takes GitHub too long is asked for again only where it can't be halved. */
  const ask = async (kind, url, init = {}, size = null) => {
    for (let again = false; ; again = true) {
      if (log.length >= limit) throw new Spent(`more than ${limit} requests are needed`);
      const line = { kind, code: null, cost: null, seconds: null, size, halved: false };
      log.push(line);
      const began = performance.now();
      let res = null;
      let body;
      try {
        res = await fetchImpl(url, { ...init, headers: { ...headers, ...init.headers }, signal: AbortSignal.timeout(60_000) });
        line.code = res.status;
        body = await res.text();
      } catch { res = null; }
      line.seconds = (performance.now() - began) / 1000;
      if (size > 1 && (!res || SLOW_CODES.has(res.status))) throw new TooMuch(`GitHub gave up on ${kind}`);
      if ((!res || res.status >= 500) && !again) continue;
      if (!res) throw new Refused(`GitHub gave no answer that can be read for ${kind}`);
      if (!res.ok) throw new Refused(`GitHub answered ${res.status} for ${kind}`);
      try {
        return { value: JSON.parse(body), next: linkPage(res.headers.get('Link'), 'next') != null, line };
      } catch {
        if (again) throw new Refused(`GitHub gave no answer that can be read for ${kind}`);
      }
    }
  };
  return {
    log,
    left: () => limit - log.length,
    get: (kind, path) => ask(kind, `${api}${path}`),
    /** A GraphQL query's data. Any error in it is a refusal: half an answer would be told as a whole one. */
    async query(kind, query, variables = {}, size = null) {
      const { value, line } = await ask(kind, graphqlUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) }, size);
      line.cost = value.data?.rateLimit?.cost ?? null;
      const errors = Array.isArray(value.errors) ? value.errors : [];
      if (errors.length) {
        line.code = `${line.code} ${[...new Set(errors.map((e) => (/^[A-Z_]{1,40}$/.test(e?.type) ? e.type : 'ERROR')))].join(' ')}`;
        const why = `GitHub refused part of its answer for ${kind} (${line.code})`;
        throw size > 1 && errors.every(tooLong) ? new TooMuch(why) : new Refused(why);
      }
      if (!value.data) throw new Refused(`GitHub's answer for ${kind} holds nothing`);
      return value.data;
    },
  };
}

/** One piece at a time by `ask(size)`, till it answers false. Where GitHub gives up, half as much is asked for from there on. */
async function inPieces(gh, size, ask) {
  for (let n = size; ;) {
    try {
      if (!await ask(n)) return;
    } catch (e) {
      if (!(e instanceof TooMuch)) throw e;
      const last = gh.log.at(-1);
      last.halved = true;
      n = Math.floor(last.size / 2);
    }
  }
}
/** `list` in pieces of at most `size`: `ask(piece)` takes in GitHub's answer for each. */
async function eachPiece(gh, list, size, ask) {
  let from = 0;
  if (list.length) await inPieces(gh, Math.min(size, list.length), async (n) => { const some = list.slice(from, from + n); await ask(some); from += some.length; return from < list.length; });
}

/** Reads as far as this run's requests go: what `read` has taken in by then is kept, and its caller counts the rest as left. */
const asFar = async (read) => { try { await read(); } catch (e) { if (!(e instanceof Spent)) throw e; } };

// ---------- the forms ----------
const CHECK = 'id databaseId name status conclusion startedAt completedAt';
const STEPS = 'steps(first: 50) { nodes { name conclusion } }';
const VERDICT = 'status { context(name: "owner-verdict") { description } }';
const checkOf = (c) => ({ id: c.databaseId, node: c.id ?? null, name: c.name, status: lower(c.status), conclusion: lower(c.conclusion), started: seconds(c.startedAt) ?? 0, ended: seconds(c.completedAt), steps: null });
export const jobOf = (j) => ({ id: j.id, name: j.name, status: j.status, conclusion: j.conclusion, started: seconds(j.started_at) ?? 0, ended: seconds(j.completed_at), steps: j.steps || [] });

/**
 * Every pull request into main: { number, head, closed }, the newest first, and how many older ones are not in it (`rest`):
 * the list ends early where only `spare` requests are left, so that the newest are told in this run and not only counted.
 */
async function pullsOf(gh, { owner, name, base }, { spare = 0 } = {}) {
  const out = [];
  let after = null;
  let all = null;
  await asFar(() => inPieces(gh, SIZES.pulls, async (size) => {
    const d = await gh.query('pull requests', `query($owner: String!, $name: String!, $base: String!, $after: String, $first: Int!) { rateLimit { cost } repository(owner: $owner, name: $name) {
      pullRequests(first: $first, after: $after, baseRefName: $base, orderBy: { field: CREATED_AT, direction: DESC }) { totalCount pageInfo { hasNextPage endCursor } nodes { number state headRefOid } } } }`, { owner, name, base, after, first: size }, size);
    const { pageInfo, nodes, totalCount } = d.repository.pullRequests;
    out.push(...nodes.map((p) => ({ number: p.number, head: p.headRefOid, closed: p.state !== 'OPEN' })));
    after = pageInfo.endCursor;
    all = pageInfo.hasNextPage ? totalCount : out.length;
    return pageInfo.hasNextPage && gh.left() > spare;
  }));
  if (all === null) throw new Refused('no request was left for the pull requests');
  return Object.assign(out, { rest: Math.max(0, all - out.length) });
}

/**
 * The checks of GitHub's own workflows on each commit, without their steps, and what its `owner-verdict` says: sha -> { checks,
 * verdict }. As many commits as `spare` requests are left for after them; the rest are not in it.
 */
async function checksOn(gh, { owner, name }, shas, { spare = 0 } = {}) {
  const out = new Map();
  const cut = new Set();
  let asks = shas.map((sha) => ({ sha, after: null }));
  if (asks.length && gh.left() > spare) await asFar(() => inPieces(gh, SIZES.commits, async (size) => {
    const now = asks.slice(0, size);
    const d = await gh.query('checks', `query($owner: String!, $name: String!) { rateLimit { cost } repository(owner: $owner, name: $name) { ${now.map((a, i) => `c${i}: object(oid: "${a.sha}") { ... on Commit { ${VERDICT}
      statusCheckRollup { contexts(first: 100${a.after ? `, after: ${JSON.stringify(a.after)}` : ''}) { pageInfo { hasNextPage endCursor } nodes { ... on CheckRun { ${CHECK} checkSuite { app { slug } } } } } } } }`).join('\n')} } }`, { owner, name }, now.length);
    asks = asks.slice(now.length);
    now.forEach((a, i) => {
      const c = d.repository[`c${i}`];
      const at = out.get(a.sha) || { checks: [], verdict: c?.status?.context?.description ?? null };
      out.set(a.sha, at);
      const more = c?.statusCheckRollup?.contexts;
      if (!more) return;
      at.checks.push(...more.nodes.filter((x) => x && x.name !== undefined && x.checkSuite?.app?.slug === 'github-actions').map(checkOf));
      if (more.pageInfo.hasNextPage) { asks.push({ sha: a.sha, after: more.pageInfo.endCursor }); cut.add(a.sha); } else cut.delete(a.sha);
    });
    return asks.length > 0 && gh.left() > spare;
  }));
  for (const sha of cut) out.delete(sha); // read in part: not told
  return out;
}

/** Fills in the steps of the one check in each list that its word hangs on (needsSteps), but for a list that has them. One GitHub doesn't know by its own name is read as the job it is. Returns the lists it had no request left for. */
async function stepsOf(gh, { repo }, lists) {
  const need = lists.map(hangsOn).filter((c) => !c.steps);
  const known = need.filter((c) => c.node);
  await asFar(() => eachPiece(gh, known, SIZES.steps, async (some) => {
    const d = await gh.query('the steps of checks', `query($ids: [ID!]!) { rateLimit { cost } nodes(ids: $ids) { ... on CheckRun { ${STEPS} } } }`, { ids: some.map((c) => c.node) }, some.length);
    some.forEach((c, i) => { if (d.nodes[i]?.steps) c.steps = d.nodes[i].steps.nodes.map((s) => ({ name: s.name, conclusion: lower(s.conclusion) })); });
  }));
  await asFar(async () => { for (const c of need) if (!c.steps) c.steps = jobOf((await gh.get('the steps of a job', `/repos/${repo}/actions/jobs/${c.id}`)).value).steps; });
  return lists.filter((checks) => !hangsOn(checks).steps);
}

/** What `owner-verdict` says on each commit: sha -> its words, or null. */
async function verdictsOn(gh, { owner, name }, shas) {
  const out = new Map();
  await eachPiece(gh, shas, SIZES.verdicts, async (some) => {
    const d = await gh.query('verdicts', `query($owner: String!, $name: String!) { rateLimit { cost } repository(owner: $owner, name: $name) { ${some.map((sha, i) => `c${i}: object(oid: "${sha}") { ... on Commit { ${VERDICT} } }`).join('\n')} } }`, { owner, name }, some.length);
    some.forEach((sha, i) => out.set(sha, d.repository[`c${i}`]?.status?.context?.description ?? null));
  });
  return out;
}

/** Runs of one workflow on main: this repository's own, started by a push, by the clock or by hand. `enough` ends it early. */
async function runsOf(gh, { repo, base }, file, status, enough = () => false) {
  const out = [];
  for (let n = 1; n <= PAGES; n += 1) {
    const { value, next } = await gh.get('runs', `/repos/${repo}/actions/workflows/${file}/runs?branch=${encodeURIComponent(base)}${status ? `&status=${status}` : ''}&per_page=100&page=${n}`);
    if (!Array.isArray(value.workflow_runs)) throw new Refused('GitHub\'s answer for the runs is not a list');
    out.push(...value.workflow_runs.filter((r) => r.head_branch === base && r.head_repository?.full_name === repo && OWN_EVENTS.has(r.event)));
    if (!next || enough(out)) return out;
  }
  return out;
}

/** What runs hold: id -> { jobs, reviews }, by their suites, many in one request, else each by itself; the jobs without their steps. */
async function insideOf(gh, { repo }, runs, { jobs = false, reviews = false }) {
  const out = new Map();
  const by = runs.filter((r) => typeof r.check_suite_node_id === 'string');
  await eachPiece(gh, by, jobs ? SIZES.runs : SIZES.reviews, async (some) => {
    const d = await gh.query(jobs ? 'the jobs of runs' : 'the reviews of runs', `query($ids: [ID!]!) { rateLimit { cost } nodes(ids: $ids) { ... on CheckSuite { ${jobs ? `checkRuns(first: 30, filterBy: { checkType: LATEST }) { nodes { ${CHECK} } }` : ''}
      workflowRun { databaseId ${reviews ? 'deploymentReviews(first: 10) { nodes { state user { login } } }' : ''} } } } }`, { ids: some.map((r) => r.check_suite_node_id) }, some.length);
    for (const s of d.nodes) if (s?.workflowRun) out.set(String(s.workflowRun.databaseId), { jobs: jobs ? s.checkRuns.nodes.map(checkOf) : [], reviews: reviews ? s.workflowRun.deploymentReviews.nodes.map((x) => ({ state: lower(x.state), by: x.user?.login ?? null })) : [] });
  });
  for (const r of runs) {
    if (out.has(String(r.id))) continue;
    const at = { jobs: [], reviews: [] };
    if (jobs) at.jobs = (await gh.get('the jobs of a run', `/repos/${repo}/actions/runs/${r.id}/jobs?per_page=100`)).value.jobs.map(jobOf);
    if (reviews) at.reviews = (await gh.get('the reviews of a run', `/repos/${repo}/actions/runs/${r.id}/approvals`)).value.map((x) => ({ state: x.state, by: x.user?.login ?? null }));
    out.set(String(r.id), at);
  }
  return out;
}

export const runIn = (url) => (/\/actions\/runs\/(\d+)(?:\/|$)/.exec(url || '') || [])[1] ?? null;
/** The deployments to preview and production by the run that made them, the newest of a run: run -> { env, at, approved }. The thousands made for alerts are never asked for. */
async function deploymentsOf(gh, { owner, name }, wanted) {
  const out = new Map();
  let after = null;
  await inPieces(gh, SIZES.deployments, async (size) => {
    const d = await gh.query('deployments', `query($owner: String!, $name: String!, $after: String, $envs: [String!], $first: Int!) { rateLimit { cost } repository(owner: $owner, name: $name) {
      deployments(first: $first, after: $after, environments: $envs, orderBy: { field: CREATED_AT, direction: DESC }) { pageInfo { hasNextPage endCursor } nodes { environment createdAt statuses(first: 20) { nodes { state createdAt logUrl } } } } } }`, { owner, name, after, envs: ENVIRONMENTS, first: size }, size);
    const { pageInfo, nodes } = d.repository.deployments;
    for (const x of nodes) {
      const said = x.statuses.nodes.map((s) => ({ state: lower(s.state), at: seconds(s.createdAt), run: runIn(s.logUrl) })).sort((a, b) => a.at - b.at);
      const run = said.map((s) => s.run).find(Boolean);
      if (!run || out.has(run)) continue;
      const wait = said.findLastIndex((s) => s.state === 'waiting');
      const went = said.slice(wait + 1).find((s) => s.state === 'queued' || s.state === 'in_progress');
      out.set(run, { env: x.environment, at: seconds(x.createdAt), approved: wait >= 0 && went ? went.at : null });
    }
    after = pageInfo.endCursor;
    return pageInfo.hasNextPage && !wanted.every((r) => out.has(String(r.id)));
  });
  return out;
}

// ---------- the file ----------
/** The workflow files GitHub knows in the project, by name: one taken out since has still had runs on main. */
async function flowsOf(gh, { repo }) {
  const { value } = await gh.get('workflows', `/repos/${repo}/actions/workflows?per_page=100`);
  if (!Array.isArray(value.workflows)) throw new Refused('GitHub\'s answer for the workflows is not a list');
  return new Set(value.workflows.map((w) => String(w.path).split('/').pop()));
}

/** How the job reads what the file is made of; the weekly check gives its own, which a sign-in without GraphQL can use (ready-weekly-checks.mjs). */
const READS = { pullsOf, checksOn, stepsOf, verdictsOn, insideOf, deploymentsOf };
/**
 * The small file's value for `project`, read by `gh`. `before`: the one before it, judged, or null; `also`: a workflow beside MAIN_CHECKS, or null; `reads`: READS' own, else
 * those; `refused(e)`: the count's: what GitHub refuses is handed to it, and the parts that don't need that are read all the same.
 */
export async function smallOf(gh, project, { now, run, before = null, also = null, reads = READS, refused = null }) {
  const part = async (read, none) => { try { return await read(); } catch (e) { if (!refused) throw e; refused(e); return none; } };
  const [owner, name] = project.repo.split('/');
  const at = { repo: project.repo, owner, name, base: project.defaultBranch };
  const t = seconds(now);
  const was = before ? seconds(before.made_at) : 0;
  const there = await part(() => flowsOf(gh, at), null);
  const flows = [...new Set([...MAIN_CHECKS, also])].filter((f) => f && (!there || there.has(f)));

  // main's failed checks, each by its last result; one the file before holds as it is now isn't read again
  const known = new Map((before?.main || []).map((x) => [x.run, x]));
  const failed = [];
  for (const flow of flows) for (const status of ['failure', 'timed_out']) for (const r of await part(() => runsOf(gh, at, flow, status), [])) if (!failed.some((x) => x.r.id === r.id)) failed.push({ r, flow });
  failed.sort((a, b) => b.r.id - a.r.id);
  const main = failed.map(({ r, flow }) => ({ r, line: { run: String(r.id), commit: short(r.head_sha), flow: flow.replace(/\.ya?ml$/, ''), word: r.conclusion === 'timed_out' ? 'failed' : null, ended: seconds(r.updated_at) ?? 0 } }));
  for (const x of main) { const k = known.get(x.line.run); if (k && k.ended === x.line.ended) x.line.word = k.word; }
  const unread = main.filter((x) => !x.line.word);
  if (unread.length) await part(async () => {
    const inside = await reads.insideOf(gh, at, unread.map((x) => x.r), { jobs: true });
    const jobs = (x) => inside.get(x.line.run).jobs;
    const deep = unread.filter((x) => needsSteps(jobs(x)));
    if ((await reads.stepsOf(gh, at, deep.map(jobs))).length) throw new Refused('more requests are needed than a run may make');
    const said = await reads.verdictsOn(gh, at, [...new Set(deep.map((x) => x.r.head_sha))]);
    for (const x of unread) { const w = wordOfChecks(jobs(x), said.get(x.r.head_sha) ?? null); x.line.word = w && w !== 'none' && w !== 'passed' ? w : 'unsaid'; } // GitHub says the run failed
  }, null);

  // the deploys that have been decided
  const deploys = [];
  if (!there || there.has(DEPLOYS)) {
    const had = new Map((before?.deploys || []).filter((x) => x.word !== 'running' && x.ended !== null).map((x) => [x.run, x]));
    const same = (r) => { const k = had.get(String(r.id)); return k && r.status === 'completed' && k.ended === seconds(r.updated_at) ? k : null; };
    const runs = await part(() => runsOf(gh, at, DEPLOYS, null), []);
    const fresh = runs.filter((r) => !same(r) && r.status !== 'waiting');
    const inside = fresh.length ? await part(() => reads.insideOf(gh, at, fresh, { reviews: true }), new Map()) : new Map();
    const made = fresh.length ? await part(() => reads.deploymentsOf(gh, at, fresh), new Map()) : new Map();
    for (const r of runs) {
      if (same(r)) { deploys.push(same(r)); continue; }
      const { reviews } = inside.get(String(r.id)) || { reviews: [] };
      const word = r.status === 'waiting' ? null : wordOfDeploy(r, reviews.map((x) => x.state));
      const d = made.get(String(r.id));
      if (!word || !d) continue; // not decided, or a run that made no deploy
      const yes = reviews.find((x) => x.state === (word === 'refused' ? 'rejected' : 'approved'));
      deploys.push({ run: String(r.id), commit: short(r.head_sha), env: d.env, word, at: d.at, by: yes ? yes.by : null, approved: word === 'refused' ? null : yes ? d.approved : null, ended: r.status === 'completed' ? seconds(r.updated_at) : null });
    }
  }

  // each pull request's checks: the newest first, so that what a first run leaves out is the oldest
  const line = new Map((before?.pulls || []).map((l) => [l[0], l]));
  const pulls = [];
  const asks = [];
  const listed = await part(() => reads.pullsOf(gh, at, { spare: 6 }), []);
  for (const p of listed) {
    const l = line.get(p.number);
    // settled: closed, and its checks ended over a week ago. "None" while it was open isn't: they may only have begun after
    if (l && p.closed && l[1] === short(p.head) && !(l[4] > t - WEEK) && !(l[2] === 'none' && l[5])) pulls.push([p.number, l[1], l[2], l[3] || was]);
    else asks.push(p);
  }
  const got = await part(() => reads.checksOn(gh, at, [...new Set(asks.map((p) => p.head))], { spare: 3 }), new Map());
  const deep = [...got.values()].map((c) => c.checks).filter((l) => needsSteps(l) && wordOfChecks(l) !== null);
  const without = new Set(await part(() => reads.stepsOf(gh, at, deep), deep));
  let left = listed.rest || 0;
  // of those the list didn't come to, a line that was settled stands; the others wait for the next run
  if (left) for (const l of line.values()) if (l[4] === undefined && l[0] < listed.at(-1).number) { pulls.push([l[0], l[1], l[2], l[3] || was]); left -= 1; }
  for (const p of asks) {
    const c = got.get(p.head);
    if (!c || without.has(c.checks)) { left += 1; continue; }
    const word = wordOfChecks(c.checks, needsSteps(c.checks) ? c.verdict : null);
    if (word === null) continue; // one still runs: no line
    const ended = Math.max(0, ...c.checks.map((x) => x.ended || 0));
    const l = [p.number, short(p.head), word];
    if (!p.closed || ended > t - WEEK) l.push(0, ended);
    if (!p.closed) l.push(1);
    pulls.push(l);
  }
  pulls.sort((a, b) => b[0] - a[0]);
  return { project: project.repo, version: READY_VERSION, run, made_at: now, part: 'checks', pulls, main: main.map((x) => x.line), deploys, left };
}

/** The small file before this one, or null where it can't be used: of this version, or of one since which the file's form is the same. */
export function beforeOf(bytes, project) {
  try {
    const v = JSON.parse(gunzipSync(bytes).toString('utf8'));
    const same = Number.isInteger(v.version) && v.version >= SMALL_SINCE && v.version <= READY_VERSION;
    const j = judgeSmall(v, { project: project.repo, version: same ? v.version : READY_VERSION });
    return j.ok ? j.value : null;
  } catch { return null; }
}

const tally = (l) => l.reduce((o, w) => ({ ...o, [w]: (o[w] || 0) + 1 }), {});
/** What a small file holds, in numbers alone. */
export const countsOf = (v) => ({ pulls: tally(v.pulls.map((l) => l[2])), main: tally(v.main.map((x) => x.word)), deploys: tally(v.deploys.map((x) => x.word)), left: v.left });

const round = (n) => Math.round(n * 10) / 10;
/** What was asked of GitHub, by kind: how often, its codes, the points and seconds it took, the longest, how many things each request asked for, and how many were then asked for in halves. */
export function kindsOf(log) {
  const out = {};
  for (const l of log) {
    const k = (out[l.kind] ||= { requests: 0, codes: {}, points: 0, seconds: 0, longest: 0, sizes: [], halved: 0 });
    k.requests += 1;
    k.codes[l.code ?? 'no answer'] = (k.codes[l.code ?? 'no answer'] || 0) + 1;
    k.points += l.cost || 0;
    k.seconds = round(k.seconds + l.seconds);
    k.longest = Math.max(k.longest, round(l.seconds));
    if (l.size !== null) k.sizes.push(l.size);
    if (l.halved) k.halved += 1;
  }
  return out;
}

// ---------- the command ----------
async function main(argv) {
  const counting = argv[0] === 'count';
  const rest = counting ? argv.slice(1) : argv;
  const o = {};
  const may = ['project', 'now', 'also', ...(counting ? [] : ['clone', 'run', 'stop', 'out', 'before'])];
  for (let i = 0; i < rest.length; i += 2) {
    const k = /^--([a-z]+)$/.exec(rest[i]);
    if (!k || rest[i + 1] === undefined || !may.includes(k[1])) throw new Error(`can't read ${rest[i]}`);
    o[k[1]] = rest[i + 1];
  }
  for (const k of may) if (o[k] === undefined && !['also', 'before', 'clone'].includes(k)) throw new Error(`--${k} is needed`);
  const project = CONFIG.projects.find((x) => x.repo === o.project);
  if (!project) throw new Error(`${o.project} is not one of the desk's projects`);
  if (timeOf(o.now) === null) throw new Error('--now is not a time');
  if (!counting && !isRun(o.run)) throw new Error('--run is not a run\'s number');
  if (o.also !== undefined && !/^[\w.-]{1,100}\.ya?ml$/.test(o.also)) throw new Error('--also is not a workflow\'s file');
  if (!counting) {
    let text = null;
    try { text = readFileSync(o.stop, 'utf8'); } catch { /* missing: as stopped (S-027 AC9) */ }
    const record = text === null ? null : stopRecordOf(text);
    if (!record || record.stopped.includes(project.repo)) { console.error(`Nothing was made: ${record ? 'this project is stopped by the stop record' : 'the stop record is missing or can\'t be read, which counts as stopped'}.`); return 0; }
  }
  if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is needed');
  let before = null;
  if (o.before !== undefined) {
    // whatever is wrong with it, it is only left aside: everything is read again
    try { before = beforeOf(readFileSync(o.before), project); } catch { before = null; }
    if (!before) console.error('The small file before this one can\'t be used, so everything is read again.');
  }
  const gh = reading({ token: process.env.GITHUB_TOKEN, api: process.env.GITHUB_API_URL || API, graphqlUrl: process.env.GITHUB_GRAPHQL_URL || GRAPHQL_URL });
  if (counting) {
    const why = [];
    const refused = (e) => { why.push(e instanceof Refused ? e.message : 'an answer had another form than the desk expects'); };
    let v = null;
    try { v = await smallOf(gh, project, { now: o.now, run: '1', also: o.also ?? null, refused }); } catch (e) { refused(e); }
    // of a part GitHub refused, the counts say what is known without it: its checks have no word, and count as `null`
    console.log(JSON.stringify({ requests: gh.log.length, points: gh.log.reduce((n, l) => n + (l.cost || 0), 0), seconds: round(gh.log.reduce((n, l) => n + l.seconds, 0)), kinds: kindsOf(gh.log), refused: why, ...(v ? { counts: countsOf(v), bytes: gzipSync(JSON.stringify(v), { level: 9 }).length } : {}) }, null, 2));
    return why.length ? 1 : 0;
  }
  const v = await smallOf(gh, project, { now: o.now, run: o.run, before, also: o.also ?? null });
  const bytes = gzipSync(JSON.stringify(v), { level: 9 });
  mkdirSync(o.out, { recursive: true });
  writeFileSync(join(o.out, smallFile(READY_VERSION, o.run)), bytes);
  console.log(JSON.stringify({ requests: gh.log.length, bytes: bytes.length, ...countsOf(v) }));
  return 0;
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(`ready-checks: ${e.message}`); process.exitCode = 1; });
}
