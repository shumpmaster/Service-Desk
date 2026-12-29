// Makes a project's ready-made list (spec S-027, J2): the files a new phone's timeline is filled from. Run by each
// project's job (J3) from Service-Desk at one reviewed commit. Nothing but Node's standard library and the desk's code.
//
//   node src/tools/ready-list.mjs --project <owner/repo> --clone <a full copy> --commit <sha> --pulls <file>
//       --stop <the stop record's file> --now <RFC 3339> --run <the run's number> --out <folder>
//       makes <version>-<commit>-reads.json.gz and -list.json.gz, checks both as the phone will, and prints a line of JSON;
//       and -list.json.br and -reads.json.br, the same two parts packed tighter (S-033, S-037, ready-pack.mjs), each opened
//       again and compared. Without one of them the set stands: whatever is wrong with it is said, and in the job's summary
//       too. DESK_PACK=no leaves both out unsaid (the weekly check, which makes each set again only to compare its two parts).
//       A list of 200 KB or more, as sent, gets a head at its front (S-032, lib/ready-head.js), held against the whole list
//       first (ready-proof.mjs); without a head the set stands, and it is said, in the job's summary too.
//       With the stop record missing or unreadable, or naming this project or set, it makes nothing and says so; that is no error
//   … the same with --against <folder> in the place of --out (AC9's weekly comparison)
//       makes both parts again and compares everything but `made_at` and `run` with the two files there: ends with 0 when
//       they are the same, 1 when they are not (saying where), 2 when they could not be compared. It needs no stop record.
//       A packed file there is held against the part beside it. What the records say that the desk doesn't know is named
//       (S-036 AC8, ready-unknown.mjs); that is no difference
//
// and, for the job (J3), the two reads that need the network:
//   node src/tools/ready-list.mjs stop --project <owner/repo> --commit <sha> --out <what was found> --record <the record's file>
//       reads the stop record (AC9) from Service-Desk's main with no key, and says whether a set may be made
//   GITHUB_TOKEN=… node src/tools/ready-list.mjs pulls --project <owner/repo> --out pulls.json
//       reads the project's pull requests, which Git does not hold, as the desk reads them
//
// How it is made: the desk's own page reader (lib/scheduler.js createPageReader) says what it wants to read, as it does
// on a phone; Git answers in place of GitHub; and the desk's own page code (public/timeline.js deskWorld) builds the list
// from it. So nothing here decides what a list holds. The same copy, commit, pull requests, time and run give the same bytes,
// and another time or run changes only `made_at` and `run`.

import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gunzipSync, gzipSync } from 'node:zlib';
import CONFIG from './first/src/lib/config.js';
import { API, GRAPHQL_URL, MAX_PAGES, PULLS_QUERY, SHA_RE, keptCommit, linkPage, pageUrl, pullsVariables, urlsFor } from './first/src/lib/github.js';
import { readTimeline } from './first/src/lib/eventreader.js';
import { parseRecord, recordKind } from './first/src/lib/model.js';
import { PULLS_ALL_PAGES, judgePulls, timelinePull } from './first/src/lib/pulls.js';
import { statusWord } from './first/src/lib/recordevents.js';
import { READY_TAG, READY_VERSION, STOP_PATH, STOP_REPO, checkReady, isRun, isWithdrawn, keptReadOf, packLedger, packedFile, readyFile, sha256Of, stopRecordOf, timeOf } from './first/src/lib/ready.js';
import { PAGE_LEDGER, PAGE_STORE_VERSION, createPageReader, pageFileClass, undatedPageFile } from './first/src/lib/scheduler.js';
import { deskWorld, pageForm } from './first/src/public/timeline.js';
import { headOf } from './first/src/lib/ready-head.js';
import { opensTo, packSetTexts, timeToLeaveOut } from './first/src/tools/ready-pack.mjs';
import { headDiffers } from './first/src/tools/ready-proof.mjs';
import { unknownIn } from './first/src/tools/ready-unknown.mjs';

const PAGE = 100;
export const HEAD_FROM = 200_000; // S-032 AC2, S-037: a list of fewer bytes than this, as sent (packed), needs no head
const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'; // Git's own name for a tree that holds nothing
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const projectOf = (repo) => {
  const p = CONFIG.projects.find((x) => x.repo === repo);
  if (!p) throw new Error(`${repo} is not one of the desk's projects`);
  return p;
};

// ---------- a repository's records, from Git ----------
// Whatever a person writes in a repository (a message, a name, a file's name) may hold any character but NUL, which Git
// keeps out of all three. So every such field is ended by a NUL (`-z`, `%x00`) and read by its place, never looked for.
const gitIn = (dir) => (args, input) => execFileSync('git', ['-C', dir, '-c', 'core.quotePath=false', '-c', 'i18n.logOutputEncoding=UTF-8', '-c', 'log.showSignature=false', ...args], { input, maxBuffer: 1 << 30 });

/** `git log`'s commits as lists of `fields` (its placeholders), each field ended by a NUL. */
function logOf(git, fields, args, input) {
  const all = git(['log', '-z', `--format=${fields.join('%x00')}`, ...args], input).toString('utf8').split('\0');
  if (all.pop() !== '' || all.length % fields.length) throw new Error('Git\'s list of commits is not in its form');
  const out = [];
  for (let i = 0; i < all.length; i += fields.length) out.push(all.slice(i, i + fields.length));
  return out;
}

