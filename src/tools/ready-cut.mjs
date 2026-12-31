// S-038 J1: a set's records cut in two, the newest two weeks' and the rest, with the notes and marks behind the newest steps
// (src/lib/notes.js), so that a phone can check those steps before the rest has come. Used by the maker (ready-list.mjs).
// Nothing but Node's standard library and the desk's own code.
//
// The new records reach back 14 days, by the day a commit reached main, or fewer where their file would pass READY_NEW_RECORDS_MOST
// bytes (1.5 MB; the tests set it), never fewer than 3. Records that are lighter than that all together aren't cut.
//
// READY_LEAVE_OUT=<kind> (the tests alone): that kind of key is left out of what the phone gets, and the proof must say so.
import { gzipSync } from 'node:zlib';
import { makeDoor } from '../lib/door.js';
import { drawnIn, drawnThrough, lastTimeOf, wordsOf } from '../lib/drawn.js';
import { builtAlone, frozenDay } from '../lib/newest.js';
import { planSprints } from '../lib/eventnumbers.js';
import { KINDS, LEDGER, READER, asksThen, keysAway, kindOf, nameable, readMarks, readNotes, sumsOf, wholeAsks, writeMarks, writeNotes } from '../lib/notes.js';
import { BY_PATH } from '../lib/ready.js';
import { packings } from './ready-pack.mjs';

export const NEW_MOST = 1_500_000;
export const newMost = () => Number(process.env.READY_NEW_RECORDS_MOST || 0) || NEW_MOST;
const DAY = 864e5; const DAYS = 14; const LEAST_DAYS = 3;
const SPEC_MOST = 800_000; // bytes: a larger spec stays with the old records
const uniq = (a) => [...new Set(a)];
const parentsOf = (c) => (c.parents || []).map((p) => p.sha);
const when = (c) => Date.parse(c.commit.committer.date);
/** The specs a commit's message names on lines of their own. */
const specsOf = (msg) => [...String(msg || '').matchAll(/^\uFEFF?Spec:[ \t]*(S-\d+)\b/gm)].map((m) => m[1]);
/** Whether a plan is a finished project's: its status file says closed, or each milestone of its own in section 3 is marked reached. */
function finished(path, text, closed) {
  if (closed.has((/P-\d+/.exec(path) || [])[0])) return true;
  const x = String(text); const a = x.indexOf('## 3.'); if (a < 0) return false; const b = x.indexOf('## 4.', a + 1);
  const own = x.slice(a, b < 0 ? undefined : b).match(/^- .*?\(M[0-9A-Z]+\) · .*$/gm) || []; return own.length > 0 && own.every((l) => / · reached:/.test(l));
}
/** Main's commits that reached it since `from`, by the day of the one on main's own line that brought each. */
function reachedSince(commits, main, from) {
  const by = new Map(commits.map((c) => [c.sha, c])); const line = [];
  for (let c = by.get(main); c && when(c) >= from; c = by.get(parentsOf(c)[0])) line.push(c);
  const under = (start, not, out) => { for (const st = [...start]; st.length;) { const s = st.pop(); if (out.has(s) || not.has(s) || !by.has(s)) continue; out.add(s); st.push(...parentsOf(by.get(s))); } return out; };
  const last = line[line.length - 1]; if (!last) return new Set();
  return under([main], under(parentsOf(last).slice(0, 1), new Set(), new Set()), new Set());
}
/** The files a commit itself changed: against its parent, or for a merge those unlike every parent. */
const changedIn = (changes, sha) => { const ds = changes.get(sha) || []; return ds.length ? [...ds[0].paths].filter((p) => ds.every((d) => d.paths.has(p))) : []; };

