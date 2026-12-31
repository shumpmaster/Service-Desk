// A project's page reads as the event reader takes them (moved out of the page's timeline.js for S-038, unchanged): the
// whole read a list is built from (pageForm), and the records behind the reader's door (pageRecords, recordsWith). Used by
// the page, by the worker that confirms a set's newest steps, and by the job. No network, no storage, no DOM.
import { bodyOfWords, openList, PULLS_MAX, timelinePull } from './pulls.js';
import { lineMerges, mergesOf, pullsOfMerges } from './pullcommits.js';
import { sessionFilesOf } from './sessionevents.js';
import { openedFile, pageFileClass, undatedPageFile } from './pagefiles.js';
import { statusWord } from './recordevents.js';

const SESSION_FILE = /^sessions\/chief-of-staff\/[^/]+\.jsonl$/;

/**
 * A project's page reads (S-025) as J1's read form for the event reader (src/lib/eventreader.js): the commits main holds
 * (each record file's adding commit naming the file it adds, AC1), the open branches with each head commit (its title
 * and time from the same GraphQL query), the record files read for the page and the ledger's versions (the desk's
 * `pageReads(name).form()`), the pull requests J12 keeps, and the session lines as read (each parsed file keeps its lines
 * as written). `prior` is the list drawn now, if any: a session it holds whose lines this device has not read yet goes in
 * as it holds it (S-027: a list from a ready-made set loses no event as it is built again). Returns { form, sessionsRead, branchesUnread, base (the desk's
 * form as given) } or null while the page holds no whole read to draw from.
 */
export function pageForm(repo, pr, snap, prior = null) {
  if (!pr || !pr.drawable || typeof pr.form !== 'function') return null;
  const base = pr.form();
  const files = { ...base.files };
  const { read: sessionsRead, unread } = sessionFiles(snap, files);
  const sessionsHeld = heldSessions(prior, unread);
  const line = lineMerges(base.commits, base.main);
  const pulls = settleLeft(pullsOf(snap), base, line, leftUnread(pr, snap)).map(pullForm(repo));
  const pullCommits = { ...base.pull_commits };
  pulls.push(...pullsOfMerges(line, pullsPast(snap), (n) => `https://github.com/${repo}/pull/${n}`));
  withMerges(line, pulls, pullCommits);
  // the files the list may name and does not read (a gate's case, a question's file): named here, read when opened (AC13)
  const known = [...(snap.tree instanceof Map ? snap.tree.keys() : [])].filter(openedFile);
  return { form: { ...base, files, known_paths: known, pulls, pull_commits: pullCommits, ...(sessionsHeld.length ? { sessions_held: sessionsHeld } : {}) }, sessionsRead, branchesUnread: false, base };
}

/**
 * S-038: the page's records as the door takes them (src/lib/door.js). What pageForm works out over main's merges (a merged pull
 * request's head and commits, withMerges; the pull requests past the list, pullsOfMerges) is asked through the door instead
 * (pullcommits.js commitsOfPull, madePulls); `pulls_past` says which numbers no read gives. An earlier list's sessions, which
 * pageForm adds for files not read yet (`sessions_held`), have no place here: the newest steps are built only once every session
 * file changed since the set is read (newest.js `waits`), and a step that asks for a session of another file finds the job's
 * mark for it and stays grey.
 */
