// Two or more codes timed in turns, S-038's own measurement (s038-measure.mjs) on each: the code before first, main's, then
// this work's and its variants. The first to go changes each round. A round that ran beside other work is thrown away and run
// again. Check author, 30 December 2026. Not a test file; s038-turns.test.mjs tries it with made-up openings.
//   Judged: each side but the first by AC1's limits (s038-judge.mjs), and, in Model-Lab and the operating model on weak, its
// first rows by S-049's rule against the first side (s038-slower.mjs): <rounds> is then 16, and it goes on to 32, 48 and 64
// while that can't tell. The code before is printed with its own misses, and they don't count; its void openings do.
//   It ends with 1 when something is missed or isn't proof, with 2 when 64 rounds can't tell, which is no pass and goes to the
// owner (L-0286), and with 0 else. With --try it never ends with 0.
//   First rows that never show are a miss in any opening of this work, whatever the others say: in a round that counts, in
// one thrown away and in the uncounted first, in each project. In the code before the setting is broken, and the run stops.
//   S018_CLONES=<folder> node tests/acceptance/S-038/s038-turns.mjs --plan <parts> --out <file> --side main=<checkout>:<small files> --side s038=<checkout>:<small files>
//   --try    waits for no quiet and throws nothing away: to see that it runs, and no more
//   --keep <file>   each round is kept there as it is made; the same command again goes on after the last (s038-kept.mjs). One part a file
//   --side <name>=<checkout>:<small files>[:<worker>]   its own way with the worker, whatever the part says
//   <parts>  <project>/<signal>/<slowed|free|refused|none>/<rounds>, one after the other, parted by commas; `none`: the worker refused,
//            as every timing before 30 December had it. Each checkout is joined as a deploy joins it, and
//            holds this folder's checks.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judge, against, mid, time } from './s038-judge.mjs';
import { yearLimits, yearSays } from './s038-year.mjs';
import { keeper, markOf } from './s038-kept.mjs';
import { slower, order, pairs, byTurns, LOOKS, ROUNDS } from './s038-slower.mjs';