// ---------- the two halves (lib/ready.js joinReads puts them together) ----------
/** Some things split by `isNew`: [new, old, runs], the runs counted in turn, a new one first. */
function split(all, isNew) {
  const out = [[], []]; const runs = []; let side = 0; let n = 0;
  for (const x of all) { const at = isNew(x) ? 0 : 1; if (at !== side) { runs.push(n); n = 0; side = at; } n += 1; out[at].push(x); }
  if (n) runs.push(n);
  return [...out, runs];
}
/** The records' part cut in two: `shas`, the commits, `files`, the paths, and `pulls`, the numbers that belong with the new. Returns { fresh, old }, nothing in both but the read's own marks. */
export function cutReads(reads, { shas, files, pulls }) {
  const { keep, ...names } = reads; const order = {}; const a = { ...keep }; const b = { ...keep };
  const cut = (k, all, isNew, made = (x) => x) => { const [x, y, runs] = split(all, isNew); order[k] = runs; return [made(x), made(y)]; };
  const mine = (path) => files.has(path); const onMain = new Set(keep.commits.map((c) => c.sha));
  [a.commits, b.commits] = cut('commits', keep.commits, (c) => shas.has(c.sha));
  [a.extra, b.extra] = cut('extra', keep.extra, (c) => shas.has(c.sha));
  for (const k of BY_PATH) [a[k], b[k]] = cut(k, Object.entries(keep[k]), ([p]) => mine(p), Object.fromEntries);
  if (keep.facts) { const [fz, words] = ['frozen', 'words'].map((k) => cut(k, Object.entries(keep.facts[k]), ([p]) => mine(p), Object.fromEntries)); a.facts = { at: keep.facts.at, frozen: fz[0], words: words[0] }; b.facts = { at: keep.facts.at, frozen: fz[1], words: words[1] }; }
  const [heads, merged] = cut('branches', keep.branches.list, (x) => !(x && x.commit) || !onMain.has(x.commit.sha) || shas.has(x.commit.sha)); a.branches = { ...keep.branches, list: heads }; b.branches = { ...keep.branches, list: merged };
  if (keep.pulls) { const [x, y] = cut('pulls', keep.pulls.list, (p) => pulls.has(p.number)); a.pulls = { list: x }; b.pulls = { list: y }; }
  const texts = new Set(Object.values(a.files)); [a.texts, b.texts] = [true, false].map((want) => Object.fromEntries(Object.entries(keep.texts).filter(([sha]) => texts.has(sha) === want)));
  // the ledger and all its versions are the old records' alone; the open branches' commits the new ones'
  a.ledger = { at: keep.ledger.at, shas: [], histDone: true, last: 1, blob: null, oldest: null, versions: [], texts: {} }; delete a.ledgerTexts; delete b.branchCommits;
  return { fresh: { ...names, part: 'new', order, keep: a }, old: { ...names, part: 'reads', cut: true, keep: b } };
}

// ---------- how much goes with the new ones ----------
/**
 * Whether a text packs to more than `most` bytes. The slow packing is asked only where the quicker ones don't decide: it makes a text no larger
 * than the gzip does, and no smaller than three quarters of what the quick one does. It counts in the set's two
 * minutes (S-037 AC5); where they run out the quick one's size stands, as its file is then the one that is sent.
 */
function over(text, most, packs) {
  const b = Buffer.from(text); const gz = gzipSync(b).length;
  if (gz <= most) return false;
  const quick = packs.quick(b).bytes?.length ?? gz;
  return quick > most && (quick * 0.75 > most || (packs.best(b).bytes?.length ?? quick) > most);
}

/**
 * What belongs with the new records of `days` days: { from (ms), commits, files (paths), texts…} as cutReads takes them, and what is
 * said of those left out. `x` is the maker's whole reading (ready-list.mjs makeSet).
 */
