// ready-checks.mjs — makes the small file of a project's checks and deploys (S-036 AC5, J4; lib/smallfile.js says its form).
// The project's job runs it with its own token, beside its list and also when main hasn't moved.
//
//   GITHUB_TOKEN=… node src/tools/ready-checks.mjs --project <owner/repo> --clone <a copy; nothing is read from it>
//       --stop <the stop record's file> --now <when the job began, before it read anything> --run <the job's run>
//       --out <folder> [--before <the small file before this one>] [--also <workflow file>]
//       makes <version>-checks-<run>.json.gz and prints a line of JSON. A project the stop record stops, or a stop record
//       that can't be read, gets none. `--also` names a workflow that checks the project's code beside those known here.
//   GITHUB_TOKEN=… node src/tools/ready-checks.mjs count --project <owner/repo> --now <…> [--also <workflow file>]
//       reads the same and makes nothing: it prints each request's kind and GitHub's code for it, what they cost, and how many
//       of each word there are. No word of any record is printed, no name and no number of a pull request (S-036, first step 1).
//
// At most 40 requests a run, all reads: GitHub allows a job 1,000 an hour. A closed pull request whose checks ended over a
// week ago isn't read again: its line comes from the file before. Where 40 don't do, as they may not the first time, the
// newest pull requests come first, and the next run reads what is left. Whatever GitHub refuses ends it with an error and no
// file: the phones keep the one before, and nothing is made up.
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import CONFIG from '../lib/config.js';
import { API, GRAPHQL_URL, linkPage } from '../lib/github.js';
import { READY_VERSION, isRun, stopRecordOf, timeOf } from '../lib/ready.js';
import { SHA_KEPT, judgeSmall, needsSteps, smallFile, wordOfChecks, wordOfDeploy } from '../lib/smallfile.js';

export const MAX_REQUESTS = 40;
/** The workflows that build or test a project's code on main, by their files; a project has those of them GitHub knows in it. */
export const MAIN_CHECKS = ['governance.yml', 'desk-build.yml', 'scrub-proof.yml'];
const DEPLOYS = 'desk-deploy.yml';
const ENVIRONMENTS = ['preview', 'production'];
const OWN_EVENTS = new Set(['push', 'schedule', 'workflow_dispatch']); // never a pull request's
const WEEK = 7 * 86_400;
const ROLLUPS = 60; // commits asked in one request
const WITH_STEPS = 20;
const PAGES = 20; // of a hundred pull requests or runs

const lower = (s) => (typeof s === 'string' ? s.toLowerCase() : null);
export const seconds = (t) => { const v = Date.parse(t); return Number.isFinite(v) ? Math.floor(v / 1000) : null; };
const short = (sha) => sha.slice(0, SHA_KEPT);
const chunks = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, (i + 1) * n));
class Refused extends Error {}

/** GitHub as the job's token reads it. `log` holds a line for each request: its kind, GitHub's code and what it cost. */
export function reading({ token, api = API, graphqlUrl = GRAPHQL_URL, fetch: fetchImpl = fetch, limit = MAX_REQUESTS }) {
  const log = [];
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'service-desk-ready-checks', 'X-GitHub-Api-Version': '2022-11-28' };
  const ask = async (kind, url, init = {}) => {
    for (let again = false; ; again = true) {
      if (log.length >= limit) throw new Refused(`more than ${limit} requests are needed`);
      const line = { kind, code: null, cost: null };
      log.push(line);
      let res;
      try {
        res = await fetchImpl(url, { ...init, headers: { ...headers, ...init.headers }, signal: AbortSignal.timeout(60_000) });
        line.code = res.status;
        const body = await res.text();
        if (res.status >= 500 && !again) continue;
        if (!res.ok) throw new Refused(`GitHub answered ${res.status} for ${kind}`);
        return { value: JSON.parse(body), next: linkPage(res.headers.get('Link'), 'next') != null, line };
      } catch (e) {
        if (e instanceof Refused) throw e;
        if (again) throw new Refused(`GitHub gave no answer that can be read for ${kind}`);
      }
    }
  };
  return {
    log,
    left: () => limit - log.length,
    get: (kind, path) => ask(kind, `${api}${path}`),
    /** A GraphQL query's data. Any error in it is a refusal: half an answer would be told as a whole one. */
    async query(kind, query, variables = {}) {
      const { value, line } = await ask(kind, graphqlUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
      line.cost = value.data?.rateLimit?.cost ?? null;
      const errors = Array.isArray(value.errors) ? value.errors : [];
      if (errors.length) { line.code = `${line.code} ${[...new Set(errors.map((e) => (/^[A-Z_]{1,40}$/.test(e?.type) ? e.type : 'ERROR')))].join(' ')}`; throw new Refused(`GitHub refused part of its answer for ${kind} (${line.code})`); }
      if (!value.data) throw new Refused(`GitHub's answer for ${kind} holds nothing`);
      return value.data;
    },
  };
}

