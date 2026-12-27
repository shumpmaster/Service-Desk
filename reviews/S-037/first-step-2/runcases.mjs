// node runcases.mjs <sd|ml|po> <out> <days> <line index,…>
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { openRepo, wholeAt, formOf, stepsOf, ms } from './lib.mjs';
import { cutRecords, jobNames, phoneBuild, confirm, judge } from './rule.mjs';
import { kit } from './cases.mjs';
import { ALL_CASES as CASES, BASED } from './cases2.mjs';
const [, , key, out, days, idx, only] = process.argv;
const R = openRepo(key);
const STOP = `${dirname(out)}/STOP`;
const goOn = () => { if (existsSync(STOP)) { console.log('stopped: a wrong step was found'); process.exit(3); } };
const check = (wrong, where) => { if (wrong.length) { writeFileSync(STOP, `${JSON.stringify({ at: new Date().toISOString(), key, ...where, wrong })}\n`, { flag: 'a' }); console.log('STOP: a wrong step', key, JSON.stringify(where), wrong.length); process.exit(3); } };
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => { const o = JSON.parse(l); return `${o.i} ${o.name}`; }) : []);
const until = Date.now() + Number(process.env.SECONDS_MAX || 55) * 1000;
const listAt = (w0) => {
  const turns = []; const list = stepsOf(formOf(R, w0), w0.t, turns);
  if (turns.length) { const later = stepsOf(formOf(R, w0), Math.max(...turns.map((t) => ms(t.after))) + 1000); for (const t of turns) { const e = list.get(t.id); t.set = Object.fromEntries(Object.entries(later.get(t.id)).filter(([k, v]) => k !== 'number' && JSON.stringify(e[k]) !== JSON.stringify(v))); } }
  return { list, turns };
};
for (const i of idx.split(',').map(Number)) {
  const names = [...Object.keys(CASES), 'all of them in one push after another', 'all of them but those that grey everything', 'the edge: cut exactly at a commit', 'the edge: cut just after it', ...Object.keys(BASED)].filter((n) => !done.has(`${i} ${n}`) && (!only || n.includes(only)));
  if (!names.length) continue;
  const at0 = wholeAt(R, R.line[i]);
  const own = listAt(at0); const N0 = cutRecords(R, at0, Number(days)); const job0 = jobNames(R, at0, N0, own.list);
  for (const name of names) {
    goOn();
    if (Date.now() > until) { console.log('more'); process.exit(0); }
    let w0 = at0; let { list, turns } = own; let N = N0; let job = job0; let k = kit(R, w0, N, list); let made = null;
    if (BASED[name]) { // the list itself is made at a commit of the case's own
      made = BASED[name].base(k);
      if (!made) { appendFileSync(out, `${JSON.stringify({ key, i, name, none: true })}\n`); console.log(i, name, '-'); continue; }
      const ps = new Map(w0.pulls.map((p) => [p.number, p])); for (const p of made.pulls || []) ps.set(p.number, p);
      w0 = wholeAt(R, made.head, { pulls: [...ps.values()].sort((a, b) => b.number - a.number), branches: made.branches || k.branchesOf(), t: Number(R.g('log', '-1', '--format=%ct', made.head).trim()) * 1000 + 1000 });
      ({ list, turns } = listAt(w0)); N = cutRecords(R, w0, Number(days)); job = jobNames(R, w0, N, list); k = kit(R, w0, N, list);
    }
    const base = new Map(w0.pulls.map((p) => [p.number, p]));
    let v = null; let n = N; let j = job;
    if (name.startsWith('the edge')) {
      const line = N.commits.filter((c) => R.lineT.has(c.sha)); const c = line[line.length >> 1]; if (!c) { appendFileSync(out, `${JSON.stringify({ key, i, name, none: true })}\n`); continue; }
      const cut = ms(c.commit.committer.date) + (name.endsWith('it') ? 1000 : 0);
      n = cutRecords(R, w0, Number(days), cut); j = jobNames(R, w0, n, list);
      const a = CASES['a new round for an old spec, in its folder'](kit(R, w0, n, list)); v = a || { head: w0.commit };
    } else if (name.startsWith('all of them')) {
      // each case's own change put on the one before: files that two of them change keep the last one's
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
    if (!v) { appendFileSync(out, `${JSON.stringify({ key, i, name, none: true })}\n`); console.log(i, name, '-'); continue; }
    const pulls = new Map(base); for (const p of v.pulls || []) pulls.set(p.number, p);
    const t1 = Math.max(k.clock(), Number(R.g('log', '-1', '--format=%ct', v.head).trim()) * 1000) + 60_000;
    const pl = [...pulls.values()].sort((a, b) => b.number - a.number);
    const w1 = wholeAt(R, v.head, { pulls: pl, branches: v.branches || w0.base.branches.map((b) => [b.name, b.commit.sha]), t: t1 });
    const F = stepsOf(formOf(R, w1), w1.t); const P = phoneBuild(R, w0, w1, n);
    const res = {};
    for (const mode of ['bare', 'read']) { const C = confirm(R, { w0, w1, N: n, job: j, list, turns, P, bare: mode === 'bare' }); const J = judge({ w0, w1, N: n, list, P, C, F }); const wrong = J.wrong; res[mode] = { wrong, here: J.here, all: C.all, grey: C.grey, reasons: C.reasons, nw: C.nw }; }
    appendFileSync(out, `${JSON.stringify({ key, i, days: n.days, name, head: v.head, ...res })}\n`);
    if (process.env.LOOK) for (const id of new Set([...list.keys(), ...F.keys(), ...P.steps.keys()])) if (new RegExp(process.env.LOOK).test(id)) { const z = (e) => (e ? JSON.stringify([e.piece, e.who, e.state_word, e._place, e.rolls_into && e.rolls_into.slice(-30), e.links.length, e._session && [e._session.ended_at, e._session.handover], e._listed]) : '-'); console.log('  ', id.slice(R.repo.length + 1).slice(0, 90), 'named', j.names.has(id), '\n     list', z(list.get(id)), '\n     phone', z(P.steps.get(id)), '\n     whole', z(F.get(id))); }
    const s = (r) => `${r.wrong.length} wrong ${r.here.ok}/${r.here.n}${r.all ? ' ALL' : ''}`;
    console.log(i, name, '| no guard:', s(res.bare), '| read:', s(res.read), res.read.wrong.slice(0, 2).map((x) => JSON.stringify(x)).join(' ').slice(0, 300));
    check(res.read.wrong, { i, name });
  }
}
console.log('done');
