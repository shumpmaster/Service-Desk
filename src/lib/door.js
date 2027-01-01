// S-038: the one door the event reader (eventreader.js) has to a project's records. It's handed the door and never the records.
//  - Every question goes by a key, and the door notes it by itself on the place that asked, so on each step that place makes.
//  - An answer is one of three: the records, none, or "known, but not held" (something on record answers it that isn't here).
//    The third is noted as a miss: a step with one stays grey.
//  - A read that has no key is `whole()`: it notes "everything" (`*`).
//  - What is worked out ahead is filed here with the notes of the working out, and whoever asks for it takes them too.
//  - A question asked outside any place, or of something the door doesn't know, stops the run.
import { KINDS, lineKeys, lines, pathKeys, textKeys, sidOf, sidLed, hasIn, verdictWords } from './filing.js';
import { filesOf } from './eventbase.js';
import { everyCommit } from './pullcommits.js';

export const HELD = 'held'; export const NOT_HERE = 'none'; export const KEPT = 'known, but not held';
const SHA = /^[0-9a-f]{40}$/;
const own = { c: 'm', p: 'p', b: 'b', f: 'f', l: 'l' };
export const newPlace = () => ({ keys: new Set(), miss: new Set(), from: new Set() });
const join = (to, x) => { for (const k of ['keys', 'miss', 'from']) for (const v of x[k]) to[k].add(v); };
/** What each record is filed under, put together only where it's asked for: no page's own reading does. */
const recordKeys = () => { const by = new Map(); let log = []; return { add(r, keys) { log.push(r, keys); }, all() { for (let i = 0; i < log.length; i += 2) { if (!by.has(log[i])) by.set(log[i], new Set()); for (const k of log[i + 1]) by.get(log[i]).add(k); } log = []; return by; } }; };
const filer = (index, records) => (r, type, value, keys, notes = null) => {
  records.add(r, keys); const x = { type, value, notes };
  for (const k of keys) { const l = index.get(k); if (!l) index.set(k, [x]); else if (l[l.length - 1] !== x) l.push(x); } // a key given twice files it once
};
/** Filed records as a door sees them that may answer only some keys: what is filed there under those, in its order, and what that door files itself. */
function behind(filed, only) {
  const index = new Map(); for (const k of only) if (filed.index.has(k)) index.set(k, [...filed.index.get(k)]);
  const held = { ...filed.held, p: new Map([...filed.held.p].filter(([n]) => only.has(`p ${n}`))), l: new Map([...filed.held.l].filter(([n]) => only.has(`l ${n}`))) };
  const records = recordKeys(); return { held, index, records, file: filer(index, records) };
}
const pathOf = (s) => (typeof s !== 'string' || s.startsWith('https://') ? null : s.slice(0, s.lastIndexOf('@') < 0 ? undefined : s.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, ''));

/**
 * `read`: the page's form of a project (pagerecords.js pageForm). `names`: the paths main's tree holds. On the phone, `kept(key)`
 * says whether something known and not held answers a key, and `older(sha)` whether main already held a commit before the
 * records here begin; `read.pulls_past(n)`, whether a pull request of that number is one no read gives. Returns { door, book }: the door for the reader, and the book of notes, which the reader never gets.
 */
export function makeDoor(read, more = {}) { return openDoor(fileRecords(read, more), more); }