const all = (k) => process.argv.flatMap((a, i) => (a === `--${k}` ? [process.argv[i + 1]] : [])); const sides = all('side').map((x) => { const [name, rest] = x.split('='); const [dir, small, worker] = rest.split(':'); return { name, dir, small, worker }; }); const out = all('out')[0]; const KEEP = all('keep')[0]; const plan = all('plan')[0].split(',').map((x) => { const [project, signal, worker, rounds] = x.split('/'); return { project, signal, worker, rounds: Number(rounds) }; });
if (KEEP && plan.length > 1) throw new Error('--keep takes one part: run the parts one by one, each with its own file'); const TRY = process.argv.includes('--try'); const MOST = TRY ? Infinity : 0.25; // of one processor, by anything else on the machine
const nap = (ms) => new Promise((k) => { setTimeout(k, ms); }); const say = (x) => { fs.appendFileSync(out, `${x}\n`); console.log(x); }; let bad = 0; let unsure = false; const years = []; const PUSHES = Number(process.env.S038_PUSHES || 1); const YEAR = !!process.env.S038_YEAR; // the year ahead: its own limit, and "newest" the steps its head holds (s038-year.mjs)
// What the rest of the machine does: all of it, less this process's own group, which its children are born in.
const ACCT = '/sys/fs/cgroup/cpuacct'; const mine = path.join(ACCT, `s038-turns-${process.pid}`); if (!TRY) { fs.mkdirSync(mine); fs.writeFileSync(path.join(mine, 'tasks'), String(process.pid)); }
const busy = () => { const f = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return [0, 1, 2, 5, 6, 7].reduce((n, i) => n + f[i], 0) * 10; }; const own = () => Number(fs.readFileSync(path.join(mine, 'cpuacct.usage'), 'utf8')) / 1e6; const mark = () => (TRY ? [] : [Date.now(), busy(), own()]); const others = ([t, b, m]) => (TRY ? 0 : (busy() - b - (own() - m)) / (Date.now() - t));
// The commit a side's folder stands at; a folder that is no checkout of its own has none.
const commit = (dir) => { const l = (spawnSync('git', ['-C', dir, 'rev-parse', '--show-cdup', 'HEAD'], { encoding: 'utf8' }).stdout || '').split('\n'); return l[0] === '' && l[1] ? l[1] : 'NO COMMIT TO NAME'; };
const alive = new Set(); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, async () => { await Promise.all([...alive].map(stop)); process.exit(1); });
const stop = async (c) => { if (c.exitCode !== null || c.signalCode) return; const gone = new Promise((k) => { c.once('close', k); }); c.kill('SIGTERM'); await Promise.race([gone, nap(4000)]); if (c.exitCode === null && !c.signalCode) c.kill('SIGKILL'); await Promise.race([gone, nap(4000)]); }; /* the browser's helper takes the first for itself */
const quiet = async () => { if (TRY) return; for (;;) { const m = mark(); await nap(6000); if (others(m) <= MOST) return; } };
const until = async (f, child) => { while (!fs.existsSync(f)) { if (child.exitCode !== null) throw new Error(`a side ended by itself with ${child.exitCode}:\n${child.said.slice(-1500)}`); await nap(200); } };
try {
  for (const [i, s] of sides.entries()) say(`side ${s.name}${i === 0 && sides.length > 1 ? ', the code before' : ''}: commit ${commit(s.dir)}, ${s.dir}`);
  for (const p of plan) {
    const book = keeper(KEEP, KEEP && { ...p, year: YEAR, pushes: PUSHES, try: TRY, sides: sides.map((s) => markOf(s, commit(s.dir))) }); // before any side starts: a refusal leaves nothing running
    const began = Date.now(); const run = []; const homes = [];
    for (const s of sides) { const gate = fs.mkdtempSync(path.join(os.tmpdir(), 's038-gate-')); homes.push(gate); const c = spawn(process.execPath, ['tests/acceptance/S-038/s038-measure.mjs', '--runs', String(4 * LOOKS * p.rounds + 2), '--project', p.project, '--signal', p.signal], { cwd: s.dir, env: { ...process.env, S038_GATE: gate, S038_SMALL: s.small, S038_WORKER: (s.worker || p.worker).replace('slowed', '') }, stdio: ['ignore', 'pipe', 'pipe'] }); alive.add(c); c.once('close', () => alive.delete(c)); c.said = ''; for (const o of [c.stdout, c.stderr]) o.on('data', (d) => { c.said += d; }); run.push({ ...s, gate, c, n: 0, got: [], away: [], never: [] }); await quiet(); await until(path.join(gate, 'ready-1'), c); say(`${p.project}, ${p.signal}, worker ${p.worker}, ${s.name}: ${(c.said.match(/The slowing.*/) || [''])[0]}`); }
    const once = async (r) => { await until(path.join(r.gate, `ready-${r.n + 1}`), r.c); r.n += 1; await quiet(); const m = mark(); fs.writeFileSync(path.join(r.gate, `go-${r.n}`), ''); const f = path.join(r.gate, `done-${r.n}`); await until(f, r.c); const g = JSON.parse(fs.readFileSync(f, 'utf8')); return { ...g, others: others(m), loud: TRY && g.loud === true }; }; // `loud`: a try's made-up opening beside other work (s038-turns.test.mjs)
    const shown = (r, g, where) => { if (time(g, 'rows') !== Infinity) return; if (r === run[0] && run.length > 1) throw new Error(`the setting is broken: the code before, ${r.name}, never showed ${p.project}'s first rows, in ${where}, so there is nothing to compare with`); bad = 1; r.never.push(where); say(`MISSED: ${p.project}'s first rows never showed, in ${where} of ${r.name}`); };
    // `looks`: S-049's rule may ask for more rounds, up to four times as many. Fewer than its 16 give one look, and no verdict.
    const turning = byTurns(p.signal, p.project) && run.length > 1 && run.every((r) => (r.worker || p.worker) === 'slowed'); const full = turning && p.rounds === ROUNDS; const looks = full ? LOOKS : 1; let verdicts = []; const x = (v) => (Number.isFinite(v) && v !== null ? v.toFixed(2) : 'none');
    let kept = 0; let thrown = 0;
    // Rounds beside other work don't count, which departs from S-049, where every round does. What they said is told beside the result.
    const away = (a, b, whats) => { const l = whats.map((what) => [what, against(a.away, b.away, what)]).filter(([, d]) => d.n); return l.length ? `in the ${thrown} rounds thrown away, the middle difference: ${l.map(([what, d]) => `${what} ${d.middle >= 0 ? '+' : ''}${d.middle.toFixed(2)}`).join(', ')}` : ''; };
    try {
      for (const f of book.firsts) for (const r of run) shown(r, f[r.name], 'the uncounted first opening');
      for (const { round, loud } of book.rounds) { for (const r of run) { const g = round[r.name]; (loud ? r.away : r.got).push(g); shown(r, g, loud ? 'a round thrown away' : `round ${kept + 1}`); } if (loud) thrown += 1; else kept += 1; }
      if (book.stops) say(`GOES ON after stop ${book.stops}, with ${kept} rounds and ${thrown} thrown away from ${KEEP}`); const done = () => (turning ? Math.min(...run.slice(1).map((r) => pairs(run[0].got, r.got).length)) : kept);
      if (turning) { const first = {}; for (const r of run) { const g = await once(r); say(`before the rounds, not counted\t${r.name}\trows ${x(g.rows)}${g.untrue ? `\tVOID: ${g.untrue}` : ''}`); first[r.name] = g; if (time(g, 'rows') === Infinity) book.first({ ...first, ...Object.fromEntries(run.filter((o) => !first[o.name]).map((o) => [o.name, { rows: 0 }])) }); shown(r, g, 'the uncounted first opening'); } }
      for (let look = 1; look <= looks; look += 1) {
        const enough = () => done() >= look * p.rounds; const most = 4 * look * p.rounds; // a round with a void opening is shown, and one more is run
        while (!enough() && kept + thrown < most) {
          const round = new Map(); for (const n of order(run.map((r) => r.name), kept)) { const r = run.find((y) => y.name === n); round.set(r, await once(r)); } const loud = [...round.values()].some((g) => g.loud || g.others > MOST); book.round(Object.fromEntries([...round].map(([r, g]) => [r.name, g])), loud);
          for (const r of run) { const g = round.get(r); say(`${new Date().toISOString().slice(11, 19)}\t${loud ? 'THROWN AWAY' : `round ${kept + 1}`}\t${r.name}\trows ${x(g.rows)}\twhole ${x(g.whole)}\tnewest ${g.early ? x(g.newest) : 'none'}\tall ${x(g.all)}${g.atWork ? ' ("At work now" still reading)' : ''}\tworker ${g.worker ? (g.slowed ? `from ${x(g.slowed.first)}, ran ${Math.round(g.slowed.ran)} ms, held ${Math.round(g.slowed.held)}; too good by at most: rows ${x(g.short.rows)}, whole ${x(g.short.whole)}, newest ${x(g.short.newest)}` : 'at full speed') : 'none ran'}\tbeside it ${g.others.toFixed(2)}\t${g.untrue ? `VOID: ${g.untrue}` : ''}${g.branches ? `\tbranches ${g.branches.n} in ${g.branches.pages} pages` : ''}${(g.late || []).length ? `\t${g.late.length} steps changed their look after the last mark of grey` : ''}${g.told ? `\n    ${g.told}` : ''}${g.marks ? `\n    ${g.marks}` : ''}`); (loud ? r.away : r.got).push(g); shown(r, g, loud ? 'a round thrown away' : `round ${kept + 1}`); } if (loud) thrown += 1; else kept += 1;
        }
        if (!enough()) { bad = 1; say(`NO PROOF: too few rounds that count, after ${kept + thrown}`); break; } if (!turning) break;
        // Every side goes on until none is unsure, so each look compares the same rounds; a verdict once given stands.
        verdicts = run.slice(1).map((r, i) => (r.never.length ? { is: 'missed', said: `the first rows never showed, in ${r.never.join(', ')}` } : verdicts[i] && verdicts[i].is !== 'unsure' ? verdicts[i] : slower(run[0].got, r.got, look * p.rounds))); const wait = verdicts.some((v) => v.is === 'unsure') && look < looks;
        for (const [i, v] of verdicts.entries()) say(`${{ slower: 'SLOWER', 'no slower': 'no slower', missed: 'MISSED', unsure: look < looks ? 'can\'t tell yet, more turns' : 'CAN\'T TELL, which is no pass' }[v.is]}: ${p.project}'s first rows on a weak signal, ${run[i + 1].name} against ${run[0].name}, ${v.said}${thrown ? `; ${away(run[0], run[i + 1], ['rows']) || `${thrown} rounds thrown away, none to compare`}` : ''}${full ? '' : `. NO PROOF: S-049's rule asks for ${ROUNDS} rounds at least`}`); if (!wait) break;
      }
      if (verdicts.some((v) => ['slower', 'missed'].includes(v.is)) || (turning && !full)) bad = 1; if (full && verdicts.some((v) => v.is === 'unsure')) unsure = true; if (byTurns(p.signal, p.project) && !turning) { bad = 1; say('NO PROOF: the first rows here need the code before beside this work, both with the worker slowed (L-0282)'); }
    }
    finally { for (const r of run) { await stop(r.c); } for (const h of homes) fs.rmSync(h, { recursive: true, force: true }); }
    // The medians of the true openings alone, against AC1's limits (s038-judge.mjs). A side asked for with its worker refused or
    // free is set beside the others, and never proof.
    const n = (v) => (Number.isFinite(v) ? v.toFixed(2) : 'none'); const at = `= ${p.project}, ${p.signal}${PUSHES === 1 ? '' : `, ${PUSHES} pushes after the list, NOT AC1`}${YEAR ? ', THE YEAR AHEAD, "newest" being the steps its head holds, as far as drawn' : ''}`; const lists = run.map((r) => ((r.worker || p.worker) === 'slowed' ? r.got : r.got.map((g) => ({ ...g, untrue: /^asked for with S038_WORKER=\w+, to set beside the true ones$/.test(g.untrue || '') ? null : g.untrue }))));
    for (const [i, r] of run.entries()) {
      const how = r.worker || p.worker; const was = i === 0 && run.length > 1; const j = judge(lists[i], { turns: true, ...(YEAR ? { limits: yearLimits(p.signal) } : {}) }); if ((was ? j.void : j.bad) || how !== 'slowed') bad = 1; if (YEAR) { const y = yearSays(lists[i], p.signal, { other: how === 'slowed' ? [] : [`worker ${how}`], every: [...r.got, ...r.away] }); if (y.bad && !was) bad = 1; years.push(`${p.project}, ${p.signal}, ${r.name}${was ? ', the code before' : ''}. ${y.share}`, `${r.name}: ${y.last}`); } const ratio = (lists[i][0] || {}).ratio; const v = (what) => lists[i].filter((g) => !g.untrue).map((g) => time(g, what));
      say(`${at}, ${r.name}${was ? ', the code before: its misses don\'t count' : ''}, worker ${how}${ratio ? `, ${ratio.toFixed(2)} of the page's time` : ''}, ${j.true} true openings: ${['rows', 'whole', 'newest', 'all'].map((what) => { const x = j.what[what]; const l = v(what); return `${what} ${n(mid(l))} (${n(Math.min(...l))} to ${n(Math.max(...l))})${x ? ` of ${x.most} ${x.is}${x.is === 'NOT PROVEN' ? `, may be ${n(x.sure)}` : ''}` : ''}`; }).join('; ')}${how === 'slowed' ? '' : '; FOR COMPARISON ALONE'}${r.never.length ? `; MISSED: the first rows never showed, in ${r.never.join(', ')}` : ''}${j.notes.length ? `; ${j.notes.join('; ')}` : ''}`);
    }
    for (let i = 0; i < run.length; i += 1) for (let k = i + 1; k < run.length; k += 1) say(`${at}, ${run[k].name} less ${run[i].name}, in the same round: ${(turning ? ['whole', 'newest', 'all'] : ['rows', 'whole', 'newest', 'all']).map((what) => { const d = against(lists[i], lists[k], what); return d.n ? `${what} ${n(d.middle)} (${d.all.map(n).join(' ')}; ${d.most === null ? 'too few rounds to say how much at the most' : `at the most ${n(d.most)}, 95 in 100 sure`})` : `${what} -`; }).join('; ')}${thrown ? `; ${away(run[i], run[k], ['rows', 'whole', 'newest', 'all'])}` : ''}`);
    say(`= ${kept} rounds, ${thrown} thrown away, ${((Date.now() - began) / 6e4).toFixed(1)} minutes`);
  }
} finally { if (!TRY) fs.writeFileSync(path.join(ACCT, 'tasks'), String(process.pid)); try { if (!TRY) fs.rmdirSync(mine); } catch { /* a child is still ending */ } }
for (const y of years) say(y);
if (TRY) say('A TRY: nothing above is a measurement'); process.exitCode = bad ? 1 : unsure ? 2 : TRY ? 3 : 0;
