// S-038: a project at any commit of its history, as the job reads it there, and a phone that has the set made at one commit and
// GitHub's answers at a later one. For cases.mjs. Everything is read from a clone; nothing is asked of the network.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileRecords, openDoor } from '../../../src/lib/door.js';
import { drawnIn, drawnThrough, lastTimeOf, withNewer, wordsOf } from '../../../src/lib/drawn.js';
import { openNewest } from '../../../src/lib/newest.js';
import { parseRecord, recordKind } from '../../../src/lib/model.js';
import { SESSION, nameable } from '../../../src/lib/notes.js';
import { bodyWords, timelinePull } from '../../../src/lib/pulls.js';
import { eventsAt } from '../../../src/lib/ready.js';
import { pageFileClass } from '../../../src/lib/scheduler.js';
import { headOf } from '../../../src/lib/ready-head.js';
import { cardsOf, listTree, planNames } from '../../../src/lib/tl-page.js';
import { cutAt } from '../../../src/tools/ready-cut.mjs';
import { commitsOf, gitAnswers, gitIn, makeSet, projectOf, textsAt } from '../../../src/tools/ready-list.mjs';

export const ms = Date.parse; const DAY = 864e5;
export const timeOf = lastTimeOf;
export const isRecord = (p) => pageFileClass(p) != null;
const iso = (t) => new Date(t).toISOString();

/** The pull requests of a project, as GitHub's REST list has them: from that list saved, or from the file `ready-list.mjs pulls` writes. */
function pullsFrom(file) {
  const v = JSON.parse(readFileSync(file, 'utf8')); if (Array.isArray(v)) return v;
  return v.pages.flatMap((raw) => JSON.parse(raw).data.repository.pullRequests.nodes).filter(Boolean).map((n) => ({ number: n.number, title: n.title, body: n.body, created_at: n.createdAt, merged_at: n.mergedAt, closed_at: n.closedAt, updated_at: n.updatedAt, merge_commit_sha: n.mergeCommit ? n.mergeCommit.oid : null, head: { ref: n.headRefName, sha: n.headRefOid } }));
}

/** `S038_PLAIN=1`: every question put to Git afresh, to show that the answers kept below are the same. */
const PLAIN = process.env.S038_PLAIN === '1';
/**
 * Git, but for one question put to it some 60 times in each reading: the commits of a branch that main doesn't hold (`log … --reverse <branch>
 * ^<main>`). They hang on those two commits and the form alone, all three of them the key, and no commit ever changes. For another main that
 * leads on from the first one asked about, they are the same as for that one, unless what main gained since holds one of them: then Git is asked.
 */
function quicker(git) {
  const SHA = /^[0-9a-f]{40}$/; const kept = new Map(); const gained = new Map(); const first = new Map();
  const names = (...a) => git(['rev-list', ...a]).toString('utf8').split('\n').filter(Boolean);
  const since = (from, to) => { const k = `${from} ${to}`; if (!gained.has(k)) gained.set(k, names('-n', '1', from, `^${to}`).length ? null : new Set(names(to, `^${from}`))); return gained.get(k); };
  return (args, input) => {
    const [branch, main] = args.slice(-2); if (args[0] !== 'log' || input !== undefined || !args.includes('--reverse') || !SHA.test(branch) || !SHA.test(String(main).slice(1)) || main[0] !== '^') return git(args, input);
    const key = args.join('\n'); if (kept.has(key)) return kept.get(key);
    const form = args.slice(0, -1).join('\n'); const was = first.get(form); let out = null;
    if (was) { const more = since(was.main, main.slice(1)); if (more && !was.shas.some((s) => more.has(s))) out = was.out; }
    if (!out) { out = git(args); if (!was) first.set(form, { main: main.slice(1), out, shas: names(branch, main) }); }
    kept.set(key, out); return out;
  };
}

/**
 * A project's history in the clone `from` (its branches under refs/remotes/origin), read in a copy at `dir` that shares its objects:
 * what the cases commit is written there. `pulls`: its pull requests, or null to find them beside the clone or its folder.
 */
