// S-038's second trial: what the run and the small tests share. The list, its records and notes at one commit, one case made and
// judged with its controls, and the notes read back from what was packed.
import { execFileSync } from 'node:child_process';
import { brotliDecompressSync } from 'node:zlib';
import { hasIn } from './src/lib/filing.js';
import { wholeAt, formOf, recordsOf, firstSteps, doorSteps, nameable, timeOf, ms } from './lib.mjs';
import { checksPlaced } from './checks.mjs';
import { ownShas, cutRecords, jobNames, githubAt, judge, packedSize, CAP } from './rule.mjs';
import { jobNotes, packNotes, phoneBuild, ruleFor, silent, closure, h3, kindOf, listTells, treeTells, BARE, GUARDS } from './rule40.mjs';
import { HAS } from './src/lib/filing.js';
import { planSprints } from './src/lib/eventnumbers.js';
import { bodyWords } from './first/src/lib/pulls.js';
import { kit } from './cases.mjs';
import { ALL_CASES, BASED as BASED2 } from './cases2.mjs';
import { NEW } from './cases3.mjs';
import { KEYED as KEYED4 } from './cases4.mjs';
import { ADDED } from './cases5.mjs';
const KEYED = { ...KEYED4, ...ADDED };

export const GROUP = {
  session: ['s', 'hs'], files: ['f', 'a', 'd', 'i', 't', 'vw', 'fw', 'card', 'gk', 'case', 'x', 'ms', 'spr', 'li', 'ls', 'lc', 'lr', 'l', 'kr', 'kc', 'tl', 'rx'], spec: ['sp'], 'pull request': ['p', 'pm', 'ph'], branch: ['b', 'bh', 'bc'],
  commit: ['m', 'in', 'br', 'be'], everything: ['*'], rest: ['up', 'has', 'head', 'now'],
};
export const KINDS = Object.values(GROUP).flat();
export const CASES = ALL_CASES;
export const BASED = { ...BASED2, ...Object.fromEntries(Object.entries(NEW).map(([n, c]) => [`new ${n}`, c])), ...KEYED };
export const EVERY = [...Object.keys(CASES), 'all of them in one push after another', 'all of them but those that grey everything', 'the edge: cut exactly at a commit', 'the edge: cut just after it', ...Object.keys(BASED)];
export const needsOf = (name) => (KEYED[name] ? KEYED[name].needs : null);
const words = (m) => [...m.values()].map((e) => JSON.stringify(e));

/**
 * Whether what a case or a point gives is something GitHub could give: every pull request's words are its body's, its state fits
 * its dates, one merged has a merge commit, an open one a head, no number or branch name comes twice, and every commit named exists.
 * With the list's own `w0`: none was opened on another day or from another branch by then, and one merged stays so.
 */
const seenShas = new WeakMap(); const textOf = new Map();
export function cantBe(R, w, w0 = null) {
  const was = new Map(w0 ? w0.pulls.map((p) => [p.number, p]) : []);
  if (!seenShas.has(R)) seenShas.set(R, new Map()); const is = seenShas.get(R); const out = [];
  const ask = [...new Set([...w.pulls.flatMap((p) => [p.headSha, p.mergeCommit]), ...w.heads.map(([, s]) => s)])].filter((s) => s && !is.has(s));
  if (ask.length) execFileSync('git', ['-C', R.dir, 'cat-file', '--batch-check'], { input: `${ask.join('\n')}\n`, maxBuffer: 1e9 }).toString('utf8').trim().split('\n').forEach((l, i) => is.set(ask[i], / commit /.test(l)));
  const wordsOf = (b) => { if (!textOf.has(b)) textOf.set(b, JSON.stringify(bodyWords(b))); return textOf.get(b); };
  const twice = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);
  for (const p of w.pulls) {
    const no = (why) => out.push(`#${p.number} ${why}`); const c = ms(p.createdAt); const m = p.mergedAt ? ms(p.mergedAt) : null;
    if (JSON.stringify(p.words ?? null) !== wordsOf(p.body)) no('its words are not its body\'s');
    if (!(c <= w.t)) no('opened after now'); if (p.closedAt != null && !(p.closedAt >= c && p.closedAt <= w.t)) no('closed before it was opened, or after now');
    if (p.state === 'OPEN') { if (p.closedAt != null || m || p.mergeCommit) no('open, and closed or merged'); if (!p.headSha) no('open with no head commit'); }
    else if (p.state === 'CLOSED') { if (p.closedAt == null || m || p.mergeCommit) no('closed with no day, or merged'); }
    else if (p.state === 'MERGED') { if (!m || !p.mergeCommit) no('merged with no day or no merge commit'); else if (p.closedAt == null || Math.abs(p.closedAt - m) > 1000) no('merged and closed at two times'); }
    else no(`a state GitHub has not: ${p.state}`);
    const o = was.get(p.number); if (o && ms(o.createdAt) !== c) no('opened on another day than the list has'); if (o && o.head !== p.head) no('from another branch than the list has'); if (o && o.state === 'MERGED' && (p.state !== 'MERGED' || p.mergeCommit !== o.mergeCommit || p.mergedAt !== o.mergedAt)) no('merged otherwise than the list has');
    if (p.headSha && !is.get(p.headSha)) no('its head commit is nowhere'); if (p.mergeCommit && !is.get(p.mergeCommit)) no('its merge commit is nowhere');
  }
  for (const n of twice(w.pulls.map((p) => p.number))) out.push(`#${n} given twice`); for (const n of twice(w.heads.map(([x]) => x))) out.push(`branch ${n} given twice`);
  for (const [n, s] of w.heads) if (!is.get(s)) out.push(`branch ${n}: its head is nowhere`);
  return out;
}
export function asGitHub(R, w, w0 = null) { const x = cantBe(R, w, w0); if (x.length) throw new Error(`GitHub can't give this: ${R.key === 'po' ? x.map((y) => y.replace(/^#\d+ |^branch \S+ ?/, '')).slice(0, 5).join('; ') : x.slice(0, 5).join('; ')}`); }