// ---------- the forms ----------
const CHECK = 'databaseId name status conclusion startedAt completedAt';
const STEPS = 'steps(first: 50) { nodes { name conclusion } }';
const VERDICT = 'status { context(name: "owner-verdict") { description } }';
const checkOf = (c) => ({ id: c.databaseId, name: c.name, status: lower(c.status), conclusion: lower(c.conclusion), started: seconds(c.startedAt) ?? 0, ended: seconds(c.completedAt), steps: c.steps ? c.steps.nodes.map((s) => ({ name: s.name, conclusion: lower(s.conclusion) })) : null });
export const jobOf = (j) => ({ id: j.id, name: j.name, status: j.status, conclusion: j.conclusion, started: seconds(j.started_at) ?? 0, ended: seconds(j.completed_at), steps: j.steps || [] });

/** Every pull request into main: { number, head, closed }, the newest first. */
async function pullsOf(gh, { owner, name, base }) {
  const out = [];
  let after = null;
  for (let n = 0; n < PAGES; n += 1) {
    const d = await gh.query('pull requests', `query($owner: String!, $name: String!, $base: String!, $after: String) { rateLimit { cost } repository(owner: $owner, name: $name) {
      pullRequests(first: 100, after: $after, baseRefName: $base, orderBy: { field: CREATED_AT, direction: DESC }) { pageInfo { hasNextPage endCursor } nodes { number state headRefOid } } } }`, { owner, name, base, after });
    const { pageInfo, nodes } = d.repository.pullRequests;
    out.push(...nodes.map((p) => ({ number: p.number, head: p.headRefOid, closed: p.state !== 'OPEN' })));
    if (!pageInfo.hasNextPage) return out;
    after = pageInfo.endCursor;
  }
  throw new Refused('there are more pull requests than are read');
}

/**
 * The checks of GitHub's own workflows on each commit, and what its `owner-verdict` says: sha -> { checks, verdict }. As many
 * commits as `spare` requests are left for after them; the rest are not in it.
 */
async function checksOn(gh, { owner, name }, shas, { steps = false, spare = 0 } = {}) {
  const out = new Map();
  const cut = new Set();
  let asks = shas.map((sha) => ({ sha, after: null }));
  while (asks.length && gh.left() > spare) {
    const now = asks.slice(0, steps ? WITH_STEPS : ROLLUPS);
    asks = asks.slice(now.length);
    const d = await gh.query(steps ? 'checks with their steps' : 'checks', `query($owner: String!, $name: String!) { rateLimit { cost } repository(owner: $owner, name: $name) { ${now.map((a, i) => `c${i}: object(oid: "${a.sha}") { ... on Commit { ${VERDICT}
      statusCheckRollup { contexts(first: 100${a.after ? `, after: ${JSON.stringify(a.after)}` : ''}) { pageInfo { hasNextPage endCursor } nodes { ... on CheckRun { ${CHECK} checkSuite { app { slug } } ${steps ? STEPS : ''} } } } } } }`).join('\n')} } }`, { owner, name });
    now.forEach((a, i) => {
      const c = d.repository[`c${i}`];
      const at = out.get(a.sha) || { checks: [], verdict: c?.status?.context?.description ?? null };
      out.set(a.sha, at);
      const more = c?.statusCheckRollup?.contexts;
      if (!more) return;
      at.checks.push(...more.nodes.filter((x) => x && x.name !== undefined && x.checkSuite?.app?.slug === 'github-actions').map(checkOf));
      if (more.pageInfo.hasNextPage) { asks.push({ sha: a.sha, after: more.pageInfo.endCursor }); cut.add(a.sha); } else cut.delete(a.sha);
    });
  }
  for (const sha of cut) out.delete(sha); // read in part: not told
  return out;
}