/** Git's seconds as GitHub writes a time, or null for one outside the years GitHub can write. */
function atOf(seconds) {
  const ms = /^-?\d+$/.test(seconds) ? Number(seconds) * 1000 : NaN;
  return ms >= Date.UTC(1, 0, 1) && ms <= Date.UTC(9999, 11, 31) ? timeOf(new Date(ms).toISOString()) : null;
}

/** Commits as GitHub's list gives them (REST's form), in the order asked, cut to what the desk keeps. */
function commitsOf(git, args, input) {
  return logOf(git, ['%H', '%P', '%an', '%ae', '%at', '%ct', '%B'], args, input).map(([sha, parents, name, email, at, committed, message]) => {
    if (!SHA_RE.test(sha)) throw new Error('Git\'s list of commits is not in its form');
    return keptCommit({ sha, parents: parents.split(' ').filter(Boolean).map((p) => ({ sha: p })),
      commit: { message: message.trimEnd(), author: { name, email, date: atOf(at) }, committer: { date: atOf(committed) } } });
  });
}

/** Files by their fingerprints or `<commit>:<path>` names: name -> { sha, text, whole }, `whole` false where the text is not the file's own bytes. */
function filesOf(git, names) {
  const out = new Map();
  if (!names.length) return out;
  const all = git(['cat-file', '--batch'], `${names.join('\n')}\n`);
  let i = 0;
  for (const name of names) {
    const nl = all.indexOf(10, i);
    const [sha, type, size] = all.toString('utf8', i, nl).split(' ');
    if (type !== 'blob') throw new Error(`Git holds no file ${name}`);
    const bytes = all.subarray(nl + 1, nl + 1 + Number(size));
    const text = new TextDecoder().decode(bytes); // as the desk's server takes a file's text
    out.set(name, { sha, text, whole: Buffer.from(text, 'utf8').equals(bytes) });
    i = nl + 1 + Number(size) + 1;
  }
  return out;
}

/** Texts by `<commit>:<path>` names, those Git holds: name -> text. */
function textsAt(git, names) {
  if (!names.length) return new Map();
  const there = git(['cat-file', '--batch-check=%(objecttype)'], `${names.join('\n')}\n`).toString('utf8').split('\n');
  const held = names.filter((_, i) => there[i] === 'blob');
  return new Map([...filesOf(git, held)].map(([name, f]) => [name, f.text]));
}

/** What each commit changed against each of its parents, of the paths wanted, in one pass: sha -> [{ parent, paths }]. */
let ALL = null; const WORDS = new Map();
function changesOf(git, head, wanted) {
  if (process.env.S37_ONE) {
    if (!ALL) ALL = changesOf0(git, 'refs/remotes/origin/main', { has: (p) => p === PAGE_LEDGER || pageFileClass(p) != null });
    if (ALL.has(head)) return ALL;
    // commits a trial made on top of main's: only their own changes are worked out
    for (const l of git(['rev-list', '--reverse', '--parents', head, '--not', 'refs/remotes/origin/main']).toString('utf8').trim().split('\n')) {
      const [sha, ...ps] = l.split(' ');
      if (!ALL.has(sha)) ALL.set(sha, (ps.length ? ps : [null]).map((parent) => ({ parent, paths: new Set(git(['diff-tree', '-r', '-z', '--name-only', '--no-renames', parent, sha]).toString('utf8').split('\0').filter((p) => p === PAGE_LEDGER || (p && pageFileClass(p) != null))) })));
    }
    if (ALL.has(head)) return ALL;
  }
  return changesOf0(git, head, wanted);
}
function changesOf0(git, head, wanted) {
  const commits = logOf(git, ['%H', '%T', '%P'], [head]).map(([sha, tree, parents]) => ({ sha, tree, parents: parents.split(' ').filter(Boolean) }));
  const treeOf = new Map(commits.map((c) => [c.sha, c.tree]));
  // Git compares each pair of trees once, and heads its answer with the two asked for: nothing in it but the files' names is a person's
  const pairOf = (c, parent) => `${parent == null ? EMPTY_TREE : treeOf.get(parent)} ${c.tree}`;
  const pairs = new Map(commits.flatMap((c) => (c.parents.length ? c.parents : [null]).map((p) => [pairOf(c, p), new Set()])));
  const all = git(['diff-tree', '--stdin', '-r', '-z', '--raw', '--no-renames', '--no-abbrev'], `${[...pairs.keys()].join('\n')}\n`).toString('utf8');
  const upTo = (end, from) => { const k = all.indexOf(end, from); if (k < 0) throw new Error('Git\'s list of changes is not in its form'); return k; };
  let paths = null;
  for (let i = 0; i < all.length;) {
    if (all[i] === ':') {
      const from = upTo('\0', i) + 1;
      const to = upTo('\0', from);
      const path = all.slice(from, to);
      if (wanted.has(path)) paths.add(path);
      i = to + 1;
    } else {
      const nl = upTo('\n', i);
      paths = pairs.get(all.slice(i, nl));
      if (!paths) throw new Error('Git\'s list of changes is not in its form');
      i = nl + 1;
    }
  }
  return new Map(commits.map((c) => [c.sha, (c.parents.length ? c.parents : [null]).map((parent) => ({ parent, paths: pairs.get(pairOf(c, parent)) }))]));
}

