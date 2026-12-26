// S-037 AC3, AC5 and J1 as a trial: the new records cut from a whole read, the names the job gives, and the phone's rule.
import { brotliCompressSync, constants as Z } from 'node:zlib';
import { packLedger, eventsAt } from '../s37proof/src/lib/ready.js';
import { pageFileClass } from '../s37proof/src/lib/scheduler.js';
import { cardEventKind } from '../s37proof/src/lib/recordevents.js';
import { planMilestones, planSprints } from '../s37proof/src/lib/eventnumbers.js';
import { changesOf } from './rl.mjs';
import { formOf, stepsOf, sameOf, timeOf, isRecord, SESSION, ms } from './lib.mjs';

export const CAP = 1_500_000;
const DAY = 864e5;
const LEDGER = 'docs/LEDGER.md';
const parentsOf = (c) => (c.parents || []).map((p) => p.sha);
const when = (c) => ms(c.commit.committer.date);
const uniq = (a) => [...new Set(a)];
const specsOf = (msg) => uniq([...String(msg || '').matchAll(/^\uFEFF?Spec:[ \t]*(S-\d+)\b/gm)].map((m) => m[1]));
const specPaths = (tree, id) => [...tree.keys()].filter((p) => p === `specs/${id}.md` || p.startsWith(`specs/${id}-`));

const PROJECT = 'docs/PROJECT.md';
/** A plan is a finished project's when each milestone of its own in section 3 is marked reached (J1: "the plans of projects still open" stay). */
const ownLines = (t) => { const x = String(t); const a = x.indexOf('## 3.'); if (a < 0) return []; const b = x.indexOf('## 4.', a + 1); return x.slice(a, b < 0 ? undefined : b).match(/^- .*?\(M[0-9A-Z]+\) · .*$/gm) || []; };
export const finishedPlan = (t) => { const l = ownLines(t); return l.length > 0 && l.every((x) => / · reached:/.test(x)); };
/** The last day a frozen spec's own line 3 gives, or ''. */
const frozenDay = (t) => { const l3 = String(t || '').replace(/^\uFEFF/, '').split(/\r?\n/, 3)[2] || ''; return /^status:\s*frozen\b/.test(l3) ? (/\bfrozen_at:\s*(\d{4}-\d{2}-\d{2})(?=\s|$)/.exec(l3) || [])[1] || '' : ''; };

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
function baseOf(R, main, commits, before, files, branches, tree) {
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
  const steps = stepsOf(form, w1.t);
  const byS = new Map(commits.map((c) => [c.sha, c]));
  const reach = (from, stop = new Set()) => { const got = new Set(); for (const st = [...from]; st.length;) { const x = st.pop(); if (got.has(x) || stop.has(x) || !byS.has(x)) continue; got.add(x); st.push(...parentsOf(byS.get(x))); } return got; };
  const seenMerges = new Map();
  const brought = (sha) => { if (!seenMerges.has(sha)) seenMerges.set(sha, broughtBy(sha)); return seenMerges.get(sha); };
  const broughtBy = (sha) => { const [a, ...o] = parentsOf(byS.get(sha)); return [...reach(o, reach([a])), sha].map((x) => byS.get(x)); };
  return { adds1, history1, asked, order: commits.map((c) => c.sha), brought, steps, newer, newShas, diff, files, commits: new Map(commits.map((c) => [c.sha, c])), branches, unsure, changedPulls, pulls: new Map(pulls.map((p) => [p.number, p])), inN };
}

