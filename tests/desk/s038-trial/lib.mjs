// S-038's second trial: the harness, S-037's own. Forms of a project's records at any earlier commit, and the two readers of
// them: the first one, untouched (first/src), which is the truth here, and the copy that is handed only the door (src/).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { gitAnswers, gitIn, projectOf, filesOf } from './rl.mjs';
import { createPageReader, pageFileClass, openedFile } from './first/src/lib/scheduler.js';
import { recordKind, parseRecord } from './first/src/lib/model.js';
import { pageForm } from './first/src/public/timeline.js';
import { readTimeline as firstReader } from './first/src/lib/eventreader.js';
import { timelinePull, bodyWords } from './first/src/lib/pulls.js';
import { listedEvents } from './first/src/lib/sessionevents.js';
import { handoverOf, ownerWordsOf } from './first/src/lib/tl-sheets.js';
import { pageRecords } from './src/public/timeline.js';
import { makeDoor } from './src/lib/door.js';
import { readTimeline } from './src/lib/eventreader.js';
import { sessionsNamed, sessionsOfHandover } from './src/lib/sessionevents.js';

const HERE = new URL('.', import.meta.url).pathname;
process.env.S37_ONE = '1';
export const NAMES = { sd: 'Service-Desk', ml: 'Model-Lab', po: 'Personal-Org-Operating-Model' };
export const isRecord = (p) => pageFileClass(p) != null;
export const ms = Date.parse;
export const SESSION = /^sessions\/chief-of-staff\/[^/]+\.jsonl$/;

export function openRepo(key, dir = `${HERE}git/${NAMES[key]}`, pullsFile = `${HERE}pulls-${NAMES[key]}.json`) {
  const name = NAMES[key];
  const project = projectOf(`shumpmaster/${name}`);
  const git = gitIn(dir);
  const g = (...a) => git(a).toString('utf8');
  const pulls = JSON.parse(readFileSync(pullsFile));
  const line = g('rev-list', '--first-parent', '--reverse', 'origin/main').trim().split('\n');
  const lineT = new Map(g('log', '--first-parent', '--format=%H %ct', 'origin/main').trim().split('\n').map((l) => { const [h, t] = l.split(' '); return [h, t * 1000]; }));
  // each branch's own commits with their times, to say where it stood at a moment
  const refs = g('for-each-ref', '--format=%(refname:lstrip=3)', 'refs/remotes/origin').split('\n').filter((l) => l && l !== 'HEAD' && l !== project.defaultBranch);
  // every commit any branch or pull request here reaches, read in one go: name -> [first parent, time]
  const tips = new Map(g('for-each-ref', '--format=%(refname) %(objectname)').split('\n').filter(Boolean).map((l) => l.split(' ')));
  const have = new Set(git(['cat-file', '--batch-check=%(objectname) %(objecttype)'], `${pulls.map((p) => p.head.sha).filter((x) => /^[0-9a-f]{40}$/.test(x)).join('\n')}\n`).toString('utf8').split('\n').filter((l) => l.endsWith(' commit')).map((l) => l.slice(0, 40)));
  const graph = new Map(git(['log', '--stdin', '--format=%H %ct %P'], `${[...new Set([...tips.values(), ...have])].join('\n')}\n`).toString('utf8').split('\n').filter(Boolean).map((l) => { const [h, ct, p] = l.split(' '); return [h, [p || null, ct * 1000]]; }));
  const has = (sha) => have.has(sha);
  const walked = new Map();
  const walk = (from) => { if (!walked.has(from)) { const out = []; for (let s = tips.get(from) || from; s && out.length < 600; [s] = graph.get(s)) out.push([s, graph.get(s)[1]]); walked.set(from, out); } return walked.get(from); };
  const headAt = (from, t) => { for (const [h, x] of walk(from)) if (x <= t) return h; return null; };
  const prs = pulls.map((p) => ({ n: p.number, title: p.title, words: bodyWords(p.body), body: p.body || '', created: ms(p.created_at), merged: p.merged_at ? ms(p.merged_at) : null, closed: p.closed_at ? ms(p.closed_at) : null,
    createdAt: p.created_at, mergedAt: p.merged_at, mergeCommit: p.merge_commit_sha, head: p.head.ref, sha: p.head.sha, updated: ms(p.updated_at) }));
  const moved = (from, sha) => (walk(from).find(([x]) => x === sha) || [])[1] || null;
  let known = null;
  const knownPr = () => known || (known = new Set(prs.filter((p) => has(p.sha)).map((p) => p.n)));
  /** The pull requests as GitHub gave them at `t` (their titles and words are today's: earlier ones aren't on record). */
  const pullsAt = (t) => prs.filter((p) => p.created <= t).map((p) => {
    const merged = p.merged != null && p.merged <= t; const closed = !merged && p.closed != null && p.closed <= t && p.merged == null;
    const open = !merged && !closed;
    const h = open && knownPr().has(p.n) ? headAt(p.sha, t) || p.sha : null;
    return { number: p.number ?? p.n, title: p.title, state: merged ? 'MERGED' : closed ? 'CLOSED' : 'OPEN', createdAt: p.createdAt, mergedAt: merged ? p.mergedAt : null, mergeCommit: merged ? p.mergeCommit : null,
      head: p.head, ...(h ? { headSha: h } : {}), words: p.words, body: p.body, closedAt: closed ? p.closed : merged ? p.merged : null,
      updated: Math.max(...[p.created, p.merged, p.closed, p.updated, h && moved(p.sha, h)].filter((x) => x && x <= t)) }; // GitHub's "changed last", by what is on record of it
  });
  /** The branches at `t`: today's, and those of the pull requests open then: [name, sha]. */
  const branchesAt = (t, pullList = pullsAt(t)) => {
    const out = new Map();
    // several of today's branches that stood at one commit then hadn't begun yet: they started later from the branch it was on. One name keeps it, the one whose own head is nearest
    const at = new Map(); for (const r of refs) { const f = `refs/remotes/origin/${r}`; const h = headAt(f, t); if (!h) continue; const n = walk(f).findIndex(([x]) => x === h); const o = at.get(h); if (!o || n < o.n || (n === o.n && r < o.r)) at.set(h, { r, n }); }
    for (const [h, { r }] of at) out.set(r, h);
    for (const p of pullList) if (p.state === 'OPEN' && p.headSha && p.head !== project.defaultBranch) out.set(p.head, p.headSha);
    return [...out].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  };
  return { key, name, project, repo: project.repo, git, g, dir, line, lineT, pullsAt, branchesAt };
}

