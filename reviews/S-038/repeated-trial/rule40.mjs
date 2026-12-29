// S-038's second trial: the notes the door took, their marks, what is known and not held, and the rule RULE-40.md writes down.
import { createHash } from 'node:crypto';
import { brotliCompressSync, constants as Z } from 'node:zlib';
import { eventsAt } from './first/src/lib/ready.js';
import { pageFileClass } from './first/src/lib/scheduler.js';
import { doorSteps, nameable, timeOf, sameOf, isRecord, SESSION, ms } from './lib.mjs';
import { LEDGER, when, uniq, frozenDay, hasWord, ownShas, phoneRecords } from './rule.mjs';
import { HAS, pathKeys, textKeys, lineKeys, sidOf, wordsOf } from './src/lib/filing.js';
import { planSprints } from './src/lib/eventnumbers.js';

export const h3 = (k) => createHash('sha1').update(k).digest('hex').slice(0, 6); // a mark: 3 bytes
const shaOf = (id) => id.slice(id.lastIndexOf('/') + 1);
const srcPath = (s) => (typeof s !== 'string' || s.startsWith('https://') ? null : s.slice(0, s.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, ''));
export const BARE = new Set(['*', 'up', 'head', 'kc', 'now']); // keys that name nothing more
export const kindOf = (k) => (k.indexOf(' ') < 0 ? k : k.slice(0, k.indexOf(' ')));
const valueOf = (k) => k.slice(kindOf(k).length + 1);

/** A step's notes with all it takes on: its keys, and those of them with the third answer. A step without notes: everything. */
export function closure(notes) {
  const memo = new Map();
  return (id) => {
    if (memo.has(id)) return memo.get(id);
    const got = { keys: new Set(), miss: new Set() }; const seen = new Set();
    for (const st = [id]; st.length;) { const x = st.pop(); if (seen.has(x)) continue; seen.add(x); const n = notes.get(x); if (!n) { got.keys.add('*'); got.miss.add('*'); continue; } for (const k of n.keys) got.keys.add(k); for (const k of n.miss || []) got.miss.add(k); st.push(...n.from); }
    memo.set(id, got); return got;
  };
}
/** What is asked of main as a whole: whether it holds a folder, and whether its head commit is a sprint's, by a plan here or, on the phone, by one known and not held. */
const askedOf = (book, records, kept = () => false) => { const sprints = new Set(planSprints(records.files).map((s) => Number(s.pull))); return new Map([...HAS.map((d) => [`has ${d}`, book.has(d)]), ['head', book.head().some((n) => sprints.has(n) || kept(`spr ${n}`))]]); };