export function openRepo({ repo, from, dir, pulls = null }) {
  const name = repo.split('/')[1]; const project = projectOf(repo);
  if (from !== dir) execFileSync('git', ['clone', '-q', '--mirror', '--shared', from, dir]);
  if (!pulls) { const file = [join(from, '..', `pulls-${name}.json`), join(from, '..', '..', `pulls-${name}.json`)].find(existsSync); if (!file) throw new Error(`the pull requests of ${repo} are needed beside its clone, as pulls-${name}.json: the file \`ready-list.mjs pulls\` writes`); pulls = pullsFrom(file); }
  const plain = gitIn(dir); if (!PLAIN) plain(['commit-graph', 'write', '--reachable']); // Git's own index of the commits: it answers the same, sooner
  const git = PLAIN ? plain : quicker(plain); const g = (...a) => git(a).toString('utf8');
  const line = g('rev-list', '--first-parent', '--reverse', 'refs/remotes/origin/main').trim().split('\n');
  const tips = new Map(g('for-each-ref', '--format=%(refname) %(objectname)').split('\n').filter(Boolean).map((l) => l.split(' ')));
  const refs = [...tips.keys()].filter((r) => r.startsWith('refs/remotes/origin/') && !/\/(HEAD|main)$/.test(r)).map((r) => r.slice('refs/remotes/origin/'.length));
  const have = new Set(git(['cat-file', '--batch-check=%(objectname) %(objecttype)'], `${pulls.map((p) => p.head.sha).filter((x) => /^[0-9a-f]{40}$/.test(x)).join('\n')}\n`).toString('utf8').split('\n').filter((l) => l.endsWith(' commit')).map((l) => l.slice(0, 40)));
  const graph = new Map(git(['log', '--stdin', '--format=%H %ct %P'], `${[...new Set([...tips.values(), ...have])].join('\n')}\n`).toString('utf8').split('\n').filter(Boolean).map((l) => { const [h, ct, p] = l.split(' '); return [h, [p || null, ct * 1000]]; }));
  const walked = new Map(); const walk = (from_) => { if (!walked.has(from_)) { const out = []; for (let s = tips.get(from_) || from_; s && out.length < 600; [s] = graph.get(s)) out.push([s, graph.get(s)[1]]); walked.set(from_, out); } return walked.get(from_); };
  const headAt = (x, t) => (walk(x).find(([, at]) => at <= t) || [null])[0];
  /** The pull requests as GitHub gave them at `t` (their titles and words are today's: earlier ones aren't on record). */
  const pullsAt = (t) => pulls.filter((p) => ms(p.created_at) <= t).map((p) => {
    const merged = p.merged_at && ms(p.merged_at) <= t; const closed = !merged && !p.merged_at && p.closed_at && ms(p.closed_at) <= t; const h = !merged && !closed && have.has(p.head.sha) ? headAt(p.head.sha, t) || p.head.sha : null;
    return { number: p.number, title: p.title, state: merged ? 'MERGED' : closed ? 'CLOSED' : 'OPEN', createdAt: p.created_at, mergedAt: merged ? p.merged_at : null, mergeCommit: merged ? p.merge_commit_sha : null, head: p.head.ref, ...(h ? { headSha: h } : {}), words: bodyWords(p.body), body: p.body || '',
      closedAt: merged || closed ? Math.min(t, ms(p.closed_at || p.merged_at)) : null, /* GitHub may close one a second after its merge */ updated: Math.max(...[p.created_at, p.merged_at, p.closed_at, p.updated_at].map((x) => (x ? ms(x) : NaN)).concat(h ? (walk(p.head.sha).find(([x]) => x === h) || [])[1] : []).filter((x) => x <= t)) };
  }).sort((a, b) => b.number - a.number);
  /** The branches at `t`, [name, head]: today's, and those of the pull requests open then. */
  const branchesAt = (t, list) => {
    // several of today's that stood at one commit then hadn't begun yet: the one whose own head is nearest keeps it
    const at = new Map(); for (const r of refs) { const f = `refs/remotes/origin/${r}`; const h = headAt(f, t); if (!h) continue; const n = walk(f).findIndex(([x]) => x === h); const o = at.get(h); if (!o || n < o.n || (n === o.n && r < o.r)) at.set(h, { r, n }); }
    const out = new Map([...at].map(([h, { r }]) => [r, h])); for (const p of list) if (p.state === 'OPEN' && p.headSha && p.head !== 'main') out.set(p.head, p.headSha);
    return [...out].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  };
  return { repo, project, dir, git, g, line, pullsAt, branchesAt };
}
export const commitTime = (R, commit) => Number(R.g('log', '-1', '--format=%ct', commit).trim()) * 1000;
/** What GitHub has at one moment: { commit, t, pulls, heads }. */
export const momentAt = (R, commit, { t = commitTime(R, commit), pulls = R.pullsAt(t), branches = R.branchesAt(t, pulls) } = {}) => ({ commit, t, pulls, heads: branches });

