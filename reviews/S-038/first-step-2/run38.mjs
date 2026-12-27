// node run38.mjs <out.jsonl> : the whole trial in one process, in RULE-38.md's order. It ends at the first wrong step or missed bound.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { openRepo, wholeAt, formOf, stepsOf, timeOf, ms } from './lib.mjs';
import { cutRecords, packedSize, jobNames, phoneBuild, judge, CAP } from './rule.mjs';
import { jobNotes, packNotes, confirm, silent } from './rule38.mjs';
import { readTimeline as firstReader } from '../s37proof/src/lib/eventreader.js';
const out = process.argv[2];
if (existsSync(out)) throw new Error('this trial has run');
// the rule and the scripts are the ones frozen
for (const l of readFileSync(new URL('FROZEN.sha', import.meta.url), 'utf8').trim().split('\n')) { const [sum, name] = l.split(/\s+/); const now = createHash('sha256').update(readFileSync(new URL(name, import.meta.url))).digest('hex'); if (now !== sum) throw new Error(`${name} is not the one frozen`); }
const R = openRepo('sd');
const say = (o) => { appendFileSync(out, `${JSON.stringify(o)}\n`); console.log(JSON.stringify(o)); };
const stop = (why, o = {}) => { say({ STOP: why, ...o }); process.exit(3); };
const share = (x) => (x.n ? x.ok / x.n : 0);
let last = null;
function listAt(i) {
  if (last && last.i === i) return last;
  const w0 = wholeAt(R, R.line[i]); const form0 = formOf(R, w0);
  const turns = []; const list = stepsOf(form0, w0.t, turns, true);
  // the instrumented copy must still make the first reader's own list, word for word
  const o1 = []; const o2 = []; const a = firstReader({ now: new Date(w0.t).toISOString(), projects: [formOf(R, w0)] }, { offMain: o1 });
  const plain = [...stepsOf(formOf(R, w0), w0.t).values()].map((e) => { const x = Object.fromEntries(Object.entries(e).filter(([k]) => k[0] !== '_')); if (e._offMain) o2.push(e.id); return x; });
  if (JSON.stringify([...new Map(a.events.map((e) => [e.id, e])).values()]) !== JSON.stringify(plain) || [...new Set(o1)].sort().join() !== o2.sort().join()) stop('the copied reader makes another list', { i });
  if (turns.length) { const later = stepsOf(formOf(R, w0), Math.max(...turns.map((t) => ms(t.after))) + 1000); for (const t of turns) { const e = list.get(t.id); t.set = Object.fromEntries(Object.entries(later.get(t.id)).filter(([k, v]) => k !== 'number' && JSON.stringify(e[k]) !== JSON.stringify(v))); } }
  const make = (d) => { const N = cutRecords(R, w0, d); const job = jobNames(R, w0, N, list); return { N, job, size: packedSize(N, [...job.names].map((x) => x.slice(R.repo.length + 1)).sort()) }; };
  let c = make(14); if (c.size > CAP) { let lo = 3; let hi = 13; let best = null; while (lo <= hi) { const m = (lo + hi) >> 1; const x = make(m); if (x.size <= CAP) { best = x; lo = m + 1; } else hi = m - 1; } c = best || make(3); }
  const J = jobNotes(R, w0, c.N, list, form0);
  const newest = [...list].filter(([, e]) => timeOf(e) >= c.N.cut).map(([id]) => id); const every = newest.filter((id) => J.full(id).has('*'));
  last = { i, w0, list, turns, ...c, J, newest: newest.length, every: every.length, everyBy: every.reduce((m, id) => { const k = list.get(id).kind; m[k] = (m[k] || 0) + 1; return m; }, {}) };
  return last;
}
const point = (x) => ({ i: x.i, at: R.line[x.i].slice(0, 8), day: new Date(x.w0.t).toISOString().slice(0, 16), days: x.N.days, records: x.size, newest: x.newest, named: x.job.names.size, everything: x.every, everythingBy: x.everyBy });
const everyBound = (x) => { if (x.every > x.newest / 20) stop('more than 1 of the newest steps in 20 carries "everything"', { i: x.i, everything: x.every, newest: x.newest }); };

// ---- 1. size
for (const i of [1158, 417]) {
  const x = listAt(i); const p = packNotes(R, x.w0, x.N, x.list, x.J, x.job.names); const marks = 3 * x.J.unsaid.length; const g = packNotes(R, x.w0, x.N, x.list, x.J, x.job.names, 4);
  say({ part: 'size', ...point(x), notes: p, marks: x.J.unsaid.length, marksBy: x.J.byKind, today: p.size + marks, five: p.size + 5 * marks, reported: { fiveWithOldAnswersToo: g.size + 5 * marks } });
  if (p.size + marks > 90_000) stop('notes and marks over 90 KB', { i }); if (p.size + 5 * marks > 200_000) stop('notes and marks over 200 KB at five times', { i });
  everyBound(x);
}
// ---- 2. 24 December, then 3. the points only reported
for (const [i, ks, bound] of [[1144, [1], true], [1151, [1], true], [337, [1, 5], false], [357, [1, 5], false], [1127, [1, 5], false]]) {
  const x = listAt(i);
  for (const k of ks) {
    const { w0, list, N, job, J, turns } = x; const w1 = wholeAt(R, R.line[i + k]); const F = stepsOf(formOf(R, w1), w1.t); const P = phoneBuild(R, w0, w1, N);
    const C = confirm(R, { w0, w1, N, job, J, list, turns, P }); const V = judge({ w0, w1, N, list, P, C, F });
    const B = confirm(R, { w0, w1, N, job, J, list, turns, P, bare: true }); const VB = judge({ w0, w1, N, list, P, C: B, F });
    const S = silent(w0, w1, N, list, C, F);
    say({ part: bound ? '24 December' : 'reported', k, ...point(x), to: w1.commit.slice(0, 8), wrong: V.wrong, two: V.two, share: Math.round(1000 * share(V.two)) / 10, all: C.all, of: C.n, newer: C.nw, grey: C.grey, control: VB.wrong.length, silent: { n: S.n, otherwise: S.out.length, first: S.out.slice(0, 5) } });
    if (V.wrong.length) stop('a wrong step', { i, k });
    if (bound && share(V.two) < 0.5) stop('under half confirmed', { i, k });
  }
  if (bound) everyBound(x);
}
say({ done: true });
