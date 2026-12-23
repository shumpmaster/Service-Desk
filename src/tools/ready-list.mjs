// Makes a project's ready-made list (spec S-027, J2): the two files a new phone's timeline is filled from. Run by each
// project's job (J3) from Service-Desk at one reviewed commit. Nothing but Node's standard library and the desk's code.
//
//   node src/tools/ready-list.mjs stop  --project <owner/repo> --out stop.json [--commit <sha>]
//       reads the stop record (AC9) from Service-Desk's main with no key, and says whether a set may be made
//   GITHUB_TOKEN=… node src/tools/ready-list.mjs pulls --project <owner/repo> --out pulls.json
//       reads the project's pull requests, which Git does not hold, as the desk reads them
//   node src/tools/ready-list.mjs make --project <owner/repo> --repo <a full copy> --pulls pulls.json
//       --at <time, UTC, to the second> --run <the run's number> --out <folder> [--ref origin/main]
//       makes <version>-<commit>-reads.json.gz and -list.json.gz, checks both as the phone will, and prints a line of JSON
//
// How it is made: the desk's own page reader (lib/scheduler.js createPageReader) says what it wants to read, as it does
// on a phone; Git answers in place of GitHub; and the desk's own page code (public/timeline.js deskWorld) builds the list
// from it. So nothing here decides what a list holds. The same copy, pull requests, time and run give the same bytes.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import CONFIG from '../lib/config.js';
import { API, GRAPHQL_URL, MAX_PAGES, PULLS_QUERY, keptCommit, linkPage, pageUrl, pullsVariables, urlsFor } from '../lib/github.js';
import { readTimeline } from '../lib/eventreader.js';
import { parseRecord, recordKind } from '../lib/model.js';
import { PULLS_MAX_PAGES, judgePulls, mergePulls } from '../lib/pulls.js';
import { READY_TAG, READY_VERSION, STOP_PATH, STOP_REPO, checkReady, isRun, isTime, isWithdrawn, keptReadOf, packLedger, readyFile, sha256Of, stopRecordOf } from '../lib/ready.js';
import { PAGE_LEDGER, PAGE_STORE_VERSION, createPageReader, pageFileClass, undatedPageFile } from '../lib/scheduler.js';
import { deskWorld, pageForm } from '../public/timeline.js';

const PAGE = 100;
const SEP = '\u001f';
const END = '\u001e';
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const projectOf = (repo) => {
  const p = CONFIG.projects.find((x) => x.repo === repo);
  if (!p) throw new Error(`${repo} is not one of the desk's projects`);
  return p;
};

// ---------- a repository's records, from Git ----------
const gitIn = (dir) => (args, input) => execFileSync('git', ['-C', dir, '-c', 'core.quotePath=false', ...args], { input, maxBuffer: 1 << 30 });

