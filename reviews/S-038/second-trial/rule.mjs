// S-037's own cut, names and judge (RULE-3), as S-038's first trial had them. Changed for the second trial: the phone's records
// go to the door and not into the reader's form, so the stand-in commit and the stand-in files are gone; what is known and
// not held is told by rule40.mjs.
import { brotliCompressSync, constants as Z } from 'node:zlib';
import { packLedger } from '../s37proof/src/lib/ready.js';
import { pageFileClass } from '../s37proof/src/lib/scheduler.js';
import { planMilestones, planSprints } from '../s37proof/src/lib/eventnumbers.js';
import { changesOf } from './rl.mjs';
import { recordsOf, readPulls, doorSteps, nameable, sameOf, timeOf, isRecord, SESSION, ms } from './lib.mjs';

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
  const pulls = keptPulls(R, w0.pulls).filter((p) => p.state === 'OPEN' || [ms(p.createdAt), ms(p.mergedAt), p.closedAt].some((t) => t >= cut));
  // what the job says of the records it leaves out, so that the phone knows it without them
  const out = Object.fromEntries(Object.entries(w0.base.files).filter(([p]) => p !== LEDGER && !(p in files)));
  const plansOut = Object.fromEntries(Object.entries(out).filter(([p]) => /^docs\/projects\//.test(p)));
  const said = {
    plans: Object.keys(plansOut), codes: [...planMilestones(plansOut).keys()].sort(), sprints: uniq(planSprints(plansOut).map((s) => Number(s.pull))), // finished projects' plans
    told: uniq(Object.entries(out).filter(([p]) => /^reviews\/\d+\/reviewer\.md$/.test(p)).flatMap(([, x]) => x.match(/\bS-\d{3}\b/g) || [])).sort(), // the specs older verdict files name anywhere, so every spec whose rounds they tell
    frozen: Object.entries(out).filter(([p]) => /^specs\//.test(p)).map(([, x]) => frozenDay(x)).sort().pop() || '', // the last day an older spec was frozen on
    whole: Object.keys(files).filter((p) => /^specs\//.test(p) && w0.specHistory[p] && w0.specHistory[p].every((s) => shas.has(s))).sort(), // the specs here whose every change is here
  };
  const at0 = sessionsTouched(R, w0.commit); const mine = new Set([...shas].flatMap((x) => at0.get(x) || [])); const sessions = Object.fromEntries(Object.entries(w0.sessions).filter(([p]) => mine.has(p)));
  return { cut, days, commits: kept, files, group, sessions, pulls, branches: w0.base.branches, named, said };
}

export function packedSize(N, names, q = 11) {
  const s = JSON.stringify({ cut: N.cut, said: N.said, commits: N.commits, files: Object.keys(N.files), texts: N.group, sessions: N.sessions, branches: N.branches, pulls: N.pulls.map(({ body, ...p }) => p), names });
  return brotliCompressSync(s, { params: { [Z.BROTLI_PARAM_QUALITY]: q, [Z.BROTLI_PARAM_LGWIN]: 24, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } }).length;
}
export function wholeSize(w0, q = 9) {
  const led = packLedger(Object.fromEntries(Object.entries(w0.base.files_at).map(([c, f]) => [c, { sha: c, text: f[LEDGER] }])));
  const files = { ...w0.base.files }; delete files[LEDGER];
  const s = JSON.stringify({ commits: w0.base.commits, files, branches: w0.base.branches, led, pulls: w0.pulls.map(({ body, ...p }) => p) });
  return brotliCompressSync(s, { params: { [Z.BROTLI_PARAM_QUALITY]: q, [Z.BROTLI_PARAM_LGWIN]: 24, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } }).length;
}

/** The records here, as the page's read would hold them. */
export const baseOf = (R, main, commits, files, branches) => ({ project: R.repo, main, commits, branches, branch_commits: Object.fromEntries(branches.map((b) => [b.name, [b.commit]])), pulls: [], pull_commits: {}, files, files_at: {}, runs: [] });
/** The commits the list has a step of, that are on main and not among the records here: main had them before those begin. */
export function olderOf(list, N) {
  const inN = new Set([...N.commits.map((c) => c.sha), ...N.branches.map((b) => b.commit.sha)]);
  return new Set([...list.values()].filter((e) => e.kind === 'commit' || e.kind === 'merge').map((e) => e.id.slice(e.id.lastIndexOf('/') + 1)).filter((x) => !inN.has(x)));
}

/** Which numbers no read gives, at the list's commit. */
export const pastOf = (R, w0) => { const r = readPulls(R, w0.pulls); const held = new Set([...r.list, ...r.open].map((p) => p.number)); const edge = r.list.length >= R.limit ? Math.min(...r.list.map((p) => p.number)) : 0; return (n) => (r.reach === 'never' ? !held.has(n) : n < edge && !held.has(n)); };
/** AC5: what the new records alone build at the list's own commit, and the names of the steps that agree with the list. */
export function jobNames(R, w0, N, list) {
  const older = olderOf(list, N);
  const built = doorSteps(recordsOf(R, { base: baseOf(R, w0.commit, N.commits, N.files, N.branches), tree: w0.tree, pulls: N.pulls, sessions: N.sessions, commit: w0.commit, past: pastOf(R, w0) }), w0.t, { names: nameable(w0.tree), older: (x) => older.has(x) });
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

/** The pull requests of the project's page at a commit: those the read keeps (lib.mjs readPulls), and those of GitHub's open list. */
export const keptPulls = (R, pulls) => { const r = readPulls(R, pulls); const by = new Map(r.list.map((p) => [p.number, p])); for (const p of r.open) by.set(p.number, p); return [...by.values()]; };
/** S-037 J1's session files: those a commit of main's last days added or changed, against its parent, or for a merge unlike every parent. */
const sessionLog = new Map();
function sessionsTouched(R, main) {
  if (!sessionLog.has(main)) { const m = new Map(); let c = null; for (const l of R.g('log', '-c', '--full-history', '--no-renames', '--name-only', '--format=%x01%H', main, '--', 'sessions/chief-of-staff').split('\n')) { if (l[0] === '\x01') m.set(c = l.slice(1), []); else if (l) m.get(c).push(l); } sessionLog.set(main, m); }
  return sessionLog.get(main);
}

/**
 * GitHub, as a phone can ask it once it holds the set of files the job made at the list's commit: nothing else of the whole
 * reading `w1` reaches the phone. `asked` counts the requests; TABLE-40.md names each.
 */
export function githubAt(R, w0, w1) {
  const old = new Set(w0.base.commits.map((c) => c.sha)); const by1 = new Map(); for (const c of w1.base.commits) for (const p of c.adds || []) by1.set(p, c.sha);
  const asked = { head: 1, commits: 1, trees: 2, texts: 0, histories: 0, branches: Math.max(1, Math.ceil(w1.heads.length / 100)), heads: 0, 'pull requests': 1 };
  const differs = (p) => { if ((w0.tree.get(p) || {}).sha === (w1.tree.get(p) || {}).sha) throw new Error(`the phone asks GitHub for ${p}, which it holds or doesn't know`); };
  const bare = ({ adds, changes, ...c }) => c; const commitAt = new Map([...w1.base.commits, ...w1.base.branches.map((b) => b.commit)].map((c) => [c.sha, c]));
  const v3 = R.project.model === 'v3'; const open = readPulls(R, w1.pulls).open;
  const changed = w1.pulls.filter((p) => p.updated > w0.t).sort((a, b) => b.updated - a.updated || b.number - a.number);
  return {
    head: w1.commit, now: w1.t, tree0: w0.tree, tree1: w1.tree, asked,
    commits: w1.base.commits.filter((c) => !old.has(c.sha)).map(bare), // compare: those main has gained since the list's commit
    text(p) { differs(p); asked.texts += 1; const t = p in w1.sessions ? w1.sessions[p] : w1.base.files[p]; return typeof t === 'string' ? t : null; },
    adding(p) { differs(p); asked.histories += 1; return by1.get(p) || null; },
    history(p) { differs(p); return w1.specHistory[p] || null; }, // the same answer as `adding`, read whole
    branches: w1.heads.map(([name, sha]) => ({ name, sha })), // the list of branches: a name and its head's id, no more
    commit(sha) { asked.heads += 1; const c = commitAt.get(sha); if (!c) throw new Error(`no commit ${sha}`); return bare(c); }, // a head the phone doesn't know
    pulls: v3 ? { changed: changed.slice(0, 100), more: changed.length > 100 } : { open }, // changed last, a page of 100; where the page reads none, its open list
  };
}

/** What is newer than the list, and the records the phone has with it: from the job's files (`set`) and GitHub (`gh`) alone. */
export function phoneRecords(R, set, gh) {
  const { N } = set; const newer = gh.commits; const newShas = new Set(newer.map((c) => c.sha)); const winShas = new Set(N.commits.map((c) => c.sha));
  // the records main's tree shows to have changed: added, changed, gone
  const diff = new Map(); const w1 = { tree: gh.tree1 }; const w0 = { tree: gh.tree0 };
  for (const [p, e] of w1.tree) if (isRecord(p)) { const o = w0.tree.get(p); if (!o) diff.set(p, 'A'); else if (o.sha !== e.sha) diff.set(p, 'M'); }
  for (const p of w0.tree.keys()) if (isRecord(p) && !w1.tree.has(p)) diff.set(p, 'D');
  // the reader's own order of files, main's tree's; the texts of those changed are read from GitHub, one request each
  const files = {}; const here0 = (p) => p in N.files && !diff.has(p); const bigs = [];
  for (const p of [...w1.tree.keys()].filter((x) => isRecord(x) && x !== LEDGER && (here0(x) || diff.has(x)))) { const t = here0(p) ? N.files[p] : gh.text(p); if (typeof t === 'string') { files[p] = t; if (diff.has(p) && t.length > 200_000 && Buffer.byteLength(t) > 800_000) bigs.push(p); } }
  // the session files: those of the new records, and those main's tree shows to have changed
  const sessions = {}; const sessionDiff = [];
  for (const p of uniq([...w0.tree.keys(), ...w1.tree.keys()])) if (SESSION.test(p)) { const a = w0.tree.get(p); const b = w1.tree.get(p); if ((a && a.sha) !== (b && b.sha)) { sessionDiff.push(p); if (b) sessions[p] = gh.text(p); } else if (p in N.sessions) sessions[p] = N.sessions[p]; }
  // asked of GitHub, one request each: the history of each record added, and of each spec added or changed
  const adds1 = new Map(); const history1 = new Map();
  for (const [p, s] of diff) { if (s === 'A') { const c = gh.adding(p); if (c) adds1.set(p, c); } else if (s === 'M' && pageFileClass(p) === 1) gh.asked.histories += 1; if (s !== 'D' && pageFileClass(p) === 1) history1.set(p, gh.history(p)); }
  const adds0 = new Map(); for (const c of N.commits) for (const p of c.adds || []) adds0.set(p, c.sha);
  const by = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  const addsOf = new Map(); const changesFor = new Map();
  for (const p of Object.keys(files)) { const a = diff.get(p) === 'A' ? adds1.get(p) : adds0.get(p); if (a) by(addsOf, a, p); }
  for (const c of N.commits) for (const p of c.changes || []) if (p in files && !diff.has(p)) by(changesFor, c.sha, p);
  for (const [p, h] of history1) for (const s of h || []) by(changesFor, s, p);
  const here = (s) => winShas.has(s) || newShas.has(s);
  // the commits here, put in the order GitHub's own list gives them: from main's head, the latest next
  const at = new Map([...N.commits, ...newer].map((c) => [c.sha, c])); const commits = [];
  { const seen = new Set([gh.head]); const q = at.has(gh.head) ? [gh.head] : []; while (q.length) { let k = 0; for (let i = 1; i < q.length; i += 1) if (when(at.get(q[i])) > when(at.get(q[k]))) k = i; const [x] = q.splice(k, 1); commits.push(at.get(x)); for (const p of parentsOf(at.get(x))) if (at.has(p) && !seen.has(p)) { seen.add(p); q.push(p); } } }
  if (commits.length !== at.size) throw new Error(`the phone's list of commits holds ${commits.length} of ${at.size}`);
  for (let i = 0; i < commits.length; i += 1) { const { adds, changes, ...c } = commits[i]; commits[i] = { ...c, ...(addsOf.has(c.sha) ? { adds: addsOf.get(c.sha) } : {}), ...(changesFor.has(c.sha) ? { changes: changesFor.get(c.sha) } : {}) }; }
  // GitHub's list of branches gives each name with its head's id, and a head the phone doesn't know is read by itself. One main holds, by the list or the commits here, is no
  // branch of its own; else it is open if the new records hold it so, or if its head is newer than the list
  const open = new Set(N.branches.map((b) => b.commit.sha)); const older = olderOf(set.list, N);
  const known = new Map(N.branches.map((b) => [b.commit.sha, b.commit])); const read = (x) => { if (!known.has(x)) known.set(x, gh.commit(x)); return known.get(x); };
  const off = gh.branches.filter((b) => !here(b.sha) && !older.has(b.sha)).map((b) => ({ name: b.name, commit: read(b.sha) })); // not main's, as far as the phone knows
  const branches = off.filter((b) => open.has(b.commit.sha) || when(b.commit) > set.t); const drawn = new Set(branches.map((b) => b.name)); const unsure = off.filter((b) => !drawn.has(b.name));
  // the pull requests: which the page keeps, by the list's own steps (each gives its number and the day it was opened) and by what GitHub says changed
  const v3 = R.project.model === 'v3'; const opened = [...set.list.values()].filter((e) => e.kind === 'pull request' && Number.isFinite(ms(e.occurred_at))).map((e) => ({ number: Number(e.id.slice(e.id.lastIndexOf('/') + 1)), t: ms(e.occurred_at) }));
  const newest = (xs) => { const all = [...new Map(xs.map((x) => [x.number, x])).values()].sort((a, b) => b.t - a.t || b.number - a.number); const list = all.slice(0, R.limit).map((x) => x.number); return { list, edge: all.length > R.limit || list.length >= R.limit ? Math.min(...list) : 0 }; };
  const told = v3 ? gh.pulls.changed : gh.pulls.open; const open0 = N.pulls.filter((p) => p.state === 'OPEN'); const toldNow = new Map(told.map((p) => [p.number, p]));
  const k0 = v3 ? newest(opened) : { list: [], edge: 0 }; const k1 = v3 ? newest([...opened, ...told.map((p) => ({ number: p.number, t: ms(p.createdAt) }))]) : k0;
  const open1 = v3 ? [...told, ...open0.filter((p) => !toldNow.has(p.number))].filter((p) => p.state === 'OPEN') : told;
  const held = new Set([...k1.list, ...open1.map((p) => p.number)]); const past = (n) => (v3 ? n < k1.edge && !held.has(n) : !held.has(n));
  const inN = new Set(N.pulls.map((p) => p.number));
  const changedPulls = v3 ? told : told.filter((p) => !inN.has(p.number) || p.updated > set.t);
  const was = new Set(changedPulls.map((p) => p.number)); const pulls = [...changedPulls, ...N.pulls.filter((p) => !was.has(p.number) && (v3 || toldNow.has(p.number)))].filter((p) => held.has(p.number)).sort((a, b) => ms(b.createdAt) - ms(a.createdAt) || b.number - a.number);
  // those the page kept and keeps no longer: past the edge, or gone from the open list; and every number the edge went over
  const left = uniq([...k0.list, ...open0.map((p) => p.number)].filter((n) => !held.has(n))); const passed = (n) => n >= k0.edge && n < k1.edge && !held.has(n);
  const records = recordsOf(R, { base: baseOf(R, gh.head, commits, files, branches), tree: gh.tree1, pulls, sessions, commit: gh.head, past });
  return { records, adds0, adds1, history1, newer, newShas, diff, files, sessions, sessionDiff, bigs, older, commits: new Map(commits.map((c) => [c.sha, c])), branches, off, unsure, changedPulls, manyPulls: v3 && gh.pulls.more, left, passed, inN, pulls: new Map(pulls.map((p) => [p.number, p])) };
}

/** Every step confirmed held against the whole reading; and how many of the newest steps are. */
export function judge({ w0, w1, N, list, P, C, F }) { // the only place the whole reading is held against the phone's
  const wrong = [];
  for (const id of C.ok) { const f = F.get(id); const x = P.steps.get(id); if (!f) wrong.push({ id, why: 'the whole reading has no such step' }); else if (sameOf(f, w1.commit) !== sameOf(x, w1.commit)) wrong.push({ id, why: Object.keys(f).filter((k) => k !== 'number' && JSON.stringify(f[k]) !== JSON.stringify(x[k])).join('+') }); }
  // the newest two weeks' steps: the list's own, and the newer ones the whole reading adds
  const twoWeeks = Math.floor(w0.t / DAY) * DAY - 14 * DAY;
  const count = (from) => { let n = 0; let ok = 0; let ln = 0; let lok = 0; for (const [id, e] of list) if (timeOf(e) >= from) { n += 1; ln += 1; if (C.ok.has(id)) { ok += 1; lok += 1; } } for (const [id, e] of F) if (!list.has(id) && timeOf(e) >= from) { n += 1; if (C.ok.has(id)) ok += 1; } return { n, ok, ln, lok }; };
  return { wrong, two: count(twoWeeks), here: count(N.cut) };
}
