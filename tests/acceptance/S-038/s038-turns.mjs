// Two or more codes timed in turns, S-038's own measurement (s038-measure.mjs) on each: main's first, then this work's and its
// variants. Each round starts with another of them. A round that ran beside other work is thrown away and run again. Ends
// with 1 where any side's times are no proof of AC1 or miss a limit (s038-judge.mjs), and gives by how much each is slower
// than each before it in the same round. Check author, 30 December 2026. Not a test file.
//   S018_CLONES=<folder> node tests/acceptance/S-038/s038-turns.mjs --plan <parts> --out <file> --side main=<checkout>:<small files> --side s038=<checkout>:<small files>
//   --try    waits for no quiet and throws nothing away: to see that it runs, and no more
//   --side <name>=<checkout>:<small files>[:<worker>]   its own way with the worker, whatever the part says
//   <parts>  <project>/<signal>/<slowed|free|refused|none>/<rounds>, one after the other, parted by commas; `none`: the worker refused,
//            as every timing before 30 December had it. Each checkout is joined as a deploy joins it, and
//            holds this folder's checks.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judge, against, mid } from './s038-judge.mjs';

const all = (k) => process.argv.flatMap((a, i) => (a === `--${k}` ? [process.argv[i + 1]] : [])); const sides = all('side').map((x) => { const [name, rest] = x.split('='); const [dir, small, worker] = rest.split(':'); return { name, dir, small, worker }; }); const out = all('out')[0]; const plan = all('plan')[0].split(',').map((x) => { const [project, signal, worker, rounds] = x.split('/'); return { project, signal, worker, rounds: Number(rounds) }; });
const TRY = process.argv.includes('--try'); const MOST = TRY ? Infinity : 0.25; // of one processor, by anything else on the machine
const nap = (ms) => new Promise((k) => { setTimeout(k, ms); }); const say = (x) => { fs.appendFileSync(out, `${x}\n`); console.log(x); }; let bad = 0;
// What the rest of the machine does: all of it, less this process's own group, which its children are born in.
const ACCT = '/sys/fs/cgroup/cpuacct'; const mine = path.join(ACCT, `s038-turns-${process.pid}`); fs.mkdirSync(mine); fs.writeFileSync(path.join(mine, 'tasks'), String(process.pid));
const busy = () => { const f = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return [0, 1, 2, 5, 6, 7].reduce((n, i) => n + f[i], 0) * 10; }; const own = () => Number(fs.readFileSync(path.join(mine, 'cpuacct.usage'), 'utf8')) / 1e6; const mark = () => [Date.now(), busy(), own()]; const others = ([t, b, m]) => (busy() - b - (own() - m)) / (Date.now() - t);
const alive = new Set(); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, async () => { await Promise.all([...alive].map(stop)); process.exit(1); });
const stop = async (c) => { if (c.exitCode !== null || c.signalCode) return; const gone = new Promise((k) => { c.once('close', k); }); c.kill('SIGTERM'); await Promise.race([gone, nap(4000)]); if (c.exitCode === null && !c.signalCode) c.kill('SIGKILL'); await Promise.race([gone, nap(4000)]); }; /* the browser's helper takes the first for itself */
const quiet = async () => { if (TRY) return; for (;;) { const m = mark(); await nap(6000); if (others(m) <= MOST) return; } };
const until = async (f, child) => { while (!fs.existsSync(f)) { if (child.exitCode !== null) throw new Error(`a side ended by itself with ${child.exitCode}:\n${child.said.slice(-1500)}`); await nap(200); } };
try {
  for (const p of plan) {
    const began = Date.now(); const run = []; const homes = [];
    for (const s of sides) { const gate = fs.mkdtempSync(path.join(os.tmpdir(), 's038-gate-')); homes.push(gate); const c = spawn(process.execPath, ['tests/acceptance/S-038/s038-measure.mjs', '--runs', '99', '--project', p.project, '--signal', p.signal], { cwd: s.dir, env: { ...process.env, S038_GATE: gate, S038_SMALL: s.small, S038_WORKER: (s.worker || p.worker).replace('slowed', '') }, stdio: ['ignore', 'pipe', 'pipe'] }); alive.add(c); c.once('close', () => alive.delete(c)); c.said = ''; for (const o of [c.stdout, c.stderr]) o.on('data', (d) => { c.said += d; }); run.push({ ...s, gate, c, n: 0, got: [] }); await quiet(); await until(path.join(gate, 'ready-1'), c); say(`${p.project}, ${p.signal}, worker ${p.worker}, ${s.name}: ${(c.said.match(/The slowing.*/) || [''])[0]}`); }
    const once = async (r) => { await until(path.join(r.gate, `ready-${r.n + 1}`), r.c); r.n += 1; await quiet(); const m = mark(); fs.writeFileSync(path.join(r.gate, `go-${r.n}`), ''); const f = path.join(r.gate, `done-${r.n}`); await until(f, r.c); return { ...JSON.parse(fs.readFileSync(f, 'utf8')), others: others(m) }; };
    let kept = 0; let thrown = 0; try { while (kept < p.rounds && thrown < 3 * p.rounds) { const k = kept % run.length; const order = [...run.slice(k), ...run.slice(0, k)]; const round = new Map(); for (const r of order) round.set(r, await once(r)); const loud = [...round.values()].some((x) => x.others > MOST); const x = (v) => (Number.isFinite(v) && v !== null ? v.toFixed(2) : 'none'); for (const r of run) { const g = round.get(r); say(`${new Date().toISOString().slice(11, 19)}\t${loud ? 'THROWN AWAY' : `round ${kept + 1}`}\t${r.name}\trows ${x(g.rows)}\twhole ${x(g.whole)}\tnewest ${g.early ? x(g.newest) : 'none'}\tall ${x(g.all)}${g.atWork ? ' ("At work now" still reading)' : ''}\tworker ${g.worker ? (g.slowed ? `from ${x(g.slowed.first)}, ran ${Math.round(g.slowed.ran)} ms, held ${Math.round(g.slowed.held)}; too good by at most: rows ${x(g.short.rows)}, whole ${x(g.short.whole)}, newest ${x(g.short.newest)}` : 'at full speed') : 'none ran'}\tbeside it ${g.others.toFixed(2)}\t${g.untrue ? `VOID: ${g.untrue}` : ''}${g.marks ? `\n    ${g.marks}` : ''}`); if (!loud) r.got.push(g); } if (loud) thrown += 1; else kept += 1; } }
    finally { for (const r of run) { await stop(r.c); } for (const h of homes) fs.rmSync(h, { recursive: true, force: true }); }
    // The medians of the true openings alone, against AC1's limits (s038-judge.mjs). A side asked for with its worker refused or
    // free is set beside the others, and never proof.
    const n = (v) => (Number.isFinite(v) ? v.toFixed(2) : 'none'); const at = `= ${p.project}, ${p.signal}`; const lists = run.map((r) => ((r.worker || p.worker) === 'slowed' ? r.got : r.got.map((g) => ({ ...g, untrue: /^asked for with S038_WORKER=\w+, to set beside the true ones$/.test(g.untrue || '') ? null : g.untrue })))); if (kept < p.rounds) bad = 1;
    for (const [i, r] of run.entries()) {
      const how = r.worker || p.worker; const j = judge(lists[i]); if (j.bad || how !== 'slowed') bad = 1; const ratio = (lists[i][0] || {}).ratio; const v = (what) => lists[i].filter((g) => !g.untrue).map((g) => (what === 'newest' && !g.early ? Infinity : g[what]));
      say(`${at}, ${r.name}, worker ${how}${ratio ? `, ${ratio.toFixed(2)} of the page's time` : ''}, ${j.true} true openings: ${['rows', 'whole', 'newest', 'all'].map((what) => { const x = j.what[what]; const l = v(what); return `${what} ${n(mid(l))} (${n(Math.min(...l))} to ${n(Math.max(...l))})${x ? ` of ${x.most} ${x.is}${x.is === 'NOT PROVEN' ? `, may be ${n(x.sure)}` : ''}` : ''}`; }).join('; ')}${how === 'slowed' ? '' : '; FOR COMPARISON ALONE'}${j.notes.length ? `; ${j.notes.join('; ')}` : ''}`);
    }
    for (let i = 0; i < run.length; i += 1) for (let k = i + 1; k < run.length; k += 1) say(`${at}, ${run[k].name} less ${run[i].name}, in the same round: ${['rows', 'whole', 'newest', 'all'].map((what) => { const d = against(lists[i], lists[k], what); return d.n ? `${what} ${n(d.middle)} (${d.all.map(n).join(' ')}; ${d.most === null ? 'too few rounds to say how much at the most' : `at the most ${n(d.most)}, 95 in 100 sure`})` : `${what} -`; }).join('; ')}`);
    say(`= ${kept} rounds, ${thrown} thrown away, ${((Date.now() - began) / 6e4).toFixed(1)} minutes`);
  }
} finally { fs.writeFileSync(path.join(ACCT, 'tasks'), String(process.pid)); try { fs.rmdirSync(mine); } catch { /* a child is still ending */ } }
process.exitCode = bad;