export function pageRecords(repo, pr, snap) {
  const base = pr.form(); const files = { ...base.files }; sessionFiles(snap, files); // one main's tree names and the page doesn't hold is the door's to say
  const read = pullsOf(snap); const line = read.some((x) => x.left) ? lineMerges(base.commits, base.main) : [];
  return { ...base, files, known_paths: [...snap.tree.keys()].filter(openedFile), pulls: settleLeft(read, base, line, leftUnread(pr, snap)).map(pullForm(repo)), pulls_past: snap.pulls.past || pullsPast(snap) };
}
/** S-038: the same of records that aren't this page's own reading (src/lib/newest.js): a reader's form, main's tree and head, the session files' texts, the pull requests as `pageRecords` has them, and GitHub's open list as read. */
export function recordsWith(repo, base, { tree, head, sessions, pulls, pages = [] }) {
  const records = new Map(Object.entries(sessions).map(([p, text]) => [p, { lines: [], written: text.replace(/\n$/, '').split('\n') }]));
  return pageRecords(repo, { form: () => base, head, lineWhole: true }, { tree, records, head, pullPages: pages, pulls: { list: null, all: pulls, reach: 'whole', tooMany: false, left: [], current: true, unread: false } });
}
/** A pull request of the page's list in the reader's form. */
const pullForm = (repo) => (x) => ({ number: x.number, title: x.title || '', body: bodyOfWords(x.words),
  state: typeof x.state === 'string' ? x.state.toLowerCase() : null, created_at: x.createdAt || null, merged_at: x.mergedAt || null,
  merge_commit_sha: x.mergeCommit || null, head: { ref: x.head || null, ...(x.headSha ? { sha: x.headSha } : {}) }, html_url: `https://github.com/${repo}/pull/${x.number}`, ...(x.fromMerge ? { from_merge: x.fromMerge } : {}) });

/**
 * What became of the pull requests that left GitHub's open list (`left`, pullsOf), by what the desk holds: merged, where
 * a commit of main names it; else closed, where main stood still as it left, whatever reached main since; else merged,
 * where a merge that names none was made at its head commit (mergesOf). A merged one rests on those commits, marked
 * reconstructed, and keeps the words read while it was open. While the read that says is still to come (`unread`) it stays as last read; once all is read and
 * nothing says, its state is no longer "open" but not recorded. One row each, never a second from the same merge commit.
 */
function settleLeft(pulls, base, line, unread) {
  if (!pulls.some((x) => x.left)) return pulls;
  const merged = mergesOf(base.commits, base.main, line, pulls);
  return pulls.map((x) => {
    if (!x.left) return x;
    const { named, byHead } = merged(x);
    const by = named.length || x.state === 'CLOSED' ? named : byHead;
    const last = by[by.length - 1];
    if (last) return { ...x, state: 'MERGED', mergedAt: last.commit.committer.date, mergeCommit: by.length === 1 ? last.sha : null, fromMerge: by.map((c) => c.sha) };
    return { ...x, state: x.state === 'CLOSED' ? x.state : unread || x.wait ? 'OPEN' : null };
  });
}
/** Whether a read that says what became of a pull request that left the open list is still to come: main's commits up to its head, and J12's at that head. */
export const leftUnread = (pr, snap) => pr.head !== snap.head || !pr.lineWhole || Boolean(snap.pulls && snap.pulls.reach !== 'never' && !snap.pulls.current);

/**
 * S-020 AC1, AC2: a merged pull request's head commit and commits, from its merge commit's parents and the commits held
 * (pullcommits.js), so the event reader gives it who, session and head commit as from a read that holds them. No read.
 */
function withMerges(line, pulls, pullCommits) {
  const merges = new Map(line.map((m) => [m.merge.sha, m]));
  for (const x of pulls) {
    const m = x.merged_at ? merges.get(x.merge_commit_sha) : null;
    if (!m) continue;
    x.head = { ...x.head, sha: m.head.sha };
    pullCommits[x.number] = m.brought;
  }
}

/**
 * S-020 AC2: which merged pull requests no read gives, by number: all of them in a project whose pull requests the desk
 * never reads that way (S-001 J12: v3 projects only), and those before the oldest J12 keeps once its list is read to its
 * end and full (its newest 300). One J12 or GitHub's open list gives is never among them; while a read of them is still to
 * come, or failed before its end, none is (S-020:553: what is not read is never "not recorded").
 */
function pullsPast(snap) {
  const p = snap.pulls || {};
  const held = new Set(pullsOf(snap).map((x) => x.number));
  if (p.reach === 'never') return (n) => !held.has(n);
  const kept = Array.isArray(p.list) ? p.list : [];
  if (p.all) return () => false; // S-036 AC6: the list came with every one
  if (p.reach !== 'whole' || !kept.length || !(p.tooMany || kept.length >= PULLS_MAX)) return () => false;
  // it keeps the last changed, so one it lacks may have any number; while a later read is to come, only one before them all
  const oldest = p.current === false ? kept.reduce((a, x) => Math.min(a, x.number), Infinity) : Infinity;
  return (n) => n < oldest && !held.has(n);
}

