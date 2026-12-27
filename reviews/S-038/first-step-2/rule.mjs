// S-037 AC3, AC5 and J1 as a trial: the new records cut from a whole read, the names the job gives, and the phone's rule.
import { brotliCompressSync, constants as Z } from 'node:zlib';
import { packLedger } from './src/lib/ready.js';
import { pageFileClass } from './src/lib/scheduler.js';
import { planMilestones, planSprints } from './src/lib/eventnumbers.js';
import { changesOf } from './rl.mjs';
import { formOf, stepsOf, sameOf, timeOf, isRecord, ms } from './lib.mjs';

export const CAP = 1_500_000;
export const DAY = 864e5;
export const LEDGER = 'docs/LEDGER.md';
export const parentsOf = (c) => (c.parents || []).map((p) => p.sha);
export const when = (c) => ms(c.commit.committer.date);
export const uniq = (a) => [...new Set(a)];
export const specsOf = (msg) => uniq([...String(msg || '').matchAll(/^\uFEFF?Spec:[ \t]*(S-\d+)\b/gm)].map((m) => m[1]));
export const specPaths = (tree, id) => [...tree.keys()].filter((p) => p === `specs/${id}.md` || p.startsWith(`specs/${id}-`));

const PROJECT = 'docs/PROJECT.md';
/** A plan is a finished project's when each milestone of its own in section 3 is marked reached (J1: "the plans of projects still open" stay). */
const ownLines = (t) => { const x = String(t); const a = x.indexOf('## 3.'); if (a < 0) return []; const b = x.indexOf('## 4.', a + 1); return x.slice(a, b < 0 ? undefined : b).match(/^- .*?\(M[0-9A-Z]+\) · .*$/gm) || []; };
export const finishedPlan = (t) => { const l = ownLines(t); return l.length > 0 && l.every((x) => / · reached:/.test(x)); };
/** The last day a frozen spec's own line 3 gives, or ''. */
export const frozenDay = (t) => { const l3 = String(t || '').replace(/^\uFEFF/, '').split(/\r?\n/, 3)[2] || ''; return /^status:\s*frozen\b/.test(l3) ? (/\bfrozen_at:\s*(\d{4}-\d{2}-\d{2})(?=\s|$)/.exec(l3) || [])[1] || '' : ''; };

/** main's commits that reached it since `cut` (by the day of the first-parent commit that brought each), and the line's commit just before. */
export function reachedSince(base, cut) {
  const by = new Map(base.commits.map((c) => [c.sha, c]));
  const line = [];
  for (let c = by.get(base.main); c && when(c) >= cut; c = by.get(parentsOf(c)[0])) line.push(c);
  const last = line[line.length - 1];
  const before = last ? by.get(parentsOf(last)[0]) || null : by.get(base.main);
  const old = new Set();
  for (const st = before ? [before.sha] : []; st.length;) { const s = st.pop(); if (old.has(s) || !by.has(s)) continue; old.add(s); st.push(...parentsOf(by.get(s))); }
  const got = new Set();
  for (const st = last ? [base.main] : []; st.length;) { const s = st.pop(); if (old.has(s) || got.has(s) || !by.has(s)) continue; got.add(s); st.push(...parentsOf(by.get(s))); }
  return { shas: got, before };
}

/** The record files a commit itself changed: against its parent, or for a merge those unlike every parent. */
function pathsOf(R, changes, sha) {
  const ds = changes.get(sha) || [];
  if (!ds.length) return [];
  return [...ds[0].paths].filter((p) => ds.every((d) => d.paths.has(p)));
}

