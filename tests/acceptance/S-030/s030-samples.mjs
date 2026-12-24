// S-030's sample pull requests: laid over S-027's sample Service-Desk, after its last commit, each a shape J1 and J2 name.
// Check author, from specs/S-030.md (frozen 2026-12-23) before any work exists. Not a test file.
import { SD, OWNER, NOW, HOUR, git, head } from '../S-027/s027-projects.mjs';
import { planDoc, spec as specDoc } from '../S-027/s027-projects.mjs';

const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z/, 'Z');
export const FIRST = Date.parse('2026-12-13T12:00:00Z'); // the hour the pull requests start, after the sample's last commit

// One commit with any number of parents; its files are the first parent's and `files`. Moves `ref` where one is given.
export function commit(dir, { parents, files = {}, message, who = 'builder', at, ref = null, spec = 'S-001' }) {
  const t = Math.floor(at / 1000); const line = `${who} <${who}@agents.invalid> ${t} +0000`; const msg = `${message}${/Agent-Session/.test(message) ? '' : `\n\nOutcome: a sample\nAgent-Session: s030-sample${spec ? `\nSpec: ${spec}` : ''}`}`; const tmp = `refs/s030/${Math.random().toString(36).slice(2)}`;
  let s = `commit ${tmp}\nauthor ${line}\ncommitter ${line}\ndata ${Buffer.byteLength(msg)}\n${msg}\nfrom ${parents[0]}\n${parents.slice(1).map((p) => `merge ${p}\n`).join('')}`;
  for (const [p, text] of Object.entries(files)) s += text === null ? `D ${p}\n` : `M 100644 inline ${p}\ndata ${Buffer.byteLength(text)}\n${text}\n`;
  git(dir, ['fast-import', '--quiet'], `${s}\n`); const sha = git(dir, ['rev-parse', tmp]).trim(); git(dir, ['update-ref', '-d', tmp]);
  if (ref) for (const r of [`refs/heads/${ref}`, `refs/remotes/origin/${ref}`]) git(dir, ['update-ref', r, sha]); return sha;
}
// GitHub's own answer for a project's pull requests in every state, open and closed ones among them (S-027's stand-in
// gives the merged ones alone), laid over the stand-in; and the same for the ready-made list's job.
const nodes = (x) => [...x.pulls, ...x.older].sort((a, b) => b.number - a.number).map((r) => ({ number: r.number, title: r.title, body: r.body, state: r.merged_at ? 'MERGED' : r.state.toUpperCase(), createdAt: r.created_at, mergedAt: r.merged_at, closedAt: r.closed_at, headRefName: r.head.ref, mergeCommit: r.merged_at ? { oid: r.merge_commit_sha, message: r.merge_message, author: { name: OWNER } } : null, changedFiles: (r.files || [1]).length, files: { nodes: (r.files || [{ filename: 'src/sample.txt' }]).slice(0, 2).map((f) => ({ path: f.filename })) }, commits: { nodes: [{ commit: { statusCheckRollup: { state: 'SUCCESS' } } }] } }));
const page = (x) => ({ totalCount: x.pulls.length + x.older.length, pageInfo: { hasNextPage: false, endCursor: null }, nodes: nodes(x) });
export function everyPull(gh) {
  const plain = gh.fetch; gh.fetch = async (u, init = {}) => { const res = await plain(u, init); if (!/\/graphql$/.test(String(u && u.url ? u.url : u)) || !/pullRequests/.test(String(init.body || ''))) return res; const body = await res.json(); const name = Object.keys(gh.p).find((n) => String(init.body).includes(`"${n}"`) || String(init.body).includes(`\\"${n}\\"`)); const q = body.data && body.data.repository; if (q && name) q.pullRequests = page(gh.p[name]); return new Response(JSON.stringify(body), { status: res.status, headers: res.headers }); };
}
export const pullsFor = (gh, repo) => ({ project: `${OWNER}/${repo}`, open: [JSON.stringify(gh.p[repo].pulls)], pages: [JSON.stringify({ data: { repository: { pullRequests: page(gh.p[repo]) } } })] });
const memo = (words, ms) => `# ${words}\n${ms ? `\nMilestone: ${ms}\n` : ''}\nA short sample record.\n`;

