// S-038: the newest steps, before a project's older records are in (specs/S-038.md, AC2 and AC3). The job builds them here from
// the new records alone, to see which it may name (tools/ready-cut.mjs); the phone builds them here with what is newer on GitHub,
// and says which of them lose their grey. Loaded by the page only once a set's new records are in. No network, no storage, no DOM:
// what is to be read is said (`needs`), in the page reader's own requests (scheduler.js), and the answers are handed in.
import { eventsAt } from './ready.js';
import { makeDoor } from './door.js';
import { drawnIn, drawnThrough, lastTimeOf, textsOf, withNewer, wordsOf } from './drawn.js';
import { LEDGER, READER, SESSION, asksThen, closure, hasWord, heldOf, isRecord, kindOf, listTells, nameable, ownShas, readMarks, readNotes, shaOf, sourcePath, sumsOf, treeTells, valueOf, wholeAsks } from './notes.js';
import { lineKeys, pathKeys, sidLed, sidOf, textKeys, verdictWords } from './filing.js';
import { openList } from './pulls.js';
import { pullOf } from './pullof.js';
import { SESSION_ITEMS } from './sessionevents.js';
import { recordsWith } from './pagerecords.js';
import { statusWord } from './recordevents.js';
import { listTree, planNames, timeOf } from './tl-tree.js';
import { pageFileClass, undatedPageFile } from './pagefiles.js';

const MOVED = 'main\'s own line no longer leads to the list\'s commit';
const BIG = 800_000; // bytes: a record this large isn't gone through for its keys (S-038 AC3)
const parentsOf = (c) => (c.parents || []).filter(Boolean).map((p) => p.sha);
const when = (c) => Date.parse(c.commit.committer.date);
const uniq = (a) => [...new Set(a)];
const big = (t) => t.length > BIG / 4 && new TextEncoder().encode(t).length > BIG;
/** The day a spec's own third line says it was frozen on, or ''. */
export function frozenDay(text) { const l = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/, 3)[2] || ''; return /^status:\s*frozen\b/.test(l) ? (/\bfrozen_at:\s*(\d{4}-\d{2}-\d{2})(?=\s|$)/.exec(l) || [])[1] || '' : ''; }

/**
 * The new records in the read form, as the page's reader gives them once it has taken them in (scheduler.js createPageReader, restore and form;
 * tests/desk/s038-form.test.mjs holds the two to each other). The reader itself is too much to send for this (S-051): of a set's part only the
 * job's own first reading is left, with no history grown since and no ledger.
 */
function formOf(repo, keep) {
  const at = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); }; const adds = new Map(); const changes = new Map(); const files = {};
  for (const [p, a] of Object.entries(keep.adding)) if (p in keep.files) at(adds, a.sha, p);
  for (const [p, shas] of Object.entries(keep.changes)) if (p in keep.files) for (const x of shas) at(changes, x, p);
  const main = new Set(keep.commits.map((c) => c.sha)); const commits = [...keep.commits, ...keep.extra.filter((c) => !main.has(c.sha))].map((c) => (adds.has(c.sha) || changes.has(c.sha)
    ? { ...c, ...(adds.has(c.sha) ? { adds: adds.get(c.sha) } : {}), ...(changes.has(c.sha) ? { changes: changes.get(c.sha) } : {}) } : c));
  const branches = keep.branches.list.filter((b) => b && b.name && b.name !== 'main' && b.commit && !main.has(b.commit.sha));
  const own = (b) => { const h = (keep.branchCommits || {})[b.name]; const rest = h && h.head === b.commit.sha ? h.commits.filter((c) => !main.has(c.sha)) : []; return rest.length ? rest : [b.commit]; };
  for (const [p, sha] of Object.entries(keep.files)) if (sha in keep.texts) files[p] = keep.texts[sha];
  return { project: repo, main: keep.cur, commits, branches, branch_commits: Object.fromEntries(branches.map((b) => [b.name, own(b)])),
    ...(keep.facts ? { record_facts: { frozen: keep.facts.frozen, words: keep.facts.words } } : {}), pulls: [], pull_commits: {}, files, files_at: {}, runs: [] };
}
/** The new records' part as the reader has it and what else its file holds. */
export function readPart(repo, part) {
  const base = formOf(repo, part.keep); return { base, held: heldOf(base, { sessions: part.sessions, pulls: (part.keep.pulls || {}).list || [], said: part.said }) };
}
/** The commits the list has a step of, that are on main and not among the records here: main had them before those begin. */
export function olderOf(events, held) {
  const here = new Set([...held.commits.map((c) => c.sha), ...ownShas(held)]);
  return new Set(events.filter((e) => e.kind === 'commit' || e.kind === 'merge').map((e) => shaOf(e.id)).filter((x) => !here.has(x)));
}
/**
 * What the new records alone build at the list's own commit: each step drawn, by id. `pages`: GitHub's open pull requests as the job read them.
 */
export function builtAlone({ repo, part, tree, events, now, pages }) {
  const { base, held } = readPart(repo, part); const older = olderOf(events, held);
  const records = recordsWith(repo, base, { tree, head: base.main, sessions: held.sessions, pulls: held.pulls, pages });
  const { door, book } = makeDoor(records, { names: nameable(tree), older: (x) => older.has(x), sums: sumsOf(records.files, tree) });
  return { held, book, steps: drawnThrough(door, now) };
}

