// node runevery.mjs : run40.mjs for RULE-EVERYTHING.md, its points and its bounds. One shard of the one run. Any number may run side by side, and more may join at any time: each takes the
// next unit of the run nobody has, and a phase begins once the one before is whole. Every shard ends at the first wrong step, missed
// bound or list that isn't the first reader's. Each worker holds one project, as the job's code keeps one project's history.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { SETS, boundsOf } from './bounds.mjs';
const HERE = new URL('.', import.meta.url).pathname; const OUT = `${HERE}${process.env.OUT || 'out'}/`; const STOP = `${OUT}STOP`;
export const CASE_POINTS = { po: [14, [8, 24, 40, 55, 71]], ml: [3, [40, 129]], sd: [14, [1109]] };
export const SIZE = [1158, 417]; const HALF = [1144, 1151]; const TOLD = [[337, 1], [337, 5], [357, 1], [357, 5], [1127, 1], [1127, 5]];

/** Whether a saved row ends the run, and why: asked of each row as it is saved, and of every row already saved when a run is taken up again. */
const lostAny = (l) => l.notes || l.answers || l.marks || l.asked || Object.keys(l.untold).length;
export function ends(o) {
  if (o.same === false) return 'the door reader makes another list than the first';
  if (o.wrong && (Array.isArray(o.wrong) ? o.wrong.length : o.wrong)) return 'a step confirmed wrongly';
  if (o.linesWrong) return 'a check or deploy placed wrongly on a confirmed step';
  if (o.still) return 'a step confirmed wrongly after a push that does nothing';
  if (o.lost && lostAny(o.lost)) return 'the notes read back lack something, or an old key is told by nothing';
  if (o.sameAsTrial === false) return 'the files read back judge otherwise';
  if (o.today > 90_000) return 'notes and marks over 90 KB';
  if (o.together > 1_500_000) return 'the new records, notes and marks in them, over 1.5 MB';
  if (o.five && o.five.notes + o.five.marks > 200_000) return 'notes and marks over 200 KB at five times';
  if (o.five && o.five.all > 1_500_000) return 'the new records, notes and marks in them, over 1.5 MB at five times';
  if (o.half && o.two.ok < o.two.n / 2) return 'under half confirmed at a point of 24 December';
  if (o.everyBound && o.everything > o.newest / 20) return 'more than 1 in 20 of the newest steps carries "everything"';
  if (o.silent && o.silent.otherwise) return 'a step untouched by its notes reads otherwise in the whole reading';
  return null;
}
const cant = (e) => /^GitHub can't give this|gives one name twice/.test(e.message);
const rowsOf = () => readdirSync(OUT).filter((x) => /\.jsonl$/.test(x)).flatMap((f) => readFileSync(OUT + f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const say = (...x) => console.log(new Date().toISOString(), ...x);

if (isMainThread) {
  if (existsSync(STOP)) throw new Error('this run has ended at a wrong step or a missed bound');
  if (!process.env.TRY) for (const l of readFileSync(`${HERE}FROZEN-EVERY.sha`, 'utf8').trim().split('\n')) { const [, sum, name] = /^(\S+)\s+(.+)$/.exec(l); if (createHash('sha256').update(readFileSync(new URL(name, import.meta.url))).digest('hex') !== sum) throw new Error(`${name} is not the one frozen`); }
  const { setsOf, othersOf } = await import('./sets.mjs');
  mkdirSync(`${OUT}units`, { recursive: true });
  const end = (why, o = {}) => { if (!existsSync(STOP)) writeFileSync(STOP, `${JSON.stringify({ why, ...o })}\n`); };
  const saved = rowsOf(); for (const o of saved) { const why = ends(o); if (why) { end(why, { id: o.id }); throw new Error(`a saved row ends this run: ${o.id}, ${why}`); } }
  // the units of the run, phase by phase: a phase begins once the one before is whole
  const jobs = process.env.TRY ? JSON.parse(process.env.TRY) : { sd: [417, 1144, 1151, 1158, 1160, ...[...new Set(setsOf().filter((j) => j.set === 'old').map((j) => j.i))].filter((_, n) => n % 3 === 0)].filter((i, n, a) => a.indexOf(i) === n).flatMap((i) => [1, 5, 17, 50].filter((k) => i + k < 1167).map((k) => ({ set: 'sd', i, k }))), ...Object.fromEntries(['ml', 'po'].map((key) => [key, othersOf(key).flatMap((j) => (j.k === 1 ? [1, 5, 17, 50] : [5]).filter((k) => j.i + k <= { ml: 130, po: 72 }[key]).map((k) => ({ ...j, k }))).filter((j, n, a) => a.findIndex((x) => x.i === j.i && x.k === j.k) === n)])) };
  const units = (key, xs, each) => { const by = new Map(); for (const j of xs) { if (!by.has(j.i)) by.set(j.i, {}); (by.get(j.i)[j.k] ??= []).push(j.set); } const at = [...by.keys()].sort((a, b) => a - b); const out = []; for (let i = 0; i < at.length; i += each) out.push({ part: 'points', key, points: at.slice(i, i + each).map((x) => [x, by.get(x)]) }); return out; };
  const first = jobs.sd.filter((j) => [...HALF, ...SIZE].includes(j.i)); const rest = jobs.sd.filter((j) => !first.includes(j)); const cp = jobs.cases || CASE_POINTS;
  const phases = [[...units('po', jobs.po, 25), ...units('ml', jobs.ml, 25), ...units('sd', first, 2), ...units('sd', rest, 7)],
    [{ part: 'made-up', key: 'sd', points: [48] }, ...Object.entries(cp).flatMap(([key, [, ps]]) => ps.map((i) => ({ part: 'cases', key, points: [i] })))]];
  const stopped = () => { if (existsSync(STOP)) { say('STOPPED', readFileSync(STOP, 'utf8').trim()); process.exit(3); } };
  const run = (u, did) => new Promise((done) => { const w = new Worker(new URL(import.meta.url), { workerData: { ...u, did, cp }, resourceLimits: { maxOldGenerationSizeMb: 5000 } });
    w.on('message', (o) => { appendFileSync(`${OUT}${u.part}-${u.key}.${process.pid}.jsonl`, `${JSON.stringify(o)}\n`); const why = ends(o); if (why) end(why, { id: o.id, key: o.key }); stopped(); });
    w.on('error', (e) => { console.error(u.part, u.key, e); if (cant(e)) end(e.message, { part: u.part, key: u.key }); process.exit(cant(e) ? 3 : 2); }); w.on('exit', done); });
  // a unit is taken by making its file, which holds the taker's process id; one whose taker is gone is taken over, its saved rows kept
  const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } }; const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  const nameOf = (n, m) => `${OUT}units/${n}-${m}`;
  const take = (f) => { try { writeFileSync(f, String(process.pid), { flag: 'wx' }); return true; } catch { /* taken */ } const pid = Number(readFileSync(f, 'utf8')); if (!pid || alive(pid)) return false; try { renameSync(f, `${f}.left-${pid}`); } catch { return false; } return take(f); };
  for (const [n, p] of phases.entries()) {
    if (p === 'bounds') { const { lines, missed } = boundsOf(rowsOf()); for (const l of lines) say(l); if (missed.length && !process.env.TRY) { end('a bound of the sets is missed', { missed }); stopped(); } continue; }
    for (;;) {
      stopped(); let left = false; let mine = null;
      for (const [m, u] of p.entries()) { const f = nameOf(n, m); if (existsSync(`${f}.done`)) continue; left = true; if (take(f)) { mine = [f, u]; break; } }
      if (!left) break; if (!mine) { await wait(5); continue; }
      const [f, u] = mine; await run(u, rowsOf().map((o) => `${o.key} ${o.id}`)); stopped(); writeFileSync(`${f}.done`, ''); say('done', u.part, u.key, u.points.map((x) => (Array.isArray(x) ? x[0] : x)).join(' '));
    }
  }
  say('whole');
} else {
  const { part, key, points, cp } = workerData; const did = new Set(workerData.did);
  const { NAMES, openRepo, wholeAt, timeOf } = await import('./lib.mjs');
  const { listAt, cutAt, cutToFit, fiveTimes, at, runCase, nothing, filesOf, setFrom, lostOf, EVERY, needsOf, controls } = await import('./engine.mjs');
  const PROXY = EVERY.find((n) => n.startsWith('key up')); // no project here can have it (KEYS-20.md): it runs on the made-up one alone
  const R = part === 'made-up' ? openRepo(key, `${HERE}toy/repo`, `${HERE}toy/pulls.json`) : openRepo(key, `${HERE}git/${NAMES[key]}`); // the commits made here are written here
  const as = part === 'made-up' ? 'toy' : key; const has = (id) => did.has(`${as} ${id}`); const save = (o) => parentPort.postMessage({ key: as, ...o });
  const day = (w0) => ({ at: w0.commit.slice(0, 8), day: new Date(w0.t).toISOString().slice(0, 16) });
  const sum = (C, V) => ({ wrong: key === 'po' ? V.wrong.length : V.wrong, two: V.two, here: V.here, all: C.all, of: C.n, newer: C.nw, grey: C.grey });
  const listOf = (i) => { const w0 = wholeAt(R, R.line[i]); const l = listAt(R, w0); if (!l.same) save({ id: `list ${i}`, same: false }); return { w0, l }; };

  if (part === 'points') {
    for (const [i, by] of points) {
      const ks = Object.keys(by).map(Number).filter((k) => !has(`point ${i} ${k}`)); if (!ks.length) continue; const own = key === 'sd';
      const { w0, l } = listOf(i); const c = own ? cutToFit(R, w0, l) : cutAt(R, w0, l, 3); const { N, job, J } = c;
      const newest = [...l.list].filter(([, e]) => timeOf(e) >= N.cut).map(([id]) => id); const every = newest.filter((id) => J.full(id).keys.has('*'));
      if (!has(`list ${i}`)) save({ id: `list ${i}`, i, ...day(w0), steps: l.list.size, same: l.same, days: N.days, newest: newest.length, named: job.names.size, everything: every.length, everythingBy: every.reduce((m, id) => { const k = l.list.get(id).kind; m[k] = (m[k] || 0) + 1; return m; }, {}),
        everyBound: true, lost: lostOf(R, c.set, J, w0), ...(own ? { records: c.size, notes: c.notes.size, marks: 3 * J.unsaid.length, together: c.size + c.rides, today: c.rides, marksBy: J.byKind, noteKeys: c.notes.byKind, ...(SIZE.includes(i) ? { five: fiveTimes(R, w0, l, c) } : {}) } : {}) });
      const none = nothing(R, w0, l, c); // a push that does nothing: what goes wrong without a guard there is taken off what does at this point
      for (const k of ks) {
        const w1 = wholeAt(R, R.line[i + k]); const x = at(R, w0, w1, c); const C = x.decide(); const V = x.judged(C); const lines = x.lines(C); const S = x.silent(C);
        const o = { id: `point ${i} ${k}`, i, k, sets: by[k], ...day(w0), to: w1.commit.slice(0, 8), days: N.days, half: own && by[k].includes('24 december'), ...sum(C, V), share: V.two.n ? Math.round(1000 * V.two.ok / V.two.n) / 10 : 0, still: none.wrong.length, asked: x.asked, silent: { n: S.n, otherwise: S.out.length }, lines: lines.n, linesWrong: lines.wrong.length };
        if (k <= 5) { const mine = controls(x); const gone = (y) => [...mine.get(y)].filter((z) => !none.left.get(y).has(z)).length; const of = (pre) => Object.fromEntries([...mine.keys()].filter((y) => y.startsWith(pre)).map((y) => [y.slice(pre.length), gone(y)]).filter(([, n]) => n)); Object.assign(o, { standing: none.left.get('bare').size, control: gone('bare'), noNotes: gone('notes'), groups: of('group '), single: of('key '), guards: of('guard ') }); }
        save(o);
      }
    }
  } else if (part === 'cases' || part === 'made-up') {
    const days = part === 'made-up' ? 14 : cp[key][0];
    for (const i of points) {
      const names = EVERY.filter((n) => (part === 'made-up' || n !== PROXY) && !has(`${i} ${n}`)); if (!names.length) continue;
      const { w0, l } = listOf(i); const cut0 = cutAt(R, w0, l, days); const own = { at0: w0, own: l, cut0, days, none0: nothing(R, w0, l, cut0) };
      if (!has(`${i} nothing`)) save({ id: `${i} nothing`, i, still: own.none0.wrong.length, standing: own.none0.left.get('bare').size, lost: lostOf(R, cut0.set, cut0.J, w0) });
      for (const name of names) {
        const began = Date.now(); const r = runCase(R, name, own); const id = `${i} ${name}`;
        if (!r) { save({ id, i, name, none: true }); continue; }
        if (r.list) { save({ id, i, name, same: false }); break; }
        const short = (xs) => (key === 'po' ? undefined : xs.slice(0, 3).map((x) => x.slice(R.repo.length + 1)));
        save({ id, i, name, days: r.days, needs: needsOf(name), wrong: r.wrong.length, still: r.still.length, standing: r.standing, how: key === 'po' ? undefined : r.wrong, ok: r.ok, of: r.of, newer: r.newer, all: r.all, guardOff: r.bare.length, notesOff: r.noNotes.length, groups: r.groups, single: r.single, guards: r.guards, lines: r.lines.n, first: short(r.bare), firstNotes: short(r.noNotes), s: Math.round((Date.now() - began) / 100) / 10 });
      }
    }
  } else {
    // the job's four files written out packed, read back, and the points judged from those files and GitHub alone
    const was = rowsOf().filter((x) => x.key === 'sd'); const names = ['list', 'records', 'notes', 'marks']; const text = (n) => n === 'list' || n === 'records';
    for (const i of points) {
      if (has(`back ${i}`)) continue;
      const o = was.find((x) => x.id === `point ${i} 1`); const { w0, l } = listOf(i); const c = cutAt(R, w0, l, o.days); const made = filesOf(R, w0, l, c, true);
      for (const n of names) writeFileSync(`${OUT}${n}-${i}.br`, text(n) ? brotliCompressSync(made[n]) : made[n]);
      const read = Object.fromEntries(names.map((n) => { const b = readFileSync(`${OUT}${n}-${i}.br`); return [n, text(n) ? brotliDecompressSync(b).toString('utf8') : b]; }));
      const set = setFrom(R, read, w0.tree); const lost = lostOf(R, set, c.J, w0);
      const x = at(R, w0, wholeAt(R, R.line[i + 1]), { set }); const C = x.decide(); const V = x.judged(C); const now = sum(C, V);
      const same = JSON.stringify(now) === JSON.stringify(Object.fromEntries(Object.keys(now).map((k) => [k, o[k]])));
      save({ id: `back ${i}`, i, files: Object.fromEntries(names.map((n) => [n, readFileSync(`${OUT}${n}-${i}.br`).length])), lost, sameAsTrial: same, ...now });
    }
  }
}