// Builds pull requests on a project's sample, at hours after FIRST, and tells GitHub's stand-in.
export function maker(r, gh, repo = SD, first = 0) { // `first`: where its memos' numbers begin
  const at = (h) => FIRST + h * HOUR; const files = new Map(); let k = first; const M = {
    at, main: () => head(r),
    // `n` commits on a branch, one an hour
    work(branch, h, n, { from = head(r), ms = 'M2', who = 'builder', say = branch, spec = 'S-001' } = {}) { const out = []; let tip = from; const held = { ...(files.get(from) || {}) }; for (let i = 0; i < n; i += 1) { k += 1; const f = { [`research/s030-${k}-memo.md`]: memo(`Sample work ${k}`, ms) }; Object.assign(held, f); tip = commit(r.dir, { parents: [tip], files: f, message: `${say}: part ${i + 1}`, who, spec, at: at(h + i), ref: branch }); out.push(tip); files.set(tip, { ...held }); } return out; },
    // `other` merged into `branch`: an inner merge
    into(branch, tip, other, h, message, { ref = branch, who = 'orchestrator' } = {}) { const held = { ...(files.get(tip) || {}), ...(files.get(other) || {}) }; const sha = commit(r.dir, { parents: [tip, other], files: files.get(other) || {}, message, who, at: at(h), ref }); files.set(sha, held); return sha; },
    // a pull request (`bare`: an empty description, and the milestone its merge's message names), open, a draft, closed or merged (by a merge commit, or squashed)
    pull({ number, title, branch, tip, from, to = null, how = 'open', ms = 'M2', spec = 'S-001', bare = null }) {
      const p = gh.stand.pull(repo, { number, title, branch, sha: tip, at: iso(at(from)), state: how === 'open' || how === 'draft' ? 'open' : 'closed', body: bare ? '' : `## What this means for you\nA sample.\n${ms ? `\nMilestone: ${ms}\n` : ''}` }); p.draft = how === 'draft'; if (to !== null) p.updated_at = iso(at(to));
      if (how === 'closed') p.closed_at = iso(at(to));
      let merge = null; if (how === 'merged' || how === 'squashed') { const message = how === 'merged' ? `Merge pull request #${number} from ${OWNER}/${branch}\n\n${title}` : `${title} (#${number})`; const said = bare ? `${message}\n\nMilestone: ${bare}` : message; merge = commit(r.dir, { parents: how === 'merged' ? [head(r), tip] : [head(r)], files: files.get(tip) || {}, message: said, who: OWNER, spec, at: at(to), ref: 'main' }); Object.assign(p, { merged_at: iso(at(to)), closed_at: iso(at(to)), merge_commit_sha: merge, merge_message: said, files: Object.keys(files.get(tip) || {}).map((f) => ({ sha: 'c'.repeat(40), filename: f, status: 'added', additions: 1, deletions: 0 })) }); }
      const g = gh.p[repo]; (p.state === 'open' ? g.pulls : g.older).push(p); if (merge) g.merged.unshift(p); return { number, title, branch, tip, merge, how };
    },
    record(h, f, message, { who = 'orchestrator', spec = 'S-001' } = {}) { return commit(r.dir, { parents: [head(r)], files: f, message, who, spec, at: at(h), ref: 'main' }); },
    // main has moved: GitHub's stand-in shows it, its runs and deployments with it
    done() { const old = gh.p[repo].at; const to = gh.move(repo); for (const x of [...gh.p[repo].runs, ...gh.p[repo].deployments]) for (const f of ['head_sha', 'sha']) if (x[f] === old) x[f] = to; return to; },
  };
  return M;
}
export const review = (n, who = 'reviewer', verdict = 'PASS') => ({ [`reviews/${n}/${who}.md`]: `Reviewer: a fresh session, a sample\nReviewed: pull request #${n}\n\nVerdict: ${verdict}\nOutcome: a sample\n` });