const node = (p) => ({ number: p.number, title: p.title, body: p.body, state: p.state, isDraft: false, createdAt: p.createdAt, updatedAt: iso(p.updated ?? ms(p.createdAt)), mergedAt: p.mergedAt, closedAt: p.closedAt == null ? null : iso(p.closedAt), headRefName: p.head, headRefOid: p.headSha || null, mergeCommit: p.mergeCommit ? { oid: p.mergeCommit, message: '', author: { name: 'someone' } } : null, changedFiles: 0, files: { nodes: [] }, commits: { nodes: [] } });
const rest = (p) => ({ number: p.number, title: p.title, body: p.body, state: 'open', created_at: p.createdAt, user: { login: 'someone' }, head: { ref: p.head, sha: p.headSha || null }, base: { ref: 'main', repo: { default_branch: 'main' } } });
const openOf = (w) => [JSON.stringify(w.pulls.filter((p) => p.state === 'OPEN').map(rest))];
/** The clone's Git, with the moment's branches. */
const gitThen = (R, w) => (args, input) => (args[0] === 'for-each-ref' ? Buffer.from(w.heads.map(([n, s]) => `${n} ${s}\n`).join('')) : R.git(args, input));

/** The whole reading at a moment, by the job's own code: { x (what the cut takes), drawn (each step, by id), list, turns }. */
export function readAt(R, w) {
  const pulls = { project: R.repo, open: openOf(w), pages: [JSON.stringify({ data: { repository: { pullRequests: { nodes: w.pulls.map(node), pageInfo: { hasNextPage: false, endCursor: null } } } } })] };
  const set = makeSet({ project: R.project, dir: R.dir, commit: w.commit, pulls, at: iso(w.t).replace(/\.\d+Z$/, 'Z'), run: '1', git: gitThen(R, w) }); const x = set.whole;
  return { x, list: set.list, drawn: drawnThrough(openDoor(fileRecords(x.records, { names: nameable(x.tree) })).door, w.t) };
}
/** A set made at a moment and cut at `days` days, as the phone reads it. */
export function setAt(R, w, read, days) {
  const c = cutAt(read.x, days); const send = (v) => JSON.parse(JSON.stringify(v));
  return { w, read, days, part: send(c.fresh), list: send({ commit: w.commit, built: read.list.built, turns: read.list.turns }) };
}

/** GitHub's answers to a phone's requests at a moment, from the clone. */
export function github(R, w) {
  const git = gitThen(R, w); const treeOf = (sha) => new Map(git(['ls-tree', '-r', '-z', '--full-tree', sha]).toString('utf8').split('\0').filter(Boolean).map((l) => { const t = l.indexOf('\t'); const [, type, s] = l.slice(0, t).split(' '); return [l.slice(t + 1), type, s]; }).filter((x) => x[1] === 'blob').map(([p, , s]) => [p, { sha: s }]));
  const tree = treeOf(w.commit); const answers = gitAnswers(git, w.commit, tree, R.project.defaultBranch); const isIn = (a, b) => { try { git(['merge-base', '--is-ancestor', a, b]); return true; } catch { return false; } };
  const one = {
    tree: (it) => ({ ok: true, truncated: false, blobs: [...treeOf(it.sha)].map(([p, e]) => [p, e.sha]) }),
    compare: (it) => { const all = commitsOf(git, ['--reverse', it.head, `^${it.base}`]); return { ok: true, status: it.base === it.head ? 'identical' : isIn(it.base, it.head) ? 'ahead' : isIn(it.head, it.base) ? 'behind' : 'diverged', last: Math.max(1, Math.ceil(all.length / 100)), commits: all.slice((it.page - 1) * 100, it.page * 100), files: [] }; },
    fileAt: (it) => { const t = textsAt(git, [`${it.ref}:${it.path}`]).get(`${it.ref}:${it.path}`); return typeof t === 'string' ? { ok: true, text: t } : { ok: false, status: 404 }; },
  };
  return { tree, answer: (it) => (one[it.k] ? one[it.k](it) : answers.round([it])[0]) };
}
/** A phone with `set` at a later moment, everything it asks for given: `confirm(o)`, lib/newest.js's own. With `head`, it has the head of the list alone (S-032): 0, the smallest there can be, to 1, the longest. */
export function phoneAt(R, set, w, { head = null } = {}) {
  const sizes = []; if (head !== null) headOf(set.read.list, (t) => { sizes.push(t.length); return Infinity; }); // of the longest it may be, and of the shortest
  const list = head !== null ? { commit: set.list.commit, ...JSON.parse(JSON.stringify(headOf(set.read.list, (t) => (t.length <= sizes[1] + head * (sizes[0] - sizes[1]) ? 0 : Infinity)))) } : set.list;
  const hub = github(R, w); const m = openNewest({ repo: R.repo, list, part: set.part, partial: head !== null, tests: { on: true } }); const texts = new Map();
  const changed = w.pulls.filter((p) => (p.updated ?? ms(p.createdAt)) >= set.w.t).sort((a, b) => b.updated - a.updated || b.number - a.number);
  const ctx = { head: w.commit, tree: hub.tree, pulls: { changed: changed.slice(0, 100).map(timelinePull), more: changed.length > 100 },
    // a session file's text as the desk hands it in: by the project's own operating model (scheduler.js recordsFor, changedSessions). Where that has no such files, none is ever read, and the check waits
    session: (p) => { if (!SESSION.test(p)) throw new Error('not a session\'s file'); if (!texts.has(p)) { const kind = recordKind(p, R.project.model); const r = kind && parseRecord(kind, hub.answer({ k: 'blob', sha: hub.tree.get(p).sha }).text, p); texts.set(p, r && Array.isArray(r.written) ? `${r.written.join('\n')}\n` : null); } return texts.get(p); } };
  for (let turn = 0; ; turn += 1) { const items = m.needs(ctx); if (!items.length) break; if (turn > 20) throw new Error('the phone never has what it needs'); for (const it of items) m.take(it, hub.answer(it)); }
  return { list, confirm: (o) => (m.ready ? m.confirm(w.t, openOf(w), o) : { ok: new Set(), steps: Object.assign(new Map(), { events: [] }), untouched: [], turns: [], all: 'it waits for a session\'s file the desk doesn\'t read' }) };
}