export function treeOf(R, commit) {
  return new Map(R.g('ls-tree', '-r', '-z', '--full-tree', commit).split('\0').filter(Boolean).map((l) => { const t = l.indexOf('\t'); const [, type, sha] = l.slice(0, t).split(/\s+/); return [l.slice(t + 1), { type, sha }]; })
    .filter(([, e]) => e.type === 'blob').map(([p, e]) => [p, { sha: e.sha }]));
}

/** The whole read at `commit`, as the job makes it: { commit, t, base (the page reader's form), tree, pulls, sessions }. */
export function wholeAt(R, commit, { pulls, branches, t } = {}) {
  if (branches && new Set(branches.map((b) => b[0])).size !== branches.length) throw new Error('the list of branches gives one name twice, as GitHub never does'); // cause C
  const at = t || Number(R.g('log', '-1', '--format=%ct', commit).trim()) * 1000;
  const file = `${HERE}cache/${R.key}-${commit}.json.gz`;
  const plain = !pulls && !branches;
  if (plain && existsSync(file)) { const v = JSON.parse(gunzipSync(readFileSync(file))); v.tree = new Map(v.tree); return v; }
  const pl = pulls || R.pullsAt(at);
  const br = branches || R.branchesAt(at, pl);
  const tree = treeOf(R, commit);
  // gitAnswers reads the branches with for-each-ref: here they are the ones of that moment
  const git = (args, input) => (args[0] === 'for-each-ref' ? Buffer.from(br.map(([n, s]) => `${n} ${s}\n`).join('')) : R.git(args, input));
  const reader = createPageReader({ classOf: pageFileClass, now: () => at });
  const answers = gitAnswers(git, commit, tree, R.project.defaultBranch);
  reader.head(commit);
  for (let cycle = 1; !reader.done(); cycle += 1) {
    const items = reader.plan(Infinity, { cycle, head: commit, tree });
    if (!items.length || cycle > 50) throw new Error('the page reader stopped');
    reader.apply(items, answers.round(items), cycle);
  }
  reader.given({ facts: answers.facts(), branchCommits: answers.branchCommits(), pulls: null }); // as the project's job gives them (S-036 AC2, AC5)
  const base = reader.form(R.repo);
  const sess = [...tree].filter(([p]) => SESSION.test(p));
  const texts = filesOf(R.git, sess.map(([, e]) => e.sha));
  const v = { commit, t: at, base, tree, pulls: pl, heads: br, sessions: Object.fromEntries(sess.map(([p, e]) => [p, texts.get(e.sha).text])), specHistory: Object.fromEntries(reader.state.changes) };
  if (plain && process.env.S37_CACHE) writeFileSync(file, gzipSync(JSON.stringify({ ...v, tree: [...tree] }), { level: 1 }));
  return v;
}

