#!/usr/bin/env node
// The weekly comparison of a project's ready-made lists (spec S-027, AC9; the rule: specs/_S-027-weekly-comparison.md,
// docs/LEDGER.md L-0142). Every set on the project's release is made again as things stood when it was made, with the
// desk's code that made it, and everything in it but its time and its run is compared. Where a set has its packed records
// too (S-033 AC5), they are held against today's file of that set, byte for byte once opened; a set may stand without them.
// A set cut in two (S-038) has a third part, its new records: the two halves are compared put together, and beside them how they
// were cut, the steps named and the notes behind them. The report counts the confirmed steps a phone would have to put right
// and the sets that failed their proof, and, from the devices' logs, the openings that confirmed no step early.
// The newest small file of checks and deploys (S-036) is read again from GitHub with them, by ready-weekly-checks.mjs.
//
//   node src/tools/ready-weekly.mjs --project <owner/repo> --clone <a full copy of it> --desk <a full copy of Service-Desk>
//       [--report <file>]   every difference with both values, as JSON
//       [--logs <folder>]   the devices' logs, one line of JSON each
//
// It ends with 0: every set is the same; 1: a difference that nothing explains, which withdraws sets as AC9 says; 3: the
// only differences rest on pull requests GitHub shows have changed since, each to be checked by hand; 2: the check was
// not done, or not finished, which is never a pass.
//
// It reads GitHub through `gh api` alone, with GET alone, so the sign-in stays with gh and nothing here can write; and by
// REST alone, since a Claude session is given no GraphQL. The copies are read, never changed: what is fetched goes in a
// folder of its own, deleted at the end.
//
// The points of the rule, by number: 1 main from Git at the set's commit; 2 the branches from GitHub's record of pushes,
// either head taken for one that moved while the job ran; 3 no pull request opened after made_at, and older ones in their
// place; 4 a pull request changed since is not guessed at: what rests on it is listed; 5 anything else is a difference;
// 6 the desk's code at the commit named in the project's workflow file as it stood for that run.

import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { drawnIn, lastTimeOf } from '../lib/drawn.js';
import { PULLS_MAX } from '../lib/pulls.js';
import { READY_TAG, READY_UPLOADER, READY_VERSION, STOP_REPO, joinReads, packedFile, readyFile, readyFileOf, readyLabelOf, timeOf } from '../lib/ready.js';
import { opensTo, timeToLeaveOut } from './ready-pack.mjs';
import { compareSmall } from './ready-weekly-checks.mjs';

export const WORKFLOW = '.github/workflows/desk-ready-list.yml';
const NEEDS_CALLS = 100; // a check takes some 20 calls a project; begun with fewer than this left, it might stop half way
const MAX_ACTIVITY_PAGES = 50;
const NONE = '0'.repeat(40);
const SHA = /^[0-9a-f]{40}$/;
const PAGE = 100;

/** The check can't be done or finished: never a pass, and never a difference. */
export class NotDone extends Error {}

/** Words fit to print: a line, with no address's sign-in and nothing that looks like a token. */
export const clean = (s) => String(s).replace(/\/\/[^/@\s]*@/g, '//').replace(/\b(?:gh[a-z]_|github_pat_)\w+/g, '(a token)').replace(/\b(authorization|bearer|token)\b[:= ]+\S+/gi, '$1 (left out)').split('\n').filter(Boolean).slice(-1)[0]?.slice(0, 300) || 'no words';

// ---------- GitHub, by gh ----------
/** `gh api`, GET alone: { status, headers, body (bytes) }. */
export function ghGet(path, accept = 'application/vnd.github+json') {
  const r = spawnSync('gh', ['api', '--method', 'GET', '-i', '-H', `Accept: ${accept}`, path], { maxBuffer: 1 << 28, timeout: 180_000 });
  if (r.error) throw new NotDone(r.error.code === 'ENOENT' ? 'gh is not installed' : `gh did not answer (${r.error.code || 'an error'})`);
  const crlf = r.stdout.indexOf('\r\n\r\n');
  const lf = r.stdout.indexOf('\n\n');
  const end = crlf >= 0 && (lf < 0 || crlf <= lf) ? [crlf, 4] : [lf, 2];
  const m = /^HTTP\/\S+ (\d{3})/.exec(r.stdout.toString('latin1', 0, 32));
  if (!m || end[0] < 0) throw new NotDone(`gh gave no answer from GitHub${r.status === 4 ? ': it is not signed in' : ''} (${clean(r.stderr)})`);
  const headers = Object.fromEntries(r.stdout.toString('latin1', 0, end[0]).split(/\r?\n/).slice(1).map((l) => [l.slice(0, l.indexOf(':')).toLowerCase(), l.slice(l.indexOf(':') + 1).trim()]));
  return { status: Number(m[1]), headers, body: r.stdout.subarray(end[0] + end[1]) };
}

/** Reads over `get`, each failure said as NotDone. */
export function reader(get) {
  const seen = { calls: 0, left: null };
  const ask = (path, what, accept) => {
    seen.calls += 1;
    const r = get(path, accept);
    const left = Number(r.headers['x-ratelimit-remaining']);
    if (r.headers['x-ratelimit-remaining'] !== undefined && Number.isFinite(left)) seen.left = left;
    if (r.status === 200) return r;
    if (r.status === 429 || (r.status === 403 && (left === 0 || r.headers['retry-after'] !== undefined))) throw new NotDone('GitHub\'s hourly limit is reached');
    if (r.status === 401) throw new NotDone('GitHub refused the sign-in');
    throw new NotDone(`GitHub answered ${r.status} for ${what}`);
  };
  const json = (path, what) => {
    const r = ask(path, what);
    try { return { v: JSON.parse(r.body.toString('utf8')), next: nextOf(r.headers.link) }; } catch { throw new NotDone(`GitHub's answer for ${what} is not JSON`); }
  };
  const list = (path, what) => { const r = json(path, what); if (!Array.isArray(r.v)) throw new NotDone(`GitHub's answer for ${what} is not a list`); return r; };
  return { seen, ask, json, list };
}
/** The next page's path in a Link header, on GitHub's API alone, or null. */
function nextOf(link) {
  const m = /<https:\/\/api\.github\.com\/([^>]+)>;\s*rel="next"/.exec(link || '');
  return m ? m[1] : null;
}