const headings = (t) => String(t || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n').filter((l) => /^#{1,6}\s/.test(l)).join('\n');
/** The specs a path names: S-037, and s037 in a round's file name. */
const pathSpecs = (p) => uniq([...(p.match(/S-\d+/g) || []), ...[...p.matchAll(/(?:^|[-_/])s(\d{3})(?!\d)/g)].map((m) => `S-${m[1]}`)]);
const specIds = (t) => uniq(String(t || '').match(/\bS-\d{3}\b/g) || []);
const srcPath = (s) => (typeof s !== 'string' || s.startsWith('https://') ? null : s.slice(0, s.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, ''));

/** The record a step's id names, where it names one. */
const idPath = (e) => { const p = e.id.split('/').slice(2).join('/').slice(e.kind.length + 1).replace(/@[0-9a-f]{40}.*$/, '').replace(/#.*$/, '').replace(/:\d+$/, ''); return isRecord(p) ? p : null; };
const recordsOf = (e) => uniq([srcPath(e.source), idPath(e)].filter(Boolean));

/**
 * AC3's rule as RULE-3.md writes it: which steps lose their grey. `bare` true: no guard at all, a control that must fail.
 */
export function confirm(R, { w0, w1, N, job, list, turns, P, bare = false }) {
  const L = new Map(eventsAt([...list.values()], turns, w1.t).map((e) => [e.id, e]));
  const pre = `${R.repo}/`;
  const treeHas = (p) => w1.tree.has(p) || w0.tree.has(p);
  // a record over 800 KB, new or changed, counts as an old one: it greys what is tied to it, and nothing that follows it is confirmed
  const big = (p) => [w0.base.files[p], w1.base.files[p]].some((t) => typeof t === 'string' && t.length > 200_000 && Buffer.byteLength(t) > 800_000);
  const bigNew = new Set([...P.diff.keys()].filter((p) => p !== LEDGER && big(p)));
  const hereRec = (p) => (p in N.files || P.diff.get(p) === 'A') && !bigNew.has(p);
  const absent = (p) => isRecord(p) && p !== LEDGER && treeHas(p) && !hereRec(p);
  const allPaths = uniq([...w0.tree.keys(), ...w1.tree.keys()]).filter((p) => isRecord(p) && p !== LEDGER);
  const absentPaths = allPaths.filter(absent);
  const absentSpec = (id) => specPaths(w1.tree, id).concat(specPaths(w0.tree, id)).filter(absent);
  const specHere = (id) => !absentSpec(id).length;
  const commitHere = (s) => P.commits.has(s) || P.branches.some((b) => b.commit.sha === s);
  const before = new Map(w0.pulls.map((p) => [p.number, p]));
  const listShas = new Map(); for (const id of L.keys()) { const m = /\/(?:commit|merge)\/([0-9a-f]{40})$/.exec(id); if (m) listShas.set(m[1], id); }
  const shaIndex = [...listShas.keys()].sort();
  const findSha = (s) => { if (s.length === 40) return listShas.has(s) ? s : null; let lo = 0; let hi = shaIndex.length; while (lo < hi) { const m = (lo + hi) >> 1; if (shaIndex[m] < s) lo = m + 1; else hi = m; } return shaIndex[lo] && shaIndex[lo].startsWith(s) ? shaIndex[lo] : null; };
  const bySource = new Map(); for (const e of L.values()) { const p = srcPath(e.source); if (p) { if (!bySource.has(p)) bySource.set(p, []); bySource.get(p).push(e); } }
  const addsHere = new Map(); for (const c of P.commits.values()) for (const p of c.adds || []) addsHere.set(p, c.sha);
  const sidsOf = (msg) => uniq([...String(msg || '').matchAll(/^Agent-Session:[ \t]*(\S+)/gm)].map((m) => m[1].split('/')[0]).filter((id) => id && !/^gha-/.test(id)));

  // sessions count like records: one is not all here when the list ties a commit or a record that isn't here to it
  const oldSessions = new Set();
  for (const [sha, id] of listShas) { const x = L.get(id); if (x.session && x.session.id && !commitHere(sha)) oldSessions.add(x.session.id); }
  for (const [p, es] of bySource) if (absent(p)) for (const e of es) if (e.session && e.session.id) oldSessions.add(e.session.id);
  const sessionsOld = (s) => (s ? [...oldSessions].filter((x) => x.startsWith(s)) : []);
  const oldLogs = absentPaths.some((p) => /^dispatch-log\//.test(p));
  const strayBranch = w1.heads.some(([, sha]) => !commitHere(sha) && !listShas.has(sha)); // a branch new since the list at a commit that is not here: whose it is cannot be told

  // ---- A. what is newer that touches or names something not here
  const refs = []; let all = null;
  for (const [p, s] of P.diff) {
    if (p === LEDGER) continue; // its own steps are never confirmed early
    if (p === PROJECT && s === 'M') continue; // the reader opens it for no step
    // a plan new or changed that names a milestone or a sprint a finished project's plan names too: which of the two counts cannot be told
    if (/^docs\/projects\//.test(p) && N.said.plans.length && P.files[p] != null && ([...planMilestones({ [p]: P.files[p] }).keys()].some((c) => N.said.codes.includes(c)) || planSprints({ [p]: P.files[p] }).some((x) => N.said.sprints.includes(Number(x.pull))))) all = "a plan names a milestone or sprint of a finished project's, which is not here";
    if (pageFileClass(p) === 1 && s !== 'M') for (const x of pathSpecs(p)) for (const q of absentSpec(x)) refs.push({ why: 'a spec file came or went beside an older one of its number', path: q });
    if (bigNew.has(p)) refs.push({ why: 'a record over 800 KB is new or changed', path: p });
    if (s !== 'A' && !bigNew.has(p) && absent(p)) refs.push({ why: s === 'D' ? 'deletes a record' : 'changes a record', path: p });
    if (s === 'A') {
      const dir = /^(reviews\/[^/]+)\//.exec(p);
      if (dir) for (const q of absentPaths) if (q.startsWith(`${dir[1]}/`)) refs.push({ why: 'adds beside older files', path: q });
      for (const q of counterparts(p)) if (absent(q)) refs.push({ why: 'its other half is old', path: q });
      for (const q of absentPaths) if (w1.tree.has(q) && w1.tree.get(q).sha === w1.tree.get(p).sha) refs.push({ why: 'an older file holds the same words', path: q });
      if (/^reviews\/[PQ]-\d{3}\/_(design|build|launch)-gate-/.test(p)) for (const q of absentPaths) if (/^decisions\/questions\/.*-graduation\.md$/.test(q)) refs.push({ why: 'an older ruling may name its case', path: q });
      const a = (P.adds1 || new Map()).get(p); if (a && !commitHere(a) && listShas.has(a)) refs.push({ why: 'its adding commit is old', sha: a });
    }
  }
  const nameSession = (id, why) => { for (const x of sessionsOld(id)) refs.push({ why, session: x }); };
  for (const p of P.changedPulls) {
    if (before.has(p.number) && !P.inN.has(p.number)) refs.push({ why: 'an old pull request changed', pull: p.number });
    if (p.words && p.words.session) nameSession(p.words.session, 'a pull request names an old session');
    if (p.headSha && !commitHere(p.headSha) && listShas.has(p.headSha)) refs.push({ why: 'a pull request stands at an old commit', sha: p.headSha });
  }
  for (const c of [...P.newer, ...P.branches.map((b) => b.commit).filter((c) => when(c) > w0.t && !listShas.has(c.sha))]) {
    const msg = c.commit.message;
    // the list holds an old commit's session and pull request but never its Spec: line, so what the revert bears on cannot be told: all stay grey
    for (const m of msg.matchAll(/This reverts commit ([0-9a-f]{7,40})/g)) if (![...P.commits.keys(), ...P.branches.map((b) => b.commit.sha)].some((x) => x.startsWith(m[1]))) all = `reverts a commit that is not here: ${m[1].slice(0, 8)}`;
    for (const s of specsOf(msg)) for (const p of absentSpec(s)) refs.push({ why: "a commit's Spec: names a spec", path: p });
    for (const sid of sidsOf(msg)) nameSession(sid, 'a commit names an old session');
  }
  for (const [p, t] of Object.entries(w1.sessions)) if (w0.sessions[p] !== t) for (const m of t.matchAll(/"session"\s*:\s*"([^"]+)"/g)) nameSession(m[1], 'session lines name an old session');
  for (const p of P.diff.keys()) if (/^docs\/handoff\//.test(p) && P.files[p]) { const m = /Written by the Chief of Staff \((session_[A-Za-z0-9]+)\)/.exec(P.files[p]); if (m) nameSession(m[1], 'a handover names an old session'); }

  /** The records whose names, or whose own fields, say they belong with `p`. */
  function counterparts(p) {
    const out = [];
    const text = P.files[p] || '';
    let m = /^decisions\/([PQ]-\d{3})\/([a-z-]+?)-(\d+)\.md$/.exec(p); if (m) out.push(`queue/${m[1]}-${m[2]}-${m[3]}.md`);
    m = /^queue\/([PQ]-\d{3})-([a-z-]+?)-(\d+)\.md$/.exec(p); if (m) out.push(`decisions/${m[1]}/${m[2]}-${m[3]}.md`);
    if (m) { const x = /^item:\s*(\S+)\s+kind:\s*\S+\s+gate:\s*(\S+)\s+card:\s*(\d+)/m.exec(text); if (x) out.push(`decisions/${x[1]}/${x[2]}-${x[3]}.md`); }
    m = /^decisions\/questions\/(.+?)-critic(?:-\d+)?\.md$/.exec(p); if (m) out.push(`decisions/questions/${m[1]}.md`, `queue/${m[1]}.md`);
    m = /^decisions\/questions\/([^/]+)\.md$/.exec(p); if (m) { out.push(`queue/${m[1]}.md`, `reviews/${m[1]}/critic.md`); for (const q of absentPaths) if (q.startsWith(`decisions/questions/${m[1]}-critic`)) out.push(q); }
    m = /^reviews\/([^/]+)\//.exec(p);
    if (m) { out.push(`decisions/questions/${m[1]}.md`, `queue/${m[1]}.md`); for (const q of absentPaths) if (q === `experiments/${m[1]}.md` || q.startsWith(`experiments/${m[1]}-`)) out.push(q); }
    m = /^reviews\/([PQ]-\d{3})\/_(design|build|launch)-gate-/.exec(p);
    if (m) for (const q of absentPaths) if (q.startsWith(`queue/${m[1]}-${{ design: 'dor', build: 'criteria', launch: 'launch' }[m[2]]}-`)) out.push(q);
    return out;
  }

  // ---- B. the steps those could bear on: same spec, pull request, session, branch, question or piece of work, and those folded
  const keysOfRef = (r) => {
    const k = new Set();
    const from = (e) => { if (e.session && e.session.id) k.add(`session ${e.session.id}`); if (/^[PQ]-\d{3}$/.test(e.piece)) k.add(`piece ${e.piece}`); };
    if (r.session) k.add(`session ${r.session}`);
    else if (r.path) {
      for (const x of [...pathSpecs(r.path), ...specIds(headings(P.files[r.path]))]) k.add(`spec ${x}`);
      let m = /^reviews\/(\d+)\//.exec(r.path); if (m) { k.add(`pull ${m[1]}`); const p = before.get(Number(m[1])); if (p && p.head) k.add(`branch ${p.head}`); }
      m = /^(?:decisions\/questions|queue)\/([^/]+?)(?:-critic(?:-\d+)?)?\.md$/.exec(r.path) || /^reviews\/(?!\d+\/|S-\d)([^/]+)\//.exec(r.path); if (m) k.add(`question ${m[1]}`);
      m = /(?:^|[/_-])([PQ]-\d{3})(?=[-_./]|$)/.exec(r.path); if (m) { k.add(`piece ${m[1]}`); if (m[1][0] === 'Q') k.add(`question ${m[1]}`); }
      m = /^dispatch-log\//.test(r.path); if (m) k.clear();
      else for (const e of bySource.get(r.path) || []) from(e);
    } else if (r.pull != null) {
      k.add(`pull ${r.pull}`); const p = before.get(r.pull); if (p && p.head) k.add(`branch ${p.head}`);
      const e = L.get(`${pre}pull request/${r.pull}`); if (e) from(e);
    } else if (r.sha) {
      k.add(`commit ${r.sha}`); const e = L.get(listShas.get(r.sha)); if (e) { from(e); for (const l of e.links) { const m = /\/pull\/(\d+)$/.exec(l); if (m) k.add(`pull ${m[1]}`); } }
    }
    return k;
  };
  const headed = new Map(); const headIds = (p) => { if (!headed.has(p)) headed.set(p, specIds(headings(P.files[p]))); return headed.get(p); };
  const greyKeys = new Map();
  for (const r of refs) {
    const k = keysOfRef(r);
    if (!k.size) { all = all || `${r.why}: ${r.path || r.sha}`; continue; }
    for (const x of k) if (!greyKeys.has(x)) greyKeys.set(x, r.why);
  }
  if (P.changedPulls.length > 100) all = 'more pull requests changed than one page holds';
  const keysOfStep = (e) => {
    const k = new Set(); const commits = new Set(); const pullsOf = new Set();
    for (const x of (e.id.slice(pre.length).match(/S-\d+/g) || [])) if (e.kind !== 'branch' && e.kind !== 'commit') k.add(`spec ${x}`);
    for (const p of uniq([...recordsOf(e), ...(e.links || []).map(srcPath).filter(Boolean)])) {
      for (const x of pathSpecs(p)) k.add(`spec ${x}`);
      if (P.files[p] && !/^specs\//.test(p)) for (const x of headIds(p)) k.add(`spec ${x}`);
      const q = /(?:decisions\/questions|queue|reviews)\/([^/]+?)(?:-critic(?:-\d+)?)?(?:\.md|\/)/.exec(p); if (q) k.add(`question ${q[1]}`);
      const n = /^reviews\/(\d+)\//.exec(p); if (n) pullsOf.add(Number(n[1]));
    }
    for (const l of [e.source, ...(e.links || []), ...(e.supported_by || [])]) { const m = /\/pull\/(\d+)/.exec(l); if (m) pullsOf.add(Number(m[1])); const c = /\/commit\/([0-9a-f]{40})/.exec(l); if (c) commits.add(c[1]); }
    if (e.kind === 'pull request') pullsOf.add(Number(e.id.slice(`${pre}pull request/`.length)));
    for (const n of pullsOf) {
      k.add(`pull ${n}`);
      const p = P.pulls.get(n); if (!p) continue;
      if (p.head && ['pull request', 'branch'].includes(e.kind)) k.add(`branch ${p.head}`);
      if (e.kind === 'pull request' && p.mergeCommit && P.commits.has(p.mergeCommit)) for (const x of specsOf(P.commits.get(p.mergeCommit).commit.message)) k.add(`spec ${x}`);
      if (e.kind === 'pull request' && p.words && p.words.session) for (const x of sessionsOld(p.words.session)) k.add(`session ${x}`);
      // a verdict's spec is the one its pull request's commits name (line 8)
      if (e.kind === 'review' && p.mergeCommit && P.commits.has(p.mergeCommit)) for (const c of P.brought(p.mergeCommit)) for (const x of specsOf(c.commit.message)) k.add(`spec ${x}`);
    }
    for (const c of commits) { k.add(`commit ${c}`); const x = P.commits.get(c); if (x) for (const s of specsOf(x.commit.message)) k.add(`spec ${s}`); }
    if (e.session && e.session.id) k.add(`session ${e.session.id}`);
    if (/^[PQ]-\d{3}$/.test(e.piece)) { k.add(`piece ${e.piece}`); if (e.piece[0] === 'Q') k.add(`question ${e.piece}`); }
    if (e.kind === 'branch') k.add(`branch ${e.id.slice(`${pre}branch/`.length)}`);
    return k;
  };
  const guarded = new Map(); // id -> why
  // when a spec was drafted and frozen: a change to it that was taken back shows in no comparison, so with anything newer on main those steps wait, and so does a newer commit no later than the last day a spec was frozen on
  if (P.newer.length) {
    const lastFrozen = [N.said.frozen, ...Object.entries(P.files).filter(([p]) => /^specs\//.test(p)).map(([, t]) => frozenDay(t))].sort().pop() || '';
    for (const [id, e] of P.steps) {
      if (e.kind === 'other' && /^specs\//.test(srcPath(e.source) || '')) guarded.set(id, 'a spec may have changed and changed back');
      else if (e.kind === 'commit') { const c = P.newShas.has(id.slice(-40)) && P.commits.get(id.slice(-40)); if (c && new Date(when(c)).toISOString().slice(0, 10) <= lastFrozen) guarded.set(id, 'it may have frozen a spec that was changed back'); }
    }
  }
  if (!all && (greyKeys.size || guarded.size)) {
    for (const [id, e] of P.steps) if (!guarded.has(id)) for (const k of keysOfStep(e)) if (greyKeys.has(k)) { guarded.set(id, `${greyKeys.get(k)} (${k.split(' ')[0]})`); break; }
    const kids = new Map(); for (const e of P.steps.values()) if (e.rolls_into) { if (!kids.has(e.rolls_into)) kids.set(e.rolls_into, []); kids.get(e.rolls_into).push(e.id); }
    for (const q = [...guarded.keys()]; q.length;) { const id = q.pop(); const e = P.steps.get(id); for (const x of [e && e.rolls_into, ...(kids.get(id) || [])]) if (x && !guarded.has(x)) { guarded.set(x, `folded with: ${guarded.get(id).replace(/^folded with: /, '')}`); q.push(x); } }
  }

  // ---- C. what a step follows: its own record's other half, spec, pull request, session, folder; '' when all is here
  const twins = new Map(); for (const [p, e] of w1.tree) if (isRecord(p)) { if (!twins.has(e.sha)) twins.set(e.sha, []); twins.get(e.sha).push(p); }
  const startOf = (sid) => { const t = Object.values(w1.sessions).map((x) => { try { return x.split('\n').filter(Boolean).map((l) => JSON.parse(l)).find((l) => l.event === 'start' && l.session === sid); } catch { return null; } }).find(Boolean); return t ? ms(t.time) : null; };
  const wholeHistory = (p) => { if (!P.diff.has(p)) return N.said.whole.includes(p); const h = P.history1.get(p); return Boolean(h) && h.every((s) => P.commits.has(s)); };
  const badSpecs = [...P.diff.keys()].filter((p) => pageFileClass(p) === 1 && P.diff.get(p) !== 'D' && !wholeHistory(p));
  const doubtful = new Set(badSpecs.flatMap((p) => P.history1.get(p) || []));
  const noStepExperiment = absentPaths.some((p) => /^experiments\//.test(p) && !(bySource.get(p) || []).length);
  const toldOld = new Set(N.said.told); // the specs an older pull request's verdict file names, as the job gives them
  const pullFollows = (n) => { // what a verdict file takes through its pull request: the spec its commits name
    const pr = P.pulls.get(n);
    if (!pr) return 'its pull request is not here';
    const mc = pr.mergeCommit;
    if (!mc) return null;
    if (mergeFollows(mc)) return "its pull request's commits are not here";
    for (const c of P.brought(mc)) { if (specsOf(c.commit.message).some((s) => !specHere(s))) return "its pull request's commits name a spec that is not here"; }
    return null;
  };
  const heads0 = new Map(w0.heads);
  const heads = new Map(w1.heads); // GitHub's own list of branches: each name and the commit it stands at
  const parentsHere = (c) => !parentsOf(c).some((p) => !P.commits.has(p) && p !== (N.before && N.before.sha));
  /** What is taken through a merge: the merge itself, every parent, and the pull request its message or GitHub names. */
  const mergeFollows = (sha) => {
    if (!sha) return null;
    const c = P.commits.get(sha); if (!c) return 'its merge is not here';
    if (!parentsHere(c)) return 'a parent commit is not here';
    for (const o of parentsOf(c).slice(1)) if (!P.commits.has(o)) return 'a parent commit is not here';
    const m = /^Merge pull request #(\d+)/.exec(c.commit.message) || /^.*\S \(#(\d+)\)\s*$/.exec(c.commit.message.split('\n')[0]);
    return m && L.has(`${pre}pull request/${m[1]}`) && !P.pulls.has(Number(m[1])) ? 'its pull request is not here' : null;
  };
  /** A branch, however it is known: GitHub's own list names it, and its head commit must be here; or only a pull request does. */
  const branchFollows = (n) => {
    const at = heads.get(n);
    if (at) return P.commits.has(at) || P.branches.some((b) => b.name === n && b.commit.sha === at) ? null : 'its head commit is not here';
    const p = [...P.pulls.values()].filter((x) => x.head === n);
    if (!p.length) return 'its pull request is not here';
    for (const x of p) { if (x.headSha && !commitHere(x.headSha)) return 'its head commit is not here'; const w = mergeFollows(x.mergeCommit); if (w) return w; }
    return null;
  };
  /** Whether a pull request's opener comes from the session its words link, and not from its own head commit. */
  const openerFromWords = (e) => { const x = P.pulls.get(Number(e.id.slice(e.id.lastIndexOf('/') + 1))); return Boolean(x && x.words && x.words.session && !(e.links || []).some((l) => e.supported_by.includes(l))); };
  /** A finished project's plan that isn't here gives this step's phase or sprint, by the names the job gives. */
  const cutPlan = (e) => {
    if (!N.said.plans.length) return false;
    return [e, e.rolls_into && P.steps.get(e.rolls_into)].filter(Boolean).some((x) => (Array.isArray(x.milestones) && x.milestones.some((c) => N.said.codes.includes(c)))
      || [x.id, x.source, ...(x.links || [])].some((l) => typeof l === 'string' && [...l.matchAll(/(?:\/pull\/|\/pull request\/|(?:^|\/)reviews\/)(\d+)(?=\/|$)/g)].some((m) => N.said.sprints.includes(Number(m[1])))));
  };
  const follows = (e) => {
    if (cutPlan(e)) return "a finished project's plan is not here";
    const id = e.id.slice(pre.length);
    if (e.session && e.session.id && oldSessions.has(e.session.id)) return 'its session is not all here';
    if (e.kind === 'commit' || e.kind === 'merge') {
      const sha = id.slice(id.indexOf('/') + 1);
      const c = P.commits.get(sha) || (P.branches.find((x) => x.commit.sha === sha) || {}).commit;
      if (!c) return 'its commit is not here';
      if (specsOf(c.commit.message).some((s) => !specHere(s))) return 'its spec is not here';
      if (P.commits.has(sha)) { const w = mergeFollows(sha); if (w) return w; }
      if (doubtful.has(sha)) return 'it changed a spec whose older changes are not here';
      return null;
    }
    if (e.kind === 'pull request') {
      const p = P.pulls.get(Number(id.slice(id.indexOf('/') + 1)));
      if (!p) return 'its pull request is not here';
      if (p.headSha && !commitHere(p.headSha)) return 'its head commit is not here';
      if (p.words && p.words.session && sessionsOld(p.words.session).length) return 'its session is not all here';
      if (p.words && p.words.session && e.who === 'not recorded') return 'its opener is not told by what is here';
      if (strayBranch && openerFromWords(e)) return 'its opener may stand on a branch not here';
      const m = p.mergeCommit && P.commits.get(p.mergeCommit); if (m && specsOf(m.commit.message).some((s) => !specHere(s))) return 'its spec is not here';
      return mergeFollows(p.mergeCommit);
    }
    if (e.kind === 'branch') return branchFollows(id.slice('branch/'.length));
    if (id.includes('#summary-')) return 'a round told in one line';
    const p = srcPath(e.source);
    if (!p) return 'no record named';
    if (e.kind === 'session start') { const t = e.session && e.session.id ? startOf(e.session.id) : null; return t == null || t < N.cut ? 'its session began before the days here' : null; }
    const text = P.files[p];
    if (typeof text !== 'string') return 'its record is not here';
    if (/^dispatch-log\//.test(p)) {
      const n = Number((/:(\d+)@/.exec(e.source) || [])[1]);
      let o = null; try { o = JSON.parse(text.split('\n')[n - 1]); } catch { return 'its line cannot be read'; }
      if (o.record && absent(o.record)) return 'the record it names is not here';
      return !(ms(o.time) >= N.cut) ? 'its line is dated before the days here' : null;
    }
    if (!addsHere.has(p)) return 'the commit that added it is not here';
    if (twins.get(w1.tree.get(p).sha).some((q) => q !== p && absent(q))) return 'an older file holds the same words';
    for (const x of recordsOf(e)) { if (absent(x)) return 'its other half is not here'; if (counterparts(x).some(absent)) return 'its other half is not here'; }
    if (e.kind === 'other') { const c = /@([0-9a-f]{40})/.exec(e.id); if (c) { const w = mergeFollows(c[1]); if (w) return w; } }
    const dir = /^(reviews\/[^/]+)\//.exec(p);
    if (dir && absentPaths.some((q) => q.startsWith(`${dir[1]}/`))) return 'older files of its folder are not here';
    if (dir && noStepExperiment && !/^reviews\/(\d+|S-\d+|[PQ]-\d{3})\//.test(p)) return 'it may be the check of an older experiment';
    const n = (/^reviews\/(\d+)\//.exec(p) || [])[1];
    if (n) { const x = pullFollows(Number(n)); if (x) return x; }
    const ids = specIds(`${p}\n${headings(text)}`);
    ids.push(...pathSpecs(p));
    for (const l of e.links || []) { const q = srcPath(l); if (q && absent(q)) return 'it links a record that is not here'; }
    if (ids.some((s) => !specHere(s))) return 'its spec is not here';
    if (e.kind === 'review' && ids.some((s) => toldOld.has(s))) return 'an older file tells rounds of its spec';
    if (['decision', 'gate', 'stop'].includes(e.kind) && /^Proxy:/.test(text.replace(/^\uFEFF/, '').split(/\r?\n/)[1] || '')) return 'who decided needs the ledger';
    if (oldLogs && (/^(queue|research)\//.test(p) || /^decisions\/[PQ]-\d{3}\//.test(p) || /\/_critic-checks\.md$/.test(p))) return "an older month's log may tell of it";
    const r = /^decisions\/([PQ]-\d{3})\/[^/]+\.md$/.exec(p);
    if (r && absentPaths.some((q) => /^queue\//.test(q) && (bySource.get(q) || []).some((x) => x.waits_on_owner && x.piece === r[1]))) return 'an older card still open may be its card';
    if (/^reviews\/[PQ]-\d{3}\/_(design|build|launch)-gate-/.test(p) && absentPaths.some((q) => /^decisions\/questions\/.*-graduation\.md$/.test(q))) return 'an older ruling may name its case';
    if (/^specs\//.test(p) && !wholeHistory(p)) return 'older changes of its spec are not here';
    return null;
  };
  /** Why a step the list lacks is no newer step, or null when it is one. */
  const notNewer = (e) => {
    const id = e.id.slice(pre.length);
    if (job.extra.has(e.id)) return 'the new records made it before too, and the list lacks it';
    if (id.includes('#summary-')) return 'a round told in one line';
    if (e.kind === 'commit' || e.kind === 'merge') { const sha = id.slice(id.indexOf('/') + 1); if (P.newShas.has(sha)) return null; const b = P.branches.find((x) => x.commit.sha === sha); return b && when(b.commit) > w0.t ? null : 'its commit is not newer'; }
    if (e.kind === 'pull request') return before.has(Number(id.slice(id.indexOf('/') + 1))) ? 'not a newer pull request' : null;
    if (e.kind === 'branch') {
      const n = id.slice('branch/'.length); const b = P.branches.find((x) => x.name === n);
      if (b) return when(b.commit) > w0.t ? null : 'a branch whose head is older than the list';
      return [...P.pulls.values()].some((p) => p.head === n && !before.has(p.number)) ? null : 'a branch of an older pull request';
    }
    const p = srcPath(e.source); if (!p) return 'no record named';
    if (e.kind === 'session start') return w0.sessions[p] !== undefined && w0.sessions[p] === w1.sessions[p] ? 'its record is not newer' : null;
    if (!P.diff.has(p)) return 'its record is not newer';
    return P.diff.get(p) !== 'A' && !(p in N.files) ? 'its record was not here' : null;
  };
  // a list's step whose own record, or pull request, is newer than the list is held to C too
  const changed = new Set(P.changedPulls.map((p) => p.number));
  const touched = (e) => {
    if (e.kind === 'commit') return false; // a commit never changes
    if (e.kind === 'merge') return (e.links || []).some((l) => { const m = /\/pull\/(\d+)$/.exec(l); return m && changed.has(Number(m[1])); });
    if (e.kind === 'pull request') return changed.has(Number(e.id.slice(e.id.lastIndexOf('/') + 1)));
    if (e.kind === 'branch') { const n = e.id.slice(`${pre}branch/`.length); return heads.get(n) !== heads0.get(n) || P.changedPulls.some((p) => p.head === n); }
    const p = srcPath(e.source);
    if (e.kind === 'session start') return !p || w0.sessions[p] !== w1.sessions[p];
    return recordsOf(e).some((x) => { const n = /^reviews\/(\d+)\//.exec(x); return P.diff.has(x) || Boolean(n && changed.has(Number(n[1]))); });
  };
  const markMoved = P.diff.has(LEDGER) || P.diff.has('governance/OPERATING_MODEL_VERSION');
  const listFollows = (e) => {
    if (touched(e)) { const r = follows(e); if (r) return r; }
    if (e.kind === 'branch') { const r = branchFollows(e.id.slice(`${pre}branch/`.length)); if (r) return r; } // where it stands is GitHub's to say each time
    const p = srcPath(e.source);
    if (markMoved && ['decision', 'gate', 'stop'].includes(e.kind) && p && /^Proxy:/.test(String(P.files[p] || '').split(/\r?\n/)[1] || '')) return 'who decided needs the ledger';
    if (strayBranch && e.kind === 'pull request' && openerFromWords(e)) return 'its opener may stand on a branch not here';
    return null;
  };

  const ok = new Set(); const grey = {}; const why = (k) => { grey[k] = (grey[k] || 0) + 1; };
  const nw = { seen: 0, ok: 0 };
  for (const [id, e] of P.steps) {
    const mine = L.has(id);
    if (mine) {
      if (timeOf(L.get(id)) < N.cut) continue;
      if (!job.names.has(id)) { why('list: not named by the job'); continue; }
      if (sameOf(e, w1.commit) !== sameOf(L.get(id), w0.commit)) { why('list: something newer changed it'); continue; }
    } else nw.seen += 1;
    if (!mine && !bare && !(timeOf(e) >= N.cut)) { why('newer: dated before the days here'); continue; }
    const k = mine ? 'list' : 'newer';
    if (!bare) {
      const r = mine ? listFollows(e) : notNewer(e) || follows(e);
      if (r) { why(`${k}: ${r}`); continue; }
      if (all) { why(`${k}: all stay grey`); continue; }
      if (guarded.has(id)) { why(`${k}: ${guarded.get(id)}`); continue; }
    }
    ok.add(id); if (!mine) nw.ok += 1;
  }
  // a folded step stands where the step it is folded into stands: it is confirmed only with that one
  if (!bare) for (let more = true; more;) { more = false; for (const id of ok) { const e = P.steps.get(id); if (e.rolls_into && !ok.has(e.rolls_into)) { ok.delete(id); if (!L.has(id)) nw.ok -= 1; why('folded into a step that stays grey'); more = true; } } }
  const reasons = {}; for (const r of refs) reasons[r.why] = (reasons[r.why] || 0) + 1;
  return { ok, grey, all, reasons, nw };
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