/** J1's new records of `days` days, from the whole read at the list's commit. */
export function cutRecords(R, w0, days, at = null) {
  const cut = at || Math.floor(w0.t / DAY) * DAY - days * DAY;
  const { shas, before } = reachedSince(w0.base, cut);
  const changes = changesOf(R.git, w0.commit, { has: isRecord });
  const touched = new Set([...shas].flatMap((s) => pathsOf(R, changes, s)));
  const win = w0.base.commits.filter((c) => shas.has(c.sha));
  const named = new Set(win.flatMap((c) => specsOf(c.commit.message)));
  const month = new Date(cut).toISOString().slice(0, 7);
  const files = {};
  const group = {};
  const put = (g, p, x) => { files[p] = x; (group[g] = group[g] || {})[p] = x; };
  for (const [p, x] of Object.entries(w0.base.files)) {
    if (p === LEDGER) continue;
    if (/^dispatch-log\//.test(p)) { if (p.slice(13, 20) >= month) put('dispatch', p, x); continue; }
    if (/^specs\//.test(p)) { if ((touched.has(p) || named.has((/S-\d+/.exec(p) || [])[0])) && Buffer.byteLength(x) <= 800_000) put('specs', p, x); continue; }
    if (/^docs\/(projects\/|PROJECT)/.test(p)) { if (touched.has(p) || !finishedPlan(x)) put('plans', p, x); continue; }
    if (touched.has(p)) put(/^reviews\//.test(p) ? 'reviews' : 'other', p, x);
  }
  const kept = win.map((c) => ({ ...c, ...(c.adds ? { adds: c.adds.filter((p) => p in files) } : {}), ...(c.changes ? { changes: c.changes.filter((p) => p in files) } : {}) }));
  const pulls = w0.pulls.filter((p) => p.state === 'OPEN' || [ms(p.createdAt), ms(p.mergedAt), p.closedAt].some((t) => t >= cut));
  // what the job says of the records it leaves out, so that the phone knows it without them
  const out = Object.fromEntries(Object.entries(w0.base.files).filter(([p]) => p !== LEDGER && !(p in files)));
  const plansOut = Object.fromEntries(Object.entries(out).filter(([p]) => /^docs\/projects\//.test(p)));
  const said = {
    plans: Object.keys(plansOut), codes: [...planMilestones(plansOut).keys()].sort(), sprints: uniq(planSprints(plansOut).map((s) => Number(s.pull))), // finished projects' plans
    told: uniq(Object.entries(out).filter(([p]) => /^reviews\/\d+\/reviewer\.md$/.test(p)).flatMap(([, x]) => x.match(/\bS-\d{3}\b/g) || [])).sort(), // the specs older verdict files name anywhere, so every spec whose rounds they tell
    frozen: Object.entries(out).filter(([p]) => /^specs\//.test(p)).map(([, x]) => frozenDay(x)).sort().pop() || '', // the last day an older spec was frozen on
    whole: Object.keys(files).filter((p) => /^specs\//.test(p) && w0.specHistory[p] && w0.specHistory[p].every((s) => shas.has(s))).sort(), // the specs here whose every change is here
  };
  return { cut, days, before, commits: kept, files, group, pulls, branches: w0.base.branches, named, said };
}

export function packedSize(N, names, q = 11) {
  const s = JSON.stringify({ cut: N.cut, said: N.said, commits: N.commits, files: Object.keys(N.files), texts: N.group, branches: N.branches, pulls: N.pulls.map(({ body, ...p }) => p), names });
  return brotliCompressSync(s, { params: { [Z.BROTLI_PARAM_QUALITY]: q, [Z.BROTLI_PARAM_LGWIN]: 24, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } }).length;
}
export function wholeSize(w0, q = 9) {
  const led = packLedger(Object.fromEntries(Object.entries(w0.base.files_at).map(([c, f]) => [c, { sha: c, text: f[LEDGER] }])));
  const files = { ...w0.base.files }; delete files[LEDGER];
  const s = JSON.stringify({ commits: w0.base.commits, files, branches: w0.base.branches, led, pulls: w0.pulls.map(({ body, ...p }) => p) });
  return brotliCompressSync(s, { params: { [Z.BROTLI_PARAM_QUALITY]: q, [Z.BROTLI_PARAM_LGWIN]: 24, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } }).length;
}

/** The form the phone builds from: records here, with where they begin, and which of main's folders exist (its tree says so). */
export function baseOf(R, main, commits, before, files, branches, tree) {
  const stub = before ? [{ sha: before.sha, parents: [], commit: { message: '', author: { name: '', date: before.commit.committer.date }, committer: { date: before.commit.committer.date } } }] : [];
  const f = { ...files };
  for (const d of ['decisions/', 'dispatch-log/', 'queue/']) if (!Object.keys(f).some((p) => p.startsWith(d)) && [...tree.keys()].some((p) => p.startsWith(d) && isRecord(p))) f[`${d}0`] = '';
  return { project: R.repo, main, commits: [...commits, ...stub], branches, branch_commits: Object.fromEntries(branches.map((b) => [b.name, [b.commit]])), pulls: [], pull_commits: {}, files: f, files_at: {}, runs: [] };
}

/** AC5: what the new records alone build at the list's own commit, and the names of the steps that agree with the list. */
export function jobNames(R, w0, N, list) {
  const form = formOf(R, { base: baseOf(R, w0.commit, N.commits, N.before, N.files, N.branches, w0.tree), tree: w0.tree, pulls: N.pulls, sessions: w0.sessions, commit: w0.commit });
  const built = stepsOf(form, w0.t);
  const names = new Set(); const off = {}; const extra = new Set();
  let newest = 0;
  for (const [id, e] of list) {
    if (timeOf(e) < N.cut) continue;
    newest += 1;
    const x = built.get(id);
    if (x && sameOf(x, w0.commit) === sameOf(e, w0.commit)) names.add(id);
    else { const k = `${e.kind}: ${x ? Object.keys(e).filter((z) => z !== 'number' && JSON.stringify(x[z]) !== JSON.stringify(e[z])).join('+') : 'missing'}`; off[k] = (off[k] || 0) + 1; }
  }
  for (const id of built.keys()) if (!list.has(id)) extra.add(id);
  return { names, off, extra, newest };
}

/** What is newer than the list, and what the phone builds with it: { form steps, D }. */
export function phoneBuild(R, w0, w1, N) {
  const old = new Set(w0.base.commits.map((c) => c.sha));
  const newer = w1.base.commits.filter((c) => !old.has(c.sha));
  const newShas = new Set(newer.map((c) => c.sha));
  const winShas = new Set(N.commits.map((c) => c.sha));
  // the records main's tree shows to have changed: added, changed, gone
  const diff = new Map();
  for (const [p, e] of w1.tree) if (isRecord(p)) { const o = w0.tree.get(p); if (!o) diff.set(p, 'A'); else if (o.sha !== e.sha) diff.set(p, 'M'); }
  for (const p of w0.tree.keys()) if (isRecord(p) && !w1.tree.has(p)) diff.set(p, 'D');
  // the reader's own order of files, main's tree's; the texts of those changed are read from GitHub, one request each
  const files = {};
  const here0 = (p) => p in N.files && !diff.has(p);
  for (const p of [...w1.tree.keys()].filter((x) => isRecord(x) && x !== LEDGER && (here0(x) || diff.has(x)))) { const t = here0(p) ? N.files[p] : w1.base.files[p]; if (typeof t === 'string') files[p] = t; }
  // asked of GitHub, one request each: the history of each record added, and of each spec added or changed
  const asked = { texts: 0, histories: 0, branches: Math.ceil(w1.heads.length / 100), sessions: Object.keys(w1.sessions).filter((p) => w0.sessions[p] !== w1.sessions[p]).length };
  const adds1 = new Map(); { const by1 = new Map(); for (const c of w1.base.commits) for (const p of c.adds || []) by1.set(p, c.sha); for (const [p, s] of diff) { if (s !== 'D') asked.texts += 1; if (s === 'A' && by1.has(p)) adds1.set(p, by1.get(p)); if (s === 'A' || (s === 'M' && pageFileClass(p) === 1)) asked.histories += 1; } }
  const history1 = new Map([...diff].filter(([p, s]) => s !== 'D' && pageFileClass(p) === 1).map(([p]) => [p, w1.specHistory[p] || null]));
  const adds0 = new Map(); for (const c of N.commits) for (const p of c.adds || []) adds0.set(p, c.sha);
  const by = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  const addsOf = new Map(); const changesFor = new Map();
  for (const p of Object.keys(files)) { const a = diff.get(p) === 'A' ? adds1.get(p) : adds0.get(p); if (a) by(addsOf, a, p); }
  for (const c of N.commits) for (const p of c.changes || []) if (p in files && !diff.has(p)) by(changesFor, c.sha, p);
  for (const [p, h] of history1) for (const s of h || []) by(changesFor, s, p);
  const here = (s) => winShas.has(s) || newShas.has(s);
  // the commits here, put in the order GitHub's own list gives them: from main's head, the latest next
  const at = new Map([...N.commits, ...newer].map((c) => [c.sha, c]));
  const commits = [];
  { const seen = new Set([w1.commit]); const q = at.has(w1.commit) ? [w1.commit] : []; while (q.length) { let k = 0; for (let i = 1; i < q.length; i += 1) if (when(at.get(q[i])) > when(at.get(q[k]))) k = i; const [x] = q.splice(k, 1); commits.push(at.get(x)); for (const p of parentsOf(at.get(x))) if (at.has(p) && !seen.has(p)) { seen.add(p); q.push(p); } } }
  if (commits.length !== at.size) throw new Error(`the phone's list of commits holds ${commits.length} of ${at.size}`);
  for (let i = 0; i < commits.length; i += 1) { const { adds, changes, ...c } = commits[i]; commits[i] = { ...c, ...(addsOf.has(c.sha) ? { adds: addsOf.get(c.sha) } : {}), ...(changesFor.has(c.sha) ? { changes: changesFor.get(c.sha) } : {}) }; }
  // GitHub's list of branches gives each name with its head commit. One whose head is here is main's; else it is open if the new records hold it so, or if its head is newer than the list
  const open = new Set(N.branches.map((b) => b.commit.sha));
  const headCommit = new Map(w1.base.branches.map((b) => [b.name, b])); // that same list, but for heads main holds
  const branches = w1.heads.map(([n]) => headCommit.get(n)).filter((b) => b && !here(b.commit.sha) && (open.has(b.commit.sha) || when(b.commit) > w0.t));
  const unsure = w1.heads.filter(([n, x]) => !here(x) && !branches.some((b) => b.name === n)).map(([n]) => n);
  const was = new Map(w0.pulls.map((p) => [p.number, JSON.stringify([p.title, p.state, p.words, p.head, p.headSha || null])]));
  const changedPulls = w1.pulls.filter((p) => was.get(p.number) !== JSON.stringify([p.title, p.state, p.words, p.head, p.headSha || null]));
  const inN = new Set(N.pulls.map((p) => p.number));
  const pulls = w1.pulls.filter((p) => inN.has(p.number) || changedPulls.includes(p));
  const form = formOf(R, { base: baseOf(R, w1.commit, commits, N.before, files, branches, w1.tree), tree: w1.tree, pulls, sessions: w1.sessions, commit: w1.commit });
  const steps = stepsOf(form, w1.t, null, true);
  const byS = new Map(commits.map((c) => [c.sha, c]));
  const reach = (from, stop = new Set()) => { const got = new Set(); for (const st = [...from]; st.length;) { const x = st.pop(); if (got.has(x) || stop.has(x) || !byS.has(x)) continue; got.add(x); st.push(...parentsOf(byS.get(x))); } return got; };
  const seenMerges = new Map();
  const brought = (sha) => { if (!seenMerges.has(sha)) seenMerges.set(sha, broughtBy(sha)); return seenMerges.get(sha); };
  const broughtBy = (sha) => { const [a, ...o] = parentsOf(byS.get(sha)); return [...reach(o, reach([a])), sha].map((x) => byS.get(x)); };
  return { form, adds0, adds1, history1, asked, order: commits.map((c) => c.sha), brought, steps, newer, newShas, diff, files, commits: new Map(commits.map((c) => [c.sha, c])), branches, unsure, changedPulls, pulls: new Map(pulls.map((p) => [p.number, p])), inN };
}

/** Every step confirmed held against the whole reading; and how many of the newest steps are. */
export function judge({ w0, w1, N, list, P, C, F }) {
  const wrong = [];
  for (const id of C.ok) { const f = F.get(id); const x = P.steps.get(id); if (!f) wrong.push({ id, why: 'the whole reading has no such step' }); else if (sameOf(f, w1.commit) !== sameOf(x, w1.commit)) wrong.push({ id, why: Object.keys(f).filter((k) => k !== 'number' && JSON.stringify(f[k]) !== JSON.stringify(x[k])).join('+') }); }
  // the newest two weeks' steps: the list's own, and the newer ones the whole reading adds
  const twoWeeks = Math.floor(w0.t / DAY) * DAY - 14 * DAY;
  const count = (from) => { let n = 0; let ok = 0; let ln = 0; let lok = 0; for (const [id, e] of list) if (timeOf(e) >= from) { n += 1; ln += 1; if (C.ok.has(id)) { ok += 1; lok += 1; } } for (const [id, e] of F) if (!list.has(id) && timeOf(e) >= from) { n += 1; if (C.ok.has(id)) ok += 1; } return { n, ok, ln, lok }; };
  return { wrong, two: count(twoWeeks), here: count(N.cut) };
}