/** What `owner-verdict` says on each commit: sha -> its words, or null. */
async function verdictsOn(gh, { owner, name }, shas) {
  const out = new Map();
  for (const some of chunks(shas, 100)) {
    const d = await gh.query('verdicts', `query($owner: String!, $name: String!) { rateLimit { cost } repository(owner: $owner, name: $name) { ${some.map((sha, i) => `c${i}: object(oid: "${sha}") { ... on Commit { ${VERDICT} } }`).join('\n')} } }`, { owner, name });
    some.forEach((sha, i) => out.set(sha, d.repository[`c${i}`]?.status?.context?.description ?? null));
  }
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

/** What runs hold: id -> { jobs, reviews }, by their suites in one request for a hundred, else each by itself. */
async function insideOf(gh, { repo }, runs, { jobs = false, reviews = false }) {
  const out = new Map();
  const by = runs.filter((r) => typeof r.check_suite_node_id === 'string');
  for (const some of chunks(by, 50)) {
    const d = await gh.query(jobs ? 'the jobs of runs' : 'the reviews of runs', `query($ids: [ID!]!) { rateLimit { cost } nodes(ids: $ids) { ... on CheckSuite { ${jobs ? `checkRuns(first: 30, filterBy: { checkType: LATEST }) { nodes { ${CHECK} ${STEPS} } }` : ''}
      workflowRun { databaseId ${reviews ? 'deploymentReviews(first: 10) { nodes { state user { login } } }' : ''} } } } }`, { ids: some.map((r) => r.check_suite_node_id) });
    for (const s of d.nodes) if (s?.workflowRun) out.set(String(s.workflowRun.databaseId), { jobs: jobs ? s.checkRuns.nodes.map(checkOf) : [], reviews: reviews ? s.workflowRun.deploymentReviews.nodes.map((x) => ({ state: lower(x.state), by: x.user?.login ?? null })) : [] });
  }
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
  for (let n = 0; n < PAGES; n += 1) {
    const d = await gh.query('deployments', `query($owner: String!, $name: String!, $after: String, $envs: [String!]) { rateLimit { cost } repository(owner: $owner, name: $name) {
      deployments(first: 100, after: $after, environments: $envs, orderBy: { field: CREATED_AT, direction: DESC }) { pageInfo { hasNextPage endCursor } nodes { environment createdAt statuses(first: 20) { nodes { state createdAt logUrl } } } } } }`, { owner, name, after, envs: ENVIRONMENTS });
    const { pageInfo, nodes } = d.repository.deployments;
    for (const x of nodes) {
      const said = x.statuses.nodes.map((s) => ({ state: lower(s.state), at: seconds(s.createdAt), run: runIn(s.logUrl) })).sort((a, b) => a.at - b.at);
      const run = said.map((s) => s.run).find(Boolean);
      if (!run || out.has(run)) continue;
      const wait = said.findLastIndex((s) => s.state === 'waiting');
      const went = said.slice(wait + 1).find((s) => s.state === 'queued' || s.state === 'in_progress');
      out.set(run, { env: x.environment, at: seconds(x.createdAt), approved: wait >= 0 && went ? went.at : null });
    }
    if (!pageInfo.hasNextPage || wanted.every((r) => out.has(String(r.id)))) return out;
    after = pageInfo.endCursor;
  }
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
const READS = { pullsOf, checksOn, verdictsOn, insideOf, deploymentsOf };
/** The small file's value for `project`, read by `gh`. `before`: the one before it, judged, or null; `also`: a workflow beside MAIN_CHECKS, or null; `reads`: READS' own five, else those. */
export async function smallOf(gh, project, { now, run, before = null, also = null, reads = READS }) {
  const [owner, name] = project.repo.split('/');
  const at = { repo: project.repo, owner, name, base: project.defaultBranch };
  const t = seconds(now);
  const was = before ? seconds(before.made_at) : 0;
  const there = await flowsOf(gh, at);
  const flows = [...new Set([...MAIN_CHECKS, also])].filter((f) => there.has(f));

  // main's failed checks, each by its last result; one the file before holds as it is now isn't read again
  const known = new Map((before?.main || []).map((x) => [x.run, x]));
  const failed = [];
  for (const flow of flows) for (const status of ['failure', 'timed_out']) for (const r of await runsOf(gh, at, flow, status)) if (!failed.some((x) => x.r.id === r.id)) failed.push({ r, flow });
  failed.sort((a, b) => b.r.id - a.r.id);
  const main = failed.map(({ r, flow }) => ({ r, line: { run: String(r.id), commit: short(r.head_sha), flow: flow.replace(/\.ya?ml$/, ''), word: r.conclusion === 'timed_out' ? 'failed' : null, ended: seconds(r.updated_at) ?? 0 } }));
  for (const x of main) { const k = known.get(x.line.run); if (k && k.ended === x.line.ended) x.line.word = k.word; }
  const unread = main.filter((x) => !x.line.word);
  if (unread.length) {
    const inside = await reads.insideOf(gh, at, unread.map((x) => x.r), { jobs: true });
    const jobs = (x) => inside.get(x.line.run).jobs;
    const said = await reads.verdictsOn(gh, at, [...new Set(unread.filter((x) => needsSteps(jobs(x))).map((x) => x.r.head_sha))]);
    for (const x of unread) { const w = wordOfChecks(jobs(x), said.get(x.r.head_sha) ?? null); x.line.word = w && w !== 'none' && w !== 'passed' ? w : 'unsaid'; } // GitHub says the run failed
  }

  // the deploys that have been decided
  const deploys = [];
  if (there.has(DEPLOYS)) {
    const had = new Map((before?.deploys || []).filter((x) => x.word !== 'running' && x.ended !== null).map((x) => [x.run, x]));
    const same = (r) => { const k = had.get(String(r.id)); return k && r.status === 'completed' && k.ended === seconds(r.updated_at) ? k : null; };
    const runs = await runsOf(gh, at, DEPLOYS, null);
    const fresh = runs.filter((r) => !same(r) && r.status !== 'waiting');
    const inside = fresh.length ? await reads.insideOf(gh, at, fresh, { reviews: true }) : new Map();
    const made = fresh.length ? await reads.deploymentsOf(gh, at, fresh) : new Map();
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
  for (const p of await reads.pullsOf(gh, at)) {
    const l = line.get(p.number);
    if (l && p.closed && l[1] === short(p.head) && !(l[4] > t - WEEK)) pulls.push([p.number, l[1], l[2], l[3] || was]);
    else asks.push(p);
  }
  const got = await reads.checksOn(gh, at, [...new Set(asks.map((p) => p.head))], { spare: 5 });
  const deep = [...new Set(asks.map((p) => p.head))].filter((sha) => got.has(sha) && needsSteps(got.get(sha).checks) && wordOfChecks(got.get(sha).checks) !== null);
  const withSteps = await reads.checksOn(gh, at, deep, { steps: true });
  let left = 0;
  for (const p of asks) {
    const c = deep.includes(p.head) ? withSteps.get(p.head) : got.get(p.head);
    if (!c) { left += 1; continue; }
    const word = wordOfChecks(c.checks, c.verdict);
    if (word === null) continue; // one still runs: no line
    const ended = Math.max(0, ...c.checks.map((x) => x.ended || 0));
    const l = [p.number, short(p.head), word];
    if (!p.closed || ended > t - WEEK) l.push(0, ended);
    pulls.push(l);
  }
  pulls.sort((a, b) => b[0] - a[0]);
  return { project: project.repo, version: READY_VERSION, run, made_at: now, part: 'checks', pulls, main: main.map((x) => x.line), deploys, left };
}

const tally = (l) => l.reduce((o, w) => ({ ...o, [w]: (o[w] || 0) + 1 }), {});
/** What a small file holds, in numbers alone. */
export const countsOf = (v) => ({ pulls: tally(v.pulls.map((l) => l[2])), main: tally(v.main.map((x) => x.word)), deploys: tally(v.deploys.map((x) => x.word)), left: v.left });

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
    try { const j = judgeSmall(JSON.parse(gunzipSync(readFileSync(o.before)).toString('utf8')), { project: project.repo, version: READY_VERSION }); before = j.ok ? j.value : null; } catch { before = null; }
    if (!before) console.error('The small file before this one can\'t be used, so everything is read again.');
  }
  const gh = reading({ token: process.env.GITHUB_TOKEN, api: process.env.GITHUB_API_URL || API, graphqlUrl: process.env.GITHUB_GRAPHQL_URL || GRAPHQL_URL });
  if (counting) {
    let v = null;
    let why = null;
    try { v = await smallOf(gh, project, { now: o.now, run: '1', also: o.also ?? null }); } catch (e) { why = e instanceof Refused ? e.message : 'an answer had another form than the desk expects'; }
    const kinds = {};
    for (const l of gh.log) { const k = `${l.kind}: ${l.code ?? 'no answer'}`; kinds[k] = (kinds[k] || 0) + 1; }
    console.log(JSON.stringify({ requests: gh.log.length, points: gh.log.reduce((n, l) => n + (l.cost || 0), 0), kinds, ...(v ? { counts: countsOf(v), bytes: gzipSync(JSON.stringify(v), { level: 9 }).length } : { refused: why }) }, null, 2));
    return v ? 0 : 1;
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