/** The list at a commit, by the reader that has only the door, and whether the first reader's is the same word for word. */
export function listAt(R, w0) {
  asGitHub(R, w0);
  const turns = []; const supply = { names: nameable(w0.tree) }; const records = recordsOf(R, w0);
  const list = doorSteps(records, w0.t, { ...supply, turns });
  const mine = words(list); const first = words(firstSteps(formOf(R, w0), w0.t)); const same = mine.length === first.length && mine.every((x, i) => x === first[i]);
  if (turns.length) { const later = doorSteps(recordsOf(R, w0), Math.max(...turns.map((t) => ms(t.after))) + 1000, supply); for (const t of turns) { const e = list.get(t.id); t.set = Object.fromEntries(Object.entries(later.get(t.id)).filter(([k, v]) => k !== 'number' && JSON.stringify(e[k]) !== JSON.stringify(v))); } }
  return { list, turns, records, same };
}
export function cutAt(R, w0, l, days, cut = null) { const N = cutRecords(R, w0, days, cut); const c = { N, job: jobNames(R, w0, N, l.list), J: jobNotes(R, w0, N, l.list, l.records) }; return { ...c, set: setOf(R, w0, l, c) }; }
/** 14 days of new records, fewer if they are over 1.5 MB: S-037's own rule. */
export function cutToFit(R, w0, l) {
  const make = (d) => { const N = cutRecords(R, w0, d); const job = jobNames(R, w0, N, l.list); return { N, job, size: packedSize(N, [...job.names, ...job.extra].map((x) => x.slice(R.repo.length + 1)).sort()) }; };
  let c = make(14); if (c.size > CAP) { let lo = 3; let hi = 13; let best = null; while (lo <= hi) { const m = (lo + hi) >> 1; const x = make(m); if (x.size <= CAP) { best = x; lo = m + 1; } else hi = m - 1; } c = best || make(3); }
  // the notes and marks ride in that file, so they count too
  for (;;) { c.J = jobNotes(R, w0, c.N, l.list, l.records); const { bytes, ...notes } = packNotes(R, w0, c.N, l.list, c.J, c.job.names); c.notes = notes; c.rides = notes.size + 3 * c.J.unsaid.length; if (c.size + c.rides <= CAP || c.N.days <= 3) break; c = make(c.N.days - 1); }
  return { ...c, set: setOf(R, w0, l, c) };
}
/**
 * The same on a history five times as long, WORKED OUT, not built: the last days as they are, five times the marks and five times the
 * old answers in the notes, and five times what of the new records grows with history (S-037's table): the plans still open, the
 * month's dispatch log, the branches with their own commits, the words of files' first versions and what is said of the records left
 * out, packed by themselves, so more than they add inside the file. Fewer days where that passes 1.5 MB (S-037 AC2).
 */