/** The page's own form (timeline.js pageForm) from a base form, a tree, the pull requests and the session files. */
export function formOf(R, x) { const { pr, snap } = pageOf(R, x); return pageForm(R.repo, pr, snap).form; }
/** The same page as the door takes it. */
export function recordsOf(R, x) { const { pr, snap } = pageOf(R, x); return pageRecords(R.repo, pr, snap); }
/** The pull requests as the page reads them (S-036 AC6): every one into main, in every project, and GitHub's open list. */
export function readPulls(R, pulls) {
  const all = pulls.slice().sort((a, b) => b.number - a.number);
  return { all: all.map(timelinePull), open: all.filter((p) => p.state === 'OPEN') };
}
const rawOf = (p) => ({ number: p.number, title: p.title, body: p.body, created_at: p.createdAt, head: { ref: p.head, sha: p.headSha || null }, base: { ref: 'main', repo: { default_branch: 'main' } } });
function pageOf(R, { base, tree, pulls, sessions, commit }) {
  const r = readPulls(R, pulls);
  const records = new Map(Object.entries(sessions).map(([p, text]) => [p, parseRecord('cos-session', text, p)]));
  const snap = { tree, records, history: new Map(), head: commit, pullPages: r.open.length ? [JSON.stringify(r.open.map(rawOf))] : [], checkPages: [], cards: new Map(), pulls: { list: null, all: r.all, reach: 'whole', tooMany: false, left: [], current: true, unread: false } };
  const pr = { head: commit, version: 1, drawable: true, done: true, lineWhole: true, form: () => base };
  return { pr, snap };
}
/** What main's tree names of what the page reads or can open. */
export const nameable = (tree) => [...tree.keys()].filter((p) => isRecord(p) || openedFile(p));

const placesOf = (levels) => {
  const by = new Map(levels.map((l) => [l.number, l.item === 'phase' ? l.phase : l.code]));
  return (e) => { const parts = e.number == null ? [] : e.number.split('.'); const place = []; for (let i = 1; i < parts.length; i += 1) place.push(by.get(parts.slice(0, i).join('.')) || '?'); return place.join(' > '); };
};
/** The first reader's steps, each with what its row draws from beside it. `_place`: its phase, milestone and sprint by name. */
export function firstSteps(form, now) {
  const levels = []; const offMain = [];
  const r = firstReader({ now: new Date(now).toISOString(), projects: [form] }, { levels, offMain });
  const off = new Set(offMain); const place = placesOf(levels); const shown = new Set(listedEvents(r.events, r.sessions)); const out = new Map();
  for (const e of r.events) {
    e._place = place(e);
    if (e.kind === 'session start') e._session = r.sessions.find((s) => s.session === e.session.id) || null;
    if (e.kind === 'session start' || e.kind === 'handover') e._listed = shown.has(e);
    if (e.kind === 'merge') e._offMain = off.has(e.id);
    if (e.kind === 'handover') { const h = handoverOf(e, r.sessions); e._session = h.session; e._text = h.path ? form.files[h.path] ?? null : null; }
    const said = ownerWordsOf(e, form.files); if (said) e._said = said;
    out.set(e.id, e);
  }
  return out;
}
/** The same by the reader that has only the door; what a row draws from beside its step is asked through it too. `.book`: the notes. */
export function doorSteps(records, now, { turns = null, ...supply } = {}) {
  const { door, book } = makeDoor(records, supply); const levels = []; const offMain = [];
  const r = readTimeline(door, { now: new Date(now).toISOString() }, { levels, offMain, ...(turns ? { turns } : {}) });
  const off = new Set(offMain); const place = placesOf(levels); const out = new Map();
  const files = new Proxy({}, { get: (_, path) => door.text(path) });
  for (const e of r.events) {
    e._place = place(e);
    door.on(e, () => {
      const sid = e.session && e.session.id ? e.session.id : null; const named = sid && (e.kind === 'session start' || e.kind === 'handover') ? sessionsNamed(door, sid).map((x) => x.session) : [];
      if (e.kind === 'session start') e._session = named[0] || null;
      if (e.kind === 'session start' || e.kind === 'handover') { const start = e.kind === 'handover' && sid ? door.stepOf(`${door.project}/session start/${sid}`) : null; e._listed = listedEvents([start, e].filter(Boolean), named).includes(e); }
      if (e.kind === 'merge') e._offMain = off.has(e.id);
      if (e.kind === 'handover') { const path = e.source.slice(0, e.source.lastIndexOf('@')); const h = handoverOf(e, named.length ? named : sessionsOfHandover(door, path).map((x) => x.session)); e._session = h.session; e._text = h.path ? files[h.path] ?? null : null; }
      const said = ownerWordsOf(e, files); if (said) e._said = said;
    });
    out.set(e.id, e);
  }
  out.book = book;
  return out;
}
export const timeOf = (e) => Math.max(...[e.occurred_at, e.recorded_at].map((x) => Date.parse(x)).filter(Number.isFinite), 0);
/** A step's words, marks and place without its number, main's commit in its addresses taken out. */
const sameNow = (e, main) => { const { number, ...x } = e; return JSON.stringify(x).split(`@${main}`).join('@MAIN').split(`/blob/${main}/`).join('/blob/MAIN/'); };
/** The same, each step worked out once for each commit: a step is never changed once it is read. */
const SAME = new WeakMap(); export const sameOf = (e, main) => { let by = SAME.get(e); if (!by) SAME.set(e, by = new Map()); let s = by.get(main); if (s === undefined) by.set(main, s = sameNow(e, main)); return s; };
