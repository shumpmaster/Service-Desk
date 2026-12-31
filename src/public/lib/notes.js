// S-038: the notes behind the newest steps (door.js makes them), for the job that writes them into the new records' file
// (tools/ready-cut.mjs) and the phone that reads them (newest.js). Pure: no network, no storage, no DOM.
//
//   notes   { keys, answers, steps, from, older }: every question behind the steps the job names, once each, by kind; which
//           records answered it; each step's questions; and the steps whose notes it takes on (`older`, those not named)
//   marks   three bytes for each key the old records answer, that neither the list nor main's tree tells by itself
//
// A key is `<kind> <value>`. A record is named by its letter and its name: `c <commit>`, `p <number>`, `b <branch>`,
// `f <path>`, `l <path>:<line>`. In the file each is a place in what the phone holds: the new records' commits and the
// list's, main's tree, the branches here.
import { HAS, KINDS, hasIn, pathKeys } from './filing.js';
import { planSprints } from './eventnumbers.js';
import { openedFile, pageFileClass } from './pagefiles.js';

/** Which reader wrote the notes: a phone with another takes none of them. Changed whenever what a note means does. */
export const READER = '38.1';
export { KINDS };
export const LEDGER = 'docs/LEDGER.md';
export const SESSION = /^sessions\/chief-of-staff\/[^/]+\.jsonl$/;
export const isRecord = (p) => pageFileClass(p) != null;
const isFile = (p) => (isRecord(p) && p !== LEDGER) || SESSION.test(p);
/** Whether the job reads the word a file held as main got it (scheduler.js `facts`): specs and experiments. */
export const hasWord = (p) => pageFileClass(p) === 1 || (/^experiments\//.test(p) && isRecord(p));
/** What main's tree names of what the page reads or can open. */
export const nameable = (tree) => [...tree.keys()].filter((p) => isRecord(p) || openedFile(p));
/** Keys that name nothing more. */
const BARE = new Set(['*', 'up', 'head', 'kc', 'now']);
const OF_COMMIT = new Set(['m', 'in', 'br', 'pm', 'rx', 'bh', 'bc', 'be']);
const OF_PATH = new Set(['f', 'a', 'fw', 'fz', 'lr', 'case', 'hs']);
export const kindOf = (k) => (k.indexOf(' ') < 0 ? k : k.slice(0, k.indexOf(' ')));
export const valueOf = (k) => k.slice(kindOf(k).length + 1);
export const shaOf = (id) => id.slice(id.lastIndexOf('/') + 1);
const isMain = (e) => e.kind === 'commit' || e.kind === 'merge';
const pullsIn = (e) => (e.links || []).map((x) => (/\/pull\/(\d+)$/.exec(x) || [])[1]).filter(Boolean).map(Number);
/** The file a step's source names, without the line and the commit, or null. */
export const sourcePath = (s) => (typeof s !== 'string' || s.startsWith('https://') ? null : s.slice(0, s.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, ''));

// ---------- short names for long words ----------
/** 53 bits of a text, for a table of keys: no guard against someone who wants two alike. */
function hashOf(text, seed) {
  let a = 0xdeadbeef ^ seed; let b = 0x41c6ce57 ^ seed;
  for (let i = 0; i < text.length; i += 1) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return [a >>> 0, b >>> 0];
}
const hex = (n) => n.toString(16).padStart(8, '0');
const longName = (text) => [...hashOf(text, 0), ...hashOf(text, 38)].map(hex).join('');
/** A key's mark, 24 bits. Two alike may keep more steps grey, never fewer. */
const markOf = (key) => hashOf(key, 7)[1] & 0xffffff;
/** What the door names a file's words by: the fingerprint main's tree has for it, and a short name for a verdict's words. */
export function sumsOf(files, tree) {
  const by = new Map(); for (const [p, t] of Object.entries(files)) if (/^reviews\//.test(p) && tree.has(p)) by.set(t, tree.get(p).sha);
  return { text: (t) => by.get(t) ?? longName(t), words: longName };
}

/** The marks of some keys, as the file has them: Base64, in order. */
export function writeMarks(keys) {
  const all = [...new Set(keys.map(markOf))].sort((a, b) => a - b); let s = '';
  for (const m of all) s += String.fromCharCode(m >> 16, (m >> 8) & 255, m & 255);
  return btoa(s);
}
/** Whether a key has a mark. */
export function readMarks(text) {
  const s = atob(text); if (s.length % 3) throw new Error('the marks are not in their form');
  const all = new Set(); for (let i = 0; i < s.length; i += 3) all.add((s.charCodeAt(i) << 16) | (s.charCodeAt(i + 1) << 8) | s.charCodeAt(i + 2));
  return Object.assign((k) => all.has(markOf(k)), { size: all.size });
}

// ---------- the notes as one asks for them ----------
/** A step's notes with all it takes on: its keys, and those of them with the third answer. A step without notes: everything. */
export function closure(notes) {
  const memo = new Map();
  return (id) => {
    if (memo.has(id)) return memo.get(id);
    const got = { keys: new Set(), miss: new Set() }; const seen = new Set();
    for (const st = [id]; st.length;) {
      const x = st.pop(); if (seen.has(x)) continue; seen.add(x);
      const n = notes.get(x); if (!n) { got.keys.add('*'); got.miss.add('*'); continue; }
      for (const k of n.keys) got.keys.add(k); for (const k of n.miss || []) got.miss.add(k); st.push(...n.from);
    }
    memo.set(id, got); return got;
  };
}

/**
 * The new records as the notes speak of them: `held` is { commits, branches, own, files, sessions, pulls, words, frozen, said },
 * from the reader's own form of them (scheduler.js form()) and what else their file holds.
 */
export const heldOf = (base, { sessions, pulls, said }) => ({ commits: base.commits, branches: base.branches, own: base.branch_commits, files: base.files, sessions, pulls,
  words: (base.record_facts || {}).words || {}, frozen: (base.record_facts || {}).frozen || {}, said });
/** The commits of the open branches here. */
export const ownShas = (held) => [...held.branches.map((b) => b.commit.sha), ...Object.values(held.own).flat().map((c) => c.sha)];

/** What a tree of main's tells by itself of the records it names that aren't here: whether one of them answers a key. */
export function treeTells(tree, held, hasHistory = (p) => p in held.files) {
  const has = (p) => p in held.files || p in held.sessions; const gone = [...tree.keys()].filter((p) => isFile(p) && !has(p)); const byPath = new Set(gone.flatMap((p) => pathKeys(p)));
  const texts = new Set(gone.filter((p) => /^reviews\//.test(p)).map((p) => `t ${tree.get(p).sha}`));
  return (k) => {
    const t = kindOf(k); const v = valueOf(k);
    if (k === 'up') return true; // the ledger is never here
    if (['f', 'sp', 'd', 'i', 'gk'].includes(t)) return byPath.has(k);
    if (t === 'l') { const p = v.slice(0, v.lastIndexOf(':')); return tree.has(p) && !has(p); }
    if (t === 't') return texts.has(k);
    if (t === 'fz') return hasWord(v) && tree.has(v) && !(v in held.files); // the job's word goes with the spec
    if (t === 'fw') return hasWord(v) && tree.has(v) && !(v in held.words); // the word it held as main got it: here, or not
    if (t === 'a') return isRecord(v) && tree.has(v) && !hasHistory(v); // the commits that added or changed it: all here, or not
    return false;
  };
}
/** What the list tells by itself of the commits, pull requests, branches and sessions that aren't here: the keys they answer. `pulls`: the pull requests that are. */
export function listTells(repo, events, held, pulls = new Set(held.pulls.map((x) => x.number))) {
  const here = new Set([...held.commits.map((c) => c.sha), ...ownShas(held)]); const fileIn = (x) => x in held.files || x in held.sessions || !isFile(x);
  const told = new Set();
  for (const e of events) {
    const sha = shaOf(e.id); const sid = e.session && e.session.id;
    if (isMain(e)) {
      const away = e.kind === 'merge' ? pullsIn(e).filter((n) => !pulls.has(n)) : [];
      if (!here.has(sha)) { told.add(`in ${sha}`); told.add(`br ${sha}`); if (sid) { told.add(`s ${sid}`); const led = /^session_[A-Za-z0-9]+/.exec(sid); if (led) told.add(`s ${led[0]}`); } for (const n of away) told.add(`p ${n}`); }
      if (away.length) told.add(`pm ${sha}`);
    } else if (e.kind === 'pull request') { if (!pulls.has(Number(sha))) told.add(`p ${sha}`); } else if (e.kind === 'branch') { if (pullsIn(e).some((n) => !pulls.has(n))) told.add(`ph ${e.id.slice(`${repo}/branch/`.length)}`); } else {
      const s = sourcePath(e.source); if (sid && s && !fileIn(s)) told.add(`s ${sid}`);
      const x = /\/other\/(.+)@([0-9a-f]{40})#/.exec(e.id); if (x && !fileIn(x[1])) told.add(`rx ${x[2]}`);
    }
  }
  return told;
}
/** What is asked of main as a whole: whether it holds a folder, and whether its head commit is a sprint's, by a plan here or by one known and not held (`isSprint`). */
export const wholeAsks = (has, heads, files, isSprint = () => false) => { const sprints = new Set(planSprints(files).map((s) => Number(s.pull))); return new Map([...HAS.map((d) => [`has ${d}`, has(d)]), ['head', heads.some((n) => sprints.has(n) || isSprint(n))]]); };

// ---------- the notes in their file ----------
/** The places the notes name records by: the commits (the new records', the branches', the list's), main's files, the branches. */
function places(events, held, tree) {
  const commits = []; const seen = new Set(); const put = (s) => { if (!seen.has(s)) { seen.add(s); commits.push(s); } };
  for (const c of held.commits) put(c.sha); for (const s of ownShas(held)) put(s); for (const e of events) if (isMain(e)) put(shaOf(e.id));
  return { commits, paths: [...tree.keys()].sort(), branches: held.branches.map((b) => b.name) };
}
const inOrder = (a, b) => (typeof a === typeof b ? (a < b ? -1 : a > b ? 1 : 0) : typeof a === 'number' ? -1 : 1);
/** Numbers as steps from the one before, in order, then what is no number. */
const steps = (xs) => { const n = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b); return [...n.map((x, i) => (i ? x - n[i - 1] : x)), ...xs.filter((x) => typeof x !== 'number')]; };
const undo = (xs) => { let a = 0; let first = true; return xs.map((x) => { if (typeof x !== 'number') return x; a = first ? x : a + x; first = false; return a; }); };

/** The notes of the steps `names` as their file holds them. `notes` and `answers` are the door's book's; `leave` (tests), a kind left out. */
export function writeNotes({ notes, answers, names, events, held, tree, leave = null }) {
  const at = places(events, held, tree); const [com, paths, brs] = [at.commits, at.paths, at.branches].map((l) => new Map(l.map((x, i) => [x, i])));
  const placeOf = (r) => { const v = r.slice(2); if (r[0] === 'l') { const i = v.lastIndexOf(':'); return paths.has(v.slice(0, i)) ? [paths.get(v.slice(0, i)), Number(v.slice(i + 1))] : r; }
    const n = r[0] === 'c' ? com.get(v) : r[0] === 'p' ? Number(v) : r[0] === 'b' ? brs.get(v) : paths.get(v); return n === undefined ? r : n * 4 + 'cpbf'.indexOf(r[0]); };
  const short = (k) => { const t = kindOf(k); const v = valueOf(k); return BARE.has(t) ? '' : OF_COMMIT.has(t) ? com.get(v) ?? v : OF_PATH.has(t) ? paths.get(v) ?? v : (t === 'p' || t === 'spr') && /^[1-9]\d{0,9}$/.test(v) ? Number(v) : v; };
  // the steps a named one takes notes from may be older ones the job doesn't name: theirs come too
  const ids = [...names]; const nth = new Map(ids.map((x, i) => [x, i])); const more = new Set();
  for (const st = [...ids]; st.length;) for (const x of notes.get(st.pop()).from) if (!nth.has(x) && !more.has(x)) { more.add(x); st.push(x); }
  const older = [...more].sort(); const all = [...ids, ...older]; for (const x of older) nth.set(x, nth.size);
  const keysOf = (id) => [...notes.get(id).keys].filter((k) => kindOf(k) !== leave); const kinds = {};
  for (const k of new Set(all.flatMap(keysOf))) (kinds[kindOf(k)] ??= []).push([short(k), k]);
  const keys = {}; const no = new Map(); const by = [];
  for (const t of Object.keys(kinds).sort()) {
    const xs = kinds[t].sort((a, b) => inOrder(a[0], b[0]) || inOrder(a[1], b[1])); keys[t] = steps(xs.map((x) => x[0]));
    for (const [, k] of xs) { no.set(k, no.size); by.push(steps((answers.get(k) || []).map(placeOf))); }
  }
  return { keys, answers: by, steps: all.map((id) => steps(keysOf(id).map((k) => no.get(k)))), from: all.map((id) => notes.get(id).from.map((x) => nth.get(x))), older };
}

/** The notes back: { notes: Map(step -> { keys, from }), answers: Map(key -> [record]) }. Throws where the file isn't in its form. `partial`: the list's own commits, not all here, come as `?<place>`. */
export function readNotes(file, { names, events, held, tree, partial = false }) {
  const at = places(partial ? [] : events, held, tree); if (partial) at.commits = new Proxy(at.commits, { get: (a, x) => a[x] ?? `?${String(x)}` }); const must = (x) => { if (x === undefined) throw new Error('the notes are not in their form'); return x; };
  const keys = Object.keys(file.keys).sort().flatMap((t) => undo(file.keys[t]).map((x) => (BARE.has(t) ? t : `${t} ${typeof x !== 'number' ? x : OF_COMMIT.has(t) ? must(at.commits[x]) : OF_PATH.has(t) ? must(at.paths[x]) : x}`)));
  const record = (x) => { if (Array.isArray(x)) return `l ${must(at.paths[x[0]])}:${x[1]}`; if (typeof x !== 'number') return x;
    const t = 'cpbf'[x % 4]; const n = Math.floor(x / 4); return `${t} ${t === 'p' ? n : must((t === 'c' ? at.commits : t === 'b' ? at.branches : at.paths)[n])}`; };
  if (file.answers.length !== keys.length || file.steps.length - file.older.length > names.length || file.steps.length < file.older.length || file.from.length !== file.steps.length) must(undefined);
  const all = [...names.slice(0, file.steps.length - file.older.length), ...file.older]; // one named past those rests on everything (closure)
  return { answers: new Map(keys.map((k, i) => [k, undo(file.answers[i]).map(record)])),
    notes: new Map(all.map((id, i) => [id, { keys: new Set(undo(file.steps[i]).map((n) => must(keys[n]))), from: file.from[i].map((n) => must(all[n])) }])) };
}

/** What the phone works out itself of what the job asked of main as a whole (wholeAsks): from main's tree and the list. */
export function asksThen(events, held, tree, commit) {
  const names = nameable(tree); const e = events.find((x) => x.kind === 'merge' && shaOf(x.id) === commit); const sprints = new Set(held.said.sprints);
  return wholeAsks((d) => hasIn(d, names), e ? pullsIn(e) : [], held.files, (n) => sprints.has(n));
}

/**
 * Every key the records that aren't here answer: `records` is the door's book's (record -> its keys). Those neither main's tree
 * nor the list tells are the ones that need a mark.
 */
export function keysAway(records, { repo, events, held, tree }) {
  const commits = new Set([...held.commits.map((c) => c.sha), ...ownShas(held)]); const pulls = new Set(held.pulls.map((p) => p.number));
  const here = (r) => { const v = r.slice(2); if (r[0] === 'c') return commits.has(v); if (r[0] === 'p') return pulls.has(Number(v)); if (r[0] === 'b') return true; if (r[0] === 'l') return v.slice(0, v.lastIndexOf(':')) in held.files; return v in held.files || v in held.sessions || (!isFile(v) && v !== LEDGER); };
  const away = new Set(); for (const [r, ks] of records) if (!here(r)) for (const k of ks) if (!BARE.has(kindOf(k))) away.add(k);
  const byTree = treeTells(tree, held); const told = listTells(repo, events, held);
  return { away, untold: [...away].filter((k) => !byTree(k) && !told.has(k)) };
}