const openCache = new WeakMap();
const pullsCache = new WeakMap();
/**
 * The pull requests the timeline draws: those J12 keeps, and GitHub's open list as each poll reads it, from which an open
 * one's title and words come (S-001 J12: "An open pull request's body and title come from J1's open list on every poll"),
 * one opened since J12's last read among them. Only the parts of a body the event reader takes are held (pulls.js
 * bodyWords). Worked out once for each list read.
 */
function openPulls(pages) {
  if (!Array.isArray(pages)) return [];
  if (openCache.has(pages)) return openCache.get(pages);
  const out = openList(pages);
  openCache.set(pages, out);
  return out;
}
export const leftKey = (left) => left.map((x) => `${x.number}${x.state}${x.wait ? '?' : ''}`).join(' ');
export function pullsOf(snap) {
  const p = snap.pulls || {};
  const list = Array.isArray(p.all) ? p.all : Array.isArray(p.list) ? p.list : [];
  const hit = pullsCache.get(list);
  const left = (snap.pulls && snap.pulls.left) || [];
  if (hit && hit.pages === snap.pullPages && hit.left === leftKey(left)) return hit.out;
  const by = new Map(list.filter((x) => x && Number.isInteger(x.number)).map((x) => [x.number, x]));
  const open = new Set();
  for (const x of openPulls(snap.pullPages)) {
    open.add(x.number);
    const k = by.get(x.number);
    if (!k || !k.mergedAt) by.set(x.number, { ...k, ...x });
  }
  // one that left the open list stays, as last read, for settleLeft; what J12 reads of its end afterwards stands
  for (const x of left) {
    const k = by.get(x.number);
    if (!open.has(x.number) && (!k || (k.state === 'OPEN' && !k.mergedAt))) by.set(x.number, { ...k, ...x, left: true });
  }
  const out = [...by.values()];
  pullsCache.set(list, { pages: snap.pullPages, left: leftKey(left), out });
  return out;
}
/** The session lines the desk has read (J16), into `files`; `read` false while any is unread, `unread` naming those. */
export function sessionFiles(snap, files = null) {
  const tree = snap.tree instanceof Map ? snap.tree : new Map();
  const records = snap.records instanceof Map ? snap.records : new Map();
  const unread = [];
  const sizes = [];
  for (const path of tree.keys()) {
    if (!SESSION_FILE.test(path)) continue;
    const r = records.get(path);
    if (r && Array.isArray(r.lines)) {
      // the lines as written, those with the keys the model added later among them (cos.js `written`; J16, J17)
      const raws = Array.isArray(r.written) ? r.written : r.lines.map((l) => l.raw);
      if (files) files[path] = `${raws.join('\n')}\n`;
      sizes.push(`${path}:${raws.length}`);
    } else unread.push(path);
  }
  return { read: !unread.length, unread, key: sizes.join(',') };
}
/** The sessions a list drawn earlier holds of the files `unread`, as the event reader takes them: [{ path, line, session }]. */
const heldSessions = (prior, unread) => { const held = sessionFilesOf(prior); return unread.map((path) => held.get(path)).filter(Boolean); };