/**
 * A path's history from `head`, newest first, as `git log <head> -- <path>` and GitHub give it: at a merge that equals a
 * parent for the path, only that parent is followed. Worked out from one pass over the repository (changesOf), since a
 * `git log` for each of some 1,700 files would take minutes.
 */
const COMMITS = new Map(); const OWN = new Map(); // a commit never changes
const HISTORY = new Map(); // the trial's own, for speed: `<head> <path>` -> its history, taken over by a later head that only follows on and leaves the path alone
function historyOf(head0, path, commits, changes) {
  let head = head0;
  for (let i = 0; i < 40; i += 1) {
    const kept = HISTORY.get(`${head} ${path}`); if (kept) return kept;
    const { parents } = commits.get(head); const d = (changes.get(head) || [])[0];
    if (parents.length !== 1 || (d && d.paths.has(path))) break;
    head = parents[0];
  }
  if (HISTORY.size > 30_000) HISTORY.clear();
  const out = historyFrom(head, path, commits, changes); HISTORY.set(`${head} ${path}`, out); HISTORY.set(`${head0} ${path}`, out);
  return out;
}
function historyFrom(head, path, commits, changes) {
  const out = [];
  const seen = new Set([head]);
  const queue = [{ sha: head, n: 0 }];
  let n = 0;
  const later = (a, b) => (commits.get(a.sha).at || 0) - (commits.get(b.sha).at || 0) || b.n - a.n;
  while (queue.length) {
    let k = 0;
    for (let i = 1; i < queue.length; i += 1) if (later(queue[i], queue[k]) > 0) k = i;
    const [{ sha }] = queue.splice(k, 1);
    const { parents } = commits.get(sha);
    const diffs = changes.get(sha) || [];
    const touched = (p) => { const d = p == null || parents.length === 1 ? diffs[0] : diffs.find((x) => x.parent === p); return Boolean(d && d.paths.has(path)); };
    if (!parents.length) {
      if (touched(null)) out.push(sha);
      continue;
    }
    const same = parents.find((p) => !touched(p));
    if (!same) out.push(sha);
    for (const p of same ? [same] : parents) if (!seen.has(p)) { seen.add(p); queue.push({ sha: p, n: n += 1 }); }
  }
  return out;
}