/** Commits as GitHub's list gives them (REST's form), in the order asked, cut to what the desk keeps. */
function commitsOf(git, args, input) {
  const z = (d) => new Date(d).toISOString().replace('.000Z', 'Z');
  return git(['log', `--format=%H${SEP}%P${SEP}%an${SEP}%ae${SEP}%aI${SEP}%cI${SEP}%B%x1e`, ...args], input).toString('utf8').split(END)
    .map((x) => x.replace(/^\n/, '')).filter(Boolean).map((x) => {
      const [sha, parents, name, email, at, committed, ...message] = x.split(SEP);
      return keptCommit({ sha, parents: parents.split(' ').filter(Boolean).map((p) => ({ sha: p })),
        commit: { message: message.join(SEP).trimEnd(), author: { name, email, date: z(at) }, committer: { date: z(committed) } } });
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

/** What each commit changed against each of its parents, of the paths wanted, in one pass: sha -> [{ parent, paths }]. */
function changesOf(git, head, wanted) {
  const by = new Map();
  let paths = null;
  for (const l of git(['log', '--format=oneline', '--raw', '-m', '--root', '--no-renames', '--no-abbrev', head]).toString('utf8').split('\n')) {
    if (!l) continue;
    if (l[0] === ':') {
      const path = l.slice(l.indexOf('\t') + 1);
      if (wanted.has(path)) paths.add(path);
      continue;
    }
    const sha = l.slice(0, 40);
    const from = /^[0-9a-f]{40} \(from ([0-9a-f]{40})\)/.exec(l);
    paths = new Set();
    if (!by.has(sha)) by.set(sha, []);
    by.get(sha).push({ parent: from ? from[1] : null, paths });
  }
  return by;
}

/**
 * A path's history from `head`, newest first, as `git log <head> -- <path>` and GitHub give it: at a merge that equals a
 * parent for the path, only that parent is followed. Worked out from one pass over the repository (changesOf), since a
 * `git log` for each of some 1,700 files would take minutes.
 */
function historyOf(head, path, commits, changes) {
  const out = [];
  const seen = new Set([head]);
  const queue = [{ sha: head, n: 0 }];
  let n = 0;
  const later = (a, b) => commits.get(a.sha).at - commits.get(b.sha).at || b.n - a.n;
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
function gitAnswers(git, head, tree) {
  const list = commitsOf(git, [head]);
  const bySha = new Map(list.map((c) => [c.sha, c]));
  const light = new Map(list.map((c) => [c.sha, { at: Date.parse(c.commit.committer.date), parents: c.parents.map((p) => p.sha) }]));
  const wanted = new Set([...tree.keys()].filter((p) => p === PAGE_LEDGER || (pageFileClass(p) != null && !undatedPageFile(p))));
  let changes = null;
  const pages = (all, n) => ({ last: Math.max(1, Math.ceil(all.length / PAGE)), page: all.slice((n - 1) * PAGE, n * PAGE) });
  const histories = new Map();
  const odd = new Set();
  const one = {
    list: (it) => { const { last, page } = pages(list, it.page); return { ok: true, last, commits: page }; },
    branches: () => {
      const refs = git(['for-each-ref', '--format=%(refname:lstrip=3) %(objectname)', 'refs/remotes/origin']).toString('utf8').split('\n').filter((l) => l && !l.startsWith('HEAD ')).map((l) => l.split(' '));
      const away = [...new Set(refs.map(([, sha]) => sha))].filter((sha) => !bySha.has(sha));
      const heads = new Map(away.length ? commitsOf(git, ['--no-walk=unsorted', '--stdin'], `${away.join('\n')}\n`).map((c) => [c.sha, c]) : []);
      return { ok: true, next: null, list: refs.map(([name, sha]) => {
        const c = heads.get(sha) || bySha.get(sha);
        // GraphQL's form: no address, and the first two parents
        return { name, commit: { sha, parents: c.parents.slice(0, 2), commit: { message: c.commit.message, author: { name: c.commit.author.name, date: c.commit.author.date }, committer: { date: c.commit.committer.date } } } };
      }) };
    },
    history: (it) => {
      if (!changes) changes = changesOf(git, head, wanted);
      if (!histories.has(it.path)) histories.set(it.path, historyOf(head, it.path, light, changes));
      const { last, page } = pages(histories.get(it.path), it.page);
      return { ok: true, last, oldest: page.length ? bySha.get(page[page.length - 1]) : null, ...(it.path === PAGE_LEDGER || pageFileClass(it.path) === 1 ? { shas: page } : {}) };
    },
  };
  return {
    odd,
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
 * A project's set from a full copy of its repository. opts: { project (J7's entry), dir, ref, pulls (readPulls's answer),
 * at, run }. Returns { commit, list, reads, left }: the two parts as objects, and the texts left out because they are not
 * UTF-8 as written (the phone reads those from GitHub itself, since it could not check them).
 */
export function makeSet({ project, dir, ref = 'origin/main', pulls, at, run }) {
  if (!isTime(at)) throw new Error('--at is a UTC time to the second, such as 2026-12-22T17:42:00Z');
  if (!isRun(String(run))) throw new Error('--run is the run\'s number');
  if (!pulls || pulls.project !== project.repo) throw new Error('the pull requests are not this project\'s');
  const git = gitIn(dir);
  if (git(['rev-parse', '--is-shallow-repository']).toString('utf8').trim() !== 'false') throw new Error('the copy is not a full one (its history is cut)');
  const head = git(['rev-parse', '--verify', `${ref}^{commit}`]).toString('utf8').trim();
  const nowMs = Date.parse(at);
  const tree = new Map(git(['ls-tree', '-r', '-l', '-z', '--full-tree', head]).toString('utf8').split('\0').filter(Boolean).map((l) => {
    const t = l.indexOf('\t');
    const [, type, sha, size] = l.slice(0, t).split(/\s+/);
    return [l.slice(t + 1), { type, sha, size: Number(size) || 0 }];
  }).filter(([, e]) => e.type === 'blob').map(([path, e]) => [path, { sha: e.sha, size: e.size }]));

  // the desk's page reader, answered by Git until it wants nothing more
  const reader = createPageReader({ classOf: pageFileClass, now: () => nowMs });
  const answers = gitAnswers(git, head, tree);
  reader.head(head);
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
    pulls: { ...pullsOf(project, pulls), left: [], current: true, unread: false } };
  const pr = { head: reader.cur, version: reader.version, drawable: reader.drawable(), done: true, lineWhole: true, commits: reader.state.commits, keptAt: null, at: nowMs, built: null,
    form: () => reader.form(project.repo), setBuilt: (b) => reader.setBuilt(b) };
  deskWorld([{ project, model: null, snap }], { states: new Map(), openedAt: nowMs, pageReads: () => pr }, nowMs);
  if (!reader.built) throw new Error('the desk\'s page code built no list');

  // AC2: the steps that will read "Stalled" with time alone, each with the moment and what then changes
  const { form } = pageForm(project.repo, pr, snap);
  const turns = [];
  readTimeline({ now: at, projects: [form] }, { turns });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (turns.length) {
    const later = new Map(readTimeline({ now: new Date(Math.max(...turns.map((t) => Date.parse(t.after))) + 1000).toISOString(), projects: [form] }).events.map((e) => [e.id, e]));
    for (const e of reader.built.value.events) {
      const t = turns.find((x) => x.id === e.id);
      if (t) t.set = Object.fromEntries(Object.entries(later.get(e.id)).filter(([k, v]) => !same(e[k], v)));
    }
  }

  const { built, texts: held, ledger, ...keep } = reader.keep();
  const names = { made: READY_TAG, version: READY_VERSION, project: project.repo, commit: head, at, run: String(run) };
  const versions = Object.keys(ledger.texts);
  const ledgerShas = filesOf(git, versions.map((c) => `${c}:${PAGE_LEDGER}`));
  const laterWork = [...tree].find(([path]) => undatedPageFile(path));
  // from here only the order of keys and the texts' form are this file's: sorted by name, so the same input gives the same bytes
  const sorted = (o, keepIt = () => true) => Object.fromEntries(Object.entries(o).filter(([k]) => keepIt(k)).sort((a, b) => cmp(a[0], b[0])));
  return { commit: head, left: [...answers.odd].sort(),
    list: { ...names, part: 'list', store: PAGE_STORE_VERSION, built, turns, later: laterWork ? held[laterWork[1].sha] : null },
    reads: { ...names, part: 'reads', store: PAGE_STORE_VERSION, keep: { ...keep, keptAt: nowMs, texts: sorted(held, (sha) => !answers.odd.has(sha)),
      ledger: { ...ledger, texts: {} },
      ledgerTexts: packLedger(Object.fromEntries(versions.filter((c) => !answers.odd.has(c)).map((c) => [c, { sha: ledgerShas.get(`${c}:${PAGE_LEDGER}`).sha, text: ledger.texts[c] }]))) } } };
}

/** The set as its two files' bytes, each checked as the phone checks it, and the kept read restored as a phone restores it. */
export async function packSet(set) {
  const files = {};
  for (const part of ['reads', 'list']) {
    const v = set[part];
    const bytes = gzipSync(JSON.stringify(v), { level: 9 });
    const named = { project: v.project, version: v.version, part, commit: v.commit, run: v.run, at: v.at, sha256: await sha256Of(bytes) };
    const r = await checkReady(bytes, named);
    if (!r.ok) throw new Error(`the ${part} part fails the phone's own check: ${r.why}`);
    files[part] = { name: readyFile(v.version, v.commit, part), bytes, sha256: named.sha256, value: r.value };
  }
  const again = createPageReader({ classOf: pageFileClass, now: () => Date.parse(set.list.at) });
  if (!again.restore(keptReadOf(files.reads.value, files.list.value.built)) || !again.drawable()) throw new Error('the set can\'t be restored as a kept read');
  return files;
}

// ---------- the pull requests ----------
/** The desk's J12 judgement of the pull requests' pages: { list, reach, tooMany } (scheduler.js applyPulls and snapshot). */
function pullsOf(project, pulls) {
  if (project.model !== 'v3') return { list: null, reach: 'never', tooMany: false };
  let list = [];
  let tooMany = false;
  for (const raw of pulls.pages) {
    const v = judgePulls(raw);
    if (!v.ok) throw new Error(v.reason);
    list = mergePulls(list, v.pulls);
    tooMany = v.hasNext;
  }
  return { list, reach: 'whole', tooMany };
}

/** The project's pull requests as the desk reads them: GitHub's open list and, in a v3 project, J12's query, as they came. */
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
  if (project.model !== 'v3') return out;
  let after = null;
  for (let n = 1; n <= PULLS_MAX_PAGES; n += 1) {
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
 * gives nothing, its plain file address, which may be some minutes old. Returns { go, read, words, tries, withdrawn }:
 * `go` whether a set may be made, `read` whether the record was read, `withdrawn` this project's withdrawn sets.
 */
export async function readStop(project, { fetch: fetchImpl = fetch, commit = null } = {}) {
  const from = [['GitHub\'s API', `${API}/repos/${STOP_REPO}/contents/${STOP_PATH}?ref=main`, { Accept: 'application/vnd.github.raw+json' }],
    ['GitHub\'s plain file address', `https://raw.githubusercontent.com/${STOP_REPO}/main/${STOP_PATH}`, {}]];
  const tries = [];
  let record = null;
  for (const [where, url, headers] of from) {
    let said;
    try {
      const res = await fetchImpl(url, { headers: { 'User-Agent': 'service-desk-ready-list', ...headers }, signal: AbortSignal.timeout(20_000) });
      const h = (k) => res.headers.get(k);
      const limited = res.status === 429 || (res.status === 403 && (h('x-ratelimit-remaining') === '0' || h('retry-after') != null));
      const left = h('x-ratelimit-remaining') != null ? `, ${h('x-ratelimit-remaining')} of ${h('x-ratelimit-limit')} keyless reads left this hour` : '';
      if (res.ok) record = stopRecordOf(await res.text());
      said = res.ok ? (record ? `read${left}` : 'read, but it is not in its form') : limited ? `limited by GitHub (${res.status}${left})` : res.status === 404 ? 'no such file (404)' : `GitHub answered ${res.status}`;
    } catch (e) {
      said = `no answer (${e && e.name === 'TimeoutError' ? 'over 20 seconds' : 'the connection failed'})`;
    }
    tries.push(`${where}: ${said}`);
    if (record) break;
  }
  const told = `The stop record, asked with no key. ${tries.join('. ')}.`;
  if (!record) return { go: false, read: false, words: `Nothing was made: the stop record could not be read, which counts as stopped. ${told}`, tries, withdrawn: [] };
  const withdrawn = record.withdrawn.filter((w) => w.project === project.repo).map(({ version, commit: c }) => ({ version, commit: c }));
  if (record.stopped.includes(project.repo)) return { go: false, read: true, words: `Nothing was made: this project's list is stopped by the stop record. ${told}`, tries, withdrawn };
  if (commit && isWithdrawn(record, { project: project.repo, version: READY_VERSION, commit })) return { go: false, read: true, words: `Nothing was made: this version, or its set at this commit, is withdrawn. ${told}`, tries, withdrawn };
  return { go: true, read: true, words: `This project's list is not stopped. ${told}`, tries, withdrawn };
}

// ---------- the command ----------
async function main(argv) {
  const [command, ...rest] = argv;
  const o = {};
  for (let i = 0; i < rest.length; i += 2) {
    if (!/^--[a-z]+$/.test(rest[i]) || rest[i + 1] === undefined) throw new Error(`can't read ${rest[i]}`);
    o[rest[i].slice(2)] = rest[i + 1];
  }
  const project = projectOf(o.project);
  if (!o.out) throw new Error('--out is needed');
  if (command === 'stop') {
    const r = await readStop(project, { commit: o.commit || null });
    writeFileSync(o.out, `${JSON.stringify(r)}\n`);
    console.log(r.words);
  } else if (command === 'pulls') {
    if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is needed to read the pull requests');
    const r = await readPulls(project, { token: process.env.GITHUB_TOKEN });
    writeFileSync(o.out, JSON.stringify(r));
    console.log(`read ${r.open.length} pages of open pull requests and ${r.pages.length} of all`);
  } else if (command === 'make') {
    const t0 = performance.now();
    const set = makeSet({ project, dir: o.repo, ref: o.ref, pulls: JSON.parse(readFileSync(o.pulls, 'utf8')), at: o.at, run: o.run });
    const files = await packSet(set);
    mkdirSync(o.out, { recursive: true });
    for (const f of Object.values(files)) writeFileSync(join(o.out, f.name), f.bytes);
    console.log(JSON.stringify({ version: READY_VERSION, commit: set.commit, events: set.list.built.value.events.length, list: files.list.bytes.length, reads: files.reads.bytes.length,
      leftForThePhone: set.left.length, seconds: Math.round(performance.now() - t0) / 1000 }));
  } else throw new Error('stop, pulls or make');
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => { console.error(`ready-list: ${e.message}`); process.exit(1); });
}