// ---------- Git ----------
export const run = (dir, args, input) => execFileSync('git', ['-C', dir, ...args], { input, maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
export const text = (dir, args, input) => run(dir, args, input).toString('utf8');
const holds = (dir, sha) => { try { run(dir, ['cat-file', '-e', `${sha}^{commit}`]); return true; } catch { return false; } };

/** An empty repository that reads `clone`'s objects and fetches from its origin; `clone` itself is never written to. */
export function besides(clone, dir, repo) {
  let shallow;
  let origin;
  let objects;
  try {
    shallow = text(clone, ['rev-parse', '--is-shallow-repository']).trim();
    origin = text(clone, ['config', '--get', 'remote.origin.url']).trim();
    objects = resolve(clone, text(clone, ['rev-parse', '--git-path', 'objects']).trim());
  } catch { throw new NotDone(`${clone} is not a copy of a repository with its origin`); }
  // a copy of another repository would read every true set as different: its owner and name end the address, on whatever host
  if (origin.replace(/(?:\.git)?\/*$/, '').toLowerCase().split(/[/:]/).slice(-2).join('/') !== repo.toLowerCase()) throw new NotDone(`${clone} is a copy of ${clean(origin)}, not of ${repo}`);
  if (shallow !== 'false') throw new NotDone(`${clone} is not a full copy (its history is cut)`);
  mkdirSync(dir, { recursive: true });
  run(dir, ['init', '-q', '--bare']);
  writeFileSync(join(dir, 'objects/info/alternates'), `${objects}\n`);
  run(dir, ['remote', 'add', 'origin', origin]);
  return dir;
}
/** A commit by its id, asked for where the copy lacks it: whether GitHub has it. Anything else that fails is NotDone. */
function have(dir, sha) {
  if (holds(dir, sha)) return true;
  try { run(dir, ['fetch', '-q', '--no-tags', 'origin', sha]); } catch (e) {
    if (/not our ref|unadvertised object|remote did not send all|no such remote ref|couldn't find remote ref/i.test(String(e.stderr))) return false;
    throw new NotDone(`Git could not fetch from GitHub (${clean(e.stderr)})`);
  }
  return holds(dir, sha);
}

// ---------- as things stood ----------
/**
 * What each branch's head may have been for a set (the rule, point 2). `today`: name -> head as Git gives it now;
 * `pushes`: GitHub's record, newest first; `from`, `to`: made_at and when the set was put up. Returns name -> [heads],
 * null among them for "not there": the head at `from`, then those it moved to by `to`.
 */
export function headsAt(today, pushes, from, to) {
  const out = new Map([...today].map(([name, sha]) => [name, [sha]]));
  const by = new Map();
  for (const p of [...pushes].reverse()) {
    if (!String(p.ref).startsWith('refs/heads/') || Date.parse(p.timestamp) < from) continue;
    const name = p.ref.slice('refs/heads/'.length);
    if (!by.has(name)) by.set(name, []);
    by.get(name).push(p);
  }
  const real = (sha) => (SHA.test(sha) && sha !== NONE ? sha : null);
  for (const [name, moves] of by) {
    // GitHub's times are whole seconds, so a move in made_at's own second may be on either side of it
    out.set(name, [...new Set([real(moves[0].before), ...moves.filter((p) => Date.parse(p.timestamp) <= to).map((p) => real(p.after))])]);
  }
  return out;
}

/** The head taken for each branch: the set's own where it is one the branch may have had, else the one at made_at. */
export function branchesFor(heads, own) {
  const out = new Map();
  for (const [name, may] of heads) {
    const mine = own.get(name) ?? null;
    const sha = may.includes(mine) ? mine : may[0];
    if (sha) out.set(name, sha);
  }
  return out;
}

const ms = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? t : null; };

/** A pull request of GitHub's REST list as J12's query gives it, its merge commit's words from Git. Its checks and changed files, which no list holds, are left out. */
function nodeOf(p, merges) {
  const merged = p.merged_at != null;
  const m = merged ? merges.get(p.merge_commit_sha) : null;
  return { number: p.number, title: p.title, body: p.body ?? '', state: merged ? 'MERGED' : p.state === 'open' ? 'OPEN' : 'CLOSED', createdAt: p.created_at, mergedAt: p.merged_at ?? null, closedAt: p.closed_at ?? null,
    headRefName: p.head.ref, mergeCommit: merged && p.merge_commit_sha ? { oid: p.merge_commit_sha, ...(m || {}) } : null, changedFiles: null, files: null, commits: { nodes: [] } };
}

/** The words and author of each pull request's merge commit `git` holds, of GitHub's REST list `pulls`: sha -> { message, author }. */
export function mergeWords(git, pulls) {
  const merges = new Map();
  const ids = [...new Set(pulls.filter((p) => p.merged_at && SHA.test(p.merge_commit_sha)).map((p) => p.merge_commit_sha))].filter((sha) => holds(git, sha));
  if (ids.length) {
    const f = text(git, ['log', '-z', '--no-walk=unsorted', '--stdin', '--format=%H%x00%an%x00%B'], `${ids.join('\n')}\n`).split('\0');
    for (let i = 0; i + 2 < f.length; i += 3) merges.set(f[i], { message: f[i + 2].trimEnd(), author: { name: f[i + 1] } });
  }
  return merges;
}

/** The pull requests as the maker takes them (ready-list.mjs `pulls`), of `all` (newest first) and `open`, those `keep` passes alone. A set of version 1 held a v3 project's newest 300, any other none (S-036 AC6). */
export function pullsFor(project, { all, open }, keep, merges = new Map(), version = READY_VERSION) {
  const nodes = all.filter(keep);
  const kept = version === 1 ? nodes.slice(0, PULLS_MAX) : nodes;
  const pages = [];
  for (let i = 0; i === 0 || i < kept.length; i += PAGE) {
    const more = i + PAGE < nodes.length;
    pages.push(JSON.stringify({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: more, endCursor: more ? String(i + PAGE) : null }, nodes: kept.slice(i, i + PAGE).map((p) => nodeOf(p, merges)) } } } }));
  }
  return { project: project.repo, open: [JSON.stringify(open.filter(keep))], pages: project.model === 'v3' || version > 1 ? pages : [] };
}

// ---------- what differs ----------
const keyOf = (x) => { const k = x && typeof x === 'object' && !Array.isArray(x) ? x.id ?? x.sha ?? x.name ?? (x.session !== undefined ? x.session : undefined) : typeof x === 'string' ? x : undefined; return typeof k === 'string' ? k : undefined; };
const kindOf = (v) => (Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v);
/** Every place two values differ: [{ at: [steps], there, again }], `undefined` for one that is not there. The things of a list are matched by their names where each has one of its own. */
export function differences(there, again, at = [], out = []) {
  if (Object.is(there, again)) return out;
  const kind = kindOf(there);
  if (kind !== kindOf(again) || (kind !== 'object' && kind !== 'list')) { out.push({ at, there, again }); return out; }
  if (kind === 'object') {
    for (const k of new Set([...Object.keys(there), ...Object.keys(again)])) differences(there[k], again[k], [...at, k], out);
    return out;
  }
  const named = [there, again].map((l) => new Map(l.map((x) => [keyOf(x), x])));
  if (named.some((m, i) => m.has(undefined) || m.size !== [there, again][i].length)) {
    for (let i = 0; i < Math.max(there.length, again.length); i += 1) differences(there[i], again[i], [...at, i], out);
    return out;
  }
  const [a, b] = named;
  for (const k of new Set([...a.keys(), ...b.keys()])) differences(a.get(k), b.get(k), [...at, k], out);
  const order = (m, o) => [...m.keys()].filter((k) => o.has(k));
  const [x, y] = [order(a, b), order(b, a)];
  const first = x.findIndex((k, i) => k !== y[i]);
  if (first >= 0) out.push({ at: [...at, '(order)'], there: x[first], again: y[first] });
  return out;
}
const pathOf = (d) => d.at.join(' > ');
const bare = ({ made_at, run: _run, ...rest }) => rest;
/**
 * A cut set's records put together again as `reads`, with `new` what its new part says beside them: how they were cut, the
 * steps named and the notes behind them (S-038). A set that isn't cut, or whose halves don't fit, as it is.
 */
export function together(set) {
  if (!set.new || !set.reads) return set;
  const { keep: _, ...said } = set.new;
  try { return { ...set, new: said, reads: joinReads(set.new, set.reads) }; } catch { return set; }
}
/** Two sets ({ list, reads, new }, as `together` gives them) compared whole but for their times and runs. */
export const setDifferences = (there, again) => ['list', 'reads', ...(there.new && again.new ? ['new'] : [])].flatMap((part) => differences(bare(there[part]), bare(again[part]), [part]));

/** The numbers of the pull requests a value names. */
const pullsIn = (v, repo) => {
  const s = JSON.stringify(v) || '';
  const esc = repo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new Set([...s.matchAll(new RegExp(`${esc}/(?:pull|pull request)/(\\d+)(?!\\d)`, 'g'))].map((m) => Number(m[1])));
};

/** Where a difference stands in the list, one in the list's head (S-032) as in the list itself: the head holds the list's own rows. */
const inList = (d) => (d.at[0] === 'list' && d.at[1] === 'head' ? ['list', ...d.at.slice(2)] : d.at);
/** Whether a difference is of a row's number or of an order: what a change elsewhere in the list can move, and what no pull request says of itself. */
const isPlace = (d) => { const at = inList(d); return at[at.length - 1] === '(order)' || (at[3] === 'events' && at[5] === 'number'); };

/** Of the changed pull requests, those whose own row differs in more than its number: only these can have moved anything else. */
export function changedRows(diffs, changed, repo) {
  const rows = new Set(diffs.map((d) => [inList(d), d]).filter(([at, d]) => at[0] === 'list' && at[3] === 'events' && !isPlace(d)).map(([at]) => at[4]));
  return changed.filter((p) => rows.has(`${repo}/pull request/${p.number}`));
}

/**
 * Splits a set's differences (the rule, points 4 and 5) into { hand: [{ ...d, pulls }], real }. `rows`: changedRows's.
 * What rests on a changed pull request, and so is checked by hand:
 * - what a row says, where the row names one that changed; and what the records hold of that one (S-036 AC6);
 * - a row's number, an order, or anything else, only where the own row of one differs (`rows`) and the set made again
 *   without those, or with other words in them, comes out otherwise at that very place (`moved`, the differences from `again`);
 * - the list's key, which holds a fingerprint of every pull request's words and no row.
 * All else is real: a pull request only commented on moves nothing.
 */
export function sortDifferences(diffs, { there, again, changed, rows, repo, moved }) {
  const numbers = changed.map((p) => p.number);
  const eventsOf = (set) => new Map(set.list.built.value.events.map((e) => [e.id, e]));
  const events = [eventsOf(there), eventsOf(again)];
  const merges = new Map(changed.filter((p) => p.merged_at && p.merge_commit_sha).map((p) => [`${repo}/merge/${p.merge_commit_sha}`, p.number]));
  const places = new Set(moved.map(pathOf));
  const hand = [];
  const real = [];
  for (const d of diffs) {
    const pulls = new Set();
    const at = inList(d);
    if (at[0] === 'list' && at[3] === 'events' && typeof at[4] === 'string' && !isPlace(d)) {
      for (const m of events) {
        const e = m.get(at[4]);
        for (const n of e ? pullsIn(e, repo) : []) if (numbers.includes(n)) pulls.add(n);
        for (const [id, n] of merges) if (e && (e.id === id || e.rolls_into === id)) pulls.add(n);
      }
    }
    if (at[0] === 'reads' && at[1] === 'keep' && at[2] === 'pulls' && at[3] === 'list' && at.length > 5) {
      const [a, b] = [there, again].map((s) => s.reads?.keep?.pulls?.list?.[at[4]]?.number);
      if (a === b && numbers.includes(a)) pulls.add(a);
    }
    if (!pulls.size && pathOf(d) === 'list > built > key') for (const n of rows.length ? rows.map((p) => p.number) : numbers) pulls.add(n);
    // a place inside one that moves, or that holds one, is the same place
    if (!pulls.size && rows.length && d.at.some((_, i) => places.has(d.at.slice(0, i + 1).join(' > ')))) for (const p of rows) pulls.add(p.number);
    if (pulls.size) hand.push({ ...d, pulls: [...pulls].sort((x, y) => x - y) }); else real.push(d);
  }
  return { hand, real };
}

// ---------- a set ----------
/** One set of the release, opened and held against what GitHub says of it: its parts, what is wrong added to `faults`, and its packed files' sizes as `packed` ({ list, reads }). */
function opened(set, read, project, faults) {
  const there = {};
  const whole = (a, what) => {
    if (!a.uploader || a.uploader.login !== READY_UPLOADER) faults.push(`GitHub does not record its ${what} as put up by the job`);
    const { body } = read.ask(`repos/${project.repo}/releases/assets/${a.id}`, `the file ${a.name}`, 'application/octet-stream');
    if (a.digest && `sha256:${createHash('sha256').update(body).digest('hex')}` !== a.digest) throw new NotDone(`the file ${a.name} did not come whole`);
    return body;
  };
  const NAMES = { list: 'list', new: 'new records', reads: 'records' };
  for (const part of ['reads', 'new', 'list']) {
    const a = set[part];
    if (!a) continue; // compareSets says so, once it knows whether the job is running
    const body = whole(a, `${part} part`);
    let text = null;
    try { text = gunzipSync(body); } catch { /* it does not open */ }
    const p = set[`packed ${part}`];
    if (p) {
      const name = NAMES[part];
      const packed = whole(p, `packed ${name}`);
      there.packed = { ...there.packed, [part]: packed.length };
      if (text && !opensTo(packed, text)) faults.push(`its packed ${name} ${part === 'list' ? 'does' : 'do'} not open to the text of its ${part} part`);
      if (p.label !== a.label) faults.push(`its packed ${name}${part === 'list' ? "'s" : "'"} run or time is not its ${part} part's`);
    }
    let v = null;
    try { v = JSON.parse(text.toString('utf8')); } catch { /* it does not open */ }
    if (v === null || typeof v !== 'object' || (part === 'list' && !Array.isArray(v.built?.value?.events)) || (part !== 'list' && !Array.isArray(v.keep?.branches?.list)) || (part === 'new' && !Array.isArray(v.right))) { faults.push(`its ${part} part does not open as a ready-made list`); continue; }
    const label = readyLabelOf(a.label);
    if (v.commit !== set.commit || v.version !== set.version || v.part !== part || v.project !== project.repo) faults.push(`its ${part} part names another set than its file's name`);
    if (!label || label.run !== v.run || label.at !== v.made_at) faults.push(`its ${part} part's run or time is not its label's`);
    there[part] = v;
  }
  if (there.list && there.reads && (there.list.run !== there.reads.run || there.list.made_at !== there.reads.made_at)) faults.push('its two parts are of different runs');
  if (there.new && there.reads && (there.new.run !== there.reads.run || there.new.made_at !== there.reads.made_at)) faults.push('its new records are of another run');
  if (there.new && there.reads && !there.reads.cut) faults.push('it has new records, and its reads part holds them all');
  return there;
}

/** What a cut set says of its newest steps (S-038 AC5): { unproved } the kind of key its proof failed on, or { share } how many of them are named. */
function newOf({ list, new: part }) {
  if (part.unproved) return { unproved: clean(part.unproved) };
  if (!Array.isArray(list?.built?.value?.events) || !Array.isArray(part.right)) return {};
  const from = Date.parse(part.from); const ids = new Set(part.right);
  const newest = [...drawnIn(list.built.value, part.keep.files || {})].filter(([, x]) => lastTimeOf(x.e) >= from);
  return { share: newest.length ? newest.filter(([id]) => ids.has(id)).length / newest.length : 1 };
}

/** What readyFileOf says of a file's name, for a packed file. */
const packedOf = (name) => {
  const f = readyFileOf(String(name).replace(/\.br$/, '.gz'));
  return f && name === packedFile(f.version, f.commit, f.part) ? { ...f, part: `packed ${f.part}` } : null;
};

/**
 * The comparison of every set of one project. opts: { project (J7's entry), clone, desk, get (ghGet), say, work (a folder
 * of its own), out (the list to fill) }. Fills and returns [{ version, commit, made_at, run, done, faults, real, hand,
 * changed, notes, packed (its packed files' bytes, { list, reads }, those it has), wait }], so that what was found stands though a later read fails: `done` once a set is compared whole;
 * `wait` where it can't be yet, the job being at work on it.
 */
export async function compareSets({ project, clone, desk, get = ghGet, say = () => {}, work, out = [] }) {
  const git = besides(clone, join(work, 'project.git'), project.repo);
  const code = besides(desk, join(work, 'desk.git'), STOP_REPO);
  const read = reader(get);
  const repo = `repos/${project.repo}`;
  const { v: limit } = read.json('rate_limit', 'its limit');
  const left = limit?.resources?.core?.remaining;
  if (!(left >= NEEDS_CALLS)) throw new NotDone(`GitHub's hourly limit is too near: ${left ?? 'an unknown number of'} calls are left`);

  const asked = Date.now();
  const { v: release } = read.json(`${repo}/releases/tags/${READY_TAG}`, `the release ${READY_TAG}`);
  const sets = new Map();
  for (const a of Array.isArray(release.assets) ? release.assets : []) {
    const f = readyFileOf(a.name) || packedOf(a.name);
    if (!f || a.state !== 'uploaded') continue;
    const k = `${f.version}-${f.commit}`;
    if (!sets.has(k)) sets.set(k, { version: f.version, commit: f.commit });
    sets.get(k)[f.part] = a;
  }
  if (!sets.size) throw new NotDone('there is no set on the release to compare');
  const all = [];
  let running = null;
  for (const s of sets.values()) {
    const r = { version: s.version, commit: s.commit, made_at: null, run: null, done: false, faults: [], real: [], hand: [], changed: [], notes: [] };
    out.push(r);
    const there = opened(s, read, project, r.faults);
    Object.assign(r, { made_at: (there.list || there.reads)?.made_at ?? null, run: (there.list || there.reads)?.run ?? null, ...(there.packed ? { packed: there.packed } : {}) });
    const missing = ['reads', ...(there.reads?.cut ? ['new'] : []), 'list'].filter((part) => !s[part]);
    if (missing.length) {
      running ??= atWork(read, repo, asked);
      const words = `its ${missing[0]} part is not on the release`;
      if (running) r.wait = `${words}, and the job is at work: look again in some minutes`; else r.faults.push(`${words}, and the job is not running`);
    }
    if (there.new) Object.assign(r, newOf(there));
    all.push({ ...s, there: together(there), r });
  }
  const from = (s) => ms((s.there.list || s.there.reads)?.made_at);
  const oldest = Math.min(...all.map(from).filter((t) => t != null));

  // the runs that made them, then today's branches, then what moved since the oldest set: a push between the two reads is in the second
  try { run(git, ['fetch', '-q', '--no-tags', 'origin', '+refs/heads/*:refs/today/*']); } catch (e) { throw new NotDone(`Git could not fetch from GitHub (${clean(e.stderr)})`); }
  const today = new Map(text(git, ['for-each-ref', '--format=%(refname:lstrip=2) %(objectname)', 'refs/today']).split('\n').filter(Boolean).map((l) => l.split(' ')));
  const pushes = [];
  if (Number.isFinite(oldest)) {
    let next = `${repo}/activity?per_page=100`;
    for (let n = 1; next; n += 1) {
      if (n > MAX_ACTIVITY_PAGES) throw new NotDone('GitHub\'s record of pushes is too long to read back to the oldest set');
      const r = read.list(next, 'its record of pushes');
      pushes.push(...r.v);
      next = r.v.length && ms(r.v[r.v.length - 1].timestamp) >= oldest ? r.next : null;
    }
  }
  // the pull requests: the open ones; those changed since the oldest set; and every one into main (for sets of version 1 alone, the newest 300)
  const pulls = { all: [], open: [] };
  const changedSince = new Map();
  for (let next = `${repo}/pulls?state=open&per_page=100`, n = 0; next && n < 3; n += 1) { const r = read.list(next, 'the open pull requests'); pulls.open.push(...r.v); next = r.next; }
  for (let next = `${repo}/pulls?state=all&sort=updated&direction=desc&per_page=100`; next;) {
    const r = read.list(next, 'the pull requests changed since');
    for (const p of r.v) if (ms(p.updated_at) >= oldest) changedSince.set(p.number, p);
    next = r.v.length && ms(r.v[r.v.length - 1].updated_at) >= oldest ? r.next : null;
  }
  if (project.model === 'v3' || all.some((s) => s.version > 1)) {
    const enough = () => all.every((s) => s.version === 1) && pulls.all.filter((p) => ms(p.created_at) < oldest).length > PULLS_MAX;
    for (let next = `${repo}/pulls?state=all&base=${encodeURIComponent(project.defaultBranch)}&sort=created&direction=desc&per_page=100`; next && !enough();) { const r = read.list(next, 'its pull requests'); pulls.all.push(...r.v); next = r.next; }
  }
  const merges = mergeWords(git, pulls.all);

  const finish = (r) => { r.done = true; delete r.unsorted; };
  for (const { r, ...s } of all) {
    if (r.wait) continue;
    if (r.faults.length || !timeOf(r.made_at)) { if (!r.faults.length) r.faults.push('it does not say when it was made'); finish(r); continue; }
    say(`Making ${s.version}-${s.commit.slice(0, 7)} again, as at ${r.made_at}.`);
    const start = from(s);
    const end = ms(s.reads.created_at); // both parts had been made before the first of them was put up
    const { v: job } = read.json(`${repo}/actions/runs/${r.run}`, `the run ${r.run}`);
    if (String(job.path).split('@')[0] !== WORKFLOW || job.head_branch !== project.defaultBranch) r.faults.push('its run is not the job\'s, on main');
    if (!(ms(job.created_at) <= start && start <= end && end <= ms(job.updated_at))) r.faults.push(`its time is not within its run's (${job.created_at} to ${job.updated_at})`);

    // point 6: the code that made it
    if (!have(git, job.head_sha)) { r.faults.push(`GitHub no longer has the run's commit ${job.head_sha}`); finish(r); continue; }
    let pinned = null;
    try { pinned = /^\s*DESK_COMMIT:\s*["']?([0-9a-f]{40})["']?\s*(?:#.*)?$/m.exec(text(git, ['show', `${job.head_sha}:${WORKFLOW}`]))?.[1] ?? null; } catch { /* no such file there */ }
    if (!pinned || !have(code, pinned)) { r.faults.push(pinned ? `GitHub no longer has the desk's code that made it, ${pinned}` : 'its workflow file names no commit of the desk\'s code'); finish(r); continue; }
    r.code = pinned;
    const at = join(work, `desk-${pinned}`);
    mkdirSync(at, { recursive: true });
    execFileSync('tar', ['-x', '-C', at], { input: run(code, ['archive', pinned, 'src']) });
    const config = (await import(pathToFileURL(join(at, 'src/lib/config.js')).href)).default;
    const then = config.projects.find((p) => p.repo === project.repo);
    if (!then) { r.faults.push('the desk\'s code that made it does not know this project'); finish(r); continue; }

    // points 1 and 2: main and the branches
    if (!have(git, s.commit)) { r.faults.push('GitHub no longer has its commit'); finish(r); continue; }
    const heads = headsAt(today, pushes, start, end);
    if (!(heads.get(project.defaultBranch) || []).includes(s.commit)) r.faults.push('GitHub does not record its commit as main\'s head when it was made');
    const own = new Map(s.there.reads.keep.branches.list.map((b) => [b?.name, b?.commit?.sha]));
    const taken = branchesFor(heads, own);
    for (const [name, may] of heads) if (may.length > 1) r.notes.push(`${name} moved while the job ran; ${may.includes(own.get(name) ?? null) ? 'the set holds one of its heads' : 'the set holds none of its heads'}`);
    for (const [name, sha] of taken) if (!have(git, sha)) { r.notes.push(`GitHub no longer has ${name}'s commit ${sha}`); taken.delete(name); }
    const refs = text(git, ['for-each-ref', '--format=delete %(refname)', 'refs/remotes/origin']);
    if (refs) run(git, ['update-ref', '--stdin'], refs);
    run(git, ['update-ref', '--stdin'], [...taken].map(([name, sha]) => `create refs/remotes/origin/${name} ${sha}\n`).join(''));

    // points 3 and 4: the pull requests
    r.changed = [...changedSince.values()].filter((p) => ms(p.updated_at) >= start && ms(p.created_at) <= end).sort((a, b) => a.number - b.number);
    const during = [...new Set([...pulls.all, ...pulls.open].map((p) => ms(p.created_at)).filter((t) => t >= start && t <= end))].sort((a, b) => a - b);
    const make = (given) => {
      const dir = mkdtempSync(join(work, 'made-'));
      try {
        writeFileSync(join(dir, 'pulls.json'), JSON.stringify(given));
        writeFileSync(join(dir, 'stop.json'), '{ "stopped": [], "withdrawn": [] }');
        const { GITHUB_TOKEN, GH_TOKEN, ...rest } = process.env;
        const env = { ...rest, DESK_PACK: 'no' }; // its packed files are compared as they are, not packed again, which takes a minute a set
        const m = spawnSync(process.execPath, [join(at, 'src/tools/ready-list.mjs'), '--project', project.repo, '--clone', git, '--commit', s.commit, '--pulls', join(dir, 'pulls.json'), '--stop', join(dir, 'stop.json'),
          '--now', r.made_at, '--run', r.run, '--out', join(dir, 'set')], { env, maxBuffer: 1 << 26 });
        if (m.status !== 0) throw new NotDone(`the desk's code could not make the set again (${clean(m.stderr)})`);
        const part = (p) => { try { return JSON.parse(gunzipSync(readFileSync(join(dir, 'set', `${s.version}-${s.commit}-${p}.json.gz`))).toString('utf8')); } catch { throw new NotDone(`the desk's code at ${pinned.slice(0, 7)} made no set of version ${s.version}`); } };
        const cut = existsSync(join(dir, 'set', readyFile(s.version, s.commit, 'new')));
        return together({ list: part('list'), reads: part('reads'), ...(cut ? { new: part('new') } : {}), noHead: noHeadOf(m.stdout) });
      } finally { rmSync(dir, { recursive: true, force: true }); }
    };
    // one opened while the job ran may be in it or not (point 3): each moment it may have read them at is tried, and the nearest taken
    let best = null;
    for (const until of [start - 1, ...during]) {
      const keep = (p) => ms(p.created_at) <= until;
      const again = make(pullsFor(then, pulls, keep, merges, s.version));
      const diffs = setDifferences(s.there, again);
      if (!best || diffs.length < best.diffs.length) best = { keep, again, diffs };
      if (!diffs.length) break;
    }
    // S-032 AC3: the code that made it can't make or prove a head for it, so the set and the same made again both lack one
    const { noHead } = best.again;
    if (noHead) (noHead.fault ? r.faults : r.notes).push(noHead.why.replace(/\.$/, ''));
    const { new: mine } = s.there; const { new: its } = best.again;
    if (!mine !== !its) r.faults.push(mine ? 'its records are cut in two, and made again they are not' : 'its records are not cut in two, and made again they are');
    else if (mine && (mine.unproved || null) !== (its.unproved || null)) {
      r.faults.push(mine.unproved ? `it failed its proof, and made again it ${its.unproved ? 'fails on another kind of key' : 'does not'}` : 'made again it fails its proof');
      best.diffs = best.diffs.filter((d) => d.at[0] !== 'new'); // a set that failed names no step and has no notes
    } else if (mine) { const right = new Set(its.right); r.put_right = mine.right.filter((id) => !right.has(id)).length; }
    if (!best.diffs.length) { finish(r); continue; }
    r.unsorted = best.diffs; // told as they are if what follows can't be done
    const changed = r.changed.filter(best.keep);
    const rows = changedRows(best.diffs, changed, project.repo);
    const numbers = new Set(rows.map((p) => p.number));
    const moved = [];
    if (rows.length) {
      const words = 'Milestone: M1\n\nhttps://claude.ai/code/session_0\n\n## What this means for you\n\nOther words.\n\n## Purpose\n\nOther words.\n';
      const other = (p) => (numbers.has(p.number) ? { ...p, title: 'Other words', body: words } : p);
      moved.push(...setDifferences(best.again, make(pullsFor(then, pulls, (p) => best.keep(p) && !numbers.has(p.number), merges, s.version))),
        ...setDifferences(best.again, make(pullsFor(then, { all: pulls.all.map(other), open: pulls.open.map(other) }, best.keep, merges, s.version))));
    }
    Object.assign(r, sortDifferences(best.diffs, { there: s.there, again: best.again, changed, rows, repo: project.repo, moved }));
    r.changed = changed.map((p) => ({ number: p.number, url: `https://github.com/${project.repo}/pull/${p.number}`, updated_at: p.updated_at, during: ms(p.updated_at) <= end, what: whatChanged(p, pushes, start) }));
    finish(r);
  }
  // S-036 J4: the newest small file, read again last, since it takes a call for each pull request
  const small = await compareSmall({ project, assets: release.assets, read, NotDone, workflow: WORKFLOW });
  if (small) out.small = small;
  return Object.assign(out, { calls: read.seen.calls, left: read.seen.left });
}

/** What the desk's code said of a list of 150 KB or more that it gave no head ({ why, fault }), or null; code from before S-032 says nothing. */
function noHeadOf(stdout) {
  try { const { noHead } = JSON.parse(String(stdout).trim().split('\n').pop()); return noHead && typeof noHead.why === 'string' ? noHead : null; } catch { return null; }
}

/** Whether a run of the job is under way, or ended since `asked` (when the release was read), so that it may be half way through the files. */
function atWork(read, repo, asked) {
  const { v } = read.json(`${repo}/actions/workflows/${WORKFLOW.split('/').pop()}/runs?per_page=20`, 'the job\'s runs');
  if (!Array.isArray(v.workflow_runs)) throw new NotDone('GitHub\'s answer for the job\'s runs is not a list');
  return v.workflow_runs.some((x) => x.status !== 'completed' || ms(x.updated_at) >= asked - 60_000);
}

/** What GitHub shows changed of a pull request since `start`, each with its time, and what is left to look for. A branch used again after its pull request closed is no change of it. */
function whatChanged(p, pushes, start) {
  const out = [];
  if (ms(p.merged_at) >= start) out.push(`merged at ${p.merged_at}`);
  else if (ms(p.closed_at) >= start) out.push(`closed at ${p.closed_at}`);
  if (p.head?.repo?.full_name === p.base?.repo?.full_name) for (const m of pushes) if (m.ref === `refs/heads/${p.head.ref}` && ms(m.timestamp) >= start && !(p.closed_at && ms(m.timestamp) > ms(p.closed_at))) out.push(`its branch moved at ${m.timestamp} (${String(m.before).slice(0, 7)} to ${String(m.after).slice(0, 7)})`);
  // GitHub's lists do not say when its words were changed, so that is always left to look at
  out.push(`last changed in any way at ${p.updated_at}; its words may have changed too: look at "edited" on its description, and for a new title in its history`);
  return out;
}

// ---------- what is said ----------
/** S-038 AC5's lines on the sets cut in two: the confirmed steps a phone would put right, and the sets that failed their proof, by the kind of key; and each set that names under 9 in 10 of its newest steps. */
function linesOfCut(rs) {
  const wrong = rs.reduce((n, r) => n + (r.put_right || 0), 0); const failed = rs.filter((r) => r.unproved);
  return [`${wrong} confirmed ${wrong === 1 ? 'step' : 'steps'} would be put right after the full check${wrong ? ': the aim is 0. Tell the owner today' : ''}.`,
    `${failed.length} ${failed.length === 1 ? 'set' : 'sets'} failed ${failed.length === 1 ? 'its' : 'their'} proof${failed.length ? `, on a key of the kind ${[...new Set(failed.map((r) => r.unproved))].join(', ')}. No phone confirms a step early from ${failed.length === 1 ? 'it' : 'them'}` : ''}.`,
    ...rs.filter((r) => r.share < 0.9).map((r) => `Set ${r.version}-${r.commit.slice(0, 7)} names ${Math.floor(r.share * 100)}% of its newest steps, under 9 in 10: the others stay grey until all is read.`)];
}
/** The devices' logs' lines of the project's openings (S-027 AC9): how many confirmed no step early, by cause, and how many steps were put right. A line that can't be read is counted. */
export function linesOfLogs(folder, repo) {
  const lines = []; let said = []; let odd = 0;
  for (const f of readdirSync(folder).filter((x) => x.endsWith('.jsonl')).sort()) for (const l of readFileSync(join(folder, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    try { const v = JSON.parse(l); if (v.event === 'list' && v.project === repo) { said.push(v); if (v.confirmed_ms != null) lines.push(v); } } catch { odd += 1; }
  }
  const none = lines.filter((v) => v.none_early); const by = new Map(); for (const v of none) by.set(clean(v.none_early), (by.get(clean(v.none_early)) || 0) + 1);
  // a page closed right after the draw that ends the grey leaves a line without its times: the steps it notes count all the same (S-053 AC2), but once
  said = said.filter((v) => v.confirmed_ms != null || !lines.some((x) => x.at === v.at));
  const put = said.reduce((n, v) => n + (Array.isArray(v.put_right) ? v.put_right.length : 0), 0); const days = lines.map((v) => String(v.at).slice(0, 10)).sort();
  const open = said.reduce((n, v) => n + (Array.isArray(v.put_right_open) ? v.put_right_open.length : 0), 0);
  return [`${none.length} of ${lines.length} openings confirmed no step early${days.length ? `, ${days[0]} to ${days[days.length - 1]}` : ''}${none.length ? `: ${[...by].sort((a, b) => b[1] - a[1]).map(([why, n]) => `${n} because ${why}`).join('; ')}` : ''}.`,
    `${put} ${put === 1 ? 'step was' : 'steps were'} put right after the full check on the devices.`, ...(open ? [`${open} ${open === 1 ? 'step was' : 'steps were'} still to be told apart.`] : []), ...(odd ? [`${odd} ${odd === 1 ? 'line' : 'lines'} of the logs can't be read.`] : [])];
}
const short = (v) => { const s = v === undefined ? 'nothing' : JSON.stringify(v); return s.length > 160 ? `${s.slice(0, 157)}…` : s; };
/** One set's outcome in lines. Nothing is left out: the list is as long as it has to be. */
export function linesOf(r) {
  const n = (k, what) => `${k} ${what}${k === 1 ? '' : 's'}`;
  const out = [`Set ${r.version}-${r.commit}, made ${r.made_at ?? 'at an unknown time'} by run ${r.run ?? 'unknown'}: ${r.done ? '' : 'NOT FINISHED; so far '}${!r.done && !r.faults.length && !r.unsorted ? 'nothing found, which says nothing of it' : r.unsorted ? `${n(r.unsorted.length, 'difference')} found` : r.faults.length + r.real.length + r.hand.length ? `${n(r.faults.length + r.real.length, 'difference')}, and ${r.hand.length} more to check by hand` : 'the same as made again'}.`];
  for (const f of r.faults) out.push(`  DIFFERENT: ${f}`);
  const line = (d) => `${pathOf(d)}: the set has ${short(d.there)}, made again it has ${short(d.again)}`;
  for (const d of r.real) out.push(`  DIFFERENT: ${line(d)}`);
  if (r.hand.length) {
    out.push('  To check by hand, against each pull request\'s own history on GitHub:');
    for (const p of r.changed.filter((x) => r.hand.some((d) => d.pulls.includes(x.number)))) out.push(`  #${p.number} ${p.url}: ${p.what.join('; ')}${p.during ? '. This was while the job ran, so the set may rightly hold it as before or as after' : ''}`);
    for (const d of r.hand) out.push(`  CHECK (${d.pulls.map((x) => `#${x}`).join(', ')}): ${line(d)}`);
  }
  if (r.unsorted) { out.push(`  ${n(r.unsorted.length, 'difference')} found, not yet told apart by what they rest on:`); for (const d of r.unsorted) out.push(`  FOUND: ${line(d)}`); }
  if (r.wait) out.push(`  NOT FINISHED: ${r.wait}.`);
  for (const x of r.notes) out.push(`  Note: ${x}.`);
  return out;
}
/** The way it ends: 0 the same, 1 a difference, 3 only what is to be checked by hand. */
export const endOf = (rs) => (rs.some((r) => r.faults.length || r.real.length) ? 1 : rs.some((r) => r.hand.length) ? 3 : 0);

export async function main(argv, { get = ghGet, log = console.log, projects = null } = {}) {
  const o = {};
  let work = null;
  const rs = [];
  // what was found is told though the check then stops: a fault already seen must not be lost
  const told = () => {
    for (const r of rs) for (const l of linesOf(r)) log(l);
    const most = (part) => Math.max(0, ...rs.map((r) => (r.packed && r.packed[part]) || 0));
    const sign = timeToLeaveOut({ list: most('list'), reads: Math.max(0, ...rs.map((r) => (r.packed?.reads || 0) + (r.packed?.new || 0))) });
    if (sign) log(sign);
    if (rs.some((r) => r.unproved || r.share != null)) for (const l of linesOfCut(rs)) log(l);
    if (o.logs) for (const l of linesOfLogs(resolve(o.logs), o.project)) log(l);
    const s = rs.small;
    if (s) {
      log(`Small file of checks, made ${s.made_at ?? 'at an unknown time'} by run ${s.run}: ${s.faults.length ? `${s.faults.length} different` : 'the same as read again'}; ${s.lines} lines${s.changed ? `, ${s.changed} changed on GitHub since` : ''}${s.left ? `, ${s.left} pull requests it says it couldn't get to` : ''}.`);
      for (const f of s.faults) log(`  DIFFERENT: ${f}`);
    }
    if (o.report) writeFileSync(o.report, `${JSON.stringify(s ? [...rs, { small: s }] : rs, null, 1)}\n`);
  };
  try {
    for (let i = 0; i < argv.length; i += 2) {
      const k = /^--(project|clone|desk|report|logs)$/.exec(argv[i]);
      if (!k || argv[i + 1] === undefined) throw new NotDone(`can't read ${argv[i]}`);
      o[k[1]] = argv[i + 1];
    }
    for (const k of ['project', 'clone', 'desk']) if (!o[k]) throw new NotDone(`--${k} is needed`);
    const project = (projects || (await import('../lib/config.js')).default.projects).find((p) => p.repo === o.project);
    if (!project) throw new NotDone(`${o.project} is not one of the desk's projects`);
    work = mkdtempSync(join(tmpdir(), 'ready-weekly-'));
    const t0 = performance.now();
    await compareSets({ project, clone: resolve(o.clone), desk: resolve(o.desk), get, say: log, work, out: rs });
    if (rs.some((r) => r.wait)) throw new NotDone('a set lacks a part while the job is at work. Look again in some minutes');
    told();
    const wrong = rs.small ? rs.small.faults.length : 0;
    const code = wrong ? 1 : endOf(rs);
    const count = (f) => rs.reduce((k, r) => k + f(r), 0);
    log(`${o.project}: ${rs.length} ${rs.length === 1 ? 'set' : 'sets'} compared; ${count((r) => r.faults.length + r.real.length) + wrong} different, ${count((r) => r.hand.length)} to check by hand; ${Math.round((performance.now() - t0) / 1000)} seconds, ${rs.calls} calls to GitHub${rs.left == null ? '' : `, ${rs.left} left this hour`}.`);
    if (wrong && !endOf(rs)) log('DIFFERENT: the small file of checks, and no set. Every set stands and nothing is withdrawn; replace that file today (docs/handover/P-005/ready-made-lists.md, "Replace a wrong small file").');
    else log(code === 0 ? 'PASSED: every set is the same as made again.' : code === 3 ? 'NOT PASSED YET: check each one above by hand and write down what you found. One you can\'t show right is a difference.' : `DIFFERENT: withdraw every set made since the last clean check, unless you can show which are right (AC9), and report it today. The record of withdrawn sets is ${STOP_REPO}'s.`);
    return code;
  } catch (e) {
    try { told(); } catch { log('The report could not be written.'); }
    const found = endOf(rs) !== 0 || rs.some((r) => r.unsorted);
    log(`NOT DONE: the check of ${o.project || 'the project'} was not finished, so ${found ? 'it passes nothing. WHAT IS LISTED ABOVE STANDS: act on it as on a finished check, and run it again for the rest' : 'it says nothing of its lists'}: ${e instanceof NotDone ? e.message : clean(e.message)}.`);
    return 2;
  } finally {
    if (work) rmSync(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