function partOf(x, days) {
  const from = Math.floor(x.now / DAY) * DAY - days * DAY; const { keep, base, changes } = x;
  const shas = reachedSince(keep.commits, keep.cur, from); const touched = new Set([...shas].flatMap((s) => changedIn(changes, s)));
  const onMain = new Set(keep.commits.map((c) => c.sha)); const named = new Set(keep.commits.filter((c) => shas.has(c.sha)).flatMap((c) => specsOf(c.commit.message))); const month = new Date(from).toISOString().slice(0, 7);
  const files = new Set(); const out = {};
  for (const [p, text] of Object.entries(base.files)) {
    if (p === LEDGER || !(p in keep.files)) continue;
    const here = /^dispatch-log\//.test(p) ? p.slice(13, 20) >= month : /^specs\//.test(p) ? (touched.has(p) || named.has((/S-\d+/.exec(p) || [])[0])) && Buffer.byteLength(text) <= SPEC_MOST
      : /^docs\/(projects\/|PROJECT)/.test(p) ? touched.has(p) || !finished(p, text, x.closed) : touched.has(p);
    if (here) files.add(p); else out[p] = text;
  }
  const pulls = new Set(x.pulls.filter((p) => p.state === 'OPEN' || [p.createdAt, p.mergedAt, p.closedAt].some((t) => Date.parse(t) >= from)).map((p) => p.number));
  const said = {
    sprints: uniq(planSprints(out).map((s) => Number(s.pull))), // of finished projects' plans
    frozen: Object.entries(out).filter(([p]) => /^specs\//.test(p)).map(([, t]) => frozenDay(t)).sort().pop() || '', // the last day a spec left out was frozen on
    merged: keep.branches.list.filter((b) => b && b.commit && onMain.has(b.commit.sha) && !shas.has(b.commit.sha)).map((b) => b.commit.sha.slice(0, 12)), // the branches whose heads main had before
    whole: [...files].filter((p) => /^specs\//.test(p) && keep.changes[p] && keep.changes[p].every((s) => shas.has(s))).sort(), // the specs here whose every change is here
  };
  const sessions = Object.fromEntries(Object.entries(x.sessions).filter(([p]) => touched.has(p)));
  return { from, shas, files, pulls, said, sessions };
}

const same = (a, b) => a.size === b.size && [...a].every((v) => b.has(v));
/** AC5: what of the notes and marks doesn't come back from their file as the job's door gave it, or is told by nothing: the first such kind of key, or null. */
function lostIn(part, { events, held, tree, commit, notes, answers, away, untold, asks }) {
  let got; let marked;
  try { got = readNotes(part.notes, { names: part.right, events, held, tree }); marked = readMarks(part.marks); } catch { return KINDS[0]; }
  for (const [id, n] of got.notes) { const w = notes.get(id); if (!same(n.keys, w.keys)) return kindOf([...w.keys].find((k) => !n.keys.has(k)) || [...n.keys].find((k) => !w.keys.has(k))); if (n.from.join('\n') !== w.from.join('\n')) return KINDS[0]; }
  for (const [k, rs] of got.answers) if (!same(new Set(rs), new Set(answers.get(k) || []))) return kindOf(k);
  const silent = untold.find((k) => !marked(k)); if (silent) return kindOf(silent);
  if (away.length > 0 && marked.size === 0 && untold.length) return kindOf(untold[0]);
  const then = asksThen(events, held, tree, commit); for (const [k, v] of asks) if (then.get(k) !== v) return kindOf(k);
  return null;
}

/** The whole reading's own notes, from the door: worked out once for a set. */
function noted(x) {
  const names = nameable(x.tree); const { door, book } = makeDoor(x.records, { names, sums: sumsOf(x.records.files, x.tree), forget: x.forget }); drawnThrough(door, x.now);
  return { records: book.records, notes: book.notes(), answers: book.answers(), asks: wholeAsks(book.has, book.head(), x.records.files) };
}

/**
 * The set's records cut in two at `days` days: { fresh, old, share }: the two parts, and which share of the days' steps the new one alone
 * builds as the list has them. `x.leave`: a kind of key left out (tests); `x.forget`: a fault planted in the door (ready-prove.mjs alone).
 */
export function cutAt(x, days) {
  const cut = partOf(x, days); const { fresh, old } = cutReads(x.reads, cut); const events = x.value.events; const main = x.keep.cur;
  const part = JSON.parse(JSON.stringify({ ...fresh, said: cut.said, sessions: cut.sessions })); // as the phone reads it
  let n; let held; let steps = new Map(); let stopped = null; // the reader stopped by the door (AC2): the set still goes up, with no step named
  try { n = (x.noted ??= noted(x)); ({ held, steps } = builtAlone({ repo: x.repo, part, tree: x.tree, events, now: x.now, pages: x.pages })); } catch (e) { if (!e.kind) throw e; stopped = e.kind; }
  const list = (x.drawn ??= drawnIn(x.value, x.records.files)); const right = []; let newest = 0;
  for (const [id, y] of list) {
    if (lastTimeOf(y.e) < cut.from) continue;
    newest += 1; const z = steps.get(id);
    if (z && wordsOf(z, main) === wordsOf(y, main) && z.opens === y.opens && JSON.stringify(z.said) === JSON.stringify(y.said)) right.push(id);
  }
  const more = { from: new Date(cut.from).toISOString().replace(/\.\d+Z$/, 'Z'), reader: READER }; const share = newest ? right.length / newest : 1;
  const failed = (kind) => ({ ...part, ...more, right: [], made: [], notes: { keys: {}, answers: [], steps: [], from: [], older: [] }, marks: '', unproved: kind });
  if (stopped) return { fresh: failed(stopped), old, share: 0 };
  right.sort(); const { away, untold } = keysAway(n.records, { repo: x.repo, events, held, tree: x.tree });
  const done = { ...part, ...more, right, made: [...steps.keys()].filter((id) => !list.has(id)).sort(),
    notes: writeNotes({ notes: n.notes, answers: n.answers, names: right, events, held, tree: x.tree, leave: x.leave }), marks: writeMarks(untold.filter((k) => kindOf(k) !== x.leave)) };
  const lost = lostIn(JSON.parse(JSON.stringify(done)), { events, held, tree: x.tree, commit: main, ...n, away: [...away], untold });
  return { fresh: lost ? failed(lost) : done, old, share, named: right, held, untold, away: [...away], noted: n };
}

/** The records cut so that the new ones' file is no larger than `most` bytes, packed; null where they aren't cut: too light all together, or too heavy even in three days. `packs`: the set's packings (ready-pack.mjs), which keep what was measured. */
export function cutToFit(x, most = newMost(), packs = packings()) {
  if (!over(JSON.stringify(x.reads), most, packs)) return null;
  const fits = (c) => !over(JSON.stringify(c.fresh), most, packs); let best = null;
  const first = cutAt(x, DAYS); if (fits(first)) return first;
  for (let lo = LEAST_DAYS, hi = DAYS - 1; lo <= hi;) { const d = (lo + hi) >> 1; const c = cutAt(x, d); if (fits(c)) { best = c; lo = d + 1; } else hi = d - 1; }
  return best;
}
