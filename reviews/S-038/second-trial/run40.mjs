// node run40.mjs : RULE-40.md's one run, in its order, in one process with one worker at a time. It ends at the first wrong step,
// missed bound or list that isn't the first reader's. A worker for each project, as the job's code keeps one project's history.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
const HERE = new URL('.', import.meta.url).pathname; const OUT = `${HERE}out/`; const STOP = `${OUT}STOP`;
const CASE_POINTS = { sd: [14, [237, 334, 431, 528, 625, 721, 818, 915, 1012, 1109]], ml: [3, [70, 85, 100, 114, 129]], po: [14, [8, 24, 40, 55, 71]] };
const SIZE = [1158, 417]; const POINTS = [[1144, [1], true], [1151, [1], true], [337, [1, 5], false], [357, [1, 5], false], [1127, [1, 5], false]];
const PARTS = [['trial', 'sd'], ['cases', 'sd'], ['cases', 'ml'], ['cases', 'po'], ['made-up', 'sd'], ['read-back', 'sd']];

/** Whether a saved row ends the run, and why: asked of each row as it is saved, and of every row already saved when a run is taken up again. */
const lostAny = (l) => l.notes || l.answers || l.marks || l.asked || Object.keys(l.untold).length;
export function ends(o) {
  if (o.same === false) return 'the door reader makes another list than the first';
  if (o.wrong && (Array.isArray(o.wrong) ? o.wrong.length : o.wrong)) return 'a step confirmed wrongly';
  if (o.still) return 'a step confirmed wrongly after a push that does nothing';
  if (o.lost && lostAny(o.lost)) return 'the notes read back lack something, or an old key is told by nothing';
  if (o.sameAsTrial === false) return 'the files read back judge otherwise';
  if (o.id.startsWith('size ')) { if (o.today > 90_000) return 'notes and marks over 90 KB'; if (o.five > 200_000) return 'notes and marks over 200 KB at five times'; if (o.fiveWithOldAnswersToo > 200_000) return 'notes and marks over 200 KB at five times, the old answers too'; }
  if (o.bound && o.two.ok < o.two.n / 2) return 'under half confirmed';
  if ((o.bound || o.id.startsWith('size ')) && o.everything > o.newest / 20) return 'more than 1 in 20 of the newest steps carries "everything"';
  return null;
}

/** An input GitHub could not give (engine.mjs asGitHub) ends the run too. */
const cant = (e) => /^GitHub can't give this|gives one name twice/.test(e.message);