/** The page reader's requests (src/lib/api.js pageItemOf) answered from Git in the form the desk's server gives (github.js pageItem). */
function gitAnswers(git, head, tree, mainBranch) {
  const list = commitsOf(git, [head]);
  const bySha = new Map(list.map((c) => [c.sha, c]));
  const light = new Map(list.map((c) => [c.sha, { at: Date.parse(c.commit.committer.date), parents: c.parents.map((p) => p.sha) }]));
  const wanted = new Set([...tree.keys()].filter((p) => p === PAGE_LEDGER || (pageFileClass(p) != null && !undatedPageFile(p))));
  let changes = null;
  const pages = (all, n) => ({ last: Math.max(1, Math.ceil(all.length / PAGE)), page: all.slice((n - 1) * PAGE, n * PAGE) });
  const histories = new Map();
  const changed = () => (changes = changes || changesOf(git, head, wanted));
  const odd = new Set();
  const one = {
    list: (it) => { const { last, page } = pages(list, it.page); return { ok: true, last, commits: page }; },
    branches: () => {
      const refs = git(['for-each-ref', '--format=%(refname:lstrip=3) %(objectname)', 'refs/remotes/origin']).toString('utf8').split('\n').filter((l) => l && !l.startsWith('HEAD ')).map((l) => l.split(' '))
        .map(([name, sha]) => [name, name === mainBranch ? head : sha]); // main is at this set's commit, wherever it stands now
      const away = [...new Set(refs.map(([, sha]) => sha))].filter((sha) => !bySha.has(sha));
      const heads = new Map(away.length ? commitsOf(git, ['--no-walk=unsorted', '--stdin'], `${away.join('\n')}\n`).map((c) => [c.sha, c]) : []);
      return { ok: true, next: null, list: refs.map(([name, sha]) => {
        const c = heads.get(sha) || bySha.get(sha);
        // GraphQL's form: no address, and the first two parents
        return { name, commit: { sha, parents: c.parents.slice(0, 2), commit: { message: c.commit.message, author: { name: c.commit.author.name, date: c.commit.author.date }, committer: { date: c.commit.committer.date } } } };
      }) };
    },
    history: (it) => {
      if (!histories.has(it.path)) histories.set(it.path, historyOf(head, it.path, light, changed()));
      const { last, page } = pages(histories.get(it.path), it.page);
      return { ok: true, last, oldest: page.length ? bySha.get(page[page.length - 1]) : null, ...(it.path === PAGE_LEDGER || pageFileClass(it.path) === 1 ? { shas: page } : {}) };
    },
  };
  return {
    odd,
    /**
     * S-036 AC2: what only the records' earlier versions on main's own line say (scheduler.js `facts`): for each spec and
     * experiment main holds, the word its file held as main first got it, and for a spec the first commit whose text says
     * frozen.
     */
    facts() {
      const paths = [...tree.keys()].filter((p) => pageFileClass(p) === 1 || (/^experiments\//.test(p) && pageFileClass(p) != null));
      const mine = new Set(paths);
      const versions = new Map(paths.map((p) => [p, []]));
      const line = [];
      for (let sha = head; sha; sha = light.get(sha).parents[0]) line.unshift(sha);
      for (const sha of line) for (const p of changed().get(sha)[0].paths) if (mine.has(p)) versions.get(p).push(sha);
      const texts = textsAt(git, [...versions].flatMap(([p, shas]) => shas.map((sha) => `${sha}:${p}`)).filter((n) => !WORDS.has(n)));
      const out = { at: head, frozen: {}, words: {} };
      for (const [p, shas] of versions) {
        const words = shas.map((sha) => { const n = `${sha}:${p}`; if (!WORDS.has(n)) WORDS.set(n, statusWord(texts.get(n))); return [sha, WORDS.get(n)]; }); // kept: a commit's file never changes
        out.words[p] = words.length ? words[0][1] : null;
        const first = pageFileClass(p) === 1 && words.find((x) => x[1] === 'frozen');
        if (first) out.frozen[p] = first[0];
      }
      return out;
    },
    /** S-036 AC5: each open branch's commits that main doesn't hold, oldest first, as GitHub's comparison gives them. */
    branchCommits() {
      const out = {};
      for (const b of one.branches().list) if (!bySha.has(b.commit.sha)) out[b.name] = { head: b.commit.sha, commits: ownOf(b.commit.sha) };
      return out;
      // the trial's own, for speed: a branch whose commits stand one after another is walked by its parents; any other is asked of Git as before
      function ownOf(tip) {
        const own = new Set([tip]); let straight = true;
        for (const queue = [tip]; queue.length;) {
          const sha = queue.pop(); if (!COMMITS.has(sha)) for (const c of commitsOf(git, ['-n', '60', sha])) COMMITS.set(c.sha, c);
          const { parents } = COMMITS.get(sha); const away = parents.filter((p) => !bySha.has(p.sha)); if (away.length && parents.length !== 1) straight = false;
          for (const p of away) if (!own.has(p.sha)) { own.add(p.sha); queue.push(p.sha); }
        }
        if (straight) return [...own].reverse().map((sha) => COMMITS.get(sha));
        const key = `${tip} ${[...own].sort().join()}`; // Git's order of the same commits is the same
        if (!OWN.has(key)) OWN.set(key, commitsOf(git, ['--reverse', '--topo-order', tip, `^${head}`]).map((c) => c.sha));
        return OWN.get(key).map((sha) => COMMITS.get(sha));
      }
    },
    /** Every request of one round, the files among them read in one go. */
    round(items) {
      const nameOf = (it) => (it.k === 'blob' ? it.sha : it.k === 'ledgerAt' ? `${it.ref}:${PAGE_LEDGER}` : null);
      const files = filesOf(git, [...new Set(items.map(nameOf).filter(Boolean))]);
      return items.map((it) => {
        const f = files.get(nameOf(it));
        if (!f) {
          if (!one[it.k]) throw new Error(`the page reader asks for something this maker can't answer: ${it.k}`);
          return one[it.k](it);
        }
        if (!f.whole) odd.add(it.k === 'blob' ? it.sha : it.ref);
        return { ok: true, text: f.text };
      });
    },
  };
}

// ---------- the set ----------
/**
 * A project's set from a full copy of its repository. opts: { project (J7's entry), dir, commit, pulls (readPulls's
 * answer, or GitHub's own list), at, run }. Returns { commit, list, reads, left }: the two parts as objects, and the texts left out because they are not
 * UTF-8 as written (the phone reads those from GitHub itself, since it could not check them).
 */
export function makeSet({ project, dir, commit, pulls: given, at, run }) {
  const madeAt = timeOf(at);
  if (!madeAt) throw new Error('--now is an RFC 3339 time, such as 2026-12-22T17:42:00Z');
  if (!SHA_RE.test(String(commit))) throw new Error('--commit is a full commit');
  const pulls = pullsGiven(project, given);
  if (!isRun(String(run))) throw new Error('--run is the run\'s number');
  const git = gitIn(dir);
  if (git(['rev-parse', '--is-shallow-repository']).toString('utf8').trim() !== 'false') throw new Error('the copy is not a full one (its history is cut)');
  const head = git(['rev-parse', '--verify', `${commit}^{commit}`]).toString('utf8').trim();
  // The list stands as at its commit's own time, not the run's, so a set made again later is the same set; what time alone
  // changes after that moment is in `turns`.
  const asOf = atOf(git(['log', '-1', '--format=%ct', head]).toString('utf8').trim()) || '1970-01-01T00:00:00Z';
  const nowMs = Date.parse(asOf);
  const tree = new Map(git(['ls-tree', '-r', '-l', '-z', '--full-tree', head]).toString('utf8').split('\0').filter(Boolean).map((l) => {
    const t = l.indexOf('\t');
    const [, type, sha, size] = l.slice(0, t).split(/\s+/);
    return [l.slice(t + 1), { type, sha, size: Number(size) || 0 }];
  }).filter(([, e]) => e.type === 'blob').map(([path, e]) => [path, { sha: e.sha, size: e.size }]));

  // the desk's page reader, answered by Git until it wants nothing more
  const reader = createPageReader({ classOf: pageFileClass, now: () => nowMs });
  const answers = gitAnswers(git, head, tree, project.defaultBranch);
  reader.head(head);
  const every = everyPull(pulls);
  reader.given({ facts: answers.facts(), branchCommits: answers.branchCommits(), pulls: every });
  for (let cycle = 1; !reader.done(); cycle += 1) {
    const items = reader.plan(Infinity, { cycle, head, tree });
    if (!items.length || cycle > 50) throw new Error('the page reader stopped before its read was whole');
    reader.apply(items, answers.round(items), cycle);
  }

  // what else the page draws the list from: the session records and the pull requests, as the desk reads them
  const sessions = [...tree].filter(([path]) => recordKind(path, project.model) === 'cos-session');
  const texts = filesOf(git, sessions.map(([, e]) => e.sha));
  const records = new Map(sessions.map(([path, e]) => [path, parseRecord('cos-session', texts.get(e.sha).text, path)]));
  const snap = { tree, records, history: new Map(), head, headAt: null, pullPages: pulls.open, checkPages: [], cards: new Map(),
    pulls: { ...pullsOf(project, every), left: [], current: true, unread: false } };
  const pr = { head: reader.cur, version: reader.version, drawable: reader.drawable(), done: true, lineWhole: true, commits: reader.state.commits, keptAt: null, at: nowMs, built: null,
    form: () => reader.form(project.repo), setBuilt: (b) => reader.setBuilt(b) };
  deskWorld([{ project, model: null, snap }], { states: new Map(), openedAt: nowMs, pageReads: () => pr }, nowMs);
  if (!reader.built) throw new Error('the desk\'s page code built no list');

  // AC2: the steps that will read "Stalled" with time alone, each with the moment and what then changes
  const { form } = pageForm(project.repo, pr, snap);
  const turns = [];
  readTimeline({ now: asOf, projects: [form] }, { turns });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (turns.length) {
    const later = new Map(readTimeline({ now: new Date(Math.max(...turns.map((t) => Date.parse(t.after))) + 1000).toISOString(), projects: [form] }).events.map((e) => [e.id, e]));
    for (const e of reader.built.value.events) {
      const t = turns.find((x) => x.id === e.id);
      if (t) t.set = Object.fromEntries(Object.entries(later.get(e.id)).filter(([k, v]) => !same(e[k], v)));
    }
  }

  const { built, texts: held, ledger, keptAt, branches, ...keep } = reader.keep(); // keptAt, and the branches' time, are the names' made_at (keptReadOf)
  const { at: read, ...branchList } = branches;
  if (keep.pulls && !keep.pulls.list) delete keep.pulls; else if (keep.pulls) keep.pulls = { list: keep.pulls.list }; // as GitHub had them once the job began: made_at again (keptReadOf)
  const names = { kind: READY_TAG, project: project.repo, version: READY_VERSION, commit: head, made_at: madeAt, run: String(run) };
  const versions = Object.keys(ledger.texts);
  const ledgerShas = filesOf(git, versions.map((c) => `${c}:${PAGE_LEDGER}`));
  const laterWork = [...tree].find(([path]) => undatedPageFile(path));
  // from here only the order of keys and the texts' form are this file's: sorted by name, so the same input gives the same bytes
  const sorted = (o, keepIt = () => true) => Object.fromEntries(Object.entries(o).filter(([k]) => keepIt(k)).sort((a, b) => cmp(a[0], b[0])));
  return { commit: head, left: [...answers.odd].sort(),
    list: { ...names, part: 'list', store: PAGE_STORE_VERSION, built, turns, later: laterWork ? held[laterWork[1].sha] : null },
    reads: { ...names, part: 'reads', store: PAGE_STORE_VERSION, keep: { ...keep, branches: branchList, texts: sorted(held, (sha) => !answers.odd.has(sha)),
      ledger: { ...ledger, texts: {} },
      ledgerTexts: packLedger(Object.fromEntries(versions.filter((c) => !answers.odd.has(c)).map((c) => [c, { sha: ledgerShas.get(`${c}:${PAGE_LEDGER}`).sha, text: ledger.texts[c] }]))) } } };
}

/**
 * A list's bytes as sent: packed (S-037). The slow packing is asked only where it decides: it makes a list no larger than
 * the gzip does, and some three fifths of it on the real ones, so never taken for under two fifths.
 */
function sentBytes(text) {
  const gz = gzipSync(text, { level: 9 }).length;
  if (gz < HEAD_FROM || gz * 0.4 >= HEAD_FROM) return gz;
  return brotliCompressSync(text, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: constants.BROTLI_MAX_WINDOW_BITS } }).length;
}