// ---------- what was known at a confirmation (S-038 AC4) ----------
const LEDGER = 'docs/LEDGER.md';
/** The pull requests of the list that was drawn then, as far as the page has them: every one while that list still stands, else the few its new records brought. */
const itsPulls = (pr, then) => (pr.setPulls && pr.setCommit === then.commit ? pr.setPulls : null);
/** The pull requests then: the list's own, and over them those GitHub had otherwise by then. One not known of then (`knownThen`) stands as it is now, in `now`. */
const pullsThen = (pr, then, now) => { const own = itsPulls(pr, then); const by = new Map([...(own ? [] : pullsOf(now)), ...(own || then.part), ...then.pulls].map((x) => [x.number, x])); return [...by.values()].sort((a, b) => b.number - a.number); };
/** The numbers of the pull requests the page knew then, where another list or today's reading has taken that one's place; null where it knew them all. Of a step that names another one nothing can be said. */
export const knownThen = (pr, then) => (itsPulls(pr, then) ? null : new Set([...then.part, ...then.pulls, ...openPulls(then.pages)].map((x) => x.number)));
const snapThen = (pr, then, now) => ({ tree: then.tree, records: then.sessions, head: then.head, pullPages: then.pages, pulls: { list: null, all: pullsThen(pr, then, now), reach: 'whole', tooMany: false, left: [], current: true, unread: false } });
/** The branches then: GitHub's list, over its pages. */
const branchesThen = (then) => then.all.filter(([it, a]) => it.k === 'branches' && a.ok).flatMap(([, a]) => a.list || []).filter((b) => b && b.name && b.name !== 'main' && b.commit);
/**
 * Whether the page has read nothing newer since `then` (scheduler.js goEarly's `knew`): main stands where it stood, and so do the branches
 * and the pull requests. The set's older records are no news. With main's head its files are the same, the session files among them.
 */
export function sameThen(pr, snap, then) {
  if (then.head !== pr.head) return false; const known = knownThen(pr, then);
  const now = pr.form(); const main = new Set(now.commits.map((c) => c.sha)); const heads = (l) => JSON.stringify(l.filter((b) => !main.has(b.commit.sha)).map((b) => [b.name, b.commit.sha]).sort());
  const told = (s) => JSON.stringify([...pullsOf(s)].filter((x) => !known || known.has(x.number)).sort((a, b) => a.number - b.number).map((x) => Object.entries(known ? timelinePull(x) : x).sort(([a], [b]) => (a < b ? -1 : 1))));
  return heads(branchesThen(then)) === heads(now.branches) && told(snapThen(pr, then, snap)) === told(snap);
}
/**
 * The page's whole read as it would have stood `then`, as pageForm has it: every record, the old ones too, and of what is newer only
 * what was known at that confirmation. Put together from what the page still holds; null where anything of it is gone, for
 * then nothing may be said of it. `prior`: the list drawn then; `now`: the desk's read of the project as it is drawn.
 */
