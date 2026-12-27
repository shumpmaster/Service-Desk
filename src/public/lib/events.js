// The reader of GitHub's own kinds (spec S-018, J1; AC1, AC3, AC5, AC6, AC7). Pure: it reads nothing
// itself and calls nothing. The fetching is the desk's (api.js, github.js); this turns the GitHub
// objects a read got, as the `read` case gives them, into J1's event records.
//
// Kinds read here: branch, commit, pull request, check (workflow runs and commit statuses), merge and
// deploy. A project's own record forms (verdict files, cards, rulings, the dispatch log, sessions) and
// GitHub's pull-request reviews are later pieces: they make no event here.
//
// Rules held (J1 lines 397-417):
//  - A GitHub who field (a pull request's `user`, a run's `actor` and `triggering_actor`, `merged_by`, a
//    status's creator) is never `who`. `who` is the agent a commit's `Agent-Session:` trailer names
//    (marked reconstructed, with that commit as support), a merge's `Merged-By:` line, or a deploy's
//    approver; else `not recorded`.
//  - A check or a deploy has no `session` until the batch 1 record for T3 exists: the one behind its commit is the commit's.
//  - A commit's time has the commit's writer, so its `writer` is the agent where it has a trailer, else
//    `not recorded`; the platform's own records have `GitHub`.
//  - A time ending `Z` or `+00:00` has a known offset; only `-00:00` has an unknown one.
//  - An object GitHub no longer gives (a run in `not_got`) that another record shows existed is a
//    `no longer kept` event; with no other record naming it, there is no event.

import { runState, commitStatusState, deploymentState, stateWord } from './states.js';
import { sessionOf, specMilestones, runOf, withRun, writerOfRole } from './eventbase.js';

export const NR = 'not recorded';

// The batch 1 record for T11 (AGENTS.md §4, "Titles, outcomes and purposes") counts only on a record made
// after the project took it: Service-Desk's ledger entry L-0062, written 2026-12-01T02:20:43Z. No other
// project has taken it.
export const T11_TAKEN = Object.freeze({ 'Service-Desk': '2026-12-01T02:20:43Z' });

const ms = (t) => (typeof t === 'string' ? Date.parse(t) : NaN);
const repoName = (project) => String(project).split('/').pop();
const first = (...vs) => vs.find((v) => v !== undefined && v !== null && v !== '');

function takenBy(project, when) {
  const t = T11_TAKEN[repoName(project)];
  return t !== undefined && Number.isFinite(ms(when)) && ms(when) >= ms(t);
}

function lastParagraph(msg) {
  const parts = String(msg || '').replace(/\r\n?/g, '\n').replace(/\s+$/, '').split(/\n[ \t]*\n/);
  return parts[parts.length - 1];
}

/** The `Key: value` lines of a message's last paragraph, the first of each key. */
export function trailers(msg) {
  const out = {};
  for (const line of lastParagraph(msg).split('\n')) {
    const m = /^([A-Za-z][A-Za-z0-9-]*):[ \t]*(.*?)\s*$/.exec(line);
    if (m && !(m[1] in out)) out[m[1]] = m[2];
  }
  return out;
}

/** A role as the trailer names it: the id the roster writes, as given. */
const roleOf = (v) => String(v).trim().replace(/^agent\s+/i, '');

function sentences(text) {
  return String(text).replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z"“(])/).map((x) => x.trim()).filter(Boolean);
}