/**
 * A list's head (S-032 J1): { head, why, fault }. `head` is null where the list is small, which needs none, and where the
 * head is too large or doesn't draw what the whole list draws (ready-proof.mjs): then `why` is what the job says of it, and
 * `fault` whether it should have had one: AC2 allows a list whose smallest head is too large to have none.
 */
export function headFor(list) {
  if (sentBytes(JSON.stringify(list)) < HEAD_FROM) return { head: null, why: null, fault: false };
  const none = (words, fault = true) => ({ head: null, fault, why: `The list of ${list.project} has no head, so a phone shows its rows once the whole list has come: ${words}.` });
  let head;
  try { head = headOf(list, (text) => gzipSync(text).length); } catch (e) { return none(`making the head failed (${String(e && e.message).slice(0, 200)})`); }
  if (!head) return none('even the smallest head passes 200 KB', false);
  head = JSON.parse(JSON.stringify(head)); // as the phone reads it
  const differs = headDiffers(list, head);
  return differs ? none(`its head does not draw what the whole list draws (${differs})`) : { head, why: null, fault: false };
}

/** The first part's file: its names and the head on a line of their own, so that a phone can read them before the rest has come, then the list as it is without a head. */
export function listText(list, head) {
  if (!head) return JSON.stringify(list);
  const { store, built, turns, later, ...names } = list;
  return `${JSON.stringify({ ...names, head }).slice(0, -1)},\n${JSON.stringify({ store, built, turns, later }).slice(1)}`;
}

