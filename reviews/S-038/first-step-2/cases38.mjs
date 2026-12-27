// node cases38.mjs : CASES-38.md's whole run in one process, one worker at a time. It ends at the first step confirmed wrongly.
// A worker for each project, because the job's code keeps one project's history in memory.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brotliDecompressSync } from 'node:zlib';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
const HERE = new URL('.', import.meta.url).pathname;
const POINTS = { sd: [14, [237, 334, 431, 528, 625, 721, 818, 915, 1012, 1109]], ml: [3, [70, 85, 100, 114, 129]], po: [14, [8, 24, 40, 55, 71]] };
const STRAY = ['branch: known only through a new pull request, its head a little older than the list', 'branch: the same, its pull request closed since', 'branch: the branch of a recent merged pull request put back at an older commit'];
const GROUP = {
  session: ['s', 'hs'], files: ['f', 'a', 'd', 'i', 't', 'card', 'gk', 'case', 'x', 'ms', 'spr', 'li', 'ls', 'lc', 'lr', 'l', 'kr', 'tl', 'rx'], spec: ['sp'], 'pull request': ['p', 'pm', 'ph'], branch: ['b', 'bh'],
  commit: ['m', 'in', 'br'], everything: ['*'], rest: ['up', 'has', 'head'],
};
const KINDS = Object.values(GROUP).flat();

