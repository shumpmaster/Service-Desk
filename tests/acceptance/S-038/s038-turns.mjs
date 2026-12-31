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
//   --keep <file>   each opening is kept there as it is made; the same command again goes on after the last round (s038-kept.mjs). One part a file.
//            What a stopped start had seen stays: first rows that never showed, in a round that was lost too, and a side of this
//            work that ended by itself, which is a fault from then on
//   --sizes  times nothing: makes each side's ready-made files, prints their packed sizes, and ends with 1 when this work's aren't as expected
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
import { keeper, markOf, placeOf, oddSizes } from './s038-kept.mjs';
import { slower, order, pairs, byTurns, LOOKS, ROUNDS } from './s038-slower.mjs';

const all = (k) => process.argv.flatMap((a, i) => (a === `--${k}` ? [process.argv[i + 1]] : [])); const sides = all('side').map((x) => { const [name, rest] = x.split('='); const [dir, small, worker] = rest.split(':'); return { name, dir, small, worker }; }); const out = all('out')[0]; const KEEP = all('keep')[0]; const plan = all('plan')[0].split(',').map((x) => { const [project, signal, worker, rounds] = x.split('/'); return { project, signal, worker, rounds: Number(rounds) }; });
if (KEEP && plan.length > 1) throw new Error('--keep takes one part: run the parts one by one, each with its own file'); const TRY = process.argv.includes('--try'); const WEIGH = process.argv.includes('--sizes'); if (KEEP && WEIGH) throw new Error('--sizes times nothing, so there is nothing to keep'); const MOST = TRY ? Infinity : 0.25; // of one processor, by anything else on the machine
const nap = (ms) => new Promise((k) => { setTimeout(k, ms); }); const say = (x) => { fs.appendFileSync(out, `${x}\n`); console.log(x); }; let bad = 0; let unsure = false; const years = []; const PUSHES = Number(process.env.S038_PUSHES || 1); const YEAR = !!process.env.S038_YEAR; // the year ahead: its own limit, and "newest" the steps its head holds (s038-year.mjs)
// What the rest of the machine does: all of it, less this process's own group, which its children are born in.
const ACCT = '/sys/fs/cgroup/cpuacct'; const mine = path.join(ACCT, `s038-turns-${process.pid}`); if (!TRY) { fs.mkdirSync(mine); fs.writeFileSync(path.join(mine, 'tasks'), String(process.pid)); }
const busy = () => { const f = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return [0, 1, 2, 5, 6, 7].reduce((n, i) => n + f[i], 0) * 10; }; const own = () => Number(fs.readFileSync(path.join(mine, 'cpuacct.usage'), 'utf8')) / 1e6; const mark = () => (TRY ? [] : [Date.now(), busy(), own()]); const others = ([t, b, m]) => (TRY ? 0 : (busy() - b - (own() - m)) / (Date.now() - t));
// The commit a side's folder stands at; a folder that is no checkout of its own has none.
const commit = (dir) => { const l = (spawnSync('git', ['-C', dir, 'rev-parse', '--show-cdup', 'HEAD'], { encoding: 'utf8' }).stdout || '').split('\n'); return l[0] === '' && l[1] ? l[1] : 'NO COMMIT TO NAME'; };
const alive = new Set(); let ending = false; for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, async () => { ending = true; await Promise.all([...alive].map(stop)); process.exit(1); });
const most = () => new Promise((k) => { setTimeout(k, 4000).unref(); }); const stop = async (c) => { if (c.exitCode !== null || c.signalCode) return; const gone = new Promise((k) => { c.once('close', k); }); c.kill('SIGTERM'); await Promise.race([gone, most()]); if (c.exitCode === null && !c.signalCode) c.kill('SIGKILL'); await Promise.race([gone, most()]); }; /* the browser's helper takes the first for itself */
const quiet = async () => { if (TRY) return; for (;;) { const m = mark(); await nap(6000); if (others(m) <= MOST) return; } };
// A side that ends by itself, or is killed from outside, is written down first. Where the whole run is being stopped, its sides may go before it: that is no fault.
const until = async (f, r, fault) => { while (!fs.existsSync(f)) { const { exitCode: code, signalCode: by } = r.c; if (code !== null || by) { await nap(1000); while (ending) await nap(1000); if (fs.existsSync(f)) return; const how = `ended by itself with ${code ?? by}`; fault(r, `${how}, ${r.n ? `at opening ${r.n}` : 'before its first opening'}. Its last words: ${r.c.said.trim().slice(-1500)}`); throw new Error(`a side ${how}:\n${r.c.said.slice(-1500)}`); } await nap(TRY ? 20 : 200); } };
try {
  for (const [i, s] of sides.entries()) say(`side ${s.name}${i === 0 && sides.length > 1 ? ', the code before' : ''}: commit ${commit(s.dir)}, ${s.dir}`);
  for (const p of plan) {
    const book = await keeper(KEEP, KEEP && { ...p, year: YEAR, pushes: PUSHES, try: TRY, sides: sides.map((s) => markOf(s, commit(s.dir))), ...placeOf() }); // before any side starts: a refusal leaves nothing running
    const began = Date.now(); const run = []; const homes = []; const x = (v) => (Number.isFinite(v) && v !== null ? v.toFixed(2) : 'none');
    const before = (r) => sides.length > 1 && r.name === sides[0].name; const fault = (r, what) => { book.fault(r.name, what); r.faults.push(what); if (!before(r)) bad = 1; say(`FAULT: ${r.name} ${what.replace(/\s*\n\s*/g, ' | ')}`); };
    const start = async (s) => { const gate = fs.mkdtempSync(path.join(os.tmpdir(), 's038-gate-')); homes.push(gate); const c = spawn(process.execPath, ['tests/acceptance/S-038/s038-measure.mjs', '--runs', String(4 * LOOKS * p.rounds + 2), '--project', p.project, '--signal', p.signal], { cwd: s.dir, env: { ...process.env, S038_GATE: gate, S038_SMALL: s.small, S038_WORKER: (s.worker || p.worker).replace('slowed', '') }, stdio: ['ignore', 'pipe', 'pipe'] }); alive.add(c); c.once('close', () => alive.delete(c)); c.said = ''; for (const o of [c.stdout, c.stderr]) o.on('data', (d) => { c.said += d; }); const r = { ...s, gate, c, n: 0, got: [], away: [], lost: [], never: [], faults: [] }; run.push(r); await quiet(); await until(path.join(gate, 'ready-1'), r, fault); say(`${p.project}, ${p.signal}, worker ${p.worker}, ${s.name}: ${(c.said.match(/The slowing.*/) || [''])[0]}`);
      const f = path.join(gate, 'sizes'); if (!fs.existsSync(f)) { if (TRY) return; throw new Error(`${s.name} doesn't say how large its ready-made files are`); } const z = JSON.parse(fs.readFileSync(f, 'utf8')); say(`${p.project}, ${s.name}, ready-made files: ${Object.entries(z).map(([k, n]) => `${k} ${Math.round(n / 1000)}`).join(', ')} KB`); const odd = s === sides[0] && sides.length > 1 ? [] : oddSizes(p.project, z); if (odd.length) throw new Error(`nothing is timed with ${s.name}'s ready-made files: ${odd.join('; ')}. A busy machine makes larger ones; let it be quiet and give the same command again`); book.sizes(s.name, z);
    };
    const once = async (r, first = false) => { await until(path.join(r.gate, `ready-${r.n + 1}`), r, fault); r.n += 1; await quiet(); const m = mark(); book.go(r.name); fs.writeFileSync(path.join(r.gate, `go-${r.n}`), ''); const f = path.join(r.gate, `done-${r.n}`); await until(f, r, fault); const g = JSON.parse(fs.readFileSync(f, 'utf8')); const o = { ...g, others: others(m), loud: TRY && g.loud === true }; book.open(r.name, o, first); return o; }; // `loud`: a try's made-up opening beside other work (s038-turns.test.mjs)
    const shown = (r, g, where) => { if (time(g, 'rows') !== Infinity) return; if (r === run[0] && run.length > 1) throw new Error(`the setting is broken: the code before, ${r.name}, never showed ${p.project}'s first rows, in ${where}, so there is nothing to compare with`); bad = 1; r.never.push(where); say(`MISSED: ${p.project}'s first rows never showed, in ${where} of ${r.name}`); };
    // `looks`: S-049's rule may ask for more rounds, up to four times as many. Fewer than its 16 give one look, and no verdict.
    const turning = byTurns(p.signal, p.project) && sides.length > 1 && sides.every((r) => (r.worker || p.worker) === 'slowed'); const full = turning && p.rounds === ROUNDS; const looks = full ? LOOKS : 1; let verdicts = [];
    let kept = 0; let thrown = 0;
    // Rounds beside other work don't count, which departs from S-049, where every round does. What they said is told beside the result.
    const away = (a, b, whats) => { const l = whats.map((what) => [what, against(a.away, b.away, what)]).filter(([, d]) => d.n); return l.length ? `in the ${thrown} rounds thrown away, the middle difference: ${l.map(([what, d]) => `${what} ${d.middle >= 0 ? '+' : ''}${d.middle.toFixed(2)}`).join(', ')}` : ''; };
    try {
      for (const s of sides) await start(s); if (WEIGH) continue; const by = (n) => run.find((r) => r.name === n);
      for (const f of book.faults) { const r = by(f.side); r.faults.push(f.fault); if (!before(r)) bad = 1; say(`FAULT, before a stop${before(r) ? ', of the code before, which doesn\'t count against this work' : ', and it stays one'}: ${r.name} ${f.fault.replace(/\s*\n\s*/g, ' | ')}`); }
      for (const [n, g] of book.firsts) shown(by(n), g, 'the uncounted first opening');
      for (const [n, g] of book.lost) { const r = by(n); r.lost.push(g); say(`lost with a stop, not counted\t${n}\trows ${x(g.rows)}\twhole ${x(g.whole)}\tnewest ${g.early ? x(g.newest) : 'none'}\tall ${x(g.all)}${g.untrue ? `\tVOID: ${g.untrue}` : ''}`); shown(r, g, 'a round lost with a stop'); }
      for (const n of book.under) say(`stopped while an opening of ${n} was under way: what it would have said isn't known`);
      for (const { round, loud } of book.rounds) { for (const r of run) { const g = round[r.name]; (loud ? r.away : r.got).push(g); shown(r, g, loud ? 'a round thrown away' : `round ${kept + 1}`); } if (loud) thrown += 1; else kept += 1; }
      if (book.stops) say(`GOES ON after stop ${book.stops}, with ${kept} rounds and ${thrown} thrown away from ${KEEP}`); const done = () => (turning ? Math.min(...run.slice(1).map((r) => pairs(run[0].got, r.got).length)) : kept);
      if (turning) { for (const r of run) { const g = await once(r, true); say(`before the rounds, not counted\t${r.name}\trows ${x(g.rows)}${g.untrue ? `\tVOID: ${g.untrue}` : ''}`); shown(r, g, 'the uncounted first opening'); } }
      for (let look = 1; look <= looks; look += 1) {
        const enough = () => done() >= look * p.rounds; const most = 4 * look * p.rounds; // a round with a void opening is shown, and one more is run
        while (!enough() && kept + thrown < most) {
          const round = new Map(); for (const n of order(run.map((r) => r.name), kept)) { const r = run.find((y) => y.name === n); round.set(r, await once(r)); } const loud = [...round.values()].some((g) => g.loud || g.others > MOST); book.round(loud);
          for (const r of run) { const g = round.get(r); say(`${new Date().toISOString().slice(11, 19)}\t${loud ? 'THROWN AWAY' : `round ${kept + 1}`}\t${r.name}\trows ${x(g.rows)}\twhole ${x(g.whole)}\tnewest ${g.early ? x(g.newest) : 'none'}\tall ${x(g.all)}${g.atWork ? ' ("At work now" still reading)' : ''}\tworker ${g.worker ? (g.slowed ? `from ${x(g.slowed.first)}, ran ${Math.round(g.slowed.ran)} ms, held ${Math.round(g.slowed.held)}; too good by at most: rows ${x(g.short.rows)}, whole ${x(g.short.whole)}, newest ${x(g.short.newest)}` : 'at full speed') : 'none ran'}\tbeside it ${g.others.toFixed(2)}\t${g.untrue ? `VOID: ${g.untrue}` : ''}${g.branches ? `\tbranches ${g.branches.n} in ${g.branches.pages} pages` : ''}${(g.late || []).length ? `\t${g.late.length} steps changed their look after the last mark of grey` : ''}${g.told ? `\n    ${g.told}` : ''}${g.marks ? `\n    ${g.marks}` : ''}`); (loud ? r.away : r.got).push(g); shown(r, g, loud ? 'a round thrown away' : `round ${kept + 1}`); } if (loud) thrown += 1; else kept += 1;
        }
        if (!enough()) { bad = 1; say(`NO PROOF: too few rounds that count, after ${kept + thrown}`); break; } if (!turning) break;
        // Every side goes on until none is unsure, so each look compares the same rounds; a verdict once given stands.
        verdicts = run.slice(1).map((r, i) => (r.never.length ? { is: 'missed', said: `the first rows never showed, in ${r.never.join(', ')}` } : verdicts[i] && verdicts[i].is !== 'unsure' ? verdicts[i] : slower(run[0].got, r.got, look * p.rounds))); const wait = verdicts.some((v) => v.is === 'unsure') && look < looks;
        for (const [i, v] of verdicts.entries()) say(`${{ slower: 'SLOWER', 'no slower': 'no slower', missed: 'MISSED', unsure: look < looks ? 'can\'t tell yet, more turns' : 'CAN\'T TELL, which is no pass' }[v.is]}: ${p.project}'s first rows on a weak signal, ${run[i + 1].name} against ${run[0].name}, ${v.said}${thrown ? `; ${away(run[0], run[i + 1], ['rows']) || `${thrown} rounds thrown away, none to compare`}` : ''}${full ? '' : `. NO PROOF: S-049's rule asks for ${ROUNDS} rounds at least`}`); if (!wait) break;
      }
      if (verdicts.some((v) => ['slower', 'missed'].includes(v.is)) || (turning && !full)) bad = 1; if (full && verdicts.some((v) => v.is === 'unsure')) unsure = true; if (byTurns(p.signal, p.project) && !turning) { bad = 1; say('NO PROOF: the first rows here need the code before beside this work, both with the worker slowed (L-0282)'); }
    }
    finally { for (const r of run) { await stop(r.c); } book.close(); for (const h of homes) fs.rmSync(h, { recursive: true, force: true }); }
    // The medians of the true openings alone, against AC1's limits (s038-judge.mjs). A side asked for with its worker refused or
    // free is set beside the others, and never proof.
    const n = (v) => (Number.isFinite(v) ? v.toFixed(2) : 'none'); const at = `= ${p.project}, ${p.signal}${PUSHES === 1 ? '' : `, ${PUSHES} pushes after the list, NOT AC1`}${YEAR ? ', THE YEAR AHEAD, "newest" being the steps its head holds, as far as drawn' : ''}`; const lists = run.map((r) => ((r.worker || p.worker) === 'slowed' ? r.got : r.got.map((g) => ({ ...g, untrue: /^asked for with S038_WORKER=\w+, to set beside the true ones$/.test(g.untrue || '') ? null : g.untrue }))));
    for (const [i, r] of run.entries()) {
      const how = r.worker || p.worker; const was = i === 0 && run.length > 1; const j = judge(lists[i], { turns: true, ...(YEAR ? { limits: yearLimits(p.signal) } : {}) }); if ((was ? j.void : j.bad) || how !== 'slowed') bad = 1; if (YEAR) { const y = yearSays(lists[i], p.signal, { other: how === 'slowed' ? [] : [`worker ${how}`], every: [...r.got, ...r.away, ...r.lost], faults: r.faults }); if (y.bad && !was) bad = 1; years.push(`${p.project}, ${p.signal}, ${r.name}${was ? ', the code before' : ''}. ${y.share}`, `${r.name}: ${y.last}`); } const ratio = (lists[i][0] || {}).ratio; const v = (what) => lists[i].filter((g) => !g.untrue).map((g) => time(g, what));
      say(`${at}, ${r.name}${was ? ', the code before: its misses don\'t count' : ''}, worker ${how}${ratio ? `, ${ratio.toFixed(2)} of the page's time` : ''}, ${j.true} true openings: ${['rows', 'whole', 'newest', 'all'].map((what) => { const x = j.what[what]; const l = v(what); return `${what} ${n(mid(l))} (${n(Math.min(...l))} to ${n(Math.max(...l))})${x ? ` of ${x.most} ${x.is}${x.is === 'NOT PROVEN' ? `, may be ${n(x.sure)}` : ''}` : ''}`; }).join('; ')}${how === 'slowed' ? '' : '; FOR COMPARISON ALONE'}${r.never.length ? `; MISSED: the first rows never showed, in ${r.never.join(', ')}` : ''}${r.faults.length ? `; FAULT: it ended by itself ${r.faults.length} time${r.faults.length > 1 ? 's' : ''}` : ''}${j.notes.length ? `; ${j.notes.join('; ')}` : ''}`);
    }
    for (let i = 0; i < run.length; i += 1) for (let k = i + 1; k < run.length; k += 1) say(`${at}, ${run[k].name} less ${run[i].name}, in the same round: ${(turning ? ['whole', 'newest', 'all'] : ['rows', 'whole', 'newest', 'all']).map((what) => { const d = against(lists[i], lists[k], what); return d.n ? `${what} ${n(d.middle)} (${d.all.map(n).join(' ')}; ${d.most === null ? 'too few rounds to say how much at the most' : `at the most ${n(d.most)}, 95 in 100 sure`})` : `${what} -`; }).join('; ')}${thrown ? `; ${away(run[i], run[k], ['rows', 'whole', 'newest', 'all'])}` : ''}`);
    say(`= ${kept} rounds, ${thrown} thrown away, ${((Date.now() - began) / 6e4).toFixed(1)} minutes`);
  }
} finally { if (!TRY) fs.writeFileSync(path.join(ACCT, 'tasks'), String(process.pid)); try { if (!TRY) fs.rmdirSync(mine); } catch { /* a child is still ending */ } }
for (const y of years) say(y);
if (TRY) say('A TRY: nothing above is a measurement'); process.exitCode = bad ? 1 : unsure ? 2 : TRY ? 3 : 0;