/** The set as its two files' bytes, each checked as the phone checks it, and the kept read restored as a phone restores it; and `noHead` ({ why, fault }) where its list has no head and is not a small one. */
export async function packSet(set) {
  const files = {};
  for (const part of ['reads', 'list']) {
    const v = set[part];
    const { head, why, fault } = part === 'list' ? headFor(v) : {};
    if (why) files.noHead = { why, fault };
    const bytes = gzipSync(part === 'list' ? listText(v, head) : JSON.stringify(v), { level: 9 });
    const named = { project: v.project, version: v.version, part, commit: v.commit, run: v.run, made_at: v.made_at, sha256: await sha256Of(bytes) };
    const r = await checkReady(bytes, named);
    if (!r.ok) throw new Error(`the ${part} part fails the phone's own check: ${r.why}`);
    files[part] = { name: readyFile(v.version, v.commit, part), bytes, sha256: named.sha256, value: r.value };
    if (head) files[part].headEnds = gunzipSync(bytes).indexOf(10) + 1;
  }
  const again = createPageReader({ classOf: pageFileClass, now: () => Date.parse(set.list.made_at) });
  if (!again.restore(keptReadOf(files.reads.value, files.list.value.built)) || !again.drawable()) throw new Error('the set can\'t be restored as a kept read');
  return files;
}

// ---------- the weekly comparison (AC9) ----------
/** Where two values differ, as paths ("built.value.events.3.title"), at most `most`; the order of an object's keys is no difference. */
export function whereDifferent(a, b, most = 20, at = '', out = []) {
  if (out.length >= most || Object.is(a, b)) return out;
  const kind = (v) => (Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v);
  if (kind(a) !== kind(b) || (kind(a) !== 'object' && kind(a) !== 'list')) { out.push(at || 'the whole'); return out; }
  if (Array.isArray(a) && a.length !== b.length) out.push(`${at} (${a.length} and ${b.length})`);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) whereDifferent(a[k], b[k], most, at ? `${at}.${k}` : k, out);
  return out;
}

/** The set made again, against the files of it in `folder`, the packed one where it is there: where they differ, none when they are the same. A head that can't be made or proved is told as one (S-032 AC3); one too large, which may be left out, goes to `note`. */
export function against(set, folder, note = () => {}) {
  const bare = ({ made_at, run, ...rest }) => JSON.parse(JSON.stringify(rest));
  return ['list', 'reads'].flatMap((part) => {
    const bytes = readFileSync(join(folder, readyFile(READY_VERSION, set.commit, part)));
    let text;
    let there;
    try { text = gunzipSync(bytes); there = JSON.parse(text.toString('utf8')); } catch { return [`${part}: it does not open`]; }
    if (there === null || typeof there !== 'object') return [`${part}: it is not a ready-made list`];
    const { head, why, fault } = part === 'list' ? headFor(set.list) : {};
    if (why && !fault) note(why);
    return [...(fault ? [`list: ${why}`] : []), ...whereDifferent(bare(there), bare(head ? { ...set.list, head } : set[part])).map((x) => `${part}: ${x}`),
      ...(packedThere(set, folder, part) && !opensTo(packedThere(set, folder, part), text) ? [`the packed ${part === 'reads' ? 'records: they do' : 'list: it does'} not open to the text of the file beside ${part === 'reads' ? 'them' : 'it'}`] : [])];
  });
}
/** The packed file of the set's `part` in `folder`, or null: a set may stand without one (S-033 AC5). */
const packedThere = (set, folder, part) => { const f = join(folder, packedFile(READY_VERSION, set.commit, part)); return existsSync(f) ? readFileSync(f) : null; };

/** What the project's records at the set's commit say that the desk doesn't know (S-036 AC8). */
function unknownOf(dir, set) {
  const git = gitIn(dir);
  const { files } = set.reads.keep;
  const sessions = git(['ls-tree', '-r', '-z', '--full-tree', '--name-only', set.commit]).toString('utf8').split('\0').filter((p) => /^sessions\/.+\.jsonl$/.test(p));
  const texts = textsAt(git, sessions.map((p) => `${set.commit}:${p}`));
  const all = Object.fromEntries([...Object.entries(files).map(([p, sha]) => [p, set.reads.keep.texts[sha]]), ...sessions.map((p) => [p, texts.get(`${set.commit}:${p}`)])].filter(([, t]) => typeof t === 'string'));
  const bare = set.list.built.value.events;
  const told = new Map(bare.filter((e) => e.kind === 'review').map((e) => [String(e.source).replace(/(?::\d+)?@[0-9a-f]{40}$/, ''), Date.parse(e.recorded_at)]));
  const added = new Map(Object.entries(set.reads.keep.adding).map(([p, a]) => [p, a.sha]));
  const when = new Map(set.reads.keep.commits.map((c) => [c.sha, Date.parse(c.commit.committer.date)]));
  return unknownIn(all, (p) => told.get(p) ?? when.get(added.get(p)) ?? null);
}

// ---------- the pull requests ----------
/**
 * The pull requests as makeSet takes them: readPulls's answer as it stands, or GitHub's own list of the open ones, as its
 * API gives it (an array). An array says nothing of those merged or closed that the desk also reads, so one that holds any
 * is refused: it lacks what the desk takes from J12 for them.
 */