export function formThen(repo, pr, then, prior, now) {
  const base = pr.form(); const { head, tree } = then; const by = new Map(base.commits.map((c) => [c.sha, c]));
  const answers = then.all.filter(([, a]) => a && a.ok); const others = new Map();
  for (const c of [...Object.values(base.branch_commits).flat(), ...Object.values(then.branches).flatMap((x) => x.commits || []), ...answers.filter(([it]) => it.k === 'compare').flatMap(([, a]) => a.commits || [])]) if (c && !by.has(c.sha)) others.set(c.sha, c);
  /** A commit and all before it, but for those in `stop`: null where one isn't here. */
  const back = (from, stop = null) => { const seen = new Set(); const go = [from]; while (go.length) { const x = go.pop(); if (seen.has(x) || (stop && stop.has(x))) continue; const c = by.get(x) || others.get(x); if (!c) return null; seen.add(x); for (const p of c.parents || []) if (p) go.push(p.sha); } return seen; };
  const had = back(head); const has = back(base.main); if (!had || !has || !has.has(head)) return null;
  const newer = new Set([...has].filter((x) => !had.has(x)));
  // each record main held then: its text, the commit that added it, and a spec's commits
  const files = {}; const adds = new Map(); const changes = new Map(); const put = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  const added = new Map(); const changed = new Map(); for (const c of base.commits) { for (const p of c.adds || []) added.set(p, c.sha); for (const p of c.changes || []) put(changed, p, c.sha); }
  /** The history of a record as it was asked for then: { sha (the commit that added it), changes }. */
  const asked = (p) => { const l = answers.filter(([it]) => it.k === 'history' && it.path === p && it.sha === head); const end = l.find(([it, a]) => (it.page || 1) === (a.last || 1)); return end && end[1].oldest ? { sha: end[1].oldest.sha, changes: l.flatMap(([, a]) => a.shas || []) } : null; };
  for (const [p, { sha }] of tree) {
    const kind = pageFileClass(p); if (kind == null || p === LEDGER) continue;
    const still = pr.blobs.get(p) === sha; if (still && !(p in base.files)) continue; // the full reading does without it too
    const text = still ? base.files[p] : pr.textOf(sha) ?? then.files[p]; if (typeof text !== 'string') return null;
    files[p] = text; if (undatedPageFile(p)) continue;
    const now = added.has(p) && had.has(added.get(p)) ? { sha: added.get(p), changes: changed.get(p) || null } : null; const old = still ? now : asked(p) || pr.past.get(`${p} ${sha}`) || now;
    if (still && !old) continue;
    if (!old || !old.sha || !had.has(old.sha)) return null;
    put(adds, old.sha, p);
    if (kind === 1) { const l = [...new Set([...(old.changes || []), ...(now && now.changes ? now.changes : [])])].filter((x) => had.has(x)); if (!still && !l.length) return null; for (const x of l) put(changes, x, p); }
  }
  // the ledger as main had it then: its newest version of those main's line had
  const versions = Object.keys(base.files_at).filter((x) => !newer.has(x)); const files_at = Object.fromEntries(versions.map((x) => [x, base.files_at[x]]));
  if (tree.has(LEDGER)) { const last = versions[versions.length - 1]; if (!last) { if (LEDGER in base.files) return null; } else { files[LEDGER] = base.files_at[last][LEDGER]; if (added.has(LEDGER)) put(adds, added.get(LEDGER), LEDGER); } }
  // the day a spec was frozen on: the same commit, if main had it then; one frozen then and not told of now can't be made out
  let facts = null;
  if (base.record_facts) {
    const { frozen, words } = base.record_facts; facts = { frozen: {}, words: {} };
    for (const p of Object.keys(files)) { if (p in words) facts.words[p] = words[p]; if (p in frozen && !newer.has(frozen[p])) facts.frozen[p] = frozen[p]; }
    for (const p of Object.keys(files)) if (pageFileClass(p) === 1 && pr.blobs.get(p) !== (tree.get(p) || {}).sha && statusWord(files[p]) === 'frozen' && !(p in facts.frozen)) return null;
  }
  const commits = base.commits.filter((c) => !newer.has(c.sha)).map(({ adds: _, changes: __, ...c }) => ({ ...c, ...(adds.has(c.sha) ? { adds: adds.get(c.sha) } : {}), ...(changes.has(c.sha) ? { changes: changes.get(c.sha) } : {}) }));
  const branches = branchesThen(then).filter((b) => !had.has(b.commit.sha)); const branch_commits = {};
  for (const b of branches) {
    const own = back(b.commit.sha, had); const at = (c) => Date.parse(c.commit.committer.date);
    const pages = answers.filter(([it]) => it.k === 'compare' && it.base === head && it.head === b.commit.sha);
    // as the list has them while the branch stands where it stood: the page's own reading holds only its head
    const its = then.branches[b.name] && then.branches[b.name].head === b.commit.sha ? then.branches[b.name].commits.filter((c) => !had.has(c.sha)) : null;
    if (!own && !pages.length && !its) return null;
    let l = its;
    if (!l && pages.length) l = pages.sort(([x], [y]) => (x.page || 1) - (y.page || 1)).flatMap(([, a]) => a.commits || []).filter((c) => !had.has(c.sha));
    if (!l) {
      // in the order the reading has them in now, where it has them all, for their times alone may give another
      const now_ = (base.branch_commits[b.name] || []).filter((c) => own.has(c.sha));
      l = now_.length === own.size ? now_ : [...own].map((x) => by.get(x) || others.get(x)).sort((x, y) => at(x) - at(y));
    }
    branch_commits[b.name] = l.length ? l : [b.commit];
  }
  const { record_facts: _, ...rest } = base;
  const form = { ...rest, main: head, commits, branches, branch_commits, files, files_at, ...(facts ? { record_facts: facts } : {}) };
  const f = pageForm(repo, { drawable: true, form: () => form, head, lineWhole: true }, snapThen(pr, then, now), prior);
  return f && f.form;
}
