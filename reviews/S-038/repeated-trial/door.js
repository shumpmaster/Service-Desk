// S-038's second trial: the one door the reader has to a project's records. It's handed the door and never the records.
//  - Every question goes by a key, and the door notes it by itself on the place that asked, so on each step that place makes.
//  - An answer is one of three: the records, none, or "known, but not held" (something on record answers it that isn't here).
//    The third is noted as a miss: a step with one stays grey.
//  - A read that has no key is `whole()`: it notes "everything" (`*`).
//  - What is worked out ahead is filed here with the notes of the working out, and whoever asks for it takes them too.
//  - A question asked outside any place, or of something the door doesn't know, stops the run.
import { lineKeys, lines, pathKeys, textKeys, sidOf, hasIn } from './filing.js';
import { filesOf } from './eventbase.js';

export const HELD = 'held'; export const NOT_HERE = 'none'; export const KEPT = 'known, but not held';
const SHA = /^[0-9a-f]{40}$/;
const own = { c: 'm', p: 'p', b: 'b', f: 'f', l: 'l' };
export const newPlace = () => ({ keys: new Set(), miss: new Set(), from: new Set() });
const join = (to, x) => { for (const k of ['keys', 'miss', 'from']) for (const v of x[k]) to[k].add(v); };
const pathOf = (s) => (typeof s !== 'string' || s.startsWith('https://') ? null : s.slice(0, s.lastIndexOf('@') < 0 ? undefined : s.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, ''));

/**
 * `read`: the page's form of a project (timeline.js pageForm). `names`: the paths main's tree holds. On the phone, `kept(key)`
 * says whether something known and not held answers a key, and `older(sha)` whether main already held a commit before the
 * records here begin; `read.pulls_past(n)`, whether a pull request of that number is one no read gives. Returns { door, book }: the door for the reader, and the book of notes, which the reader never gets.
 */