if (isMainThread) {
  for (const l of readFileSync(`${HERE}CASES-38.sha`, 'utf8').trim().split('\n')) { const [sum, name] = l.split(/\s+/); if (createHash('sha256').update(readFileSync(new URL(name, import.meta.url))).digest('hex') !== sum) throw new Error(`${name} is not the one frozen`); }
  mkdirSync(`${HERE}out/cases`, { recursive: true });
  if (existsSync(`${HERE}out/cases/STOP`)) throw new Error('this run has ended at a wrong step');
  const go = (data) => new Promise((done) => { const w = new Worker(new URL(import.meta.url), { workerData: data, resourceLimits: { maxOldGenerationSizeMb: 9000 } }); w.on('error', (e) => { console.error(data, e); done(2); }); w.on('exit', (c) => done(c)); });
  for (const job of [{ part: 1, key: 'sd' }, { part: 1, key: 'ml' }, { part: 1, key: 'po' }, { part: 2, key: 'sd' }, { part: 3, key: 'sd' }, { part: 3, key: 'ml' }, { part: 3, key: 'po' }]) {
    console.log(new Date().toISOString(), JSON.stringify(job));
    const code = await go(job); if (code) { console.log(new Date().toISOString(), 'ended with', code); process.exit(code); }
  }
  console.log(new Date().toISOString(), 'whole');
} else {
  const { part, key } = workerData;
  const { openRepo, wholeAt, formOf, stepsOf, isRecord, SESSION, ms } = await import('./lib.mjs');
  const { cutRecords, jobNames, phoneBuild, judge } = await import('./rule.mjs');
  const { jobNotes, packNotes, confirm, h3 } = await import('./rule38.mjs');
  const { without } = await import('./blocks38.mjs');
  const { bodyWords } = await import('./src/lib/pulls.js');
  const NAME = { sd: 'Service-Desk', ml: 'Model-Lab', po: 'Personal-Org-Operating-Model' }[key];
  const R = openRepo(key, `${HERE}git/${NAME}`); // the commits made here are written here
  const stop = (o) => { appendFileSync(`${HERE}out/cases/STOP`, `${JSON.stringify(o)}\n`); console.log('STOP: confirmed wrongly', key, o.i, o.name, o.wrong.length); process.exit(3); };
  const listAt = (w0) => {
    const form0 = formOf(R, w0); const turns = []; const list = stepsOf(form0, w0.t, turns, true);
    if (turns.length) { const later = stepsOf(formOf(R, w0), Math.max(...turns.map((t) => ms(t.after))) + 1000); for (const t of turns) { const e = list.get(t.id); t.set = Object.fromEntries(Object.entries(later.get(t.id)).filter(([k, v]) => k !== 'number' && JSON.stringify(e[k]) !== JSON.stringify(v))); } }
    return { form0, list, turns };
  };
  const cutAt = (w0, l, days, cut = null) => { const N = cutRecords(R, w0, days, cut); return { N, job: jobNames(R, w0, N, l.list), J: jobNotes(R, w0, N, l.list, l.form0) }; };

  if (part === 2) await readBack();
  else await runCases();

  async function runCases() {
    const { kit } = await import('./cases.mjs'); const { ALL_CASES: CASES, BASED: B0 } = await import('./cases2.mjs'); const { NEW } = await import('./cases3.mjs');
    const BASED = { ...B0, ...Object.fromEntries(Object.entries(NEW).map(([n, c]) => [`new ${n}`, c])) };
    const [days, points] = POINTS[key];
    const out = `${HERE}out/cases/${key}.jsonl`;
    const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => { const o = JSON.parse(l); return `${o.i} ${o.name}`; }) : []);
    const every = [...Object.keys(CASES), 'all of them in one push after another', 'all of them but those that grey everything', 'the edge: cut exactly at a commit', 'the edge: cut just after it', ...Object.keys(BASED)];
    const save = (o) => appendFileSync(out, `${JSON.stringify(o)}\n`);
    for (const i of points) {
      const names = every.filter((n) => STRAY.includes(n) === (part === 3) && !done.has(`${i} ${n}`));
      if (!names.length) continue;
      const at0 = wholeAt(R, R.line[i]); const own = listAt(at0); const cut0 = cutAt(at0, own, days);
      const kitOf = (w0, N, list) => Object.assign(kit(R, w0, N, list), { bodyWords });
      for (const name of names) {
        const began = Date.now(); const none = () => save({ key, i, name, none: true });
        let w0 = at0; let l = own; let c = cut0; let k = kitOf(w0, c.N, l.list); let made = null;
        if (BASED[name]) {
          made = BASED[name].base(k); if (!made) { none(); continue; }
          const ps = new Map(w0.pulls.map((p) => [p.number, p])); for (const p of made.pulls || []) ps.set(p.number, p);
          w0 = wholeAt(R, made.head, { pulls: [...ps.values()].sort((a, b) => b.number - a.number), branches: made.branches || k.branchesOf(), t: Number(R.g('log', '-1', '--format=%ct', made.head).trim()) * 1000 + 1000 });
          l = listAt(w0); c = cutAt(w0, l, days); k = kitOf(w0, c.N, l.list);
        }
        const base = new Map(w0.pulls.map((p) => [p.number, p])); let v = null;
        if (name.startsWith('the edge')) {
          const line = c.N.commits.filter((x) => R.lineT.has(x.sha)); const at = line[line.length >> 1]; if (!at) { none(); continue; }
          c = cutAt(w0, l, days, ms(at.commit.committer.date) + (name.endsWith('it') ? 1000 : 0));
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
        if (!v) { none(); continue; }
        const { N, job, J } = c; const { list, turns } = l;
        const pulls = new Map(base); for (const p of v.pulls || []) pulls.set(p.number, p);
        const t1 = Math.max(k.clock(), Number(R.g('log', '-1', '--format=%ct', v.head).trim()) * 1000) + 60_000;
        const w1 = wholeAt(R, v.head, { pulls: [...pulls.values()].sort((a, b) => b.number - a.number), branches: v.branches || w0.base.branches.map((b) => [b.name, b.commit.sha]), t: t1 });
        const F = stepsOf(formOf(R, w1), w1.t); const P = phoneBuild(R, w0, w1, N);
        const say = { w0, w1, N, job, J, list, turns, P };
        const C = confirm(R, say); const V = judge({ w0, w1, N, list, P, C, F });
        if (V.wrong.length) stop({ key, i, name, all: C.all, wrong: V.wrong });
        const VB = judge({ w0, w1, N, list, P, C: confirm(R, { ...say, bare: true }), F });
        const standIn = (id) => Boolean(N.before) && id.endsWith(`/${N.before.sha}`); // the empty commit the new records begin with
        const bad = VB.wrong.filter((x) => !standIn(x.id)); const is = new Map(bad.map((x) => [x.id, x.why]));
        const left = without(R, say); const same = left();
        if (same.size !== C.ok.size || [...same].some((id) => !C.ok.has(id))) throw new Error(`blocks38 confirms ${same.size}, the rule ${C.ok.size}: ${i} ${name}`);
        const wrongAt = (o) => [...left(o)].filter((id) => is.has(id));
        const noNotes = wrongAt({ has: () => true });
        const groups = {}; const single = {};
        if (noNotes.length) { for (const [g, ks] of Object.entries(GROUP)) { const n = wrongAt(new Set(ks)).length; if (n) groups[g] = n; } for (const x of KINDS) { const n = wrongAt(new Set([x])).length; if (n) single[x] = n; } }
        const short = (ids) => (key === 'po' ? undefined : ids.slice(0, 3).map((id) => [id.slice(R.repo.length + 1), is.get(id)]));
        save({ key, i, name, days: N.days, ok: V.here.ok, of: V.here.n, newer: C.nw, all: C.all, guardOff: bad.length, notesOff: noNotes.length, groups, single, first: short(bad.map((x) => x.id)), firstNotes: short(noNotes), s: Math.round((Date.now() - began) / 100) / 10 });
      }
      console.log(new Date().toISOString(), key, i, 'done');
    }
  }

  /** Part 2: the notes written out packed, read back, and 24 December's two points judged from what was read. */
  async function readBack() {
    const { packNotes: packed } = await import('./packed38.mjs'); const { closure, wordsOf } = await import('./filing.mjs'); const { planSprints } = await import('./src/lib/eventnumbers.js');
    const trial = readFileSync(`${HERE}out/trial.jsonl`, 'utf8').trim().split('\n').map((x) => JSON.parse(x));
    const pre = `${R.repo}/`; const kindOf = (k) => (k.indexOf(' ') < 0 ? k : k.slice(0, k.indexOf(' '))); const shaOf = (id) => id.slice(id.lastIndexOf('/') + 1);
    for (const i of [1144, 1151]) {
      const was = trial.find((o) => o.part === '24 December' && o.i === i);
      const w0 = wholeAt(R, R.line[i]); const l = listAt(w0); const { list, turns } = l; const { N, job, J } = cutAt(w0, l, was.days);
      const p = packed(R, w0, N, list, J, job.names); const f = `${HERE}out/cases/notes-${i}`;
      if (p.size !== packNotes(R, w0, N, list, J, job.names).size || p.size !== p.bytes.length) throw new Error('the notes are packed otherwise than in the trial');
      writeFileSync(`${f}.json.br`, p.bytes); writeFileSync(`${f}-marks.bin`, Buffer.from([...J.marks].sort().join(''), 'hex'));

      // ---- from here on only what was read, the list, the new records and main's tree
      const d = JSON.parse(brotliDecompressSync(readFileSync(`${f}.json.br`)).toString('utf8')); const m = readFileSync(`${f}-marks.bin`);
      const marks = new Set(); for (let x = 0; x < m.length; x += 3) marks.add(m.subarray(x, x + 3).toString('hex'));
      const com = []; { const s = new Set(); const put = (x) => { if (!s.has(x)) { s.add(x); com.push(x); } }; for (const c of N.commits) put(c.sha); for (const b of N.branches) put(b.commit.sha); for (const [id, e] of list) if (e.kind === 'commit' || e.kind === 'merge') put(shaOf(id)); }
      const paths = [...w0.tree.keys()].sort(); const ids = [...job.names].sort();
      const undo = (xs) => { let a = 0; let first = true; return xs.map((x) => { if (typeof x !== 'number') return x; a = first ? x : a + x; first = false; return a; }); };
      const keys = []; for (const t of Object.keys(d.keys).sort()) for (const x of undo(d.keys[t])) keys.push(t === '*' || t === 'up' || t === 'head' ? t : `${t} ${typeof x !== 'number' ? x : ['m', 'in', 'br', 'pm', 'rx', 'bh'].includes(t) ? com[x] : ['f', 'a', 'lr', 'case', 'hs'].includes(t) ? paths[x] : x}`);
      const record = (x) => (Array.isArray(x) ? `l ${paths[x[1]]}:${x[2]}` : typeof x !== 'number' ? x : ((n, t) => `${t} ${t === 'c' ? com[n] : t === 'p' ? n : t === 'b' ? N.branches[n].name : paths[n]}`)(Math.floor(x / 4), 'cpbf'[x % 4]));
      const answers = new Map(keys.map((k, x) => [k, undo(d.answers[x]).map(record)]));
      const all = [...ids, ...d.older.map((x) => pre + x)];
      const notes = new Map(all.map((id, x) => [id, { keys: new Set(undo(d.steps[x]).map((n) => keys[n])), from: d.from[x].map((n) => all[n]) }]));
      // what the list and main's tree tell of the keys that have no mark
      const inN = new Set([...N.commits.map((c) => c.sha), ...N.branches.map((b) => b.commit.sha)]); const pullsIn = new Set(N.pulls.map((x) => x.number));
      const fileIn = (x) => x in N.files || SESSION.test(x) || !isRecord(x); const pullLinks = (e) => (e.links || []).map((x) => (/\/pull\/(\d+)$/.exec(x) || [])[1]).filter(Boolean).map(Number);
      const old = new Set();
      for (const [id, e] of list) {
        const sha = shaOf(id); const sid = e.session && e.session.id;
        if (e.kind === 'commit' || e.kind === 'merge') { if (!inN.has(sha)) { old.add(`in ${sha}`); old.add(`br ${sha}`); if (sid) old.add(`s ${sid}`); if (e.kind === 'merge') for (const n of pullLinks(e)) old.add(`p ${n}`); } if (e.kind === 'merge') for (const n of pullLinks(e)) if (!pullsIn.has(n)) old.add(`pm ${sha}`); }
        else if (e.kind === 'pull request') { if (!pullsIn.has(Number(sha))) old.add(`p ${sha}`); }
        else if (e.kind === 'branch') { if (pullLinks(e).some((n) => !pullsIn.has(n))) old.add(`ph ${id.slice(`${pre}branch/`.length)}`); }
        else { const s = typeof e.source === 'string' && !e.source.startsWith('https://') ? e.source.slice(0, e.source.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, '') : null; if (sid && s && !fileIn(s)) old.add(`s ${sid}`); const x = /\/other\/(.+)@([0-9a-f]{40})#/.exec(id); if (x && !fileIn(x[1])) old.add(`rx ${x[2]}`); }
      }
      const blobs = new Set([...w0.tree].filter(([x]) => /^reviews\//.test(x) && isRecord(x) && !(x in N.files)).map(([, e]) => e.sha));
      const head = [...list].find(([id, e]) => e.kind === 'merge' && shaOf(id) === w0.commit); const sprints = new Set([...planSprints(N.files).map((s) => Number(s.pull)), ...N.said.sprints]);
      const asked = new Map([...['decisions/', 'dispatch-log/', 'queue/'].map((x) => [`has ${x}`, paths.some((y) => y.startsWith(x))]), ['head', Boolean(head) && pullLinks(head[1]).some((n) => sprints.has(n))]]);

      const w1 = wholeAt(R, R.line[i + 1]); const F = stepsOf(formOf(R, w1), w1.t); const P = phoneBuild(R, w0, w1, N);
      const texts = new Map(Object.entries(P.form.files).filter(([x]) => /^reviews\//.test(x)).map(([, t]) => [`t ${wordsOf(t)}`, createHash('sha1').update(`blob ${Buffer.byteLength(t)}\0`).update(t).digest('hex')]));
      const read = { full: closure(notes), answers, marks, asked, told: old, old: { has: (k) => (k.startsWith('t ') ? blobs.has(texts.get(k)) : ((x) => w0.tree.has(x) && !(x in N.files))(k.slice(2, k.lastIndexOf(':')))) } };
      const judged = (j) => { const C = confirm(R, { w0, w1, N, job, J: j, list, turns, P }); const V = judge({ w0, w1, N, list, P, C, F }); return { C, V }; };
      const a = judged(read); const b = judged(J); const e = judged({ ...read, told: J.told, old: J.old, asked: J.asked });
      const eq = (x, y) => x.size === y.size && [...x].every((z) => y.has(z));
      const lost = { notes: all.filter((id) => { const x = notes.get(id); const y = J.notes.get(id); return !eq(x.keys, y.keys) || x.from.join() !== y.from.join(); }).length, answers: keys.filter((k) => !eq(new Set(answers.get(k)), new Set(J.answers.get(k) || []))).length, marks: eq(marks, J.marks) ? 0 : 1 };
      const byKind = (ks) => ks.reduce((o, k) => { o[kindOf(k)] = (o[kindOf(k)] || 0) + 1; return o; }, {}); const told = [...J.told].filter((k) => ['in', 'br', 'pm', 'rx', 'p', 'ph', 's'].includes(kindOf(k)));
      const sum = ({ C, V }) => ({ wrong: V.wrong, two: V.two, all: C.all, of: C.n, newer: C.nw, grey: C.grey });
      const trialSays = JSON.stringify({ wrong: was.wrong, two: was.two, all: was.all, of: was.of, newer: was.newer, grey: was.grey });
      appendFileSync(`${HERE}out/cases/readback.jsonl`, `${JSON.stringify({ i, days: was.days, notes: p.bytes.length, marks: m.length, steps: all.length, keys: keys.length, lost, read: sum(a), sameAsTrial: JSON.stringify(sum(a)) === trialSays, sameSteps: eq(a.C.ok, b.C.ok), freshSameAsTrial: JSON.stringify(sum(b)) === trialSays, withTheJobsOwnTold: { sameAsTrial: JSON.stringify(sum(e)) === trialSays, sameSteps: eq(e.C.ok, b.C.ok) }, told: { job: told.length, notToldByTheList: byKind(told.filter((k) => !old.has(k))), listAlone: byKind([...old].filter((k) => !J.told.has(k))) } })}\n`);
      if (a.V.wrong.length || b.V.wrong.length || e.V.wrong.length) stop({ key, i, name: 'read-back', wrong: [...a.V.wrong, ...b.V.wrong, ...e.V.wrong] });
    }
    console.log('read back');
  }
}