/** A read's records, each under the keys it gives by itself: what a door opens on. */
export function fileRecords(read, { names = null, sums = null } = {}) {
  // the keys that stand for a text's words: the words themselves, or with `sums` (notes.js sumsOf) short names for them, for notes that are handed on
  const sameWords = (t) => `t ${sums ? sums.text(t) : t}`; const verdictKeys = new Map();
  const verdict = (t) => { if (!verdictKeys.has(t)) { const w = verdictWords(t); verdictKeys.set(t, w && `vw ${sums ? sums.words(w) : w}`); } return verdictKeys.get(t); };
  const index = new Map(); // key -> what is filed under it, in the order the read gives it
  const records = recordKeys(); // record -> its keys
  const held = { c: new Map(), p: new Map(), b: new Map(), f: new Map(), l: new Map() };
  const file = filer(index, records);

  // ---- the records, each under the keys it gives by itself
  const files = read.files || {}; const paths = Object.keys(files).sort();
  const listed = new Set((read.commits || []).map((c) => c && c.sha)); // the commits read as main's own
  for (const [sha, c] of everyCommit(read)) {
    held.c.set(sha, c); const s = c.commit ? sidOf(c) : '';
    file(`c ${c.sha}`, 'c', c, [`m ${c.sha}`, ...(s ? [`s ${s}`] : []), ...filesOf(c).filter((f) => f && typeof f.filename === 'string').map((f) => `a ${f.filename}`)]);
    const led = c.commit ? sidLed(c) : null; if (led) file(`c ${c.sha}`, 'led', c, [`s ${led}`]);
  }
  // a pull request's commits, where a read gives them itself (the page's are asked of main's merges, pullcommits.js)
  const given = new Map(Object.entries(read.pull_commits || {}).map(([n, cs]) => [n, (cs || []).filter((c) => c && typeof c.sha === 'string')]));
  const branches = (read.branches || []).filter((b) => b && b.name);
  const fileLists = [...held.c.values()].some((c) => Array.isArray(c.files));
  for (const b of branches) {
    if (held.b.has(b.name)) continue; // GitHub gives a name once
    const x = { name: b.name, commit: b.commit || null, commits: (read.branch_commits || {})[b.name] || [] };
    held.b.set(b.name, x);
    file(`b ${b.name}`, 'b', x, [`b ${b.name}`, ...(b.commit ? [`bh ${b.commit.sha}`] : []), ...x.commits.map((c) => `bc ${c.sha}`)]);
  }
  for (const p of read.pulls || []) { if (!p || p.number === undefined) continue; held.p.set(String(p.number), p); file(`p ${p.number}`, 'p', p, [`p ${p.number}`, ...(p.head && p.head.ref ? [`ph ${p.head.ref}`] : []), ...(p.merge_commit_sha ? [`pm ${p.merge_commit_sha}`] : [])]);
    const cs = given.get(String(p.number)) || []; if (cs.length) file(`p ${p.number}`, 'its commits', cs, [`p ${p.number}`]);
    for (const c of cs) file(`c ${c.sha}`, 'given', p, [`in ${c.sha}`]); }
  for (const [p, word] of Object.entries((read.record_facts || {}).words || {})) file(`f ${p}`, 'word', { word }, [`fw ${p}`]); // S-036 AC2: the word a spec's or experiment's file held as main got it
  for (const [p, sha] of Object.entries((read.record_facts || {}).frozen || {})) file(`f ${p}`, 'frozen', { commit: sha }, [`fz ${p}`]); // the first commit on main's line whose text of the spec says frozen
  const by = new Map(); for (const c of held.c.values()) if (c.commit && sidOf(c)) for (const f of filesOf(c)) { if (!by.has(f.filename)) by.set(f.filename, new Set()); by.get(f.filename).add(`s ${sidOf(c)}`); }
  for (const [p, t] of Object.entries(files)) {
    const x = { path: p, text: t }; held.f.set(p, x); file(`f ${p}`, 'f', x, [...pathKeys(p), ...textKeys(p, t, { sameWords, verdict }), ...(by.get(p) || [])]);
  }
  for (const p of paths.filter((x) => /^dispatch-log\/\d{4}-\d{2}\.jsonl$/.test(x))) lines(files[p]).forEach((raw, i) => {
    const k = raw.trim() ? lineKeys(p, i + 1, raw) : null; if (!k) return;
    let o; try { o = JSON.parse(raw); } catch { o = null; }
    if (!o || typeof o !== 'object') { file(`l ${p}:${i + 1}`, 'words', { _raw: raw }, k); return; } // a line that can't be read: only its words are looked at
    const x = Object.defineProperty({ ...o, _path: p, _line: i + 1 }, '_raw', { value: raw }); held.l.set(`${p}:${i + 1}`, x); file(`l ${p}:${i + 1}`, 'l', x, k);
  });
  const all = names || [...new Set([...paths, ...(read.known_paths || [])])];
  for (const p of all) if (!(p in files)) file(`f ${p}`, 'name', { path: p }, pathKeys(p, false));
  return { read, files, paths, listed, fileLists, held, index, records, sameWords, verdict, has: (folder) => hasIn(folder, all) };
}

/**
 * A door on filed records. `only` (tools/ready-prove.mjs alone): the keys it may answer, so that one step can be built from nothing
 * but its own notes; the filed records then stay as they are, for the next door. `forget` (the same, alone): a fault planted, 'steps' or 'ahead'.
 */