export function makeDoor(read, { names = null, kept = () => false, older = () => false } = {}) {
  const lists = [['workflow runs', read.runs], ['deployments', read.deployments], ['statuses', Object.keys(read.statuses || {})], ['records not got', read.not_got], ['sessions of an earlier list', read.sessions_held]];
  for (const [what, x] of lists) if (x && x.length) throw new Error(`the page hands ${what}, which this copy of the reader doesn't read`);
  if ((read.commits || []).some((c) => Array.isArray(c.files))) throw new Error("the page hands a commit's own files, which this copy of the reader doesn't read");
  const index = new Map(); // key -> what is filed under it, in the order the read gives it
  const records = new Map(); // record -> its keys
  const held = { c: new Map(), p: new Map(), b: new Map(), f: new Map(), l: new Map() };
  const file = (r, type, value, keys, notes = null) => {
    if (!records.has(r)) records.set(r, new Set());
    for (const k of new Set(keys)) { records.get(r).add(k); if (!index.has(k)) index.set(k, []); index.get(k).push({ type, value, notes }); }
  };

  // ---- the records, each under the keys it gives by itself
  const files = read.files || {}; const paths = Object.keys(files).sort();
  const addCommit = (c) => {
    if (!c || typeof c.sha !== 'string' || held.c.has(c.sha)) return;
    held.c.set(c.sha, c); const s = c.commit ? sidOf(c) : '';
    file(`c ${c.sha}`, 'c', c, [`m ${c.sha}`, ...(s ? [`s ${s}`] : []), ...filesOf(c).map((f) => `a ${f.filename}`)]);
  };
  for (const c of read.commits || []) addCommit(c);
  for (const b of read.branches || []) {
    if (!b || !b.name) continue;
    if (held.b.has(b.name)) throw new Error('the list of branches gives one name twice, as GitHub never does'); // cause C
    const x = { name: b.name, commit: b.commit || null, commits: (read.branch_commits || {})[b.name] || [] };
    held.b.set(b.name, x); for (const c of [...x.commits, b.commit]) addCommit(c);
    file(`b ${b.name}`, 'b', x, [`b ${b.name}`, ...(b.commit ? [`bh ${b.commit.sha}`] : []), ...x.commits.map((c) => `bc ${c.sha}`)]);
  }
  for (const p of read.pulls || []) { if (!p || p.number === undefined) continue; held.p.set(String(p.number), p); file(`p ${p.number}`, 'p', p, [`p ${p.number}`, ...(p.head && p.head.ref ? [`ph ${p.head.ref}`] : []), ...(p.merge_commit_sha ? [`pm ${p.merge_commit_sha}`] : [])]); }
  for (const [p, word] of Object.entries((read.record_facts || {}).words || {})) file(`f ${p}`, 'word', { word }, [`fw ${p}`]); // S-036 AC2: the word a spec's or experiment's file held as main got it
  const by = new Map(); for (const c of held.c.values()) if (c.commit && sidOf(c)) for (const f of filesOf(c)) { if (!by.has(f.filename)) by.set(f.filename, new Set()); by.get(f.filename).add(`s ${sidOf(c)}`); }
  for (const [p, t] of Object.entries(files)) {
    const x = { path: p, text: t }; held.f.set(p, x); file(`f ${p}`, 'f', x, [...pathKeys(p), ...textKeys(p, t), ...(by.get(p) || [])]);
  }
  for (const p of paths.filter((x) => /^dispatch-log\/\d{4}-\d{2}\.jsonl$/.test(x))) lines(files[p]).forEach((raw, i) => {
    const k = raw.trim() ? lineKeys(p, i + 1, raw) : null; if (!k) return;
    const x = Object.defineProperty({ ...JSON.parse(raw), _path: p, _line: i + 1 }, '_raw', { value: raw }); held.l.set(`${p}:${i + 1}`, x); file(`l ${p}:${i + 1}`, 'l', x, k);
  });
  const all = names || [...new Set([...paths, ...(read.known_paths || [])])];
  for (const p of all) if (!(p in files)) file(`f ${p}`, 'name', { path: p }, pathKeys(p, false));
  const has = (folder) => hasIn(folder, all); const madeUp = new Map(); // pull requests made up from their merges -> the notes of the making

  // ---- the notes
  const stack = []; const steps = new Map(); const at = new Map(); const seen = new Map(); const made = new Map(); const marked = new Map();
  const here = () => { if (!stack.length) throw new Error('a question asked outside any place'); return stack[stack.length - 1]; };
  const inside = (place, f) => { stack.push(place); try { return f(); } finally { stack.pop(); } };
  const noted = (k) => { const p = here(); p.keys.add(k); const third = kept(k); if (third) p.miss.add(k); return third; };
  const attach = (id) => { if (!seen.has(id)) seen.set(id, new Set()); return seen.get(id); };
  const took = (e) => { here().from.add(e.id); return e; };

  const door = {
    project: read.project,
    main: read.main,
    /** Goes over the records of a kind one by one, each in a place of its own that has asked for that record alone. */
    each(type, test, f) {
      const xs = type === 'f' ? paths.map((p) => [p, held.f.get(p)]) : [...held[type]];
      for (const [name, x] of xs) if (!test || test.test(name)) inside(newPlace(), () => { noted(`${own[type]} ${name}`); if (type === 'p' && madeUp.has(name)) join(here(), madeUp.get(name)); f(x, name); });
    },
    /** What is filed under a key: an array, `state` saying which of the three answers it is. `type` picks one kind of record. */
    ask(key, type = null) {
      const third = noted(key); const got = (index.get(key) || []).filter((x) => !type || x.type === type);
      for (const x of got) if (x.notes) join(here(), x.notes);
      return Object.defineProperty(got.map((x) => x.value), 'state', { value: third ? KEPT : got.length ? HELD : NOT_HERE });
    },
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
    /** Whether main holds any record of a folder, by its tree. */
    has(folder) { noted(`has ${folder}`); return has(folder); },
    /** The pull requests whose merge commit main's head is. */
    head() { noted('head'); return [...held.p.values()].filter((p) => p.merge_commit_sha === read.main).map((p) => p.number); },
    /** Whether a pull request is one no read gives: the project's are never read, or it's before the newest the read keeps. */
    past(n) { noted(`p ${n}`); return Boolean(read.pulls_past) && read.pulls_past(n); },
    /** Files a pull request made up from its merges, with the notes of this place. */
    givePull(p) { const n = String(p.number); held.p.set(n, p); madeUp.set(n, here()); file(`p ${n}`, 'p', p, [`p ${n}`, ...(p.head.ref ? [`ph ${p.head.ref}`] : []), ...(p.merge_commit_sha ? [`pm ${p.merge_commit_sha}`] : [])], here()); },
    /** A time was left out for being later than now: noted as `now`, which only the clock answers, so never here for good. */
    clock() { noted('now'); },
    /** Everything, for a read that has no key. `key`: `up`, the one that isn't "everything" (the ledger and the model's version). */
    whole(key = '*') { noted(key); return read; },

    /** A new place, with nothing asked yet. */
    place(f) { return inside(newPlace(), f); },
    /** Works something out ahead, once: whoever asks takes the value and all its notes. */
    work(name, f) {
      if (!made.has(name)) { const p = newPlace(); made.set(name, null); const value = inside(p, f); made.set(name, { value, p }); }
      const x = made.get(name); if (!x) throw new Error('something worked out ahead asks for itself');
      if (stack.length) join(here(), x.p); return x.value;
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
    plansForNumbers: () => Object.fromEntries(paths.filter((p) => /^docs\/projects\//.test(p)).map((p) => [p, files[p]])),
  };
  const shut = new Proxy(Object.freeze(door), { get(o, k) { if (!(k in o)) throw new Error(`the reader asks for ${String(k)}, round the door`); return o[k]; }, ownKeys() { throw new Error('the reader looks through the door'); } });
  const book = {
    records, has, pulls: () => [...held.p.values()], head: () => [...held.p.values()].filter((p) => p.merge_commit_sha === read.main).map((p) => p.number),
    /** Each step's notes: its keys, those with the third answer, and the steps whose notes it takes on. */
    notes() {
      const out = new Map();
      for (const [id, ps] of seen) { const n = newPlace(); for (const p of ps) join(n, p); n.from.delete(id); out.set(id, { keys: n.keys, miss: n.miss, from: [...n.from] }); }
      return out;
    },
    answers() { const m = new Map(); for (const [r, ks] of records) for (const k of ks) { if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; },
  };
  return { door: shut, book };
}