function pullsGiven(project, given) {
  if (Array.isArray(given)) {
    if (given.some((p) => !p || p.state !== 'open')) throw new Error('GitHub\'s own list is taken for the open pull requests only; for the others too, use the file `ready-list.mjs pulls` writes');
    return { project: project.repo, open: [JSON.stringify(given)], pages: [] };
  }
  if (!given || given.project !== project.repo || !Array.isArray(given.open) || !Array.isArray(given.pages)) throw new Error('the pull requests are not this project\'s');
  return given;
}

/** S-036 AC6: every pull request into main, as the timeline draws them, by number; null where only GitHub's open ones were given, or its list was not read to its end. */
function everyPull(pulls) {
  const by = new Map();
  let more = true;
  for (const raw of pulls.pages) {
    const v = judgePulls(raw);
    if (!v.ok) throw new Error(v.reason);
    for (const x of v.pulls) if (!by.has(x.number)) by.set(x.number, timelinePull(x)); // one that moved between two pages: its newer form comes first
    more = v.hasNext;
  }
  return more ? null : [...by.values()].sort((a, b) => b.number - a.number);
}
/** What the page takes of them (scheduler.js snapshot). */
const pullsOf = (project, every) => ({ list: every ? null : project.model === 'v3' ? [] : null, all: every, reach: every || project.model === 'v3' ? 'whole' : 'never', tooMany: false });

