// S-037 first step 2: the harness. Forms of a project's records at any earlier commit, whole or cut to a window.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { gitAnswers, gitIn, projectOf, filesOf } from './rl.mjs';
import { createPageReader, pageFileClass } from '../s37proof/src/lib/scheduler.js';
import { recordKind, parseRecord } from '../s37proof/src/lib/model.js';
import { pageForm } from '../s37proof/src/public/timeline.js';
import { readTimeline } from '../s37proof/src/lib/eventreader.js';
import { bodyWords } from '../s37proof/src/lib/pulls.js';
import { listedEvents } from '../s37proof/src/lib/sessionevents.js';

export const ROOT = new URL('.', import.meta.url).pathname;
process.env.S37_ONE = '1';
export const NAMES = { sd: 'Service-Desk', ml: 'Model-Lab', po: 'Personal-Org-Operating-Model' };
export const isRecord = (p) => pageFileClass(p) != null;
export const ms = Date.parse;
export const SESSION = /^sessions\/chief-of-staff\/[^/]+\.jsonl$/;

export function openRepo(key, dir = `${ROOT}${NAMES[key]}.git-w`) {
  const name = NAMES[key];
  const project = projectOf(`shumpmaster/${name}`);
  const git = gitIn(dir);
  const g = (...a) => git(a).toString('utf8');
  const pulls = JSON.parse(readFileSync(`${ROOT}pulls-${name}.json`));
  const line = g('rev-list', '--first-parent', '--reverse', 'origin/main').trim().split('\n');
  const lineT = new Map(g('log', '--first-parent', '--format=%H %ct', 'origin/main').trim().split('\n').map((l) => { const [h, t] = l.split(' '); return [h, t * 1000]; }));
  // each branch's own commits with their times, to say where it stood at a moment
  const refs = g('for-each-ref', '--format=%(refname:lstrip=3)', 'refs/remotes/origin').split('\n').filter((l) => l && l !== 'HEAD' && l !== project.defaultBranch);
  const has = (sha) => { try { execFileSync('git', ['-C', dir, 'cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore' }); return true; } catch { return false; } };
  const walked = new Map();
  const walk = (from) => { if (!walked.has(from)) walked.set(from, g('log', '--first-parent', '-n', '600', '--format=%H %ct', from, '--').trim().split('\n').map((l) => { const [h, t] = l.split(' '); return [h, t * 1000]; })); return walked.get(from); };
  const headAt = (from, t) => { for (const [h, x] of walk(from)) if (x <= t) return h; return null; };
  const prs = pulls.map((p) => ({ n: p.number, title: p.title, words: bodyWords(p.body), body: p.body || '', created: ms(p.created_at), merged: p.merged_at ? ms(p.merged_at) : null, closed: p.closed_at ? ms(p.closed_at) : null,
    createdAt: p.created_at, mergedAt: p.merged_at, mergeCommit: p.merge_commit_sha, head: p.head.ref, sha: p.head.sha, updated: ms(p.updated_at) }));
  let known = null;
  const knownPr = () => known || (known = new Set(prs.filter((p) => has(p.sha)).map((p) => p.n)));
  /** The pull requests as GitHub gave them at `t` (their titles and words are today's: earlier ones aren't on record). */
  const pullsAt = (t) => prs.filter((p) => p.created <= t).map((p) => {
    const merged = p.merged != null && p.merged <= t; const closed = !merged && p.closed != null && p.closed <= t && p.merged == null;
    const open = !merged && !closed;
    const h = open && knownPr().has(p.n) ? headAt(p.sha, t) || p.sha : null;
    return { number: p.number ?? p.n, title: p.title, state: merged ? 'MERGED' : closed ? 'CLOSED' : 'OPEN', createdAt: p.createdAt, mergedAt: merged ? p.mergedAt : null, mergeCommit: merged ? p.mergeCommit : null,
      head: p.head, ...(h ? { headSha: h } : {}), words: p.words, body: p.body, closedAt: closed ? p.closed : merged ? p.merged : null };
  });
  /** The branches at `t`: today's, and those of the pull requests open then: [name, sha]. */
  const branchesAt = (t, pullList = pullsAt(t)) => {
    const out = new Map();
    for (const r of refs) { const h = headAt(`refs/remotes/origin/${r}`, t); if (h) out.set(r, h); }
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
  const at = t || Number(R.g('log', '-1', '--format=%ct', commit).trim()) * 1000;
  const file = `${ROOT}cache/${R.key}-${commit}.json.gz`;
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
  const base = reader.form(R.repo);
  const sess = [...tree].filter(([p]) => SESSION.test(p));
  const texts = filesOf(R.git, sess.map(([, e]) => e.sha));
  const v = { commit, t: at, base, tree, pulls: pl, heads: br, sessions: Object.fromEntries(sess.map(([p, e]) => [p, texts.get(e.sha).text])), specHistory: Object.fromEntries(reader.state.changes) };
  if (plain && process.env.S37_CACHE) writeFileSync(file, gzipSync(JSON.stringify({ ...v, tree: [...tree] }), { level: 1 }));
  return v;
}

/** The page's own form (timeline.js pageForm) from a base form, a tree, the pull requests and the session files. */
export function formOf(R, { base, tree, pulls, sessions, commit }, today = false) {
  const records = new Map(Object.entries(sessions).map(([p, text]) => [p, parseRecord('cos-session', text, p)]));
  const snap = { tree, records, history: new Map(), head: commit, pullPages: [], checkPages: [], cards: new Map(), pulls: { list: pulls.slice().sort((a, b) => (ms(b.createdAt) - ms(a.createdAt)) || b.number - a.number), reach: 'whole', tooMany: false, left: [], current: true, unread: false } };
  if (today) { if (R.project.model === 'v3') { snap.pulls.list = snap.pulls.list.slice(0, 300); snap.pulls.tooMany = pulls.length > 300; } else { snap.pulls = { list: pulls.filter((p) => p.state === 'OPEN'), reach: 'never', tooMany: false, left: [], current: true, unread: false }; } }
  const pr = { head: commit, version: 1, drawable: true, done: true, lineWhole: true, form: () => base };
  return pageForm(R.repo, pr, snap).form;
}

/** The steps, each with `_place`: the phase, milestone and sprint it stands in, by name and not by number. */
export function stepsOf(form, now, turns = null) {
  const levels = [];
  const r = readTimeline({ now: new Date(now).toISOString(), projects: [form] }, { levels, ...(turns ? { turns } : {}) });
  const by = new Map(levels.map((l) => [l.number, l.item === 'phase' ? l.phase : l.code]));
  const out = new Map();
  const shown = new Set(listedEvents(r.events, r.sessions));
  for (const e of r.events) {
    const parts = e.number == null ? [] : e.number.split('.');
    const place = [];
    for (let i = 1; i < parts.length; i += 1) place.push(by.get(parts.slice(0, i).join('.')) || '?');
    e._place = place.join(' > ');
    // what the page takes of a session beside its steps: the session itself, on its start; and whether its rows are listed
    if (e.kind === 'session start') e._session = r.sessions.find((s) => s.session === e.session.id) || null;
    if (e.kind === 'session start' || e.kind === 'handover') e._listed = shown.has(e);
    out.set(e.id, e);
  }
  return out;
}
export const timeOf = (e) => Math.max(...[e.occurred_at, e.recorded_at].map((x) => Date.parse(x)).filter(Number.isFinite), 0);
/** A step's words, marks and place without its number, main's commit in its addresses taken out. */
export const sameOf = (e, main) => { const { number, ...x } = e; return JSON.stringify(x).split(`@${main}`).join('@MAIN').split(`/blob/${main}/`).join('/blob/MAIN/'); };