export function fiveTimes(R, w0, l, c0) {
  for (let c = c0, d = c0.N.days; ; d -= 1, c = cutAt(R, w0, l, d), c.size = packedSize(c.N, [...c.job.names, ...c.job.extra].map((x) => x.slice(R.repo.length + 1)).sort())) {
    const { bytes: _, ...g } = packNotes(R, w0, c.N, l.list, c.J, c.job.names, 4); const N = c.N;
    const grows = packedSize({ cut: 0, said: N.said, commits: [], files: Object.fromEntries(Object.entries(N.files).filter(([p]) => /^(dispatch-log|docs)\//.test(p))), group: { plans: N.group.plans, dispatch: N.group.dispatch }, sessions: {}, branches: N.branches, own: N.own, facts: N.facts, pulls: [] }, []);
    const o = { days: d, grows, records: c.size + 4 * grows, notes: g.size, marks: 15 * c.J.unsaid.length }; o.all = o.records + o.notes + o.marks; if (o.all <= CAP || d <= 3) return o;
  }
}
/**
 * What the job's files give the phone, written out and read back: the list with the times its steps turn at, the new records with
 * the names of the steps they build right and of those they make and the list lacks, the notes and the marks. `packed`: the four
 * files as bytes; else they go through JSON alone, which is quicker and loses the same.
 */
export function filesOf(R, w0, l, { N, job, J }, packed = false) {
  const { named, ...records } = N; const p = packNotes(R, w0, N, l.list, J, job.names, 0, packed ? 11 : 1);
  return { list: JSON.stringify({ commit: w0.commit, t: w0.t, steps: [...l.list.values()], turns: l.turns }), records: JSON.stringify({ ...records, names: [...job.names], extra: [...job.extra] }), notes: p.bytes, marks: Buffer.from([...J.marks].sort().join(''), 'hex') };
}
export function setFrom(R, files, tree0) {
  const { commit, t, steps, turns } = JSON.parse(files.list); const { names, extra, ...N } = JSON.parse(files.records); const list = new Map(steps.map((e) => [e.id, e]));
  return { commit, t, list, turns, N, names: new Set(names), extra: new Set(extra), J: readNotes(R, files.notes, files.marks, tree0, N, list, names, commit) };
}
const setOf = (R, w0, l, c) => setFrom(R, filesOf(R, w0, l, c), w0.tree);
/** The rule at one later commit: decide(), and how to judge what it confirms. The phone has the job's files and GitHub's answers, no more. */
export function at(R, w0, w1, { set }) {
  asGitHub(R, w1, w0);
  const { N, list } = set; const gh = githubAt(R, w0, w1); const P = phoneBuild(R, set, gh); const decide = ruleFor(R, set, gh, P);
  const F = firstSteps(formOf(R, w1), w1.t);
  return { F, P, asked: gh.asked, decide, lines: (C) => checksPlaced({ R, w0, w1, N, list, F, P, C }), judged: (C) => judge({ w0, w1, N, list, P, C, F }), silent: (C) => silent(w0, w1, N, list, C, F) };
}
/** What each control confirms wrongly: `left(name)` -> the steps, as `id why`. */
export function controls(x) {
  const wrongAt = (o) => new Set(x.judged(x.decide(o)).wrong.map((w) => `${w.id} ${w.why}`)); const out = new Map([['bare', wrongAt({ bare: true })], ['notes', wrongAt({ drop: new Set(KINDS) })]]);
  for (const [g, ks] of Object.entries(GROUP)) out.set(`group ${g}`, wrongAt({ drop: new Set(ks) }));
  for (const k of KINDS) out.set(`key ${k}`, wrongAt({ drop: new Set([k]) }));
  for (const g of GUARDS) out.set(`guard ${g}`, wrongAt({ skip: new Set([g]) }));
  return out;
}
/** The branches a case gives, with those of the pull requests it opened without naming one. */
const withOpened = (k, branches) => [...branches, ...[...k.opened].filter(([n]) => !branches.some(([x]) => x === n))];
const later = (R, w0, head, at_, { pulls = null, branches = null } = {}) => {
  const by = new Map(w0.pulls.map((p) => [p.number, p])); for (const p of pulls || []) by.set(p.number, { ...p, updated: at_ - 30_000 }); // GitHub moves "changed last" with any change
  return wholeAt(R, head, { pulls: [...by.values()].sort((a, b) => b.number - a.number), branches: branches || w0.base.branches.map((b) => [b.name, b.commit.sha]), t: at_ });
};
/** A push that does nothing, one commit with a file the desk reads nothing of: what goes wrong without a guard there is no case's doing. */
export function nothing(R, w0, l, c) {
  const k = kit(R, w0, c.N, l.list); const head = k.commit({ files: { 'src/trial-nothing.js': '1' }, msg: `Nothing to do with it${k.T('session_01TRIALNOTHING')}` });
  const x = at(R, w0, later(R, w0, head, k.clock() + 60_000), c); return { wrong: x.judged(x.decide()).wrong, left: controls(x) };
}

/** One case made at one point, nothing judged: null if the point has nothing of the kind. */
export function makeCase(R, name, { at0, own, cut0, days }) {
  const kitOf = (w0, N, list) => kit(R, w0, N, list);
  let w0 = at0; let l = own; let c = cut0; let k = kitOf(w0, c.N, l.list); let made = null;
  if (BASED[name]) {
    made = BASED[name].base(k); if (!made) return null;
    const ps = new Map(w0.pulls.map((p) => [p.number, p]));
    for (const p of made.pulls || []) ps.set(p.number, { ...p, updated: Math.min(ms(p.createdAt), w0.t) });
    w0 = wholeAt(R, made.head, { pulls: [...ps.values()].sort((a, b) => b.number - a.number), branches: withOpened(k, made.branches || k.branchesOf()), t: Number(R.g('log', '-1', '--format=%ct', made.head).trim()) * 1000 + 1000 });
    l = listAt(R, w0); if (!l.same) return { list: 'the door reader makes another list than the first' };
    c = cutAt(R, w0, l, days); k = kitOf(w0, c.N, l.list);
  }
  let v = null;
  if (name.startsWith('the edge')) {
    const line = c.N.commits.filter((x) => R.lineT.has(x.sha)); const mid = line[line.length >> 1]; if (!mid) return null;
    c = cutAt(R, w0, l, days, ms(mid.commit.committer.date) + (name.endsWith('it') ? 1000 : 0));
    v = CASES['a new round for an old spec, in its folder'](kitOf(w0, c.N, l.list)) || { head: w0.commit };
  } else if (name.startsWith('all of them')) { // S-037's own way, word for word (runcases.mjs): each case's change put on the one before
    let head = w0.commit; const pulls = []; let branches = null;
    for (const [q, f] of Object.entries(CASES)) { if (name.endsWith('grey everything') && /revert of an old|experiment|who decided/.test(q)) continue; const x = f(k); if (!x) continue; if (x.pulls) pulls.push(...x.pulls); if (x.branches) branches = x.branches; if (x.head === w0.commit) continue;
      const diff = R.g('diff-tree', '-r', '--no-renames', '--raw', '-z', '--abbrev=40', w0.commit, x.head).split('\0'); const files = {};
      for (let z = 0; z + 1 < diff.length; z += 2) { const st = diff[z].split(' ')[4]; files[diff[z + 1]] = st === 'D' ? null : R.g('show', `${x.head}:${diff[z + 1]}`); }
      for (const p of Object.keys(files)) if (files[p] === null) { try { R.git(['cat-file', '-e', `${head}:${p}`]); } catch { delete files[p]; } }
      const msg = R.g('log', '-1', '--format=%B', x.head).trim();
      head = k.commit({ parents: [head, ...(/long branch/.test(q) ? [R.g('rev-parse', `${x.head}^2`).trim()] : [])], files, msg }); for (const p of pulls) if (p.mergeCommit === x.head) p.mergeCommit = head; }
    const seen = new Map(); for (const p of pulls) seen.set(seen.has(p.number) && p.number > k.maxPr ? p.number + 100 + seen.size : p.number, p);
    v = { head, pulls: [...seen].map(([num, p]) => ({ ...p, number: num })), branches };
  } else if (BASED[name]) v = BASED[name].next(k, made);
  else v = CASES[name](k);
  if (!v) return null;
  const w1 = later(R, w0, v.head, Math.max(k.clock(), Number(R.g('log', '-1', '--format=%ct', v.head).trim()) * 1000) + 60_000, { ...v, branches: withOpened(k, v.branches || k.branchesOf()) });
  return { w0, l, c, w1 };
}
/** One case at one point: made, then judged with its controls. */
export function runCase(R, name, { at0, own, cut0, days, none0 }) {
  const made = makeCase(R, name, { at0, own, cut0, days }); if (!made || made.list) return made;
  const { w0, l, c, w1 } = made; const x = at(R, w0, w1, c); const C = x.decide(); const V = x.judged(C);
  // the same commit's own do-nothing push: its errors aren't this case's
  const still = c === cut0 && none0 ? none0 : nothing(R, w0, l, c); const mine = controls(x); const own_ = (key) => [...mine.get(key)].filter((y) => !still.left.get(key).has(y));
  const of = (pre) => Object.fromEntries([...mine.keys()].filter((y) => y.startsWith(pre)).map((y) => [y.slice(pre.length), own_(y).length]).filter(([, n]) => n));
  const lines = x.lines(C);
  return { days: c.N.days, lines, wrong: [...V.wrong, ...lines.wrong], still: still.wrong, ok: V.here.ok, of: V.here.n, newer: C.nw, all: C.all, grey: C.grey, bare: own_('bare'), noNotes: own_('notes'), standing: still.left.get('bare').size, groups: of('group '), single: of('key '), guards: of('guard '), asked: x.asked, F: x.F, P: x.P };
}

/** The notes as the phone would read them: from the two packed files, the list, the new records and main's tree alone. */
export function readNotes(R, bytes, m, tree, N, list, names, commit) {
  const pre = `${R.repo}/`; const shaOf = (id) => id.slice(id.lastIndexOf('/') + 1);
  const d = JSON.parse(brotliDecompressSync(bytes).toString('utf8'));
  const marks = new Set(); for (let x = 0; x < m.length; x += 3) marks.add(m.subarray(x, x + 3).toString('hex'));
  const com = []; { const s = new Set(); const put = (x) => { if (!s.has(x)) { s.add(x); com.push(x); } }; for (const c of N.commits) put(c.sha); for (const s of ownShas(N)) put(s); for (const [id, e] of list) if (e.kind === 'commit' || e.kind === 'merge') put(shaOf(id)); }
  const paths = [...tree.keys()].sort(); const ids = [...names].sort();
  const undo = (xs) => { let a = 0; let first = true; return xs.map((x) => { if (typeof x !== 'number') return x; a = first ? x : a + x; first = false; return a; }); };
  const keys = []; for (const t of Object.keys(d.keys).sort()) for (const x of undo(d.keys[t])) keys.push(BARE.has(t) ? t : `${t} ${typeof x !== 'number' ? x : ['m', 'in', 'br', 'pm', 'rx', 'bh', 'bc', 'be'].includes(t) ? com[x] : ['f', 'a', 'fw', 'lr', 'case', 'hs'].includes(t) ? paths[x] : x}`);
  const record = (x) => (Array.isArray(x) ? `l ${paths[x[1]]}:${x[2]}` : typeof x !== 'number' ? x : ((n, t) => `${t} ${t === 'c' ? com[n] : t === 'p' ? n : t === 'b' ? N.branches[n].name : paths[n]}`)(Math.floor(x / 4), 'cpbf'[x % 4]));
  const answers = new Map(keys.map((k, x) => [k, undo(d.answers[x]).map(record)]));
  const all = [...ids, ...d.older.map((x) => pre + x)];
  const notes = new Map(all.map((id, x) => [id, { keys: new Set(undo(d.steps[x]).map((n) => keys[n])), from: d.from[x].map((n) => all[n]) }]));
  const head = [...list].find(([id, e]) => e.kind === 'merge' && shaOf(id) === commit); const sprints = new Set([...planSprints(N.files).map((s) => Number(s.pull)), ...N.said.sprints]);
  const asked = new Map([...HAS.map((x) => [`has ${x}`, hasIn(x, nameable(tree))]), ['head', Boolean(head) && (head[1].links || []).map((x) => (/\/pull\/(\d+)$/.exec(x) || [])[1]).filter(Boolean).map(Number).some((n) => sprints.has(n))]]);
  return { notes, full: closure(notes), answers, marks, asked, keys, all };
}
/** What of the notes didn't come back as they were, and which keys of old records neither a mark, nor the list, nor main's tree tells. */
export function lostOf(R, set, J, w0) {
  const read = set.J; const eq = (x, y) => x.size === y.size && [...x].every((z) => y.has(z)); const told = listTells(R, set.list, set.N); const tree = treeTells(w0.tree, set.N);
  const untold = [...J.old].filter((k) => !BARE.has(k) && !read.marks.has(h3(k)) && !told.has(k) && !tree(k));
  return { notes: read.all.filter((id) => { const x = read.notes.get(id); const y = J.notes.get(id); return !eq(x.keys, y.keys) || x.from.join() !== y.from.join(); }).length, answers: read.keys.filter((k) => !eq(new Set(read.answers.get(k)), new Set(J.answers.get(k) || []))).length, marks: eq(read.marks, J.marks) ? 0 : 1,
    asked: [...J.asked].filter(([k, v]) => read.asked.get(k) !== v).length, untold: untold.reduce((o, k) => { o[kindOf(k)] = (o[kindOf(k)] || 0) + 1; return o; }, {}) };
}
export { packNotes, timeOf };
