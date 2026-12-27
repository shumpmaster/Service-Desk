// S-038's throwaway trial: the notes, their marks, and the rule RULE-38.md writes down. RULE-3's cut, job, build and judge
// are used as they are (rule.mjs); its confirm() is not in this folder.
import { createHash } from 'node:crypto';
import { brotliCompressSync, constants as Z } from 'node:zlib';
import { eventsAt } from './src/lib/ready.js';
import { openedFile, pageFileClass } from './src/lib/scheduler.js';
import { timeOf, sameOf, isRecord, ms } from './lib.mjs';
import { LEDGER, when, uniq, frozenDay } from './rule.mjs';
import { fileAll, indexOf, askedOfAll, notesOf, closure, pathKeys, textKeys, lineKeys, sidOf } from './filing.mjs';

export const h3 = (k) => createHash('sha1').update(k).digest('hex').slice(0, 6); // a mark: 3 bytes
const nameable = (tree) => [...tree.keys()].filter((p) => isRecord(p) || openedFile(p));
const shaOf = (id) => id.slice(id.lastIndexOf('/') + 1);
const srcPath = (s) => (typeof s !== 'string' || s.startsWith('https://') ? null : s.slice(0, s.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, ''));
const TREE = new Set(['f', 'sp', 'd', 'i', 'gk', 'l', 't']); // what main's tree tells of an old record by itself
const kindOf = (k) => (k.indexOf(' ') < 0 ? k : k.slice(0, k.indexOf(' ')));
const valueOf = (k) => k.slice(kindOf(k).length + 1);