const isFile = (p) => (isRecord(p) && p !== LEDGER) || SESSION.test(p);
/** What a tree of main's tells by itself of the records it names that aren't here: whether one of them answers a key. */
export function treeTells(tree, N, hasHistory = (p) => p in N.files) {
  const has = (p) => p in N.files || p in N.sessions; const gone = [...tree.keys()].filter((p) => isFile(p) && !has(p)); const byPath = new Set(gone.flatMap((p) => pathKeys(p)));
  const texts = new Set(gone.filter((p) => /^reviews\//.test(p)).map((p) => `t ${tree.get(p).sha}`));
  return (k) => {
    const t = kindOf(k); const v = valueOf(k);
    if (k === 'up') return true; // the ledger is never here
    if (['f', 'sp', 'd', 'i', 'gk'].includes(t)) return byPath.has(k);
    if (t === 'l') { const p = v.slice(0, v.lastIndexOf(':')); return tree.has(p) && !has(p); }
    if (t === 't') return texts.has(k);
    if (t === 'fw') return hasWord(v) && tree.has(v) && !(v in N.facts.words); // the word it held as main got it: here, or not
    if (t === 'a') return isRecord(v) && tree.has(v) && !hasHistory(v); // the commits that added or changed it: all here, or not
    return false;
  };
}
/** What the list tells by itself of the commits, pull requests, branches and sessions that aren't here: the keys they answer. `pullsIn`: the pull requests that are. */
export function listTells(R, list, N, pullsIn = new Set(N.pulls.map((x) => x.number))) {
  const pre = `${R.repo}/`; const inN = new Set([...N.commits.map((c) => c.sha), ...ownShas(N)]);
  const fileIn = (x) => x in N.files || x in N.sessions || !isFile(x); const pullLinks = (e) => (e.links || []).map((x) => (/\/pull\/(\d+)$/.exec(x) || [])[1]).filter(Boolean).map(Number);
  const told = new Set();
  for (const [id, e] of list) {
    const sha = shaOf(id); const sid = e.session && e.session.id;
    if (e.kind === 'commit' || e.kind === 'merge') { if (!inN.has(sha)) { told.add(`in ${sha}`); told.add(`br ${sha}`); if (sid) told.add(`s ${sid}`); if (e.kind === 'merge') for (const n of pullLinks(e)) if (!pullsIn.has(n)) told.add(`p ${n}`); } if (e.kind === 'merge') for (const n of pullLinks(e)) if (!pullsIn.has(n)) told.add(`pm ${sha}`); }
    else if (e.kind === 'pull request') { if (!pullsIn.has(Number(sha))) told.add(`p ${sha}`); }
    else if (e.kind === 'branch') { if (pullLinks(e).some((n) => !pullsIn.has(n))) told.add(`ph ${id.slice(`${pre}branch/`.length)}`); } // only by the pull request the step links
    else { const s = srcPath(e.source); if (sid && s && !fileIn(s)) told.add(`s ${sid}`); const x = /\/other\/(.+)@([0-9a-f]{40})#/.exec(id); if (x && !fileIn(x[1])) told.add(`rx ${x[2]}`); }
  }
  return told;
}

/**
 * What the job works out beside the list: every step's notes, what answered each key, and the marks. A key old records answer
 * goes without a mark only where the phone's own two ways of telling (treeTells, listTells) say so of that very key.
 */
export function jobNotes(R, w0, N, list, records0) {
  const { book } = list; const notes = book.notes(); const answers = book.answers();
  const asked = askedOf(book, records0);
  const win = new Set(N.commits.map((c) => c.sha)); const heads = new Set(ownShas(N)); const pulls = new Set(N.pulls.map((p) => p.number));
  const here = (r) => {
    const v = r.slice(2);
    if (r[0] === 'c') return win.has(v) || heads.has(v);
    if (r[0] === 'p') return pulls.has(Number(v));
    if (r[0] === 'b') return true;
    if (r[0] === 'l') return v.slice(0, v.lastIndexOf(':')) in N.files;
    return v in N.files || v in N.sessions || !isFile(v) && v !== LEDGER;
  };
  const old = new Set(); for (const [r, ks] of book.records) if (!here(r)) for (const k of ks) old.add(k);
  const tree = treeTells(w0.tree, N); const told = listTells(R, list, N);
  const unsaid = [...old].filter((k) => !BARE.has(k) && !tree(k) && !told.has(k));
  const byKind = {}; for (const k of unsaid) byKind[kindOf(k)] = (byKind[kindOf(k)] || 0) + 1;
  return { notes, full: closure(notes), answers, asked, here, old, unsaid, byKind, marks: new Set(unsaid.map(h3)) };
}

/** The notes as the file would hold them, for the steps the job names. `grow`: made-up old answers beside each real old one. */
export function packNotes(R, w0, N, list, J, names, grow = 0, quality = 11) {
  const pre = `${R.repo}/`; const ids = [...names].sort(); const at = new Map(ids.map((x, i) => [x, i]));
  // a record is named by its place in what the phone holds: the new records' commits, the list's, main's tree
  const com = new Map(); for (const c of N.commits) com.set(c.sha, com.size); for (const s of ownShas(N)) if (!com.has(s)) com.set(s, com.size); for (const [id, e] of list) if ((e.kind === 'commit' || e.kind === 'merge') && !com.has(shaOf(id))) com.set(shaOf(id), com.size);
  const paths = new Map([...w0.tree.keys()].sort().map((p, i) => [p, i])); const brs = new Map(N.branches.map((b, i) => [b.name, i]));
  let seed = 38; const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const refOf = (r) => { const v = r.slice(2); let n; if (r[0] === 'c') n = com.get(v); else if (r[0] === 'p') n = Number(v); else if (r[0] === 'b') n = brs.get(v); else if (r[0] === 'f') n = paths.get(v); else { const i = v.lastIndexOf(':'); return [4, paths.get(v.slice(0, i)), Number(v.slice(i + 1))]; } return n === undefined ? r : n * 4 + 'cpbf'.indexOf(r[0]); };
  const val = (k) => { const t = kindOf(k); const v = valueOf(k); if (BARE.has(t)) return ''; if (['m', 'in', 'br', 'pm', 'rx', 'bh', 'bc', 'be'].includes(t)) return com.has(v) ? com.get(v) : v; if (['f', 'a', 'fw', 'lr', 'case', 'hs'].includes(t)) return paths.has(v) ? paths.get(v) : v; if (['p', 'spr'].includes(t)) return Number(v); return v; };
  const delta = (xs) => { const n = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b); return [...n.map((x, i) => (i ? x - n[i - 1] : x)), ...xs.filter((x) => typeof x !== 'number')]; };
  const order = (a, b) => (typeof a === typeof b ? (a < b ? -1 : a > b ? 1 : 0) : typeof a === 'number' ? -1 : 1);
  const used = uniq(ids.flatMap((id) => [...J.notes.get(id).keys]));
  // the steps a named step takes notes from may be older ones the job doesn't name: theirs come too
  const extra = new Set(); for (const st = [...ids]; st.length;) for (const x of J.notes.get(st.pop()).from) if (!at.has(x) && !extra.has(x)) { extra.add(x); st.push(x); }
  const more = [...extra].sort(); more.forEach((x) => at.set(x, at.size)); for (const x of more) for (const k of J.notes.get(x).keys) used.push(k);
  const kinds = {}; for (const k of uniq(used)) (kinds[kindOf(k)] = kinds[kindOf(k)] || []).push([val(k), k]);
  const cols = {}; const idx = new Map(); const ans = []; let count = 0; let most = [0, ''];
  for (const t of Object.keys(kinds).sort()) {
    const xs = kinds[t].sort((a, b) => order(a[0], b[0]) || order(a[1], b[1])); cols[t] = delta(xs.map((x) => x[0]));
    for (const [, k] of xs) {
      idx.set(k, idx.size); const rs = J.answers.get(k) || []; count += rs.length; if (rs.length > most[0]) most = [rs.length, t];
      const refs = rs.map(refOf); if (grow) for (const r of rs) if (!J.here(r)) for (let i = 0; i < grow; i += 1) refs.push(Math.floor(rnd() * (grow + 1) * com.size) * 4);
      ans.push([...delta(refs.filter((x) => !Array.isArray(x))), ...refs.filter(Array.isArray)]);
    }
  }
  const step = (id) => delta([...J.notes.get(id).keys].map((k) => idx.get(k)));
  const all = [...ids, ...more];
  const s = JSON.stringify({ keys: cols, answers: ans, steps: all.map(step), from: all.map((id) => J.notes.get(id).from.map((x) => at.get(x))), older: more.map((x) => x.slice(pre.length)) });
  const bytes = brotliCompressSync(s, { params: { [Z.BROTLI_PARAM_QUALITY]: quality, [Z.BROTLI_PARAM_LGWIN]: 24, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } });
  return { bytes, size: bytes.length, raw: Buffer.byteLength(s), keys: idx.size, answers: count, steps: ids.length, older: more.length, most, byKind: Object.fromEntries(Object.entries(kinds).map(([t, x]) => [t, x.length])) };
}

/** What a commit of a branch's own is filed under; `known`: one the phone had already, which only that branch is news of. */
const ownKeys = (c, known) => [`bc ${c.sha}`, ...(known ? [] : [`m ${c.sha}`, ...(sidOf(c) ? [`s ${sidOf(c)}`] : [])])];
/**
 * What the phone builds with what is newer. The door tells the reader what is known and not held: a branch GitHub's list names
 * whose head isn't here, a commit another one names, and whatever the list, main's tree or the marks say an old record answers.
 */
export function phoneBuild(R, set, gh) {
  const P = phoneRecords(R, set, gh); const { J, N } = set; const told = listTells(R, set.list, N, new Set(P.pulls.keys())); const { older } = P; const stray = new Set();
  const heads = new Set(P.branches.flatMap((b) => P.own[b.name].map((c) => c.sha))); const commitHere = (x) => P.commits.has(x) || heads.has(x);
  for (const b of P.unsure) { stray.add(`b ${b.name}`); stray.add(`bh ${b.commit.sha}`); for (const c of P.own[b.name]) for (const k of ownKeys(c, commitHere(c.sha))) stray.add(k); } // its commits were read
  for (const c of P.unsaid) stray.add(`rx ${c}`); // it may have frozen an old spec: the job's word on that isn't here
  const checks = [...P.diff.keys()].some((p) => /^reviews\/[^/]+\/critic\.md$/.test(p) && [...gh.tree1.keys()].some((g) => g.startsWith(p.slice(0, -'critic.md'.length)) && isRecord(g) && !(g in P.files)));
  const history = (p) => { // the commits that added or changed a record: all here, or not
    if (!(p in P.files)) return false;
    const s = P.diff.get(p); const shas = pageFileClass(p) === 1 ? (s ? P.history1.get(p) : N.said.whole.includes(p) ? [] : null) : s === 'A' ? (P.adds1.has(p) ? [P.adds1.get(p)] : null) : P.adds0.has(p) ? [P.adds0.get(p)] : null;
    return Boolean(shas) && shas.every((x) => P.commits.has(x));
  };
  const tree = treeTells(gh.tree1, { files: P.files, sessions: P.sessions, facts: P.facts }, history);
  const memo = new Map();
  const kept = (k) => {
    if (memo.has(k)) return memo.get(k);
    const t = kindOf(k); const v = valueOf(k); let yes;
    if (k === '*' || k === 'now' || stray.has(k)) yes = true;
    else if (k === 'head' || t === 'has' || t === 'be') yes = false;
    else if (k === 'kc') yes = checks;
    else if (t === 'm') yes = !commitHere(v);
    else yes = tree(k) || told.has(k) || J.marks.has(h3(k));
    memo.set(k, yes); return yes;
  };
  const steps = doorSteps(P.records, gh.now, { names: nameable(gh.tree1), kept, older: (x) => older.has(x) && !P.commits.has(x) });
  return { ...P, steps, stray, asked: askedOf(steps.book, P.records, kept) };
}

/** What the phone knows is newer: the keys it is filed under, and the records that changed or went. */
export function newerOf(set, gh, P) {
  const { N, J } = set; const names = nameable(gh.tree1); const phone = P.steps.book; const w0 = { tree: gh.tree0 };
  const keys = new Set(); const changed = new Set(); const put = (ks) => { for (const k of ks || []) keys.add(k); };
  for (const c of P.newer) { changed.add(`c ${c.sha}`); put(phone.records.get(`c ${c.sha}`)); }
  for (const [p, s] of P.diff) {
    changed.add(`f ${p}`); put(pathKeys(p)); if (s !== 'D' && !P.bigs.includes(p)) put(phone.records.get(`f ${p}`)); if (p in N.files) put(textKeys(p, N.files[p]));
    for (const x of P.history1.get(p) || []) keys.add(`rx ${x}`);
    if (/^dispatch-log\//.test(p)) {
      const split = (t) => String(t || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n'); const b = s === 'D' ? [] : split(P.files[p]); const a = p in N.files ? split(N.files[p]) : null;
      for (let i = 0; i < Math.max(b.length, a ? a.length : 0); i += 1) if (!a || a[i] !== b[i]) { changed.add(`l ${p}:${i + 1}`); put(b[i] && lineKeys(p, i + 1, b[i])); put(a && a[i] && lineKeys(p, i + 1, a[i])); }
    }
  }
  // a file main holds and the page only names (a gate's case, a question's file)
  for (const p of names) if (!isRecord(p) && !w0.tree.has(p)) { changed.add(`f ${p}`); keys.add(`f ${p}`); }
  for (const p of nameable(w0.tree)) if (!isRecord(p) && !gh.tree1.has(p)) { changed.add(`f ${p}`); keys.add(`f ${p}`); }
  for (const p of P.changedPulls) { changed.add(`p ${p.number}`); keys.add(`p ${p.number}`); put(phone.records.get(`p ${p.number}`)); }
  for (const p of P.sessionDiff) { changed.add(`f ${p}`); put([`f ${p}`]); put(phone.records.get(`f ${p}`)); if (p in N.sessions) put(textKeys(p, N.sessions[p])); }
  // GitHub's list of branches: each name with its head
  const had = new Set([...N.commits.map((c) => c.sha), ...ownShas(N)]);
  const b0 = new Map(N.branches.map((b) => [b.name, b.commit])); const b1 = new Map(P.off.map((b) => [b.name, b.commit]));
  for (const n of uniq([...b0.keys(), ...b1.keys()])) {
    const a = b0.get(n); const b = b1.get(n); const was = a ? N.own[n] : []; const is = b ? P.own[n] : []; if (a && b && a.sha === b.sha && was.length === is.length) continue;
    changed.add(`b ${n}`); keys.add(`b ${n}`);
    if (a) keys.add(`bh ${a.sha}`); if (b) keys.add(`bh ${b.sha}`); const [w, s] = [was, is].map((cs) => new Set(cs.map((c) => c.sha)));
    for (const c of was) { keys.add(`bc ${c.sha}`); if (!s.has(c.sha) && !P.commits.has(c.sha)) changed.add(`c ${c.sha}`); } // a branch's commit may go with it
    for (const c of is) { keys.add(`bc ${c.sha}`); if (!w.has(c.sha)) for (const k of ownKeys(c, had.has(c.sha))) keys.add(k); }
  }
  for (const [k, v] of P.asked) if (k === 'head' ? v || J.asked.get(k) : v !== J.asked.get(k)) keys.add(k);
  return { keys, changed, any: gh.head !== set.commit || keys.size > 0 || changed.size > 0 };
}

export const GUARDS = ['revert', 'many', 'big', 'newer', 'freeze'];
/**
 * RULE-40.md: which steps lose their grey. Returns decide({ bare, drop }): `bare`, the guards too left out, a control; `drop`,
 * kinds of key left out of the notes on both sides, the guards kept; `skip`, guards left out.
 */
export function ruleFor(R, set, gh, P) {
  const { N, J, list, turns, names, extra } = set;
  const pre = `${R.repo}/`;
  const L = new Map(eventsAt([...list.values()], turns, gh.now).map((e) => [e.id, e]));
  const X = newerOf(set, gh, P);
  const fresh = closure(P.steps.book.notes());
  const all = {}; // guard -> why everything stays grey
  // kept from RULE-3, part 2: a revert of a commit that isn't here; more pull requests changed than one page holds. From the plan: a record too big to read
  for (const c of [...P.newer, ...P.branches.flatMap((b) => P.own[b.name]).filter((c) => when(c) > set.t && !list.has(`${pre}commit/${c.sha}`))]) for (const m of c.commit.message.matchAll(/This reverts commit ([0-9a-f]{7,40})/g)) if (![...P.commits.keys(), ...P.branches.flatMap((b) => P.own[b.name].map((x) => x.sha))].some((x) => x.startsWith(m[1]))) all.revert = 'reverts a commit that is not here';
  if (P.manyPulls) all.many = 'more pull requests changed than one page holds';
  if (P.bigs.length) all.big = 'a record over 800 KB is new or changed';

  // ---- 2: what something newer touches
  const seen = new Map();
  const touchedKey = (k) => { if (!seen.has(k)) seen.set(k, k === 'now' ? true : k === '*' ? X.any : X.keys.has(k) || (J.answers.get(k) || []).some((r) => X.changed.has(r))); return seen.get(k); };
  const touchedBy = (id, drop = new Set()) => { for (const k of J.full(id).keys) if (!drop.has(kindOf(k)) && touchedKey(k)) return k; return null; };
  // ---- 3: whether every fresh answer is wholly here: the door said so as it answered
  const missing = (id, drop) => { for (const k of fresh(id).miss) if (!drop.has(kindOf(k))) return k; return null; };

  // ---- kept from RULE-3: a step the list lacks is newer only if its own record is
  const before = (n) => list.has(`${pre}pull request/${n}`);
  const notNewer = (e) => {
    const id = e.id.slice(pre.length);
    if (extra.has(e.id)) return 'the new records made it before too, and the list lacks it';
    if (e.kind === 'commit' || e.kind === 'merge') { const sha = shaOf(id); if (P.newShas.has(sha)) return null; const c = P.branches.flatMap((x) => P.own[x.name]).find((x) => x.sha === sha); return c && when(c) > set.t ? null : 'its commit is not newer'; }
    if (e.kind === 'pull request') return before(Number(shaOf(id))) ? 'not a newer pull request' : null;
    if (e.kind === 'branch') { const n = id.slice('branch/'.length); const b = P.branches.find((x) => x.name === n); if (b) return when(b.commit) > set.t ? null : 'a branch whose head is older than the list'; return P.steps.book.pulls().some((p) => p.head && p.head.ref === n && !before(p.number)) ? null : 'a branch of an older pull request'; }
    if (id.includes('#summary-')) { const p = id.slice(id.indexOf('/') + 1).replace(/#.*$/, ''); return P.diff.has(p) ? (P.diff.get(p) !== 'A' && !(p in N.files) ? 'its record was not here' : null) : 'its record is not newer'; }
    const p = srcPath(e.source); if (!p) return 'no record named';
    if (e.kind === 'session start') return P.sessionDiff.includes(p) ? null : 'its record is not newer';
    if (!P.diff.has(p)) return 'its record is not newer';
    return P.diff.get(p) !== 'A' && !(p in N.files) ? 'its record was not here' : null;
  };
  // kept from RULE-3: a newer commit dated no later than the last day a spec was frozen on may have frozen one that was changed back
  const lastFrozen = [N.said.frozen, ...Object.entries(P.files).filter(([p]) => /^specs\//.test(p)).map(([, t]) => frozenDay(t))].sort().pop() || '';
  const mayFreeze = (e) => { const c = e.kind === 'commit' && P.newShas.has(shaOf(e.id)) && P.commits.get(shaOf(e.id)); return Boolean(c) && new Date(when(c)).toISOString().slice(0, 10) <= lastFrozen; };

  const decide = ({ bare = false, drop = new Set(), skip = new Set() } = {}) => {
  const whole = Object.keys(all).filter((g) => !skip.has(g)).map((g) => all[g]).pop() || null;
  const ok = new Set(); const grey = {}; const why = (k) => { grey[k] = (grey[k] || 0) + 1; }; const nw = { seen: 0, ok: 0 }; const n = { untouched: 0, afresh: 0 };
  for (const [id, e] of P.steps) {
    const mine = L.has(id); let quiet = false;
    if (mine) {
      if (timeOf(L.get(id)) < N.cut) continue;
      if (!names.has(id)) { why('list: not named by the job'); continue; }
      if (sameOf(e, gh.head) !== sameOf(L.get(id), set.commit)) { why('list: something newer changed it'); continue; }
    } else { nw.seen += 1; if (!bare && !(timeOf(e) >= N.cut)) { why('newer: dated before the days here'); continue; } }
    const k = mine ? 'list' : 'newer';
    if (!bare) {
      if (!mine) { const r = skip.has('newer') ? null : notNewer(e); if (r) { why(`newer: ${r}`); continue; } if (!skip.has('freeze') && mayFreeze(e)) { why('newer: it may have frozen a spec that was changed back'); continue; } }
      if (whole) { why(`${k}: all stay grey`); continue; }
      const t = mine ? touchedBy(id, drop) : '';
      quiet = t === null;
      if (!quiet) { const m = missing(id, drop); if (m) { why(mine ? `list: touched by ${kindOf(t)}, and ${kindOf(m)} is not wholly here` : `newer: ${kindOf(m)} is not wholly here`); continue; } }
    }
    if (mine) n[quiet ? 'untouched' : 'afresh'] += 1;
    ok.add(id); if (!mine) nw.ok += 1;
  }
  if (!bare) for (let more = true; more;) { more = false; for (const id of ok) { const e = P.steps.get(id); if (e.rolls_into && !ok.has(e.rolls_into)) { ok.delete(id); if (!L.has(id)) nw.ok -= 1; why('folded into a step that stays grey'); more = true; } } }
  return { ok, grey, all: whole, nw, n, touchedBy, L };
  };
  return decide;
}

/** Report only: the list's newest steps no newer thing touched by their notes, and which the whole reading has otherwise. */
export function silent(w0, w1, N, list, C, F) {
  const out = []; let n = 0;
  for (const [id, e] of C.L) { if (timeOf(e) < N.cut || C.touchedBy(id)) continue; n += 1; const f = F.get(id); if (!f || sameOf(f, w1.commit) !== sameOf(e, w0.commit)) out.push([e.kind, f ? Object.keys(f).filter((k) => k !== 'number' && JSON.stringify(f[k]) !== JSON.stringify(e[k])).join('+') : 'gone', id]); }
  return { n, out };
}