// The branches every check of S-030 looks at. `names` says each pull request's number; `inner`, each inner merge and the
// pull request that brought it to main (null: none is known to).
export function branches({ sd, gh }) {
  const m = maker(sd, gh); const x = { inner: {}, commits: {}, main: [] };
  // the plan names one pull request as a sprint of its own, #710; Launch has a milestone too
  const plan = git(sd.dir, ['show', 'main:docs/projects/P-001.md']); m.record(-6, { 'docs/projects/P-001.md': plan.replace(/^- .*\(M2\) · .*$/m, (l) => `${l} · sprints: PR #710`), 'docs/projects/P-004.md': planDoc('P-004', 'the launch sample', [['The launch sample milestone', 'M5', 'Launch']]), 'specs/S-004.md': specDoc('S-004', 'The launch sample').replace('milestones: M1', 'milestones: M5').replace('workstream: P-001', 'workstream: P-004').replace('design_id: P-001', 'design_id: P-004') }, 'File the launch sample', { spec: null });
  const a = m.work('work/alpha', 0, 3, { say: 'Alpha' }); const b = m.work('work/beta', 1, 2, { say: 'Beta' });
  const A = m.pull({ number: 710, title: 'The first sample branch, with a title longer than its place', branch: 'work/alpha', tip: a[2], from: 3, to: 6, how: 'merged' });
  // an agent's own branch, merged inside Beta; then main merged into Beta; then a second agent's
  const bi = m.work('build/builder/beta-1', 4, 2, { from: b[1], say: 'Beta, an agent' }); const b1 = m.into('work/beta', b[1], bi[1], 7, "Merge branch 'build/builder/beta-1' into work/beta"); const b2 = m.into('work/beta', b1, m.main(), 8, "Merge branch 'main' into work/beta"); const b3 = m.work('work/beta', 9, 1, { from: b2, say: 'Beta' })[0];
  // one whose inner merge is all it has in the Build phase: its lane comes only once main's commits are read
  const k = m.work('work/kappa', 0.5, 1, { say: 'Kappa', spec: null }); const ki = m.work('build/builder/kappa-1', 1.5, 1, { from: k[0], say: 'Kappa, an agent', spec: null, ms: null }); const k1 = m.into('work/kappa', k[0], ki[0], 4.5, "Merge branch 'build/builder/kappa-1' into work/kappa"); const K = m.pull({ number: 721, title: 'Kappa sample branch', branch: 'work/kappa', tip: k1, from: 9.5, to: 10, how: 'merged', ms: 'M5', spec: 'S-004' });
  const B = m.pull({ number: 711, title: 'Beta sample branch', branch: 'work/beta', tip: b3, from: 5, to: 11, how: 'merged' });
  const c = m.work('work/gamma', 13, 2, { say: 'Gamma' }); const C = m.pull({ number: 712, title: 'Gamma sample branch', branch: 'work/gamma', tip: c[1], from: 15, to: 17, how: 'squashed' });
  // one branch brought to main by two pull requests in turn: the first to reach main has the inner merge
  const d = m.work('work/delta', 19, 1, { say: 'Delta' }); const di = m.work('build/builder/delta-1', 20, 1, { from: d[0], say: 'Delta, an agent' }); const d1 = m.into('work/delta', d[0], di[0], 21, "Merge branch 'build/builder/delta-1' into work/delta"); const e = m.work('work/epsilon', 22, 1, { from: d1, say: 'Epsilon' });
  const D = m.pull({ number: 713, title: 'Delta sample branch', branch: 'work/delta', tip: d1, from: 23, to: 25, how: 'merged' }); const E = m.pull({ number: 714, title: 'Epsilon sample branch', branch: 'work/epsilon', tip: e[0], from: 24, to: 27, how: 'merged' });
  // an inner merge no pull request brought: its branch reached main by hand
  const h = m.work('work/by-hand', 29, 1, { say: 'By hand' }); const hi = m.work('build/builder/hand-1', 30, 1, { from: h[0], say: 'By hand, an agent' }); const h1 = m.into('work/by-hand', h[0], hi[0], 31, "Merge branch 'build/builder/hand-1' into work/by-hand"); const hm = m.into('main', m.main(), h1, 32, "Merge branch 'work/by-hand'", { who: OWNER });
  // one whose work is in the Build phase and whose opening and merge are in Launch
  const f = m.work('work/zeta', 34, 2, { say: 'Zeta' }); const F = m.pull({ number: 715, title: 'Zeta sample branch', branch: 'work/zeta', tip: f[1], from: 36, to: 38, how: 'merged', ms: 'M5', spec: 'S-004' });
  const af = m.record(40, review(710), 'File a review'); const both = m.record(41, { 'research/s030-both-memo.md': `# A memo on two pull requests\n\nMilestone: M2\n\nIt weighs #710 and #711.\n` }, 'Weigh #710 against #711'); const none = m.record(42, { 'research/s030-none-memo.md': memo('A memo of no pull request', 'M2') }, 'Add a memo of no pull request');
  m.record(43, review(710, 'critic', 'FAIL'), 'File a review that fails'); // a failed step on a lane, so a dot in a colour of its own
  const g = m.work('work/eta', 44, 2, { say: 'Eta' }); const G = m.pull({ number: 716, title: 'Eta sample branch', branch: 'work/eta', tip: g[1], from: 46, how: 'open' });
  const i = m.work('work/theta', 45, 2, { say: 'Theta' }); const I = m.pull({ number: 717, title: 'Theta sample branch', branch: 'work/theta', tip: i[1], from: 47, how: 'draft' });
  const j = m.work('work/iota', 50, 2, { say: 'Iota' }); const J = m.pull({ number: 718, title: 'Iota sample branch', branch: 'work/iota', tip: j[1], from: 52, to: 54, how: 'closed' });
  // two that belong to no milestone
  const [n1] = m.work('work/lambda', 56, 1, { say: 'Lambda', spec: null, ms: null }); const L = m.pull({ number: 719, title: 'Lambda sample branch', branch: 'work/lambda', tip: n1, from: 57, to: 58, how: 'merged', ms: null, spec: null }); const [n2] = m.work('work/mu', 59, 1, { say: 'Mu', spec: null, ms: null }); const Mu = m.pull({ number: 720, title: 'Mu sample branch', branch: 'work/mu', tip: n2, from: 60, to: 61, how: 'merged', ms: null, spec: null });
  // one with its merge alone in the Build phase: its work and its opening are Launch's, by their spec; its
  // own description is empty, and its merge, squashed so that no commit of it is rolled in, names a milestone of Build
  const o = m.work('work/omicron', 62, 1, { say: 'Omicron', spec: 'S-004', ms: 'M5' }); const O = m.pull({ number: 723, title: 'Omicron sample branch', branch: 'work/omicron', tip: o[0], from: 63, to: 65, how: 'squashed', spec: 'S-004', bare: 'M2' });
  m.done(); x.inner = { [k1]: 721, [b1]: 711, [b2]: 711, [d1]: 713, [h1]: null };
  x.commits = { 710: a, 711: [...b, ...bi, b3], 712: c, 713: [...d, ...di], 714: e, 715: f, 716: g, 717: i, 718: j, 719: [n1], 720: [n2], 721: [...k, ...ki], 723: o }; x.pulls = Object.fromEntries([A, B, C, D, E, F, G, I, J, K, L, Mu, O].map((p) => [p.number, p])); x.main = { both, none, hand: hm }; x.after = { 710: af };
  return x;
}
// AC1's two of GitHub's own marks, both later than all else, so every other number stays: main's head is the merge of a second
// sprint the plan names, #724, and a deployment names it; and a commit status stands on the last commit of #716, still open.
export function deployed({ sd, gh, x }) {
  const m = maker(sd, gh, SD, 500); const plan = git(sd.dir, ['show', 'main:docs/projects/P-001.md']); m.record(65, { 'docs/projects/P-001.md': plan.replace('sprints: PR #710', 'sprints: PR #710, PR #724') }, 'Name a second sprint', { spec: null });
  const p = m.work('work/pi', 66, 1, { say: 'Pi' }); x.pulls[724] = { ...m.pull({ number: 724, title: 'Pi sample branch', branch: 'work/pi', tip: p[0], from: 67, to: 68, how: 'merged' }), sprint: '3.2.2' }; x.commits[724] = p; const to = m.done(); const g = gh.p[SD]; const t = (h) => iso(m.at(h));
  const old = g.deployments[0]; const swap = (o) => JSON.parse(JSON.stringify(o).replaceAll('7001', '7002')); g.deployments.push({ ...swap(old), sha: to, created_at: t(69), updated_at: t(69) }); g.statuses[7002] = [{ ...swap(g.statuses[7001][0]), id: 2, state: 'success', created_at: t(69), updated_at: t(69) }];
  const sha = x.commits[716][1]; const one = { id: 9101, node_id: 'SC_9101', state: 'success', context: 'sample-status', description: 'A sample status', target_url: null, creator: old.creator, created_at: t(70), updated_at: t(70), url: `${old.url.split('/deployments')[0]}/statuses/${sha}` };
  const plain = gh.fetch; gh.fetch = async (u, init = {}) => { const res = await plain(u, init); const k = String(u && u.url ? u.url : u).match(new RegExp(`/${SD}/commits/${sha}/(status|statuses)(\\?|$)`)); if (!k) return res; return new Response(JSON.stringify(k[1] === 'status' ? { state: 'success', sha, total_count: 1, statuses: [one] } : [one]), { status: 200, headers: res.headers }); };
  x.late = { deploy: { id: 7002, of: 724 }, status: { id: 9101, of: 716 } }; return x;
}
export { NOW, planDoc };