/** What the job works out beside the list: every step's notes, what answered each key, and the marks. */
export function jobNotes(R, w0, N, list, form0) {
  const pre = `${R.repo}/`;
  const names = nameable(w0.tree);
  const all = fileAll({ form: form0, steps: list, names });
  const notes = notesOf({ steps: list, form: form0, by: all.by, pullAt: all.pullAt });
  const answers = indexOf(all.records);
  const asked = askedOfAll(form0, names, all.pullAt);
  const win = new Set(N.commits.map((c) => c.sha)); const heads = new Set(N.branches.map((b) => b.commit.sha)); const pulls = new Set(N.pulls.map((p) => p.number));
  const here = (r) => {
    const v = r.slice(2);
    if (r[0] === 'c') return win.has(v) || heads.has(v);
    if (r[0] === 'p') return pulls.has(Number(v));
    if (r[0] === 'b') return true;
    if (r[0] === 'l') return v.slice(0, v.lastIndexOf(':')) in N.files;
    return v in N.files || v in w0.sessions || !isRecord(v);
  };
  const old = new Set(); for (const [r, ks] of all.records) if (!here(r)) for (const k of ks) old.add(k);
  // what the list or main's tree tells already, looked up there and not taken for granted
  const tells = { sha: new Set(), rx: new Set(), pull: new Set(), branch: new Set(), sid: new Set() };
  for (const [id, e] of list) {
    if (e.kind === 'commit' || e.kind === 'merge') { tells.sha.add(shaOf(id)); if (e.session && e.session.id) tells.sid.add(e.session.id); }
    else if (e.session && e.session.id) tells.sid.add(e.session.id);
    if (e.kind === 'pull request') tells.pull.add(shaOf(id));
    if (e.kind === 'branch') tells.branch.add(id.slice(`${pre}branch/`.length));
    if (e.kind === 'other') { const m = /@([0-9a-f]{40})#/.exec(id); if (m) tells.rx.add(m[1]); }
  }
  const told = (k) => {
    const t = kindOf(k); const v = valueOf(k);
    if (TREE.has(t) || k === 'up') return true; // `up`: the ledger is never here, so its key always counts as old
    if (['m', 'in', 'br', 'pm'].includes(t)) return tells.sha.has(v);
    if (t === 'rx') return tells.rx.has(v);
    if (t === 'p') return tells.pull.has(v);
    if (t === 'ph') return tells.branch.has(v);
    if (t === 's') return tells.sid.has(v);
    if (t === 'a') return !(v in N.files); // the file itself is old, as main's tree says
    return false;
  };
  const unsaid = [...old].filter((k) => !told(k));
  const byKind = {}; for (const k of unsaid) byKind[kindOf(k)] = (byKind[kindOf(k)] || 0) + 1;
  return { notes, full: closure(notes), answers, asked, here, old, told: new Set([...old].filter(told)), unsaid, byKind, marks: new Set(unsaid.map(h3)), records: all.records };
}

/** The notes as the file would hold them, for the steps the job names. `grow`: made-up old answers beside each real old one. */
export function packNotes(R, w0, N, list, J, names, grow = 0) {
  const pre = `${R.repo}/`; const ids = [...names].sort(); const at = new Map(ids.map((x, i) => [x, i]));
  // a record is named by its place in what the phone holds: the new records' commits, the list's, main's tree
  const com = new Map(); for (const c of N.commits) com.set(c.sha, com.size); for (const b of N.branches) if (!com.has(b.commit.sha)) com.set(b.commit.sha, com.size); for (const [id, e] of list) if ((e.kind === 'commit' || e.kind === 'merge') && !com.has(shaOf(id))) com.set(shaOf(id), com.size);
  const paths = new Map([...w0.tree.keys()].sort().map((p, i) => [p, i])); const brs = new Map(N.branches.map((b, i) => [b.name, i]));
  let seed = 38; const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const refOf = (r) => { const v = r.slice(2); let n; if (r[0] === 'c') n = com.get(v); else if (r[0] === 'p') n = Number(v); else if (r[0] === 'b') n = brs.get(v); else if (r[0] === 'f') n = paths.get(v); else { const i = v.lastIndexOf(':'); return [4, paths.get(v.slice(0, i)), Number(v.slice(i + 1))]; } return n === undefined ? r : n * 4 + 'cpbf'.indexOf(r[0]); };
  const val = (k) => { const t = kindOf(k); const v = valueOf(k); if (['m', 'in', 'br', 'pm', 'rx', 'bh'].includes(t)) return com.has(v) ? com.get(v) : v; if (['f', 'a', 'lr', 'case', 'hs'].includes(t)) return paths.has(v) ? paths.get(v) : v; if (['p', 'spr'].includes(t)) return Number(v); return v; };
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
  const size = brotliCompressSync(s, { params: { [Z.BROTLI_PARAM_QUALITY]: 11, [Z.BROTLI_PARAM_LGWIN]: 24, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } }).length;
  return { size, raw: Buffer.byteLength(s), keys: idx.size, answers: count, steps: ids.length, older: more.length, most, byKind: Object.fromEntries(Object.entries(kinds).map(([t, x]) => [t, x.length])) };
}

/** What the phone knows is newer: the keys it is filed under, and the records that changed or went. */
export function newerOf(w0, w1, N, P, J) {
  const names = nameable(w1.tree);
  const phone = fileAll({ form: P.form, steps: P.steps, names, skip: N.before ? N.before.sha : null });
  const keys = new Set(); const changed = new Set(); const stray = new Set(); const put = (ks) => { for (const k of ks || []) keys.add(k); };
  const big = (p) => typeof w1.base.files[p] === 'string' && w1.base.files[p].length > 200_000 && Buffer.byteLength(w1.base.files[p]) > 800_000;
  const bigs = [...P.diff.keys()].filter((p) => p !== LEDGER && big(p));
  for (const c of P.newer) { changed.add(`c ${c.sha}`); put(phone.records.get(`c ${c.sha}`)); }
  for (const [p, s] of P.diff) {
    changed.add(`f ${p}`); put(pathKeys(p)); if (s !== 'D' && !bigs.includes(p)) put(phone.records.get(`f ${p}`)); if (p in N.files) put(textKeys(p, N.files[p]));
    for (const x of P.history1.get(p) || []) keys.add(`rx ${x}`);
    if (/^dispatch-log\//.test(p)) {
      const split = (t) => String(t || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n'); const b = s === 'D' ? [] : split(P.files[p]); const a = p in N.files ? split(N.files[p]) : null;
      for (let i = 0; i < Math.max(b.length, a ? a.length : 0); i += 1) if (!a || a[i] !== b[i]) { changed.add(`l ${p}:${i + 1}`); put(b[i] && lineKeys(p, i + 1, b[i])); put(a && a[i] && lineKeys(p, i + 1, a[i])); }
    }
  }
  // a file main holds and the page only names (a gate's case, a question's file)
  for (const p of names) if (!isRecord(p) && !w0.tree.has(p)) { changed.add(`f ${p}`); keys.add(`f ${p}`); }
  for (const p of nameable(w0.tree)) if (!isRecord(p) && !w1.tree.has(p)) { changed.add(`f ${p}`); keys.add(`f ${p}`); }
  for (const p of P.changedPulls) { changed.add(`p ${p.number}`); put(phone.records.get(`p ${p.number}`)); }
  for (const p of uniq([...Object.keys(w0.sessions), ...Object.keys(w1.sessions)])) if (w0.sessions[p] !== w1.sessions[p]) { changed.add(`f ${p}`); put([`f ${p}`]); put(phone.records.get(`f ${p}`)); }
  // GitHub's list of branches: each name with its head commit
  const b0 = new Map(N.branches.map((b) => [b.name, b.commit])); const b1 = new Map(w1.base.branches.map((b) => [b.name, b.commit]));
  const onPhone = (sha) => P.commits.has(sha) || P.branches.some((b) => b.commit.sha === sha);
  for (const n of uniq([...b0.keys(), ...b1.keys()])) {
    const a = b0.get(n); const b = b1.get(n); if (a && b && a.sha === b.sha) continue;
    changed.add(`b ${n}`); keys.add(`b ${n}`);
    if (a) { keys.add(`bh ${a.sha}`); if (!P.commits.has(a.sha)) changed.add(`c ${a.sha}`); }
    if (b) { keys.add(`bh ${b.sha}`); keys.add(`m ${b.sha}`); if (sidOf(b)) keys.add(`s ${sidOf(b)}`); }
  }
  for (const b of b1.values()) if (!onPhone(b.sha)) { stray.add(`m ${b.sha}`); if (sidOf(b)) stray.add(`s ${sidOf(b)}`); } // a head the phone knows of and doesn't draw
  const asked = askedOfAll(P.form, names, phone.pullAt);
  for (const [k, v] of asked) if (k === 'head' ? v || J.asked.get(k) : v !== J.asked.get(k)) keys.add(k);
  return { phone, keys, changed, stray, bigs, moved: w1.commit !== w0.commit };
}

/** RULE-38.md: which steps lose their grey. `bare`: the same with the notes ignored, a control. */
export function confirm(R, { w0, w1, N, job, J, list, turns, P, bare = false }) {
  const pre = `${R.repo}/`;
  const L = new Map(eventsAt([...list.values()], turns, w1.t).map((e) => [e.id, e]));
  const X = newerOf(w0, w1, N, P, J);
  const fresh = closure(notesOf({ steps: P.steps, form: P.form, by: X.phone.by, pullAt: X.phone.pullAt }));
  let all = null;
  // kept from RULE-3, part 2: a revert of a commit that isn't here; more pull requests changed than one page holds. From the plan: a record too big to read
  for (const c of [...P.newer, ...P.branches.map((b) => b.commit).filter((c) => when(c) > w0.t && !list.has(`${pre}commit/${c.sha}`))]) for (const m of c.commit.message.matchAll(/This reverts commit ([0-9a-f]{7,40})/g)) if (![...P.commits.keys(), ...P.branches.map((b) => b.commit.sha)].some((x) => x.startsWith(m[1]))) all = 'reverts a commit that is not here';
  if (P.changedPulls.length > 100) all = 'more pull requests changed than one page holds';
  if (X.bigs.length) all = 'a record over 800 KB is new or changed';

  // ---- 2: what something newer touches
  const seen = new Map();
  const touchedKey = (k) => { if (!seen.has(k)) seen.set(k, k === '*' ? X.moved : X.keys.has(k) || (J.answers.get(k) || []).some((r) => X.changed.has(r))); return seen.get(k); };
  const touchedBy = (id) => { for (const k of J.full(id)) if (touchedKey(k)) return k; return null; };
  // ---- 3: whether an answer is wholly here
  const gone = [...w1.tree.keys()].filter((p) => isRecord(p) && p !== LEDGER && !(p in P.files)); const byTree = new Set(gone.flatMap((p) => pathKeys(p)));
  const history = (p) => { // the commits that added or changed a record: all here, or not
    const s = P.diff.get(p); const shas = pageFileClass(p) === 1 ? (s ? P.history1.get(p) : N.said.whole.includes(p) ? [] : null) : s === 'A' ? (P.adds1.has(p) ? [P.adds1.get(p)] : null) : P.adds0.has(p) ? [P.adds0.get(p)] : null;
    return Boolean(shas) && shas.every((x) => P.commits.has(x));
  };
  const whole = new Map();
  const wholly = (k) => {
    if (whole.has(k)) return whole.get(k);
    const t = kindOf(k); const v = valueOf(k); let ok;
    if (k === '*' || k === 'up') ok = false;
    else if (k === 'head' || t === 'has') ok = true;
    else if (t === 'm' && !/^[0-9a-f]{40}$/.test(v)) ok = true; // no commit named
    else if (X.stray.has(k)) ok = false;
    else if (t === 'm') ok = P.commits.has(v) || P.branches.some((b) => b.commit.sha === v);
    else if (['f', 'sp', 'd', 'i', 'gk'].includes(t)) ok = !byTree.has(k);
    else if (t === 'a') ok = v in w1.sessions || !w1.tree.has(v) || (v in P.files && history(v));
    else if (t === 'l' || t === 't') ok = !J.old.has(k);
    else ok = J.told.has(k) ? false : !J.marks.has(h3(k));
    whole.set(k, ok); return ok;
  };
  const missing = (id) => { for (const k of fresh(id)) if (!wholly(k)) return k; return null; };

  // ---- kept from RULE-3: a step the list lacks is newer only if its own record is
  const before = new Set(w0.pulls.map((p) => p.number));
  const notNewer = (e) => {
    const id = e.id.slice(pre.length);
    if (job.extra.has(e.id)) return 'the new records made it before too, and the list lacks it';
    if (e.kind === 'commit' || e.kind === 'merge') { const sha = shaOf(id); if (P.newShas.has(sha)) return null; const b = P.branches.find((x) => x.commit.sha === sha); return b && when(b.commit) > w0.t ? null : 'its commit is not newer'; }
    if (e.kind === 'pull request') return before.has(Number(shaOf(id))) ? 'not a newer pull request' : null;
    if (e.kind === 'branch') { const n = id.slice('branch/'.length); const b = P.branches.find((x) => x.name === n); if (b) return when(b.commit) > w0.t ? null : 'a branch whose head is older than the list'; return [...P.pulls.values()].some((p) => p.head === n && !before.has(p.number)) ? null : 'a branch of an older pull request'; }
    if (id.includes('#summary-')) { const p = id.slice(id.indexOf('/') + 1).replace(/#.*$/, ''); return P.diff.has(p) ? (P.diff.get(p) !== 'A' && !(p in N.files) ? 'its record was not here' : null) : 'its record is not newer'; }
    const p = srcPath(e.source); if (!p) return 'no record named';
    if (e.kind === 'session start') return w0.sessions[p] !== undefined && w0.sessions[p] === w1.sessions[p] ? 'its record is not newer' : null;
    if (!P.diff.has(p)) return 'its record is not newer';
    return P.diff.get(p) !== 'A' && !(p in N.files) ? 'its record was not here' : null;
  };
  // kept from RULE-3: a newer commit dated no later than the last day a spec was frozen on may have frozen one that was changed back
  const lastFrozen = [N.said.frozen, ...Object.entries(P.files).filter(([p]) => /^specs\//.test(p)).map(([, t]) => frozenDay(t))].sort().pop() || '';
  const mayFreeze = (e) => { const c = e.kind === 'commit' && P.newShas.has(shaOf(e.id)) && P.commits.get(shaOf(e.id)); return Boolean(c) && new Date(when(c)).toISOString().slice(0, 10) <= lastFrozen; };

  const ok = new Set(); const grey = {}; const why = (k) => { grey[k] = (grey[k] || 0) + 1; }; const nw = { seen: 0, ok: 0 }; const n = { untouched: 0, afresh: 0 };
  for (const [id, e] of P.steps) {
    const mine = L.has(id); let quiet = false;
    if (mine) {
      if (timeOf(L.get(id)) < N.cut) continue;
      if (!job.names.has(id)) { why('list: not named by the job'); continue; }
      if (sameOf(e, w1.commit) !== sameOf(L.get(id), w0.commit)) { why('list: something newer changed it'); continue; }
    } else { nw.seen += 1; if (!bare && !(timeOf(e) >= N.cut)) { why('newer: dated before the days here'); continue; } }
    const k = mine ? 'list' : 'newer';
    if (!bare) {
      if (!mine) { const r = notNewer(e); if (r) { why(`newer: ${r}`); continue; } if (mayFreeze(e)) { why('newer: it may have frozen a spec that was changed back'); continue; } }
      if (all) { why(`${k}: all stay grey`); continue; }
      const t = mine ? touchedBy(id) : '';
      quiet = t === null;
      if (!quiet) { const m = missing(id); if (m) { why(mine ? `list: touched by ${kindOf(t)}, and ${kindOf(m)} is not wholly here` : `newer: ${kindOf(m)} is not wholly here`); continue; } }
    }
    if (mine) n[quiet ? 'untouched' : 'afresh'] += 1;
    ok.add(id); if (!mine) nw.ok += 1;
  }
  if (!bare) for (let more = true; more;) { more = false; for (const id of ok) { const e = P.steps.get(id); if (e.rolls_into && !ok.has(e.rolls_into)) { ok.delete(id); if (!L.has(id)) nw.ok -= 1; why('folded into a step that stays grey'); more = true; } } }
  return { ok, grey, all, nw, n, touchedBy, L };
}

/** Report only: the list's newest steps no newer thing touched by their notes, and which the whole reading has otherwise. */
export function silent(w0, w1, N, list, C, F) {
  const out = []; let n = 0;
  for (const [id, e] of C.L) { if (timeOf(e) < N.cut || C.touchedBy(id)) continue; n += 1; const f = F.get(id); if (!f || sameOf(f, w1.commit) !== sameOf(e, w0.commit)) out.push([e.kind, f ? Object.keys(f).filter((k) => k !== 'number' && JSON.stringify(f[k]) !== JSON.stringify(e[k])).join('+') : 'gone', id]); }
  return { n, out };
}