// The words of T11's rule (AGENTS.md §4: the paragraph "starts with anything that failed or was skipped, then says what
// changes for the owner"). A sentence tells of a failure or a skip where it says so, or where its main clause says
// something was not done ("did not happen", "never ran", "refused") and not that it is put right ("… and now runs").
// Not a failure: one an ask or an answer describes after its colon ("One card: when the reads fail …"), and one that is
// only a condition ("warns you when a check fails").
const FAILED_OR_SKIPPED = /\b(?:fail\w*|skipp\w*)\b/i;
const NOT_DONE = /\b(?:(?:was|were|did|has|have|had) (?:not|never)|(?:was|were|did|has|have|had)n[’']t|never (?:ran|began|came|went|\w*[^\We]ed)|stopped|refused|not ready|is the same fault)\b(?!.*\band now [a-z]+s\b)/i;
const mainClause = (s) => s.split(/[,;:(]|\b(?:because|since|while|when|whether|that|which|who|if)\b/i)[0];
const ownWords = (s) => s.replace(/^([^:]*\b(?:cards?|answers?|questions?|your word)\b[^:]*):.*$/i, '$1').replace(/\b(?:when|whenever|if)\b[^,;:]*\bfails?\b/gi, '');
// What the merge does ("Merging this brings …", "This pull request records …") is not the failure, whatever it goes on to
// mention, unless its own verb is one ("Merging this failed …", "This change breaks …").
const WHAT_IT_BRINGS = /^(?:Merging (?:this|it)|The merge|This(?: pull request| PR| change)?) (?:only |also |now |just )?(?!(?:is|was|has|does|fails|skips|stops|leaves|breaks)\b)[a-z]+s\b(?! (?:fail|skipp|stopped|refused|is|was|has|did)\w*)/i;

/**
 * T11's outcome sentence of a pull request body: the first sentence after anything that failed or was skipped. What
 * failed opens the paragraph, so the first sentence past that opening is the outcome, even where it mentions a failure
 * in passing (#494), and a paragraph that opens with no failure gives its first sentence.
 */
function prOutcome(body) {
  const m = /^## What this means for you[ \t]*\n+([\s\S]*?)(?:\n[ \t]*\n|$(?![\s\S]))/m.exec(body);
  if (!m) return NR;
  const failure = (s) => !WHAT_IT_BRINGS.test(s) && (FAILED_OR_SKIPPED.test(ownWords(s)) || NOT_DONE.test(mainClause(s)));
  return sentences(m[1]).find((s) => !failure(s)) || NR;
}

/** T12's words of what a pull request, and so its sprint, is: its body's `## Purpose`, to the first blank line. */
function prPurpose(body) {
  const m = /^## Purpose[ \t]*\n+(?!#)([\s\S]*?)(?:\n[ \t]*\n|\n#|$(?![\s\S]))/m.exec(body);
  return (m && m[1].replace(/\s+/g, ' ').trim()) || NR;
}

/** The time an event shows has a known offset unless written `-00:00` (J1). */
function offsetKnown(...times) {
  return !times.some((t) => typeof t === 'string' && t !== NR && /-00:00$/.test(t));
}

/** T11's outcome of a pull request, as its own step takes it: from a body in T12's form, opened after its project took T11. */
const outcomeOfPull = (slug, pr) => {
  const body = String((pr && pr.body) || '').replace(/\r\n?/g, '\n');
  return /^## Purpose[ \t]*$/m.test(body) && takenBy(slug, pr.created_at) ? prOutcome(body) : NR;
};
/** S-036 AC3: a merge's outcome: its message's own `Outcome:` line, wherever it stands, since its project took T11; else its pull request's; else none. */
function mergeOutcome(slug, i, pr) {
  const own = i && takenBy(slug, i.committerDate) ? /^Outcome:[ \t]*(\S.*?)[ \t]*$/m.exec(i.message.replace(/\r\n?/g, '\n')) : null;
  return own ? own[1] : outcomeOfPull(slug, pr);
}

function milestonesOf(body) {
  const m = /^Milestone:[ \t]*(.+?)\s*$/m.exec(String(body || '').replace(/\r\n?/g, '\n'));
  if (!m) return NR;
  const list = m[1].split(',').map((x) => x.trim()).filter(Boolean);
  return list.length ? list : NR;
}

/**
 * The events of GitHub's kinds for the records of a read.
 * `input` is the read case's `{ now, projects: [ … ] }`; `options.ownerRequired` says the owner is a
 * required reviewer of the deploy environments (J2: a waiting deployment is `waiting on you` only then).
 */
export function readGithubEvents(input, options = {}) {
  const events = [];
  for (const p of (input && input.projects) || []) events.push(...readProject(p, options));
  return events;
}

function readProject(p, options) {
  const slug = p.project;
  const repo = repoName(slug);
  const base = `https://github.com/${slug}`;
  const commitUrl = (sha) => `${base}/commit/${sha}`;
  const pullUrl = (n) => `${base}/pull/${n}`;
  const list = (v) => (Array.isArray(v) ? v : []);
  const map = (v) => (v && typeof v === 'object' ? v : {});

  // ---- the commits the read holds, by sha, and where each came from
  const mainCommits = list(p.commits);
  const commitIndex = new Map();
  const note = (c) => { if (c && typeof c.sha === 'string' && !commitIndex.has(c.sha)) commitIndex.set(c.sha, c); };
  mainCommits.forEach(note);
  Object.values(map(p.pull_commits)).forEach((cs) => list(cs).forEach(note));
  Object.values(map(p.branch_commits)).forEach((cs) => list(cs).forEach(note));
  list(p.branches).forEach((b) => note(b && b.commit));
  const byPrefix = (sha) => (typeof sha === 'string' && sha ? (commitIndex.get(sha) || [...commitIndex.values()].find((c) => c.sha.startsWith(sha))) : undefined);

  const pulls = list(p.pulls).filter((x) => x && x.number !== undefined);
  const mergedPulls = pulls.filter((x) => x.merged_at);
  const mergeShaOfPull = new Map(mergedPulls.filter((x) => x.merge_commit_sha).map((x) => [x.merge_commit_sha, x]));
  const isMergeCommit = (c) => (c.parents || []).length > 1 || mergeShaOfPull.has(c.sha);
  const inMergedPull = new Set();
  for (const x of mergedPulls) list(map(p.pull_commits)[x.number]).forEach((c) => inMergedPull.add(c.sha));
  const pullsOfCommit = new Map(); // commit sha -> the pull requests that hold it, in the read's order
  for (const x of pulls) for (const sha of new Set(list(map(p.pull_commits)[x.number]).map((k) => k.sha))) { if (!pullsOfCommit.has(sha)) pullsOfCommit.set(sha, []); pullsOfCommit.get(sha).push(x.number); }
  const mainShas = new Set(mainCommits.map((c) => c.sha));

  const cInfo = (c) => {
    const k = (c && c.commit) || {};
    const tr = trailers(k.message);
    const name = first(k.author && k.author.name); // the git author name only, never GitHub's matched account
    return {
      sha: c.sha,
      name,
      authorDate: first(k.author && k.author.date),
      committerDate: first(k.committer && k.committer.date),
      message: k.message || '',
      tr,
      agent: tr['Agent-Session'] && name ? name : null, // the agent a trailer names, by the commit's author
    };
  };

  // Who acted where the only record is a GitHub who field: the agent a commit's author names with an
  // Agent-Session trailer, marked reconstructed with that commit as support.
  const viaCommit = (c) => {
    if (!c) return { who: NR, writer: 'GitHub', reconstructed: false, supported_by: [], session: NR };
    const i = cInfo(c);
    if (!i.agent) return { who: NR, writer: 'GitHub', reconstructed: false, supported_by: [], session: NR };
    return { who: i.agent, writer: 'GitHub', reconstructed: true, supported_by: [commitUrl(c.sha)], session: sessionOf(i.tr['Agent-Session']) };
  };

  const commitMilestones = (i) => {
    const own = milestonesOf(i.message);
    if (own !== NR) return own;
    const spec = /^(S-\d+)\b/.exec(String(i.tr.Spec || '').trim());
    return (spec && specMilestones(p, spec[1])) || NR;
  };

  const make = (o) => {
    const occurred = first(o.occurred_at, NR);
    const recorded = first(o.recorded_at, NR);
    return {
      id: `${slug}/${o.kind}/${o.sourceId}`,
      project: slug,
      kind: o.kind,
      kind_name: null,
      title: o.title || '',
      plain_title: first(o.plain_title, NR),
      outcome: first(o.outcome, NR),
      state: o.state,
      state_word: o.word,
      who: first(o.who, NR),
      on_behalf_of: null,
      writer: first(o.writer, NR),
      occurred_at: occurred,
      recorded_at: recorded,
      offset_known: offsetKnown(occurred, recorded),
      piece: NR,
      milestones: first(o.milestones, NR),
      session: first(o.session, NR),
      number: null,
      source: o.source,
      links: o.links || [],
      reconstructed: Boolean(o.reconstructed),
      supported_by: o.supported_by || [],
      kept: o.kept || 'kept',
      waits_on_owner: false,
      follows: o.follows || [],
      rolls_into: null,
    };
  };

  const out = [];

  // ---- commits (and merge commits, which are merge events below)
  for (const c of commitIndex.values()) {
    if (isMergeCommit(c)) continue;
    const i = cInfo(c);
    const t11 = i.tr['Agent-Session'] && i.tr.Outcome && takenBy(slug, i.committerDate);
    const done = mainShas.has(c.sha) || inMergedPull.has(c.sha);
    const st = done ? 'done' : 'unknown';
    out.push(make({
      kind: 'commit', sourceId: c.sha, source: commitUrl(c.sha),
      title: i.message.split('\n')[0], plain_title: t11 ? i.message.split('\n')[0].trim() : NR, outcome: t11 ? i.tr.Outcome : NR,
      state: st, word: stateWord(st),
      who: i.name, writer: i.agent ? writerOfRole(i.agent) : NR,
      occurred_at: i.authorDate, recorded_at: i.committerDate,
      session: sessionOf(i.tr['Agent-Session']),
      // AC12: the milestones a commit feeds, from its own `Milestone:` line, else the `milestones:` line of the spec its
      // `Spec:` trailer names (that spec's header, as the read holds it)
      milestones: commitMilestones(i),
      links: withRun(slug, (pullsOfCommit.get(c.sha) || []).map(pullUrl), runOf(i.tr['Agent-Session'])),
    }));
  }

  // ---- merges: a merged pull request's merge commit, or a commit with two parents
  const mergeShas = new Set([...mergeShaOfPull.keys(), ...[...commitIndex.values()].filter((c) => (c.parents || []).length > 1).map((c) => c.sha)]);
  for (const sha of mergeShas) {
    const c = commitIndex.get(sha);
    const pr = mergeShaOfPull.get(sha);
    const i = c ? cInfo(c) : null;
    let who = NR; let writer = 'GitHub'; let reconstructed = false; let supported = [];
    const mergedBy = i && i.tr['Merged-By'];
    if (mergedBy) {
      who = roleOf(mergedBy); writer = writerOfRole(mergedBy);
    } else if (i && i.agent) {
      // An agent's own merge commit: its author, marked reconstructed, and the agent writes it (AC3).
      // `merged_by` and the author of a merge commit with no trailer are GitHub who fields, never `who`.
      who = i.agent; writer = writerOfRole(i.agent); reconstructed = true; supported = [commitUrl(sha)];
    }
    out.push(make({
      kind: 'merge', sourceId: sha, source: commitUrl(sha),
      title: first(pr && pr.title, i && i.message.split('\n')[0]), outcome: mergeOutcome(slug, i, pr),
      state: 'done', word: 'Merged',
      who, writer, reconstructed, supported_by: supported,
      occurred_at: first(pr && pr.merged_at, i && i.authorDate), recorded_at: first(i && i.committerDate, pr && pr.merged_at),
      milestones: pr && pr.body && !pr.from_merge ? milestonesOf(pr.body) : i ? commitMilestones(i) : NR,
      session: i ? sessionOf(i.tr['Agent-Session']) : NR,
      links: withRun(slug, pr ? [pullUrl(pr.number)] : [], i && runOf(i.tr['Agent-Session'])),
    }));
  }

  // ---- pull requests
  // the first commit that carries each session's trailer and names its agent, found once
  let agents = null;
  const agentsOf = () => agents || (agents = [...commitIndex.values()].map(cInfo).filter((i) => i.agent));
  /**
   * S-036 AC3: the commit a pull request was opened at, whose author opened it: of its commits held (its own, and its
   * branch's), the newest made by that moment; none where every one held is newer. Where its opening is in no record read,
   * its head commit.
   */
  const openedAt = (pr, head) => {
    const at = ms(pr.created_at);
    if (!Number.isFinite(at)) return head;
    const ref = pr.head && pr.head.ref;
    const theirs = [...list(map(p.pull_commits)[pr.number]), ...(ref && !pr.merged_at ? list(map(p.branch_commits)[ref]) : []), ...(head ? [head] : [])];
    const made = (c) => ms(c.commit && c.commit.committer && c.commit.committer.date);
    const later = (c, x) => made(c) > made(x) || (made(c) === made(x) && list(c.parents).some((q) => q && q.sha === x.sha));
    let newest = null;
    for (const c of theirs) if (c && made(c) <= at && (!newest || later(c, newest))) newest = c;
    return newest;
  };
  for (const pr of pulls) {
    const n = pr.number;
    // AC2: one no read gives, known only by the merge commits that name it (pullcommits.js pullsOfMerges)
    const rests = list(pr.from_merge).map(commitUrl);
    const head = byPrefix(pr.head && pr.head.sha) || list(map(p.pull_commits)[n]).slice(-1)[0];
    const opened = openedAt(pr, head);
    let v = viaCommit(opened);
    if (v.who === NR && (opened || !head)) {
      // The body's session link, where a commit of the read carries that session's trailer.
      const link = /claude\.ai\/code\/(session_[A-Za-z0-9]+)/.exec(String(pr.body || ''));
      const named = link && agentsOf().find((i) => String(i.tr['Agent-Session']).startsWith(link[1]));
      if (named) v = { who: named.agent, writer: 'GitHub', reconstructed: true, supported_by: [commitUrl(named.sha)], session: sessionOf(named.tr['Agent-Session']) };
    }
    let st; let word;
    if (pr.merged_at) { st = 'done'; word = 'Merged'; }
    else { st = 'other'; word = first(pr.state, NR); } // open, draft or closed unmerged: outside J2's mapping (AC5), GitHub's own value
    const body = String(pr.body || '').replace(/\r\n?/g, '\n');
    const t11 = /^## Purpose[ \t]*$/m.test(body) && takenBy(slug, pr.created_at);
    // AC12: a merged pull request with no `Milestone:` line feeds the milestones of the spec its merge commit's `Spec:`
    // trailer names (that spec's `milestones:` line, as the read holds it) (Reviewer N6)
    const mc = pr.merged_at && pr.merge_commit_sha ? byPrefix(pr.merge_commit_sha) : null;
    const specOfMerge = mc ? /^(S-\d+)\b/.exec(String(cInfo(mc).tr.Spec || '').trim()) : null;
    const prMilestones = milestonesOf(body) !== NR ? milestonesOf(body) : (specOfMerge && specMilestones(p, specOfMerge[1])) || NR;
    out.push(Object.assign(make({
      kind: 'pull request', sourceId: String(n), source: first(pr.html_url, pullUrl(n)),
      title: first(pr.title, NR), plain_title: t11 ? pr.title : NR, outcome: outcomeOfPull(slug, pr),
      state: st, word,
      who: v.who, writer: 'GitHub', reconstructed: v.reconstructed || rests.length > 0, supported_by: [...rests, ...v.supported_by.filter((x) => !rests.includes(x))], session: v.session,
      // AC2: when it was opened is in no record read, so it stands where its merge is recorded
      occurred_at: pr.created_at, recorded_at: rests.length ? pr.merged_at : pr.created_at,
      milestones: prMilestones,
      links: head ? [commitUrl(head.sha)] : [],
    }), { purpose: t11 ? prPurpose(body) : NR }));
  }

  // ---- branches: the refs the read got, and the heads that pull requests name
  // S-025 AC2: an open branch is drawn at its head commit's time and title (J1's "the record's own subject": a branch's
  // is its head commit's); its name stays in its id and source
  const headline = (c) => { const msg = c && c.commit && typeof c.commit.message === 'string' ? c.commit.message.split('\n')[0].trim() : ''; return msg || null; };
  const branchNames = new Set();
  for (const b of list(p.branches)) {
    if (!b || !b.name) continue;
    branchNames.add(b.name);
    const seen = new Set();
    const cs = [...list(map(p.branch_commits)[b.name]), b.commit].filter((c) => c && !seen.has(c.sha) && seen.add(c.sha))
      .map((c) => cInfo(c)).filter((i) => i.agent);
    const mine = /^build\/([^/]+)\//.exec(b.name);
    const pr = pulls.find((x) => x.head && x.head.ref === b.name);
    const lastAgent = cs.length ? cs[cs.length - 1] : null;
    const role = mine ? mine[1] : (lastAgent ? lastAgent.agent : null);
    const support = cs.filter((i) => !mine || i.agent === mine[1]).map((i) => commitUrl(i.sha));
    const st = pr ? (pr.merged_at ? 'done' : 'other') : 'unknown'; // open, draft or closed unmerged: GitHub's own word, as its pull request shows (AC5)
    out.push(make({
      kind: 'branch', sourceId: b.name, source: `${base}/tree/${b.name}`,
      title: headline(b.commit) || b.name, state: st, word: stateWord(st, st === 'other' ? first(pr && pr.state, NR) : undefined),
      who: role || NR, writer: role ? writerOfRole(role) : 'GitHub',
      reconstructed: Boolean(role), supported_by: role ? (support.length ? support : [`${base}/tree/${b.name}`]) : [],
      recorded_at: first(b.commit && b.commit.commit && b.commit.commit.committer && b.commit.commit.committer.date),
      session: lastAgent ? sessionOf(lastAgent.tr['Agent-Session']) : NR,
      // S-025 AC2: the head commit it is drawn at, beside its pull request
      links: [...(pr ? [pullUrl(pr.number)] : []), ...(headline(b.commit) && typeof b.commit.sha === 'string' ? [commitUrl(b.commit.sha)] : [])],
    }));
  }
  for (const pr of pulls) {
    const ref = pr.head && pr.head.ref;
    if (!ref || branchNames.has(ref) || ref === (pr.base && pr.base.ref)) continue;
    branchNames.add(ref);
    // A branch seen only through its pull request: a step no record states, shown as reconstructed.
    const hs = list(map(p.pull_commits)[pr.number]).map(cInfo).filter((i) => i.agent);
    const mine = /^build\/([^/]+)\//.exec(ref);
    const role = mine ? mine[1] : (hs.length ? hs[hs.length - 1].agent : null);
    const st = pr.merged_at ? 'done' : 'other'; // open, draft or closed unmerged: GitHub's own word, as its pull request shows (AC5)
    out.push(make({
      kind: 'branch', sourceId: ref, source: `${base}/tree/${ref}`,
      title: ref, state: st, word: stateWord(st, st === 'other' ? first(pr && pr.state, NR) : undefined),
      who: role || NR, writer: role ? writerOfRole(role) : 'GitHub',
      reconstructed: true, supported_by: [pullUrl(pr.number), ...list(pr.from_merge).map(commitUrl), ...hs.map((i) => commitUrl(i.sha))],
      recorded_at: list(pr.from_merge).length ? pr.merged_at : pr.created_at,
      session: hs.length ? sessionOf(hs[hs.length - 1].tr['Agent-Session']) : NR,
      links: [pullUrl(pr.number)],
    }));
  }

  // A pipeline step's `session` (a run, a deployment, a commit status) is never given here: the session behind the commit it
  // ran on did not start it, and the session that did is the batch 1 record for T3, which does not exist yet (AC13, AC55).

  // ---- workflow runs: a deploy where the workflow is a deploy workflow, else a check
  const runs = list(p.runs).filter((r) => r && r.id !== undefined);
  const approvalsOf = (runId) => list(map(p.approvals)[String(runId)]);
  const approverOf = (runId) => {
    const a = approvalsOf(runId).find((x) => x && x.state === 'approved' && x.user && x.user.login) || approvalsOf(runId).find((x) => x && x.user && x.user.login);
    return a ? a.user.login : null;
  };
  const deployments = list(p.deployments).filter((d) => d && d.id !== undefined);
  const statusesOf = (id) => list(map(p.deployment_statuses)[String(id)]).slice()
    .sort((a, b) => (ms(b.created_at) - ms(a.created_at)) || (b.id - a.id));
  const runOfDeployment = (d) => {
    for (const s of statusesOf(d.id)) {
      const m = /\/actions\/runs\/(\d+)/.exec(String(first(s.target_url, s.log_url, '')));
      if (m) return m[1];
    }
    return null;
  };
  const runsWithDeployment = new Set(deployments.map(runOfDeployment).filter(Boolean));
  const isDeployRun = (r) => /deploy/i.test(String(r.path || r.name || ''));

  const attemptsOf = new Map();
  for (const r of runs) {
    const k = String(r.id);
    if (!attemptsOf.has(k)) attemptsOf.set(k, []);
    attemptsOf.get(k).push(r);
  }
  const runEventId = (r) => ((r.run_attempt || 1) > 1 ? `${r.id}-${r.run_attempt}` : String(r.id));
  for (const [rid, rs] of attemptsOf) {
    rs.sort((a, b) => (a.run_attempt || 1) - (b.run_attempt || 1));
    rs.forEach((r, idx) => {
      const deploy = isDeployRun(r);
      if (deploy && runsWithDeployment.has(rid)) return; // the deployment is its event
      const attempt = r.run_attempt || 1;
      const baseUrl = first(r.html_url, `${base}/actions/runs/${r.id}`);
      const source = attempt > 1 ? `${baseUrl.replace(/\/attempts\/\d+$/, '')}/attempts/${attempt}` : baseUrl;
      const st = runState(r, { ownerRequired: options.ownerRequired });
      const via = viaCommit(byPrefix(r.head_sha));
      const approver = deploy ? approverOf(r.id) : null;
      out.push(make({
        kind: deploy ? 'deploy' : 'check', sourceId: runEventId(r), source,
        title: first(r.display_title, r.name, ''),
        state: st.state, word: !deploy && st.state === 'running' ? 'Checks running' : st.word,
        who: approver || via.who, writer: 'GitHub',
        reconstructed: approver ? false : via.reconstructed, supported_by: approver ? [] : via.supported_by,
        occurred_at: first(r.run_started_at, r.created_at), recorded_at: first(r.updated_at, r.created_at),
        follows: idx > 0 ? [`${slug}/${deploy ? 'deploy' : 'check'}/${runEventId(rs[idx - 1])}`] : [],
        links: r.head_sha ? [commitUrl(r.head_sha)] : [],
      }));
    });
  }

  // ---- deployments
  for (const d of deployments) {
    const sts = statusesOf(d.id);
    const latest = sts[0];
    const st = deploymentState(latest && latest.state, { ownerRequired: options.ownerRequired });
    const runId = runOfDeployment(d);
    const approver = runId ? approverOf(runId) : null;
    const via = viaCommit(byPrefix(d.sha));
    const target = latest && first(latest.target_url, latest.log_url);
    out.push(make({
      kind: 'deploy', sourceId: `deployment-${d.id}`,
      source: /^https:\/\/github\.com\//.test(target || '') ? target : `${base}/deployments/${encodeURIComponent(d.environment || '')}`,
      title: first(d.description, NR),
      state: st.state, word: st.word,
      who: approver || via.who, writer: 'GitHub',
      reconstructed: approver ? false : via.reconstructed, supported_by: approver ? [] : via.supported_by,
      occurred_at: d.created_at, recorded_at: first(latest && latest.created_at, d.updated_at, d.created_at),
      links: [...(runId ? [`${base}/actions/runs/${runId}`] : []), ...(d.sha ? [commitUrl(d.sha)] : [])],
    }));
  }

  // ---- commit statuses
  const statusSources = []; // [{ runId, source }] for the not-kept rule
  for (const [sha, sts] of Object.entries(map(p.statuses))) {
    for (const s of list(sts)) {
      if (!s || s.id === undefined) continue;
      const st = commitStatusState(s.state);
      const via = viaCommit(byPrefix(sha));
      const source = `${commitUrl(sha)}#status-${s.id}`;
      const m = /\/actions\/runs\/(\d+)/.exec(String(s.target_url || ''));
      if (m) statusSources.push({ runId: m[1], source, at: s.created_at, sha });
      out.push(make({
        kind: 'check', sourceId: `status-${s.id}`, source,
        title: [s.context, s.description].filter(Boolean).join(': '),
        state: st.state, word: st.state === 'running' ? 'Checks running' : st.word,
        who: via.who, writer: 'GitHub', reconstructed: via.reconstructed, supported_by: via.supported_by,
        occurred_at: s.created_at, recorded_at: first(s.updated_at, s.created_at),
        links: s.target_url ? [s.target_url] : [],
      }));
    }
  }

  // ---- objects GitHub no longer gives (AC7): an event only where another record shows it existed
  const have = new Set(runs.map((r) => String(r.id)));
  for (const g of list(p.not_got)) {
    const m = /\/actions\/runs\/(\d+)(?:\/|$)/.exec(String(g && g.key));
    if (!m || have.has(m[1])) continue;
    const named = statusSources.filter((x) => x.runId === m[1]);
    if (!named.length) continue;
    have.add(m[1]);
    const at = named.map((x) => x.at).filter(Boolean).sort((a, b) => ms(a) - ms(b))[0];
    // Who: the commit the status names (J1 'Who acted'), reconstructed; the run itself is gone.
    const via = viaCommit(byPrefix(named[0].sha));
    out.push(make({
      kind: 'check', sourceId: m[1], source: `${base}/actions/runs/${m[1]}`,
      title: NR, state: 'unknown', word: stateWord('unknown'),
      who: via.who, writer: via.who === NR ? NR : 'GitHub', reconstructed: true,
      supported_by: [...named.map((x) => x.source), ...via.supported_by],
      recorded_at: at, kept: 'no longer kept',
      links: named.map((x) => x.source),
    }));
  }

  return out;
}