/**
 * A set's newest steps on a phone. `list`: its first part ({ commit, built, turns }); `part`: its new records.
 * Returns:
 *   needs(ctx)   what is still to be read, as the page reader's requests, or [] once `confirm` may be called. ctx: { head, tree
 *                (main's, as the desk last read them), pulls: { changed, more } (those GitHub says changed since the set was made; null
 *                while unread), session(path) (a session file's text, null while unread), short (whether GitHub cut main's tree short) }
 *   take(item, answer)  one request's answer ({ ok, … }); one that failed is asked again, and after three times all stays grey
 *   confirm(now, pages) what loses its grey: { ok (ids), steps (each drawn, by id), all (why everything stays grey, or null), … }
 *   grey         why everything stays grey whatever comes, or null
 * `partial`: only the head of its list is here (S-032). A step nothing newer touches can be confirmed by it, no other: what the rest of
 * the list tells (LISTED) counts as asked and not held. The branches main holds are told by the new records themselves (`said.merged`).
 * `tests` (tools/ready-prove.mjs and the desk's tests; the page hands none): { forget: 'former' | 'freeze', drop: kinds, skip: guards, bare,
 * on: reads on though main's own line has moved }.
 */
export function openNewest({ repo, list, part, partial = false, tests = {} }) {
  const pre = `${repo}/`; const { commit } = list; const { events } = list.built.value; const listed = new Map(events.map((e) => [e.id, e]));
  const listAt = listTime(part, commit); const from = Date.parse(part.from); const drop = new Set(tests.drop || []); const skip = new Set(tests.skip || []);
  let grey = part.unproved ? `the job's own proof of this list failed, on ${part.unproved}` : part.reader !== READER ? 'the notes are another version\'s' : null; // told in the device's log
  let base; let held; let J = null; let tree0 = null; const got = new Map(); const failed = new Map(); let P = null; let last = null; let drawnThen = null; let seenHead;
  try { ({ base, held } = readPart(repo, part)); } catch { grey ||= 'the new records can\'t be read'; }
  const key = (it) => JSON.stringify(it); const older = held ? olderOf(events, held) : new Set(); const merged = new Set(partial && held ? held.said.merged : []); const mine = held ? new Map(held.commits.map((c) => [c.sha, c])) : new Map();

  /** The set's own reading of what main held at its commit: its files must be that tree's, and the notes must read back. */
  function openNotes(a) {
    if (a.truncated === true) { grey = 'main\'s list of files is too long to read'; return; }
    const tree = new Map((a.blobs || []).map(([p, sha]) => [p, { sha }]));
    if (Object.entries(part.keep.files).some(([p, sha]) => (tree.get(p) || {}).sha !== sha)) { grey = 'its records are not the ones main held'; return; }
    try {
      const n = readNotes(part.notes, { names: part.right, events, held, tree, partial });
      J = { ...n, full: closure(n.notes), marked: readMarks(part.marks), asked: asksThen(events, held, tree, commit) };
    } catch { grey = 'the notes can\'t be read'; return; }
    tree0 = tree;
  }

  /** What is newer than the list, as far as it is read: puts what is missing in `want`, or returns the records the phone has with it. */
  function gather(ctx, want) {
    const { head, tree } = ctx; if (ctx.short) { grey = 'main\'s list of files is too long to read'; return null; }
    const ask = (it) => { const a = got.get(key(it)); if (!a && !want.some((x) => key(x) === key(it))) want.push(it); return a || null; };
    const apart = new Set(); // branches GitHub couldn't compare with main
    const all = (it) => { const one = ask({ ...it, page: 1 }); if (!one) return null; const out = [one]; let short = false; for (let n = 2; n <= (one.last || 1); n += 1) { const a = ask({ ...it, page: n }); if (a) out.push(a); else short = true; } return short ? null : out; };
    if (!tree0) { const a = ask({ k: 'tree', sha: commit }); if (a) openNotes(a); if (grey) return null; }
    const newer = []; if (head !== commit) { const pages = all({ k: 'compare', base: commit, head }); if (pages) { if (pages[0].status !== 'ahead') { grey = 'main no longer holds its commit'; return null; } newer.push(...pages.flatMap((p) => p.commits || [])); } }
    // L-0292: main's own line, followed by first parents through the newer commits, must lead to the list's commit. Where it doesn't, or
    // can't be followed all the way, all stays grey and nothing more is asked
    const by = new Map(newer.map((c) => [c.sha, c])); let end = head; for (let c = by.get(end); c; c = by.get(end)) { by.delete(end); end = parentsOf(c)[0]; }
    const moved = head !== commit && !want.some((x) => x.k === 'compare') && end !== commit; if (moved && !tests.on) { grey = MOVED; return null; }
    const branchList = []; for (let after = null; ;) { const a = ask({ k: 'branches', after }); if (!a) break; branchList.push(...(a.list || [])); if (!a.next) break; after = a.next; }
    // the texts and histories below need no branch: they are asked for while the pages of branches still come
    if (want.some((x) => x.k !== 'branches')) return null;

    const newShas = new Set(newer.map((c) => c.sha));
    // the records main's tree shows to have changed: added, changed, gone
    const diff = new Map(); const shaIn = (t, p) => (t.get(p) || {}).sha;
    for (const p of tree.keys()) if (isRecord(p)) { if (!tree0.has(p)) diff.set(p, 'A'); else if (shaIn(tree0, p) !== shaIn(tree, p)) diff.set(p, 'M'); }
    for (const p of tree0.keys()) if (isRecord(p) && !tree.has(p)) diff.set(p, 'D');
    // the reader's own order of files, main's tree's; the texts of those changed are read, one request each
    const files = {}; const bigs = [];
    for (const p of tree.keys()) {
      if (!isRecord(p) || p === LEDGER) continue;
      if (!diff.has(p)) { if (p in held.files) files[p] = held.files[p]; continue; }
      const a = ask({ k: 'blob', sha: shaIn(tree, p) }); if (a && typeof a.text === 'string') { files[p] = a.text; if (big(a.text)) bigs.push(p); }
    }
    const sessions = {}; const sessionDiff = []; let waits = false;
    for (const p of uniq([...tree0.keys(), ...tree.keys()])) if (SESSION.test(p)) {
      if (shaIn(tree0, p) !== shaIn(tree, p)) { sessionDiff.push(p); if (tree.has(p)) { const t = ctx.session(p); if (typeof t === 'string') sessions[p] = t; else waits = true; } } else if (p in held.sessions) sessions[p] = held.sessions[p];
    }
    // the history of each record added, for the commit that added it, and of each spec added or changed: that one whole, where it is short
    const adds1 = new Map(); const history1 = new Map(); const ends1 = new Map(); const extra = [];
    for (const [p, s] of diff) {
      const spec = pageFileClass(p) === 1; if (s === 'D' || p === LEDGER || undatedPageFile(p) || (s === 'M' && !spec)) continue;
      const one = ask({ k: 'history', path: p, sha: head, page: 1 }); if (!one) continue; const n = one.last || 1; const end = n > 1 ? ask({ k: 'history', path: p, sha: head, page: n }) : one; if (!end) continue;
      if (s === 'A' && end.oldest) { adds1.set(p, end.oldest.sha); extra.push(end.oldest); }
      if (!spec) continue;
      // of one with over 200 commits the newest hundred and the oldest are read: its newer ones are among them, or it can't be told
      const read = uniq([...(one.shas || []), ...(end.shas || [])]); history1.set(p, n > 2 ? null : read); if (n > 2) ends1.set(p, read);
      if (n > 2 && (one.shas || []).every((x) => newShas.has(x))) { grey = 'a spec has over 100 newer commits'; return null; }
    }
    // a branch whose head the phone doesn't know is main's, or has commits of its own: compared with main. One main holds, by the list or the
    // commits here, is no branch of its own; else it is open if the new records hold it so, or if its head is newer than the list
    if (!ctx.pulls || want.some((x) => x.k === 'branches')) return null;
    const onMain = (s) => mine.has(s) || newShas.has(s) || older.has(s) || merged.has(s.slice(0, 12)); const known = new Map(held.branches.map((b) => [`${b.name} ${b.commit.sha}`, held.own[b.name]])); const own = {}; const off = [];
    for (const b of branchList) {
      if (!b || !b.name || b.name === 'main' || !b.commit || onMain(b.commit.sha)) continue;
      let cs = known.get(`${b.name} ${b.commit.sha}`);
      if (!cs) { const it = { k: 'compare', base: head, head: b.commit.sha }; const pages = all(it); if (!pages) continue; if (pages[0].apart) apart.add(b.name); cs = pages.flatMap((x) => x.commits || []); if (!cs.some((c) => c.sha === b.commit.sha)) cs = [...cs, b.commit]; }
      const rest = cs.filter((c) => !onMain(c.sha)); own[b.name] = rest.length ? rest : cs.slice(-1); off.push({ name: b.name, commit: own[b.name][own[b.name].length - 1] });
    }
    if (want.length || waits) return null;
    const at = new Map([...held.commits, ...newer].map((c) => [c.sha, c])); const line = []; for (let c = at.get(head); c && newShas.has(c.sha); c = at.get(parentsOf(c)[0])) line.unshift(c.sha);
    // each newer commit's own place on main: the one on main's line that brought it
    const over = new Map(); for (const [n, m] of line.entries()) for (const st = [m]; st.length;) { const x = st.pop(); if (!newShas.has(x) || over.has(x)) continue; over.set(x, { m, n }); st.push(...parentsOf(at.get(x))); }
    const then = (p, m) => (m === head ? { text: files[p] || '' } : ask({ k: 'fileAt', path: p, ref: m }));
    // the word a spec's or an experiment's file held as main got it: the job's for those here, read for a new one
    const words = {}; const frozen = {};
    // a record's own history leaves out a version main got first where a later merge put another branch's in its place. So where a newer step of
    // main's line came before the one that brought commit `c`, and `c` wasn't made on top of it, what main held first can't be told
    const onTopOf = new Map(); const under = (c) => { if (!onTopOf.has(c)) { const s = new Set([c]); for (const st = [c]; st.length;) for (const x of parentsOf(at.get(st.pop()))) if (newShas.has(x) && !s.has(x)) { s.add(x); st.push(x); } onTopOf.set(c, s); } return onTopOf.get(c); };
    const besides = (c, known = []) => (over.has(c) ? line.slice(0, over.get(c).n).filter((m) => !under(c).has(m) && !known.includes(m)) : []);
    const untold = new Map(); // key -> the commits on main's line that may have brought it first
    for (const p of Object.keys(files)) if (hasWord(p)) {
      if (p in held.words && diff.get(p) !== 'A') words[p] = held.words[p]; else if (diff.get(p) === 'A' && over.has(adds1.get(p))) { const b = besides(adds1.get(p)); if (b.length) { untold.set(`fw ${p}`, [...b, over.get(adds1.get(p)).m]); continue; } const t = then(p, over.get(adds1.get(p)).m); if (t) words[p] = statusWord(t.text); }
      if (p in held.frozen && !diff.has(p)) frozen[p] = held.frozen[p];
    }
    // the first commit on main's line whose text says frozen (scheduler.js factNeeds): the job's for a spec here; else, of those changed or added
    // since, the versions main got are read, oldest first. Of an old spec the job's word isn't here: its newer commits are then `unsaid`, and stay grey
    const unsaid = new Set();
    const readOf = (p) => history1.get(p) || ends1.get(p) || [];
    for (const p of history1.keys()) {
      const h = readOf(p);
      if (p in held.frozen) { frozen[p] = held.frozen[p]; continue; }
      if (tests.forget === 'freeze') continue; const isFrozen = statusWord(files[p] || '') === 'frozen';
      const lines = [...new Map(h.filter((s) => over.has(s)).map((s) => [over.get(s).m, over.get(s).n]))].sort((a, b) => a[1] - b[1]).map(([m]) => m);
      if (isFrozen && !(p in held.files) && (diff.get(p) !== 'A' || h.some((s) => !over.has(s)))) { for (const s of [...h, ...lines]) unsaid.add(s); continue; }
      const first = h.filter((s) => over.has(s)).pop(); const more = first ? besides(first, lines) : [];
      if (more.length) { untold.set(`fz ${p}`, [...lines, ...more]); for (const s of [...h, ...lines, ...more]) unsaid.add(s); continue; }
      if (!isFrozen) continue;
      for (const [i, m] of lines.entries()) { const t = i === lines.length - 1 ? { text: files[p] } : then(p, m); if (!t) break; if (statusWord(t.text) === 'frozen') { frozen[p] = m; break; } }
    }
    if (want.length) return null;

    // the commits here, in the order GitHub's own list gives them, from main's head, the latest next; each with the files it added, and the specs it changed
    const commits = []; { const seen = new Set([head]); const q = at.has(head) ? [head] : []; while (q.length) { let k = 0; for (let i = 1; i < q.length; i += 1) if (when(at.get(q[i])) > when(at.get(q[k]))) k = i; const [x] = q.splice(k, 1); commits.push(at.get(x)); for (const p of parentsOf(at.get(x))) if (at.has(p) && !seen.has(p)) { seen.add(p); q.push(p); } } }
    if (commits.length !== at.size) { grey = 'main\'s newer commits don\'t join the list\'s'; return null; }
    const adds0 = new Map(); for (const c of held.commits) for (const p of c.adds || []) adds0.set(p, c.sha);
    const put = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); }; const addsOf = new Map(); const changesOf = new Map();
    for (const p of Object.keys(files)) { const a = diff.get(p) === 'A' ? adds1.get(p) : adds0.get(p); if (a) put(addsOf, a, p); }
    for (const c of held.commits) for (const p of c.changes || []) if (p in files && !diff.has(p)) put(changesOf, c.sha, p);
    for (const p of history1.keys()) for (const s of readOf(p)) put(changesOf, s, p);
    for (const [i, x] of commits.entries()) { const { adds, changes, ...c } = x; commits[i] = { ...c, ...(addsOf.has(c.sha) ? { adds: addsOf.get(c.sha) } : {}), ...(changesOf.has(c.sha) ? { changes: changesOf.get(c.sha) } : {}) }; }
    const open = new Set(held.branches.map((b) => b.commit.sha)); const branches = off.filter((b) => open.has(b.commit.sha) || when(b.commit) > listAt); const drawn = new Set(branches.map((b) => b.name));
    // the pull requests here (the new records'), and those GitHub says changed since
    const { changed } = ctx.pulls; const was = new Set(changed.map((p) => p.number)); const pulls = [...changed, ...held.pulls.filter((p) => !was.has(p.number))].sort((a, b) => b.number - a.number);
    const form = { ...base, main: head, commits, branches, branch_commits: Object.fromEntries(branches.map((b) => [b.name, own[b.name]])), record_facts: { frozen, words }, files };
    return { untold, beside: new Map(), lineOf: (p) => readOf(p).filter((x) => over.has(x)).map((x) => over.get(x).m), head, tree, form, files, sessions, sessionDiff, diff, bigs, adds0, adds1, history1, readOf, newer, newShas, commits: new Map(commits.map((c) => [c.sha, c])), branches, off, own, unsaid, unsure: off.filter((b) => !drawn.has(b.name) || apart.has(b.name)),
      facts: { frozen, words }, pulls, changedPulls: changed, manyPulls: Boolean(ctx.pulls.more), moved };
  }

  /** What the phone knows is newer: the keys it is filed under, now and before, and the records that changed or went. */
  function newerThan(X, book, asked, sums) {
    const { head, tree, diff, files } = X; const keys = new Set(); const changed = new Set(); const put = (ks) => { for (const k of ks || []) keys.add(k); }; const now = book.records;
    const former = (p, t) => (tests.forget === 'former' ? [] : textKeys(p, t, sums));
    for (const c of X.newer) { changed.add(`c ${c.sha}`); put(now.get(`c ${c.sha}`)); }
    for (const [p, s] of diff) {
      changed.add(`f ${p}`); put(pathKeys(p)); if (s !== 'D' && !X.bigs.includes(p)) put(now.get(`f ${p}`)); if (p in held.files) put(former(p, held.files[p]));
      for (const x of X.readOf(p)) keys.add(`rx ${x}`);
      if (/^dispatch-log\//.test(p)) {
        const split = (t) => String(t || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n'); const b = s === 'D' ? [] : split(files[p]); const a = p in held.files ? split(held.files[p]) : null;
        for (let i = 0; i < Math.max(b.length, a ? a.length : 0); i += 1) if (!a || a[i] !== b[i]) { changed.add(`l ${p}:${i + 1}`); put(b[i] && lineKeys(p, i + 1, b[i])); if (tests.forget !== 'former') put(a && a[i] && lineKeys(p, i + 1, a[i])); }
      }
    }
    // a file main holds and the page only names (a gate's case, a question's file)
    for (const [a, b] of [[tree, tree0], [tree0, tree]]) for (const p of nameable(a)) if (!isRecord(p) && !b.has(p)) { changed.add(`f ${p}`); put(pathKeys(p, false)); }
    for (const p of [...X.changedPulls, ...X.gone]) { changed.add(`p ${p.number}`); keys.add(`p ${p.number}`); put(now.get(`p ${p.number}`)); }
    for (const p of X.sessionDiff) { changed.add(`f ${p}`); keys.add(`f ${p}`); put(now.get(`f ${p}`)); if (p in held.sessions) put(former(p, held.sessions[p])); }
    // GitHub's list of branches: each name with its head
    const had = new Set([...held.commits.map((c) => c.sha), ...ownShas(held)]); const b0 = new Map(held.branches.map((b) => [b.name, b.commit])); const b1 = new Map(X.off.map((b) => [b.name, b.commit]));
    for (const n of uniq([...b0.keys(), ...b1.keys()])) {
      const a = b0.get(n); const b = b1.get(n); const was = a ? held.own[n] : []; const is = b ? X.own[n] : []; if (a && b && a.sha === b.sha && was.length === is.length) continue;
      changed.add(`b ${n}`); keys.add(`b ${n}`); if (a) keys.add(`bh ${a.sha}`); if (b) keys.add(`bh ${b.sha}`); const [w, s] = [was, is].map((cs) => new Set(cs.map((c) => c.sha)));
      for (const c of was) { keys.add(`bc ${c.sha}`); if (!s.has(c.sha) && !X.commits.has(c.sha)) changed.add(`c ${c.sha}`); } // a branch's commit may go with it
      for (const c of is) { keys.add(`bc ${c.sha}`); if (!w.has(c.sha)) put(ownKeys(c, had.has(c.sha))); }
    }
    for (const [k, v] of asked) if (k === 'head' ? v || J.asked.get(k) : v !== J.asked.get(k)) keys.add(k);
    return { keys, changed, any: head !== commit || keys.size > 0 || changed.size > 0 };
  }
  /** What a commit of a branch's own is filed under; `known`: one the phone had already, which only that branch is news of. */
  const ownKeys = (c, known) => [`bc ${c.sha}`, ...(known ? [] : [`m ${c.sha}`, ...[sidOf(c), sidLed(c)].filter(Boolean).map((s) => `s ${s}`)])];

  /** Builds every step it can from what is here, told by the door what is known and not held; and what loses its grey by it. */
  function confirm(now, pages = [], { bare = tests.bare === true, drop: d = drop, skip: sk = skip } = {}) {
    if (grey) return { ok: new Set(), steps: new Map(), all: grey, untouched: [] };
    if (!P) throw new Error('something is still to be read');
    if (!last || last.now !== now) last = build(now, pages); const { steps, touchedBy, missing, X } = last;
    const L = new Map(eventsAt(events, list.turns, now).map((e) => [e.id, e])); drawnThen ??= drawnIn(list.built.value); const listStep = (id) => ({ ...drawnThen.get(id), e: L.get(id) });
    const changedFile = (x) => textsOf(x).some((p) => P.diff.has(p) || P.sessionDiff.includes(p));
    const guards = {}; // why everything stays grey
    const ownNew = P.branches.flatMap((b) => P.own[b.name]);
    for (const c of [...P.newer, ...ownNew.filter((x) => when(x) > listAt && !listed.has(`${pre}commit/${x.sha}`))]) for (const m of c.commit.message.matchAll(/This reverts commit ([0-9a-f]{7,40})/g)) if (![...P.commits.keys(), ...ownNew.map((x) => x.sha)].some((x) => x.startsWith(m[1]))) guards.revert = 'something newer reverts a commit that is not here';
    if (P.manyPulls) guards.many = 'over 100 pull requests changed since';
    if (P.moved) guards.moved = MOVED;
    if (P.bigs.length) guards.big = 'a record over 800 KB is new or changed';
    // a step the list lacks is newer only if its own record is
    const names = new Set(part.right); const before = new Set(part.made);
    const notNewer = (e) => {
      const id = e.id.slice(pre.length); const file = (p) => (P.diff.has(p) ? (P.diff.get(p) !== 'A' && !(p in held.files) ? 'its record was not here' : null) : 'its record is not newer');
      if (before.has(e.id)) return 'the new records made it before too, and the list lacks it';
      if (e.kind === 'commit' || e.kind === 'merge') { const sha = shaOf(id); if (P.newShas.has(sha)) return null; const c = ownNew.find((x) => x.sha === sha); return c && when(c) > listAt ? null : 'its commit is not newer'; }
      if (e.kind === 'pull request') return listed.has(e.id) ? 'not a newer pull request' : null;
      if (e.kind === 'branch') { const n = id.slice('branch/'.length); const b = P.branches.find((x) => x.name === n); if (b) return when(b.commit) > listAt ? null : 'a branch whose head is older than the list'; return last.book.pulls().some((p) => p.head && p.head.ref === n && !listed.has(`${pre}pull request/${p.number}`)) ? null : 'a branch of an older pull request'; }
      if (id.includes('#summary-')) return file(id.slice(id.indexOf('/') + 1).replace(/#.*$/, ''));
      const p = sourcePath(e.source); if (!p) return 'no record named';
      return e.kind === 'session start' ? (P.sessionDiff.includes(p) ? null : 'its record is not newer') : file(p);
    };
    // a newer commit dated no later than the last day a spec was frozen on may have frozen one that was changed back: it stays grey, and what it recorded with it
    const lastFrozen = [held.said.frozen, ...Object.entries(P.files).filter(([p]) => /^specs\//.test(p)).map(([, t]) => frozenDay(t))].sort().pop() || '';
    const mayFreeze = (e) => { const s = e.kind === 'commit' ? shaOf(e.id) : !sk.has('filed') && P.adds1.get(sourcePath(e.source)); const c = P.newShas.has(s) && P.commits.get(s); return Boolean(c) && new Date(when(c)).toISOString().slice(0, 10) <= lastFrozen; };
    const all = Object.keys(guards).filter((g) => !sk.has(g)).map((g) => guards[g]).pop() || null; const ok = new Set(); const untouched = [];
    for (const id of part.right) if (L.has(id) && touchedBy(id, d) === null) untouched.push(id);
    const quiet = new Set(untouched);
    for (const [id, x] of steps) {
      if (L.has(id)) {
        if (lastTimeOf(L.get(id)) < from || !names.has(id)) continue; const y = listStep(id);
        if (wordsOf(x, P.head) !== wordsOf(y, commit) || changedFile(x) || changedFile(y)) continue;
        if (!bare && (all || (!quiet.has(id) && missing(id, d) !== null))) continue;
      } else if (partial) continue;
      else if (!bare) {
        if (!(lastTimeOf(x.e) >= from) || (!sk.has('newer') && notNewer(x.e)) || (!sk.has('freeze') && mayFreeze(x.e)) || all || missing(id, d) !== null) continue;
      }
      ok.add(id);
    }
    // a step folded into another goes with it
    const folded = () => { for (let more = true; more;) { more = false; for (const id of ok) { const to = steps.get(id).e.rolls_into; if (to && !ok.has(to)) { ok.delete(id); more = true; } } } };
    if (!bare) folded();
    if (!bare && !sk.has('card')) keepNumbers(ok, steps, L, folded);
    return { ok, steps, all, untouched, any: X.any, turns: last.turns };
  }
  /**
   * THE RULE OF THE NUMBER. A row says its pull request's number itself where it stands alone, and leaves it to the heading where its neighbour
   * is of the same one (tl-tree.js cardsOf). So it rests on what stands beside it, and on nothing else coming to stand there. A grey step whose
   * place isn't sure (`unsettled`) may be missing once all is read, or stand wherever its possible times allow: between two rows of one pull
   * request, which it parts, or beside a row of its own, which it joins. A confirmed row whose number, or whether a heading says it, any of that
   * would change waits; and so does one that has it otherwise on the page meanwhile, or would without the line "Older steps are still being
   * checked", which parts a card and goes in the end. What is folded into a row that waits goes with it (AC3, point 4). The part a
   * session's start or handover stands in rests on that session's commits, and is held the same way. A grey neighbour that is the same as in
   * the list holds nothing back. Don't drop this: it was dropped once, and two locked files went red,
   * tests/acceptance/S-038/s038-newer.test.mjs (J2, "a verdict whose pull request had no spec, and gains a commit that names an old one") and
   * tests/acceptance/S-038/s038-meet.test.mjs.
   */
  function keepNumbers(ok, steps, L, folded) {
    if (!ok.size) return; const { value } = list.built; const plans = planNames(value.plans || {}); const loose = unsettled(ok, steps, L);
    /** Each level's rows, null for a level, with whether that line may stand before each: a step since `from` after one from before it, as tl-page.js olderAt has it. */
    const levels = (events, v, on) => { let old = false;
      const level = (rows, part) => { const row = []; const line = []; for (const x of rows) { row.push(x.children ? null : x.event); const t = x.children ? null : timeOf(x.event); line.push(old && t !== null && t >= from); if (x.children) level(x.children, `${part} / ${x.id || x.code || x.title}`); else if (t !== null) old = t < from; } on(row, line, part); };
      level(listTree({ events, levels: v.levels, plans, sessions: v.sessions || v.sessionsSoFar || [], facts: v.facts || null }), ''); };
    /** What a row says, by its links to the row before and the one after: true, false, or null where it isn't sure. */
    const say = (n, two) => (n === null ? '' : two.includes(true) ? `heading ${n}` : two.includes(null) ? null : `row ${n}`);
    const settled = loose.size ? steps.events.filter((e) => !loose.has(e.id)) : steps.events; const all = (e) => e && pullOf(e, steps.events); const some = (e) => e && pullOf(e, settled);
    const sure = new Map(); // a row's id -> what it says once all is read; null where that isn't sure
    const parts = new Map(); const inPart = (m) => (row, line, part) => { for (const e of row) if (e && SESSION_ITEMS.has(e.kind)) m.set(e.id, part); }; if (loose.size) levels(settled, steps, inPart(parts)); // the parts they stand in with none of `loose`
    levels(steps.events, steps, (row, line, part) => {
      const rows = [{ e: null, by: [] }]; for (const e of [...row, null]) { const d = e && loose.get(e.id); if (d) rows[rows.length - 1].by.push(d); else rows.push({ e, by: [] }); } // `by`: those that may stand after it
      for (let i = 0; i + 1 < rows.length; i += 1) { const [a, b] = [rows[i].e, rows[i + 1].e].map((e) => (e ? timeOf(e) : null)); for (const d of loose.values()) if (d.times.some((t) => (a === null || t >= a) && (b === null || t <= b))) rows[i].by.push(d); }
      const links = rows.slice(0, -1).map((x, i) => { // of the row and the next one: [the row's, the next one's]
        const two = [x.e, rows[i + 1].e]; const [m, n] = two.map((e) => [all(e), some(e)]); const same = m[0] && m[0] === n[0]; const maybe = m.some((p) => p && n.includes(p));
        return [m[0], n[0]].map((p) => (same && m[1] === n[1] ? (x.by.every((d) => d.pull === p) ? true : null) : maybe || (p && x.by.some((d) => d.pull === p)) ? null : false)); });
      for (let i = 1; i + 1 < rows.length; i += 1) if (rows[i].e) { const { e } = rows[i]; sure.set(e.id, all(e) !== some(e) ? null : SESSION_ITEMS.has(e.kind) ? (loose.size && parts.get(e.id) !== part ? null : part) : say(all(e), [links[i - 1][1], links[i][0]])); }
    });
    for (const id of [...ok]) if (sure.get(id) === null) ok.delete(id);
    folded();
    for (let more = true; more;) { // as the page has it meanwhile (drawn.js withNewer)
      more = false; const v = value.facts ? { ...value, events: [...L.values()] } : withNewer({ ...value, events: [...L.values()] }, [...ok].filter((id) => !listed.has(id)).map((id) => steps.get(id))); const way = new Map();
      levels(v.events, v, (row, line, part) => { const pull = row.map((e) => e && pullOf(e, v.events)); const link = (i) => (pull[i] && pull[i] === pull[i - 1] ? (line[i] ? null : true) : false); row.forEach((e, i) => { if (e) way.set(e.id, SESSION_ITEMS.has(e.kind) ? part : say(pull[i], [link(i), link(i + 1)])); }); });
      for (const id of [...ok]) if (way.has(id) && sure.has(id) && way.get(id) !== sure.get(id)) { ok.delete(id); if (!listed.has(id)) more = true; }
      const n = ok.size; folded(); if (ok.size < n) more = true;
    }
  }
  /**
   * The grey steps whose place in the whole reading isn't sure: id -> { pull, times }, `times` those it may have beside the one it has here.
   *  - One the list lacks: it may not come to be.
   *  - One that stands otherwise here than in the list: its place there too.
   *  - One whose record was changed: where a newer commit wasn't made on top of the one that brought the record, the record's history may lead
   *    there now, as when another branch had added the same file. A spec may have been frozen by any of its own newer commits too.
   *  - One whose word, as main first got its record, can't be told: any of the steps of main's line that may have brought it, and its own commits.
   *  - One whose changed or new record's time can't be told at all: any newer commit's.
   */
  function unsettled(ok, steps, L) {
    const out = new Map(); const timesOf = (cs) => uniq(cs.flatMap((c) => [c.commit.committer.date, c.commit.author.date].map((t) => Date.parse(t)))); let every = null;
    for (const [id, x] of steps) {
      if (ok.has(id)) continue; const p = sourcePath(x.e.source); const s = p && P.diff.get(p); const times = []; const miss = missing(id); const was = listed.has(id);
      if (was && timeOf(L.get(id)) !== timeOf(x.e)) times.push(timeOf(L.get(id)));
      const said = ['fw', 'fz'].flatMap((k) => P.untold.get(`${k} ${p}`) || []); if (said.length) times.push(...timesOf([...said, ...P.readOf(p)].map((c) => P.commits.get(c)).filter(Boolean)));
      else if (s && miss && DATES.has(kindOf(miss))) times.push(...(every ??= timesOf(P.newer)));
      else if (s === 'M') times.push(...besideOf(P.adds0.get(p), timesOf), ...(P.history1.has(p) && !(p in held.frozen) ? timesOf([...P.readOf(p), ...P.lineOf(p)].map((c) => P.commits.get(c)).filter(Boolean)) : []));
      if (!was || times.length || (miss && JSON.stringify(drawnThen.get(id).place) !== JSON.stringify(x.place))) out.set(id, { pull: pullOf(x.e, steps.events), times: times.filter(Number.isFinite) });
    }
    return out;
    function missing(id) { return last.missing(id, new Set()); }
  }
  /** The times of the newer commits not made on top of `first`, which main had at the list's. */
  function besideOf(first, timesOf) {
    if (P.beside.has(first)) return P.beside.get(first);
    const all = new Map([...held.commits.map((c) => [c.sha, c]), ...P.commits]); const line = new Set(); for (let c = all.get(commit); c && !line.has(c.sha); c = all.get(parentsOf(c)[0])) line.add(c.sha);
    const on = new Map([[first, true]]); if (!all.has(first)) for (const x of line) on.set(x, true); // it came before all that is here
    for (const c of P.newer) for (const st = [c.sha]; st.length;) { const x = st[st.length - 1]; const ps = on.has(x) ? [] : parentsOf(all.get(x)).filter((y) => all.has(y)); const wait = ps.filter((y) => !on.has(y)); if (wait.length) st.push(...wait); else { if (!on.has(x)) on.set(x, ps.some((y) => on.get(y))); st.pop(); } }
    const got = timesOf(P.newer.filter((c) => !on.get(c.sha))); P.beside.set(first, got); return got;
  }
  function build(now, pages) {
    const { head, tree } = P; const still = new Set(openList(pages || []).map((p) => p.number));
    P.gone = P.pulls.filter((p) => p.state === 'OPEN' && !still.has(p.number)); // open by the list, and neither among those open into main now nor told to have changed: it goes into another branch now
    const records = recordsWith(repo, P.form, { tree, head, sessions: P.sessions, pulls: P.pulls, pages }); const names = nameable(tree);
    const told = listTells(repo, events, held, new Set(P.pulls.map((p) => p.number))); const heads = new Set(P.branches.flatMap((b) => P.own[b.name].map((c) => c.sha))); const commitHere = (x) => P.commits.has(x) || heads.has(x);
    const stray = new Set(); for (const b of P.unsure) { stray.add(`b ${b.name}`); stray.add(`bh ${b.commit.sha}`); for (const c of P.own[b.name]) for (const k of ownKeys(c, commitHere(c.sha))) stray.add(k); } // its commits were read
    for (const k of [...P.untold.keys(), ...P.gone.flatMap((p) => [`p ${p.number}`, `ph ${p.head}`])]) stray.add(k);
    for (const c of P.unsaid) stray.add(`rx ${c}`); // it may have frozen an old spec: the job's word on that isn't here
    const checks = [...P.diff.keys()].some((p) => /^reviews\/[^/]+\/critic\.md$/.test(p) && [...tree.keys()].some((g) => g.startsWith(p.slice(0, -'critic.md'.length)) && isRecord(g) && !(g in P.files)));
    const history = (p) => { // the commits that added or changed a record: all here, or not
      if (!(p in P.files)) return false; const s = P.diff.get(p);
      const shas = pageFileClass(p) === 1 ? (s ? P.history1.get(p) : held.said.whole.includes(p) ? [] : null) : s === 'A' ? (P.adds1.has(p) ? [P.adds1.get(p)] : null) : P.adds0.has(p) ? [P.adds0.get(p)] : null;
      return Boolean(shas) && shas.every((x) => P.commits.has(x));
    };
    const byTree = treeTells(tree, { files: P.files, sessions: P.sessions, words: P.facts.words, frozen: P.facts.frozen }, history); const memo = new Map();
    const kept = (k) => {
      if (memo.has(k)) return memo.get(k); const t = kindOf(k); let yes;
      if (k === '*' || k === 'now' || stray.has(k)) yes = true; else if (k === 'head' || t === 'has' || t === 'be') yes = false; else if (k === 'kc') yes = checks;
      else if (t === 'm') yes = !commitHere(valueOf(k)); else yes = byTree(k) || told.has(k) || J.marked(k) || (partial && LISTED.has(t));
      memo.set(k, yes); return yes;
    };
    const texts = sumsOf(records.files, tree); const was = sumsOf(held.files, tree0); const sums = { text: texts.text, words: texts.words };
    const { door, book } = makeDoor(records, { names, kept, older: (x) => older.has(x) && !P.commits.has(x), sums }); const turns = []; const steps = drawnThrough(door, now, turns);
    const verdict = (t) => { const w = verdictWords(t); return w && `vw ${sums.words(w)}`; };
    const X = newerThan(P, book, wholeAsks(book.has, book.head(), records.files, (n) => kept(`spr ${n}`)), { sameWords: (t) => `t ${was.text(t)}`, verdict });
    const fresh = closure(book.notes()); const seen = new Map();
    // a key of a commit the head doesn't name: touched where anything newer touches one of its kind that isn't known here
    const named = partial ? new Set([...held.commits.map((c) => c.sha), ...ownShas(held), ...P.newShas]) : null; const loose = partial ? new Set([...X.keys].filter((k) => k.includes(' ') && !named.has(valueOf(k))).map(kindOf)) : null;
    const touched = (k) => { if (!seen.has(k)) seen.set(k, k === 'now' ? true : k === '*' ? X.any : valueOf(k)[0] === '?' ? loose.has(kindOf(k)) : X.keys.has(k) || (tests.forget !== 'former' && (J.answers.get(k) || []).some((r) => X.changed.has(r)))); return seen.get(k); };
    const first = (ks, d, is) => { for (const k of ks) if (!d.has(kindOf(k)) && is(k)) return k; return null; };
    return { now, steps, turns, book, X, touchedBy: (id, d) => first(J.full(id).keys, d, touched), missing: (id, d) => first(fresh(id).miss, d, () => true) };
  }

  return {
    get grey() { return grey; }, listed: [...listed.keys()], from: part.from, held, part, notes: () => J, tree: () => tree0, confirm, answers: got,
    needs(ctx) { if (grey) return []; const want = []; P = gather(ctx, want); last = null; if (want.length) drawnThen ??= drawnIn(list.built.value); /* while its answers come */ return grey ? [] : want; },
    get ready() { return Boolean(grey || P); },
    /**
     * Main's head as this turn has it. Of what the check keeps, GitHub's list of branches alone can be another one later: the rest is asked
     * for by a commit or a text's own fingerprint. So with a new head every page of it is let go, and one that can't be read again is unread.
     */
    at(head) { if (seenHead !== undefined && seenHead !== head) { for (const m of [got, failed]) for (const k of [...m.keys()]) if (JSON.parse(k).k === 'branches') m.delete(k); P = null; last = null; } seenHead = head; },
    take(it, a) {
      if (a && a.ok) { got.set(key(it), a); return; }
      if (!a) return;
      // a branch GitHub can't compare (deleted since its name was read, or its history apart from main's) keeps its head alone, and stays grey
      if (it.k === 'compare' && it.base !== commit && a.status === 404) { got.set(key({ ...it, page: 1 }), { ok: true, last: 1, commits: [], apart: true }); return; }
      const n = (failed.get(key(it)) || 0) + 1; failed.set(key(it), n); if (n >= 3) grey = 'something newer can\'t be read';
    },
  };
}
/** The kinds of key a step's place in time rests on: the commit that added its record, the word it held then, and when it was frozen. */
const DATES = new Set(['a', 'fw', 'fz']);
/** What a list tells by itself of what isn't here (notes.js listTells): the kinds of key. */
const LISTED = new Set(['in', 'br', 's', 'p', 'pm', 'ph', 'rx']);
/** When the set's list stands: its commit's own time. */
const listTime = (part, commit) => { const c = part.keep.commits.find((x) => x.sha === commit); return c ? when(c) : 0; };

/**
 * One turn of the page's asking (scheduler.js goEarly), answered in its worker (public/tl-build.js), or in the page where there
 * is none. `held`: a Map this keeps its sets in, by project. `q`: { repo, over } once no more is wanted, or { repo, start ({ list,
 * part }, a set's first turn), answers ([[item, answer]], those come since), head, tree ([[path, sha]], where it changed),
 * pulls, sessions ({ path: text, or null while unread }, those changed since the set), now, pages, short (GitHub cut main's tree short) }. Returns { lost } where it
 * holds no such set (a new worker: all is handed in again), { want } what to read next, { waits } for what the desk is reading
 * already, or { all } why nothing is confirmed, or { ok (ids), newer (drawn steps the list lacks), from, turns (when time
 * alone changes one of those, ready.js eventsAt) }.
 */
export function newestTurn(held, q) {
  if (q.over) { held.delete(q.repo); return {}; }
  if (q.start) held.set(q.repo, { m: openNewest({ repo: q.repo, ...q.start }), tree: null });
  const s = held.get(q.repo); if (!s) return { lost: true };
  if (q.tree) s.tree = new Map(q.tree.map(([p, sha]) => [p, { sha }]));
  s.m.at(q.head); // before the answers: those are of this head
  for (const [it, a] of q.answers) s.m.take(it, a);
  const want = s.m.needs({ head: q.head, tree: s.tree, pulls: q.pulls, session: (p) => q.sessions[p] ?? null, short: q.short });
  if (s.m.grey) return { all: s.m.grey };
  if (want.length) return { want };
  if (!s.m.ready) return { waits: true };
  const r = s.m.confirm(q.now, q.pages); const lists = new Set(s.m.listed);
  if (r.all || !r.ok.size) return { all: r.all || 'none of its newest steps could be built alone' };
  return { ok: [...r.ok], newer: [...r.ok].filter((id) => !lists.has(id)).map((id) => r.steps.get(id)), from: s.m.from, turns: r.turns.filter((t) => r.ok.has(t.id) && !lists.has(t.id)) };
}
