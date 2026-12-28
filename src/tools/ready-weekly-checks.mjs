// The weekly comparison's part for the small file of checks and deploys (S-036 J4; lib/smallfile.js says its form, tools/
// ready-checks.mjs makes it): the newest one on the release is read again from GitHub, every pull request's line of it, main's
// failed checks and the deploys, and held against what it says. Used by ready-weekly.mjs, which reads by REST and GET alone;
// the rules that turn GitHub's answers into words are the job's own.
//
// What GitHub shows done after the file was made (a check run again, a verdict given, a branch moved) is told as changed since,
// never as a difference. What the file leaves out it says itself (`left`).
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { READY_UPLOADER, READY_VERSION, readyLabelOf } from '../lib/ready.js';
import { SHA_KEPT, SMALL_FILE_RE, hangsOn, judgeSmall } from '../lib/smallfile.js';
import { jobOf, runIn, seconds, smallOf } from './ready-checks.mjs';

const SPARE = 200; // calls left over for the rest of the hour's work
const MOST_PAGES = 30;
const short = (sha) => sha.slice(0, SHA_KEPT);

/** smallOf's reads by REST: `read` is ready-weekly.mjs's reader; `when` takes each commit's latest check or verdict. */
function byRest(read, project, when) {
  const at = `repos/${project.repo}`;
  const later = (sha, t) => { if (t !== null && !(when.get(short(sha)) >= t)) when.set(short(sha), t); };
  const paged = (first, what, of = (v) => v) => {
    const out = [];
    let next = first;
    for (let n = 0; next; n += 1) {
      if (n >= MOST_PAGES) throw new Error(`GitHub's list of ${what} is too long to read`);
      const r = read.json(next, what);
      const l = of(r.v);
      if (!Array.isArray(l)) throw new Error(`GitHub's answer for ${what} is not a list`);
      out.push(...l);
      next = r.next;
    }
    return out;
  };
  const verdictOn = (sha) => {
    const v = paged(`${at}/commits/${sha}/statuses?per_page=100`, 'a commit\'s statuses').find((x) => x.context === 'owner-verdict'); // the newest first
    if (v) later(sha, seconds(v.created_at));
    return v ? v.description ?? null : null;
  };
  const inside = (id) => jobOf(read.json(`${at}/actions/jobs/${id}`, 'a check\'s steps').v);
  const pulls = [];
  return {
    pulls,
    // smallOf's own `get`, for the workflows and their runs
    gh: { left: () => Infinity, get: async (what, path) => { const r = read.json(path.replace(/^\//, ''), what); return { value: r.v, next: r.next !== null }; } },
    reads: {
      pullsOf: async (_, { base }) => {
        for (const p of paged(`${at}/pulls?state=all&base=${encodeURIComponent(base)}&sort=created&direction=desc&per_page=100`, 'its pull requests')) pulls.push({ number: p.number, head: p.head.sha, closed: p.state !== 'open', created: seconds(p.created_at) });
        return pulls;
      },
      checksOn: async (_, __, shas) => new Map(shas.map((sha) => {
        const checks = paged(`${at}/commits/${sha}/check-runs?per_page=100`, 'a commit\'s checks', (v) => v.check_runs).filter((c) => c.app?.slug === 'github-actions').map((c) => ({ ...jobOf(c), steps: null }));
        for (const c of checks) later(sha, c.ended ?? c.started);
        // a check's number is its job's
        return [sha, { checks, get verdict() { return verdictOn(sha); } }]; // asked for only where the word needs it
      })),
      stepsOf: async (_, __, lists) => { for (const c of lists.map(hangsOn)) c.steps ||= inside(c.id).steps; return []; },
      verdictsOn: async (_, __, shas) => new Map(shas.map((sha) => [sha, verdictOn(sha)])),
      insideOf: async (_, __, runs, { jobs = false, reviews = false }) => new Map(runs.map((r) => [String(r.id), {
        jobs: jobs ? paged(`${at}/actions/runs/${r.id}/jobs?per_page=100`, 'the jobs of a run', (v) => v.jobs).map(jobOf) : [],
        reviews: reviews ? paged(`${at}/actions/runs/${r.id}/approvals`, 'the reviews of a run').map((x) => ({ state: x.state, by: x.user?.login ?? null })) : [],
      }])),
      deploymentsOf: async (_, __, wanted) => {
        const out = new Map();
        const heads = new Set(wanted.map((r) => r.head_sha));
        for (const env of ['preview', 'production']) for (const d of paged(`${at}/deployments?environment=${env}&per_page=100`, 'its deployments')) {
          if (!heads.has(d.sha)) continue;
          const said = paged(`${at}/deployments/${d.id}/statuses?per_page=100`, 'a deployment\'s statuses').map((s) => ({ state: s.state, at: seconds(s.created_at), run: runIn(s.log_url) })).sort((a, b) => a.at - b.at);
          const run = said.map((s) => s.run).find(Boolean);
          const made = { env: d.environment, at: seconds(d.created_at), approved: null };
          if (!run || (out.has(run) && out.get(run).at >= made.at)) continue;
          const wait = said.findLastIndex((s) => s.state === 'waiting');
          const went = said.slice(wait + 1).find((s) => s.state === 'queued' || s.state === 'in_progress');
          out.set(run, { ...made, approved: wait >= 0 && went ? went.at : null });
        }
        return out;
      },
    },
  };
}

/** The file and the same made again held against each other: { faults, changed (how many GitHub shows changed since it was made) }. */
export function smallDifferences(there, again, { when, pulls, runs }) {
  const made = seconds(there.made_at);
  const faults = [];
  let changed = 0;
  const since = (t) => t !== null && t !== undefined && t >= made && Boolean(changed += 1);
  const said = (l) => (l ? `"${l}"` : 'nothing');

  const now = new Map(again.pulls.map((l) => [l[0], l]));
  const had = new Map(there.pulls.map((l) => [l[0], l]));
  let missing = 0;
  for (const p of pulls) {
    const a = had.get(p.number);
    const b = now.get(p.number);
    had.delete(p.number);
    if ((a && b && a[1] === b[1] && a[2] === b[2]) || (!a && !b)) continue;
    if (p.created >= made) { changed += 1; continue; }
    if (since(when.get(short(p.head)))) continue;
    if (!a && b[2] === 'none' && !p.closed) { changed += 1; continue; } // its checks may have been still to come
    if (!a && missing < there.left) { missing += 1; continue; }
    faults.push(`pull request #${p.number}'s checks: it says ${said(a && `${a[2]} on ${a[1]}`)}, GitHub ${said(b && `${b[2]} on ${b[1]}`)}`);
  }
  for (const n of had.keys()) faults.push(`it has a line for #${n}, which GitHub's list of pull requests into main has not`);

  for (const [part, what, keys] of [['main', 'main\'s failed check', ['commit', 'flow', 'word', 'ended']], ['deploys', 'the deploy', ['commit', 'env', 'word', 'at', 'by', 'approved', 'ended']]]) {
    const today = new Map(again[part].map((x) => [x.run, x]));
    const then = new Map(there[part].map((x) => [x.run, x]));
    for (const run of new Set([...then.keys(), ...today.keys()])) {
      const a = then.get(run);
      const b = today.get(run);
      const off = a && b ? keys.filter((k) => a[k] !== b[k]) : null;
      if (off && !off.length) continue;
      if (since(b ? b.ended ?? made : runs(run))) continue; // one still going now was, or began, after it
      faults.push(off ? `${what} of run ${run}: ${off.map((k) => `${k} is ${JSON.stringify(a[k])} in it and ${JSON.stringify(b[k])} on GitHub`).join('; ')}` : `${what} of run ${run} is ${a ? 'in it and not on GitHub' : 'on GitHub and not in it'}`);
    }
  }
  return { faults, changed };
}

/**
 * The newest small file of a project's release read again. opts: { project, assets (the release's), read (ready-weekly.mjs's
 * reader), NotDone, workflow (the job's file) }. Gives { run, made_at, faults, changed, left, lines } or null where the release has none.
 */
export async function compareSmall({ project, assets, read, NotDone, workflow }) {
  const files = assets.filter((a) => a.state === 'uploaded').map((a) => ({ a, m: SMALL_FILE_RE.exec(a.name) })).filter((x) => x.m && Number(x.m[1]) === READY_VERSION)
    .sort((x, y) => (BigInt(y.m[2]) > BigInt(x.m[2]) ? 1 : -1));
  if (!files.length) return null;
  const { a, m } = files[0];
  const out = { run: m[2], made_at: null, faults: [], changed: 0, left: 0, lines: 0 };
  if (!a.uploader || a.uploader.login !== READY_UPLOADER) out.faults.push('GitHub does not record it as put up by the job');
  const { body } = read.ask(`repos/${project.repo}/releases/assets/${a.id}`, `the file ${a.name}`, 'application/octet-stream');
  if (a.digest && `sha256:${createHash('sha256').update(body).digest('hex')}` !== a.digest) throw new NotDone(`the file ${a.name} did not come whole`);
  let v = null;
  try { v = JSON.parse(gunzipSync(body).toString('utf8')); } catch { /* it does not open */ }
  const j = judgeSmall(v, { project: project.repo, version: READY_VERSION, run: m[2] });
  if (!j.ok) { out.faults.push(`it can't be used: ${j.reason}`); return out; }
  Object.assign(out, { made_at: v.made_at, left: v.left, lines: v.pulls.length + v.main.length + v.deploys.length });
  const label = readyLabelOf(a.label);
  if (!label || label.run !== v.run || label.at !== v.made_at) out.faults.push('its run or time is not its label\'s');

  // about a call for each pull request, two more for one whose steps are read, and three for each deploy and failed check
  const need = Math.ceil(v.pulls.length * 1.3) + 3 * (v.main.length + v.deploys.length) + SPARE;
  if (read.seen.left !== null && read.seen.left < need) throw new NotDone(`the small file takes up to ${need} calls and ${read.seen.left} are left this hour`);
  const flow = read.ask(`repos/${project.repo}/contents/${workflow}`, 'the job\'s file', 'application/vnd.github.raw+json').body.toString('utf8');
  const also = (/--also[\s=]+["']?([\w.-]{1,100}\.ya?ml)\b/.exec(flow) || [])[1] ?? null;
  const when = new Map();
  const rest = byRest(read, project, when);
  let again;
  try { again = await smallOf(rest.gh, project, { now: v.made_at, run: v.run, also, reads: rest.reads }); } catch (e) { throw e instanceof NotDone ? e : new NotDone(`the small file could not be read again: ${e.message}`); }
  const runs = (id) => seconds(read.json(`repos/${project.repo}/actions/runs/${id}`, `the run ${id}`).v.updated_at);
  const d = smallDifferences(v, again, { when, pulls: rest.pulls, runs });
  out.faults.push(...d.faults);
  out.changed = d.changed;
  return out;
}