if (isMainThread) {
  if (existsSync(STOP)) throw new Error('this run has ended at a wrong step or a missed bound');
  for (const l of readFileSync(`${HERE}FROZEN.sha`, 'utf8').trim().split('\n')) { const [, sum, name] = /^(\S+)\s+(.+)$/.exec(l); if (createHash('sha256').update(readFileSync(new URL(name, import.meta.url))).digest('hex') !== sum) throw new Error(`${name} is not the one frozen`); }
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT).filter((x) => /\.jsonl$/.test(x))) for (const l of readFileSync(OUT + f, 'utf8').split('\n').filter(Boolean)) { const o = JSON.parse(l); const why = ends(o); if (why) { writeFileSync(STOP, `${JSON.stringify({ why, id: o.id })}\n`); throw new Error(`a saved row ends this run: ${o.id}, ${why}`); } }
  for (const [part, key] of PARTS) {
    console.log(new Date().toISOString(), part, key);
    const code = await new Promise((done) => { const w = new Worker(new URL(import.meta.url), { workerData: { part, key }, resourceLimits: { maxOldGenerationSizeMb: 9000 } }); w.on('error', (e) => { console.error(part, key, e); if (cant(e) && !existsSync(STOP)) writeFileSync(STOP, `${JSON.stringify({ why: e.message, part, key })}\n`); done(2); }); w.on('exit', done); });
    if (code || existsSync(STOP)) { console.log(new Date().toISOString(), existsSync(STOP) ? 'STOPPED' : 'BROKE'); process.exit(code || 3); }
  }
  console.log(new Date().toISOString(), 'whole');
} else {
  const { part, key } = workerData;
  const { NAMES, openRepo, wholeAt, timeOf } = await import('./lib.mjs');
  const { listAt, cutAt, cutToFit, at, runCase, nothing, filesOf, setFrom, packNotes, lostOf, EVERY, needsOf, controls } = await import('./engine.mjs');
  const PROXY = EVERY.find((n) => n.startsWith('key up')); // no project here can have it (KEYS-20.md): it runs on the made-up one alone
  const R = part === 'made-up' ? openRepo(key, `${HERE}toy/repo`, `${HERE}toy/pulls.json`) : openRepo(key, `${HERE}git/${NAMES[key]}`); // the commits made here are written here
  const file = `${OUT}${part === 'cases' ? key : part}.jsonl`;
  const rows = existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []; const did = new Set(rows.map((o) => o.id));
  const stop = (why, o) => { writeFileSync(STOP, `${JSON.stringify({ why, part, key, ...o })}\n`); console.log('STOP:', why); process.exit(3); };
  const save = (o) => { appendFileSync(file, `${JSON.stringify(o)}\n`); const why = ends(o); if (why) stop(why, { id: o.id }); };
  const day = (w0) => ({ at: R.line.indexOf(w0.commit) < 0 ? null : w0.commit.slice(0, 8), day: new Date(w0.t).toISOString().slice(0, 16) });
  const sum = (C, V) => ({ wrong: V.wrong, two: V.two, all: C.all, of: C.n, newer: C.nw, grey: C.grey });
  const listOf = (i) => { const w0 = wholeAt(R, R.line[i]); const l = listAt(R, w0); if (!l.same) save({ id: `list again ${i}`, same: false }); return { w0, l }; };

  if (part === 'trial') {
    // ---- 1. the list, word for word
    for (const i of [...SIZE, ...POINTS.map((p) => p[0])]) { if (did.has(`list ${i}`)) continue; const { w0, l } = listOf(i); save({ id: `list ${i}`, i, ...day(w0), steps: l.list.size, same: l.same }); }
    // ---- 2. size, 3. 24 December, 4. the points only reported
    for (const [i, ks, bound] of [...SIZE.map((i) => [i, [], true]), ...POINTS]) {
      const need = [...(ks.length ? [] : [`size ${i}`]), ...ks.map((k) => `point ${i} ${k}`)].filter((x) => !did.has(x)); if (!need.length) continue;
      const { w0, l } = listOf(i); const c = cutToFit(R, w0, l); const { N, job, J } = c;
      const newest = [...l.list].filter(([, e]) => timeOf(e) >= N.cut).map(([id]) => id); const every = newest.filter((id) => J.full(id).keys.has('*'));
      const point = { i, ...day(w0), days: N.days, records: c.size, newest: newest.length, named: job.names.size, everything: every.length, everythingBy: every.reduce((m, id) => { const k = l.list.get(id).kind; m[k] = (m[k] || 0) + 1; return m; }, {}) };
      if (!ks.length) {
        const { bytes, ...p } = packNotes(R, w0, N, l.list, J, job.names); const marks = 3 * J.unsaid.length; const { bytes: _, ...g } = packNotes(R, w0, N, l.list, J, job.names, 4);
        save({ id: `size ${i}`, ...point, notes: p, marks: J.unsaid.length, marksBy: J.byKind, today: p.size + marks, five: p.size + 5 * marks, fiveWithOldAnswersToo: g.size + 5 * marks, lost: lostOf(R, c.set, J, w0) });
      }
      // a push that does nothing: what goes wrong without a guard there is taken off what does at this point
      const none = ks.length ? nothing(R, w0, l, c) : null; const lost = ks.length ? lostOf(R, c.set, J, w0) : null;
      for (const k of ks) {
        if (did.has(`point ${i} ${k}`)) continue;
        const w1 = wholeAt(R, R.line[i + k]); const x = at(R, w0, w1, c); const C = x.decide(); const V = x.judged(C); const S = x.silent(C); const mine = controls(x); const own = (y) => [...mine.get(y)].filter((z) => !none.left.get(y).has(z)).length;
        const of = (pre) => Object.fromEntries([...mine.keys()].filter((y) => y.startsWith(pre)).map((y) => [y.slice(pre.length), own(y)]).filter(([, n]) => n));
        save({ id: `point ${i} ${k}`, k, bound, ...point, to: w1.commit.slice(0, 8), ...sum(C, V), share: V.two.n ? Math.round(1000 * V.two.ok / V.two.n) / 10 : 0, still: none.wrong.length, standing: none.left.get('bare').size, lost, control: own('bare'), noNotes: own('notes'), groups: of('group '), single: of('key '), guards: of('guard '), asked: x.asked, silent: { n: S.n, otherwise: S.out.length, first: S.out.slice(0, 5) } });
      }
    }
  } else if (part === 'cases' || part === 'made-up') {
    // ---- 5. the made-up cases, each with its controls
    const [days, points] = part === 'made-up' ? [14, [48]] : CASE_POINTS[key];
    for (const i of points) {
      const names = EVERY.filter((n) => (n === PROXY) === (part === 'made-up') && !did.has(`${i} ${n}`)); if (!names.length) continue;
      const { w0, l } = listOf(i); const cut0 = cutAt(R, w0, l, days); const own = { at0: w0, own: l, cut0, days, none0: nothing(R, w0, l, cut0) };
      if (!did.has(`${i} nothing`)) save({ id: `${i} nothing`, i, still: own.none0.wrong.length, standing: own.none0.left.get('bare').size, lost: lostOf(R, cut0.set, cut0.J, w0) });
      for (const name of names) {
        const began = Date.now(); let r; try { r = runCase(R, name, own); } catch (e) { if (cant(e)) stop(e.message, { i, name }); throw e; } const id = `${i} ${name}`;
        if (!r) { save({ id, key: part === 'made-up' ? 'toy' : key, i, name, none: true }); continue; }
        if (r.list) stop(r.list, { i, name });
        const short = (xs) => (key === 'po' ? undefined : xs.slice(0, 3).map((x) => x.slice(R.repo.length + 1)));
        save({ id, key: part === 'made-up' ? 'toy' : key, i, name, days: r.days, needs: needsOf(name), wrong: r.wrong.length, still: r.still.length, standing: r.standing, how: key === 'po' ? undefined : r.wrong, ok: r.ok, of: r.of, newer: r.newer, all: r.all, guardOff: r.bare.length, notesOff: r.noNotes.length, groups: r.groups, single: r.single, guards: r.guards, first: short(r.bare), firstNotes: short(r.noNotes), s: Math.round((Date.now() - began) / 100) / 10 });
      }
      console.log(new Date().toISOString(), key, i, 'done');
    }
  } else {
    // ---- 6. the job's four files written out packed, read back, and 24 December's two points judged from those files and GitHub alone
    const trial = readFileSync(`${OUT}trial.jsonl`, 'utf8').trim().split('\n').map((x) => JSON.parse(x)); const names = ['list', 'records', 'notes', 'marks']; const text = (n) => n === 'list' || n === 'records';
    for (const i of [1144, 1151]) {
      if (did.has(`back ${i}`)) continue;
      const was = trial.find((o) => o.id === `point ${i} 1`); const { w0, l } = listOf(i); const c = cutAt(R, w0, l, was.days); const made = filesOf(R, w0, l, c, true);
      for (const n of names) writeFileSync(`${OUT}${n}-${i}.br`, text(n) ? brotliCompressSync(made[n]) : made[n]);
      const read = Object.fromEntries(names.map((n) => { const b = readFileSync(`${OUT}${n}-${i}.br`); return [n, text(n) ? brotliDecompressSync(b).toString('utf8') : b]; }));
      const set = setFrom(R, read, w0.tree); const lost = lostOf(R, set, c.J, w0);
      const w1 = wholeAt(R, R.line[i + 1]); const x = at(R, w0, w1, { set }); const C = x.decide(); const V = x.judged(C);
      const same = JSON.stringify(sum(C, V)) === JSON.stringify({ wrong: was.wrong, two: was.two, all: was.all, of: was.of, newer: was.newer, grey: was.grey });
      save({ id: `back ${i}`, i, files: Object.fromEntries(names.map((n) => [n, readFileSync(`${OUT}${n}-${i}.br`).length])), lost, sameAsTrial: same, ...sum(C, V) });
    }
  }
}