export function openDoor(filed, { kept = () => false, older = () => false, only = null, forget = null } = {}) {
  const { read, files, paths, listed, fileLists, sameWords, verdict, has } = filed; const { held, index, records, file } = only ? behind(filed, only) : { ...filed, file: filer(filed.index, filed.records) };
  const may = (key) => !only || only.has(key); const madeUp = new Map(); // pull requests made up from their merges -> the notes of the making
  const headPulls = () => [...new Map([...filed.held.p, ...held.p]).values()].filter((p) => p.merge_commit_sha === read.main).map((p) => p.number); let atHead = null;

  // ---- the notes
  const stack = []; const steps = new Map(); const at = new Map(); const seen = new Map(); const made = new Map(); const marked = new Map();
  const stop = (words, kind) => { throw Object.assign(new Error(words), { kind }); };
  const known = (k) => { const t = k.split(' ', 1)[0]; if (!KINDS.includes(t)) stop(`the door knows no question of the kind ${t}`, t); };
  const here = () => { if (!stack.length) stop('a question asked outside any place', '*'); return stack[stack.length - 1]; };
  const inside = (place, f) => { stack.push(place); try { return f(); } finally { stack.pop(); } };
  const noted = (k) => { const p = here(); p.keys.add(k); const third = kept(k); if (third) p.miss.add(k); return third; };
  const attach = (id) => { if (!seen.has(id)) seen.set(id, new Set()); return seen.get(id); };
  const took = (e) => { if (forget !== 'steps') here().from.add(e.id); return e; };

  const door = {
    project: read.project,
    main: read.main,
    /** Whether a merged pull request's commits are worked out from main's line (the page's read), or only as a read gives them. */
    worksOut: Boolean(read.pulls_past),
    /** Whether the read holds runs, deployments, statuses or records GitHub no longer gives: no page's does. */
    pipeline: [read.runs, read.deployments, Object.keys(read.statuses || {}), read.not_got].some((x) => Array.isArray(x) && x.length > 0),
    /** Goes over the records of a kind one by one, each in a place of its own that has asked for that record alone. */
    each(type, test, f) {
      const xs = type === 'f' ? paths.map((p) => [p, held.f.get(p)]) : [...held[type]];
      for (const [name, x] of xs) if (may(`${own[type]} ${name}`) && (!test || test.test(name))) inside(newPlace(), () => { noted(`${own[type]} ${name}`); if (type === 'p' && madeUp.has(name) && forget !== 'ahead') join(here(), madeUp.get(name)); f(x, name); });
    },
    /** What is filed under a key: an array, `state` saying which of the three answers it is. `type` picks one kind of record. */
    ask(key, type = null) {
      if (!index.has(key)) known(key); const third = noted(key); const got = (index.get(key) || []).filter((x) => !type || x.type === type);
      for (const x of got) if (x.notes && forget !== 'ahead') join(here(), x.notes);
      return Object.defineProperty(got.map((x) => x.value), 'state', { value: third ? KEPT : got.length ? HELD : NOT_HERE });
    },
    /** The files with the same words as a text, byte for byte; and the verdict files that say the same, white space aside ('' for a text with no verdict). */
    alike(text) { return door.ask(sameWords(text), 'f'); },
    verdict(text) { return verdict(text); },
    /** A file's text, or undefined. */
    text(path) { const x = door.ask(`f ${path}`, 'f')[0]; return x && x.text; },
    /** A commit by its name. A name cut short has no key: every commit is gone over. */
    commit(sha) {
      if (typeof sha !== 'string' || !sha) return undefined;
      if (SHA.test(sha)) return door.ask(`m ${sha}`, 'c')[0];
      noted('*'); return [...held.c.values()].find((c) => c.sha.startsWith(sha));
    },
    /**
     * A commit another commit names as its parent: the commit; `true` where main held it before the records here begin; or
     * null, known but not held. One held leaves no note: a commit's name stands for the same commit for good, and so does
     * main's past.
     */
    reach(sha) {
      if (held.c.has(sha)) return held.c.get(sha);
      if (older(sha)) { here().keys.add(`be ${sha}`); return true; }
      noted(`m ${sha}`); here().miss.add(`m ${sha}`); return null;
    },
    /** Whether the read lists a commit among main's own. */
    listed(sha) { noted(`in ${sha}`); return listed.has(sha); },
    /** The sessions an earlier list held whose lines this read hasn't yet (S-027). */
    earlierSessions() { const xs = (Array.isArray(read.sessions_held) ? read.sessions_held : []).filter((h) => h && h.session && typeof h.path === 'string' && !(h.path in files)); if (xs.length) noted('*'); return xs; },
    /** Whether the read gives each commit's whole list of files, as no page's does. */
    fileLists() { if (fileLists) noted('*'); return fileLists; },
    /** Main's line isn't held to its beginning, so what's asked of it has no key. `commits`: every one held, for such a line. */
    partial() { noted('*'); },
    commits() { noted('*'); return [...held.c.values()]; },
    /** Whether main holds any record of a folder, by its tree. */
    has(folder) { noted(`has ${folder}`); return has(folder); },
    /** The pull requests whose merge commit main's head is. */
    head() { noted('head'); return atHead ??= headPulls(); },
    /** Whether a pull request is one no read gives: the project's are never read, or it's before the newest the read keeps. */
    past(n) { noted(`p ${n}`); return Boolean(read.pulls_past) && read.pulls_past(n); },
    /** Files a pull request made up from its merges, with the notes of this place. */
    givePull(p) { atHead = null; const n = String(p.number); held.p.set(n, p); madeUp.set(n, here()); file(`p ${n}`, 'p', p, [`p ${n}`, ...(p.head.ref ? [`ph ${p.head.ref}`] : []), ...(p.merge_commit_sha ? [`pm ${p.merge_commit_sha}`] : [])], here()); },
    /** A time was left out for being later than now: noted as `now`, which only the clock answers, so never here for good. */
    clock() { noted('now'); },
    /**
     * The commit that froze a spec, by the job's word. `says`: whether its text says frozen. One that says so without a word is
     * told by its whole history, and a change changed back shows in no comparison: that has no key.
     */
    frozenAt(path, says) { const got = door.ask(`fz ${path}`, 'frozen')[0]; if (!got && says) noted('*'); return got ? got.commit : null; },
    /** The ledger's text and its versions on main's line. It is never on the phone, so `up` is always known, but not held. */
    ledger() { noted('up'); const text = may('up') && files['docs/LEDGER.md']; return typeof text === 'string' ? { text, files_at: Object.fromEntries(Object.entries(read.files_at || {}).map(([c, f]) => [c, { 'docs/LEDGER.md': (f || {})['docs/LEDGER.md'] }])) } : null; },
    /** Everything, for a read that has no key. `key`: `up`, the one that isn't "everything" (the ledger and the model's version). */
    whole(key = '*') { noted(key); return may(key) ? read : { project: read.project, main: read.main }; },

    /** A new place, with nothing asked yet. */
    place(f) { return inside(newPlace(), f); },
    /** Works something out ahead, once: whoever asks takes the value and all its notes. */
    work(name, f) {
      if (!made.has(name)) { const p = newPlace(); made.set(name, null); const value = inside(p, f); made.set(name, { value, p }); }
      const x = made.get(name); if (!x) throw new Error('something worked out ahead asks for itself');
      if (stack.length && forget !== 'ahead') join(here(), x.p); return x.value;
    },
    /** Files what is worked out ahead under a key, with the notes of this place. `r`: the record it comes from. */
    give(key, r, type, value) { file(r, type, value, [key], here()); },

    /** Keeps this place's notes under a name, for another place to take on: why something makes no step has no step to carry it. */
    mark(name) { marked.set(name, here()); },
    asIn(name) { const p = marked.get(name); if (!p) throw new Error(`no place was kept as ${name}`); join(here(), p); },

    /** A step made here: it carries all its place asked, and what the place asks after it. */
    step(e) {
      attach(e.id).add(here()); steps.set(e.id, e);
      for (const p of new Set([pathOf(e.source), e.id.slice(`${read.project}/${e.kind}/`.length)])) if (p) { if (!at.has(p)) at.set(p, []); at.get(p).push(e); }
      const m = e.kind === 'other' ? /\/other\/(.+)@([0-9a-f]{40})#/.exec(e.id) : null; if (m) file(`f ${m[1]}`, 'step', e, [`rx ${m[2]}`]);
      return e;
    },
    /** What is asked for a step already made. */
    on(e, f) { const p = newPlace(); attach(e.id).add(p); return inside(p, f); },
    /** Another step, by its id or by the file it is of: whoever reads one takes on its notes. */
    stepOf(id) { const e = steps.get(id); return e ? took(e) : null; },
    stepsAt(path, test) { return (at.get(path) || []).filter(test).map(took); },
    took,
    /** The order's own: the plans, for the numbers alone. No step's notes have it, and no number is compared. */
    plansForNumbers: () => Object.fromEntries(paths.filter((p) => /^docs\/projects\//.test(p) && (!only || [...filed.records.all().get(`f ${p}`)].some(may))).map((p) => [p, files[p]])),
  };
  const shut = new Proxy(Object.freeze(door), { get(o, k) { if (!(k in o)) throw new Error(`the reader asks for ${String(k)}, round the door`); return o[k]; }, ownKeys() { throw new Error('the reader looks through the door'); } });
  const book = {
    get records() { return records.all(); }, has, pulls: () => [...held.p.values()], head: headPulls,
    /** Each step's notes: its keys, those with the third answer, and the steps whose notes it takes on. */
    notes() {
      const out = new Map();
      for (const [id, ps] of seen) { const n = newPlace(); for (const p of ps) join(n, p); n.from.delete(id); out.set(id, { keys: n.keys, miss: n.miss, from: [...n.from] }); }
      return out;
    },
    answers() { const m = new Map(); for (const [r, ks] of records.all()) for (const k of ks) { if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; },
  };
  return { door: shut, book };
}