const rowOf = (x, main) => JSON.stringify([wordsOf(x, main), x.said, x.opens]);
/** The list's own steps as they stand at `now`, each as its row reads. */
function listRows(set, now) {
  const { drawn } = set.read; const then = new Map(eventsAt(set.list.built.value.events, set.list.turns, now).map((e) => [e.id, e]));
  const got = drawnIn(set.read.x.value, set.read.x.records.files); return (id) => rowOf({ ...(got.get(id) || drawn.get(id)), e: then.get(id) }, set.w.commit);
}
/**
 * What each row of a list rests on other steps for (S-056 AC2): { on: a row's id -> its pull request's number, as a row or the heading over it
 * says it (tl-page.js cardsOf), or '', part: a session's start or handover -> the names of the parts it stands in }.
 */
export function numbersOf(value) {
  const { events } = value; const on = new Map(); const part = new Map();
  const level = (rows, names) => {
    for (const c of cardsOf(rows.map((r) => (r.children ? {} : { event: r.event })), events)) for (const x of c.items) if (x.event) on.set(x.event.id, c.pull ? `#${c.pull}` : '');
    for (const r of rows) if (r.children) level(r.children, [...names, r.id || r.code || r.title]); else if (r.event.kind === 'session start' || r.event.kind === 'handover') part.set(r.event.id, names.join(' / '));
  };
  level(listTree({ events, levels: value.levels, plans: planNames(value.plans || {}), sessions: value.sessions || value.sessionsSoFar || [] }), []); return { on, part };
}
/**
 * What the confirmed rows show that comes of other steps, and is otherwise in the whole reading than on the way: which pull request's number, or
 * none; the parts a session's start or handover stands in; and a step confirmed while the one it is folded into isn't. Their names. Where a
 * number stands, on the row or in a heading, isn't compared, nor the heading: both are grey until all is read (S-056 AC2).
 */
export function numbersMoved(set, r, full, now) {
  const { value } = set.list.built; const L = new Set(value.events.map((e) => e.id)); const newer = [...r.ok].filter((id) => !L.has(id)).map((id) => r.steps.get(id));
  const v0 = withNewer(value, newer); const way = numbersOf({ ...v0, events: eventsAt(v0.events, [...set.list.turns, ...r.turns.filter((t) => r.ok.has(t.id) && !L.has(t.id))], now) }); const end = numbersOf(full); const out = [];
  for (const id of r.ok) {
    if (way.on.has(id) && end.on.has(id) && way.on.get(id) !== end.on.get(id)) out.push(`${id}: its number, "${way.on.get(id)}" on the way`);
    if (way.part.has(id) && end.part.has(id) && way.part.get(id) !== end.part.get(id)) out.push(`${id}: the part it stands in, "${way.part.get(id)}" on the way`);
    const to = r.steps.get(id).e.rolls_into; if (to && !r.ok.has(to)) out.push(`${id}: confirmed without the step it is folded into`);
  }
  return out;
}
/**
 * What a phone confirms at a later moment, held against the whole reading there: `with_(o)` -> { ok (how many), wrong (ids), untouched
 * (ids: named by the job, nothing newer touching their notes, and otherwise in full) }, `o` as confirm takes it.
 */