/** The project's pull requests: GitHub's open list, and every one by J12's query, to its end (S-036 AC6), as they came. */
export async function readPulls(project, { token, fetch: fetchImpl = fetch }) {
  const headers = { Authorization: `Bearer ${token}`, 'User-Agent': 'service-desk-ready-list', 'X-GitHub-Api-Version': '2022-11-28' };
  const ask = async (url, init = {}) => {
    const res = await fetchImpl(url, { ...init, headers: { ...headers, Accept: 'application/vnd.github+json', ...init.headers } });
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for the pull requests`);
    return { raw: await res.text(), next: linkPage(res.headers.get('Link'), 'next') != null };
  };
  const out = { project: project.repo, open: [], pages: [] };
  for (let n = 1; n <= MAX_PAGES; n += 1) {
    const { raw, next } = await ask(pageUrl(urlsFor(project).pulls, n));
    out.open.push(raw);
    if (!next) break;
  }
  let after = null;
  for (let n = 1; n <= PULLS_ALL_PAGES; n += 1) {
    const { raw } = await ask(GRAPHQL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: PULLS_QUERY, variables: pullsVariables(project, after) }) });
    const v = judgePulls(raw);
    if (!v.ok) throw new Error(v.reason);
    out.pages.push(raw);
    if (!v.hasNext || !v.cursor) break;
    after = v.cursor;
  }
  return out;
}

// ---------- the stop record ----------
/**
 * Reads the stop record with no key and says what follows. Service-Desk is public, so GitHub gives it to anyone, but it
 * limits keyless reads by the machine's address, which GitHub's own machines share. Its API is asked first; where that
 * gives nothing, its plain file address, which may be some minutes old. Returns { go, read, words, tries, withdrawn, text }:
 * `go` whether a set may be made, `read` whether the record was read, `withdrawn` this project's withdrawn sets.
 */
export async function readStop(project, { fetch: fetchImpl = fetch, commit = null } = {}) {
  const from = [['GitHub\'s API', `${API}/repos/${STOP_REPO}/contents/${STOP_PATH}?ref=main`, { Accept: 'application/vnd.github.raw+json' }],
    ['GitHub\'s plain file address', `https://raw.githubusercontent.com/${STOP_REPO}/main/${STOP_PATH}`, {}]];
  const tries = [];
  let record = null;
  let text = null;
  for (const [where, url, headers] of from) {
    let said;
    try {
      const res = await fetchImpl(url, { headers: { 'User-Agent': 'service-desk-ready-list', ...headers }, signal: AbortSignal.timeout(20_000) });
      const h = (k) => res.headers.get(k);
      const limited = res.status === 429 || (res.status === 403 && (h('x-ratelimit-remaining') === '0' || h('retry-after') != null));
      const left = h('x-ratelimit-remaining') != null ? `, ${h('x-ratelimit-remaining')} of ${h('x-ratelimit-limit')} keyless reads left this hour` : '';
      if (res.ok) { text = await res.text(); record = stopRecordOf(text); }
      said = res.ok ? (record ? `read${left}` : 'read, but it is not in its form') : limited ? `limited by GitHub (${res.status}${left})` : res.status === 404 ? 'no such file (404)' : `GitHub answered ${res.status}`;
    } catch (e) {
      said = `no answer (${e && e.name === 'TimeoutError' ? 'over 20 seconds' : 'the connection failed'})`;
    }
    tries.push(`${where}: ${said}`);
    if (record) break;
  }
  const told = `The stop record, asked with no key. ${tries.join('. ')}.`;
  if (!record) return { go: false, read: false, words: `Nothing was made: the stop record could not be read, which counts as stopped. ${told}`, tries, withdrawn: [], text: null };
  const withdrawn = record.withdrawn.filter((w) => w.project === project.repo).map(({ version, commit: c }) => ({ version, commit: c }));
  if (record.stopped.includes(project.repo)) return { go: false, read: true, words: `Nothing was made: this project's list is stopped by the stop record. ${told}`, tries, withdrawn, text };
  if (commit && isWithdrawn(record, { project: project.repo, version: READY_VERSION, commit })) return { go: false, read: true, words: `Nothing was made: this version, or its set at this commit, is withdrawn. ${told}`, tries, withdrawn, text };
  return { go: true, read: true, words: `This project's list is not stopped. ${told}`, tries, withdrawn, text };
}

// ---------- the command ----------
const NEEDED = { stop: ['project', 'commit', 'out', 'record'], pulls: ['project', 'out'], make: ['project', 'clone', 'commit', 'pulls', 'now', 'run'] };

async function main(argv) {
  const command = argv[0] === 'stop' || argv[0] === 'pulls' ? argv[0] : 'make';
  const rest = command === 'make' ? argv : argv.slice(1);
  const o = {};
  for (let i = 0; i < rest.length; i += 2) {
    const k = /^--([a-z]+)$/.exec(rest[i]);
    if (!k || rest[i + 1] === undefined || ![...NEEDED[command], ...(command === 'make' ? ['stop', 'out', 'against'] : [])].includes(k[1])) throw new Error(`can't read ${rest[i]}`);
    o[k[1]] = rest[i + 1];
  }
  for (const k of NEEDED[command]) if (o[k] === undefined) throw new Error(`--${k} is needed`);
  const project = projectOf(o.project);
  if (command === 'stop') {
    const { text, ...r } = await readStop(project, { commit: o.commit });
    if (r.read) writeFileSync(o.record, text);
    writeFileSync(o.out, `${JSON.stringify(r)}\n`);
    console.log(r.words);
    return 0;
  }
  if (command === 'pulls') {
    if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is needed to read the pull requests');
    const r = await readPulls(project, { token: process.env.GITHUB_TOKEN });
    writeFileSync(o.out, JSON.stringify(r));
    console.log(`read ${r.open.length} pages of open pull requests and ${r.pages.length} of all`);
    return 0;
  }
  if ((o.out === undefined) === (o.against === undefined)) throw new Error('--out or --against is needed, not both');
  if (o.out !== undefined) {
    // AC9: missing or unreadable counts as stopped
    let text = null;
    try { text = readFileSync(o.stop, 'utf8'); } catch { /* missing */ }
    const record = text === null ? null : stopRecordOf(text);
    const why = !record ? 'the stop record is missing or can\'t be read, which counts as stopped' : record.stopped.includes(project.repo) ? 'this project\'s list is stopped by the stop record'
      : isWithdrawn(record, { project: project.repo, version: READY_VERSION, commit: o.commit }) ? 'this version, or its set at this commit, is withdrawn' : null;
    if (why) { console.error(`Nothing was made: ${why}.`); return 0; }
  }
  const t0 = performance.now();
  const pulls = JSON.parse(readFileSync(o.pulls, 'utf8'));
  if (Array.isArray(pulls) && project.model === 'v3') console.error('These pull requests are GitHub\'s open list alone, so the set holds none that were merged or closed.');
  const set = makeSet({ project, dir: o.clone, commit: o.commit, pulls, at: o.now, run: o.run });
  if (o.against !== undefined) {
    const bad = against(set, o.against, (words) => console.log(`Note: ${words}`));
    const sign = timeToLeaveOut({ list: packedThere(set, o.against, 'list')?.length, reads: packedThere(set, o.against, 'reads')?.length });
    if (sign) console.log(sign);
    const odd = unknownOf(o.clone, set);
    if (odd.length) console.log(`The records hold what the desk doesn't know:\n${odd.join('\n')}`);
    console.log(bad.length ? `Different from the set made again, at:\n${bad.join('\n')}` : 'The same as the set made again.');
    return bad.length ? 1 : 0;
  }
  const { noHead, ...files } = await packSet(set);
  const say = (words) => { console.error(words); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${words}\n\n`); };
  if (noHead) say(noHead.why);
  mkdirSync(o.out, { recursive: true });
  for (const f of Object.values(files)) writeFileSync(join(o.out, f.name), f.bytes);
  const packed = process.env.DESK_PACK === 'no' ? null : packSetTexts({ list: gunzipSync(files.list.bytes), reads: gunzipSync(files.reads.bytes) }, files.list.headEnds);
  if (packed) {
    for (const part of ['list', 'reads']) if (packed[part].bytes) writeFileSync(join(o.out, packedFile(READY_VERSION, set.commit, part)), packed[part].bytes);
    for (const words of [...packed.words, timeToLeaveOut({ list: packed.list.bytes?.length, reads: packed.reads.bytes?.length })].filter(Boolean)) say(words);
  }
  console.log(JSON.stringify({ version: READY_VERSION, commit: set.commit, events: set.list.built.value.events.length, list: files.list.bytes.length, reads: files.reads.bytes.length,
    ...(packed ? { packed: { list: packed.list.bytes?.length ?? null, reads: packed.reads.bytes?.length ?? null }, level: { list: packed.list.level, reads: packed.reads.level }, packing: packed.seconds } : {}),
    ...(noHead ? { noHead } : {}), // read by the weekly comparison
    leftForThePhone: set.left.length, seconds: Math.round(performance.now() - t0) / 1000 }));
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(`ready-list: ${e.message}`); process.exitCode = process.argv.includes('--against') ? 2 : 1; });
}

export { gitAnswers, gitIn, commitsOf, filesOf, changesOf, historyOf, atOf, projectOf, textsAt };