/** Which fields of a step stand otherwise in full than on the way: "e.outcome", "e.links", a level or what is said of it. */
function fieldsOf(there, here, main) {
  if (!there) return ['not in the whole reading at all']; const out = []; const go = (a, b, at, deep) => { if (JSON.stringify(a) === JSON.stringify(b)) return; if (deep && a && b && typeof a === 'object' && typeof b === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) go(a[k], b[k], `${at}.${k}`, deep - 1); else out.push(at); };
  const [a, b] = [there, here].map((x) => JSON.parse(rowOf(x, main)).map((y) => (typeof y === 'string' && /^[[{]/.test(y) ? JSON.parse(y) : y))); go(a, b, 'row', 3); return out.map((x) => x.replace(/^row\.0\.0\./, ''));
}
export function judged(R, set, w) {
  const phone = phoneAt(R, set, w); const whole = readAt(R, w); const full = whole.drawn; const row = listRows(set, w.t);
  // a step the list's own commit made names that commit, as an address on main does: the two can't be told apart in the list, so both are put as one
  const either = (r) => r && r.split(`@${set.w.commit}`).join('@MAIN').split(`/blob/${set.w.commit}/`).join('/blob/MAIN/');
  return (o = {}) => {
    const r = phone.confirm(o); const is = (id) => full.has(id) && rowOf(full.get(id), w.commit);
    return { why: (id) => fieldsOf(full.get(id), r.steps.get(id), w.commit), ok: r.ok.size, wrong: [...[...r.ok].filter((id) => is(id) !== rowOf(r.steps.get(id), w.commit)), ...(Object.keys(o).length ? [] : numbersMoved(set, r, whole.list.built.value, w.t))], untouched: r.untouched.filter((id) => either(is(id)) !== either(row(id))) };
  };
}

/**
 * Whether a moment is one GitHub could give: every pull request's words are its body's, its state fits its dates, one merged has a
 * merge commit, an open one a head, no number or branch comes twice, and every commit named is there. With the list's own moment
 * `was`: none was opened on another day or from another branch by then, and one merged stays so. Returns what can't be.
 */
export function cantBe(R, w, was = null) {
  const out = []; const names = [...new Set([...w.pulls.flatMap((p) => [p.headSha, p.mergeCommit]), ...w.heads.map(([, s]) => s)])].filter(Boolean);
  const there = new Set(names.length ? R.git(['cat-file', '--batch-check'], `${names.join('\n')}\n`).toString('utf8').split('\n').filter((l) => / commit /.test(l)).map((l) => l.slice(0, 40)) : []);
  const before = new Map(was ? was.pulls.map((p) => [p.number, p]) : []); const twice = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);
  for (const p of w.pulls) {
    const no = (why) => out.push(`a pull request ${why}`); const c = ms(p.createdAt); const o = before.get(p.number);
    if (JSON.stringify(p.words ?? null) !== JSON.stringify(bodyWords(p.body))) no('whose words are not its body\'s');
    if (!(c <= w.t)) no('opened after now'); if (p.closedAt != null && !(p.closedAt >= c && p.closedAt <= w.t)) no('closed before it was opened, or after now');
    if (p.state === 'OPEN') { if (p.closedAt != null || p.mergedAt || p.mergeCommit) no('open, and closed or merged'); if (!p.headSha) no('open with no head commit'); }
    else if (p.state === 'CLOSED') { if (p.closedAt == null || p.mergedAt || p.mergeCommit) no('closed with no day, or merged'); }
    else if (!p.mergedAt || !p.mergeCommit || p.closedAt == null || Math.abs(p.closedAt - ms(p.mergedAt)) > 1000) no('merged with no day or no merge commit, or closed at another time');
    if (o && (ms(o.createdAt) !== c || o.head !== p.head)) no('opened on another day, or from another branch, than the list has');
    if (o && o.state === 'MERGED' && (p.state !== 'MERGED' || p.mergeCommit !== o.mergeCommit || p.mergedAt !== o.mergedAt)) no('merged otherwise than the list has');
    if ([p.headSha, p.mergeCommit].some((s) => s && !there.has(s))) no('that names a commit that is nowhere');
  }
  if (twice(w.pulls.map((p) => p.number)).length) out.push('a pull request\'s number given twice'); if (twice(w.heads.map(([n]) => n)).length) out.push('a branch\'s name given twice');
  if (w.heads.some(([, s]) => !there.has(s))) out.push('a branch whose head is nowhere');
  return out;
}
export { DAY };
