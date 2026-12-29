// S-049 AC10, measured: S-036 AC8's limits; the same on a phone that remembers every part unfolded; the first rows of
// Model-Lab and of the operating model on a weak signal no slower than the code before, timed by turns (the owner's rule,
// L-0282, in the place of L-0275's 6.0 seconds and S-036's 5.5); and the page's code at most 4 KB larger as sent. Run it
// alone on the machine, at the Build gate. Check author, from specs/S-049.md (frozen 2026-12-28) and L-0282. README.md,
// "Measured, not tested", has how "no slower" is judged, settled before this build was timed.
// Every opening is of a joined copy, as the deploy makes it before it sends the desk (.github/workflows/desk-deploy.yml).
//   S018_CLONES=<folder> S037_SMALL=<folder> [S029_TOOL=<esbuild folder>] node tests/acceptance/S-049/s049-measure.mjs
//     [--only weight,limits,unfolded,turns] [--runs 5] [--rounds 16] [--project ...] [--signal normal,weak]
// S049_BASE names another code before than BASE, for a later build. It ends with 1 when something is missed, with 2 when
// the turns can't tell, which is no pass.
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packages } from '../S-029/s029-copy.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(HERE, '../../..'); const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const SD = 'Service-Desk'; const ML = 'Model-Lab'; const PO = 'Personal-Org-Operating-Model'; const RUNS = Number(arg('runs', 5)); const ROUNDS = Number(arg('rounds', 16)); const ONLY = arg('only', 'weight,limits,unfolded,turns').split(','); const SIGNALS = arg('signal', 'normal,weak').split(','); const PROJECTS = arg('project', [SD, ML, PO].join()).split(',');
export const LIMITS = { [SD]: { normal: { rows: 3.5, whole: 4, all: 20 }, weak: { rows: 7, whole: 12, all: 60 } }, [ML]: { normal: { rows: 3.5, all: 20 }, weak: { all: 40 } }, [PO]: { normal: { rows: 3.5, all: 20 }, weak: { all: 40 } } }; // their weak first rows: by turns
export const TURNS = [ML, PO]; const span = (l) => { const o = [...l].sort((x, y) => x - y); return `${s1(o[0])} to ${s1(o.at(-1))}`; }; export const BASE = '7366e81eab3da209827e43518b82b9cc007d2623'; // main as S-049 is measured against it: S-047 and the plan row's mend
export const LOOKS = 4; // at 16, 32, 48 and 64 rounds, and no more
export const SLACK = 0.15; // seconds. What "no slower" must rule out; README.md has the reason
// Each turn gives one difference, now less before. The middle of the averages of every two differences (each with itself
// too) is the slowdown, and Wilcoxon's signed ranks say how far from it the truth may lie: `low` is above it 1 time in 200,
// `high` below it 1 time in 40, at each look. Fewer than 8 turns can't give both.
export function judge(d) {
  const n = d.length; let ways = [1]; for (let k = 1; k <= n; k += 1) { const w = [...ways, ...Array(k).fill(0)]; ways.forEach((v, i) => { w[i + k] += v; }); ways = w; } const at = (a) => { let sum = 0; for (let i = 0; i < ways.length; i += 1) { sum += ways[i] / 2 ** n; if (sum > a) return i - 1; } return -1; };
  const w = d.flatMap((x, i) => d.slice(i).map((y) => (x + y) / 2)).sort((x, y) => x - y); const [a, b] = [at(0.005), at(0.025)]; const by = (w[Math.floor((w.length - 1) / 2)] + w[Math.ceil((w.length - 1) / 2)]) / 2; const low = a < 0 ? -Infinity : w[a]; const high = b < 0 ? Infinity : w[w.length - 1 - b]; return { by, low, high, is: low > 0 ? 'slower' : high <= SLACK ? 'no slower' : 'unsure' };
}
const MOST = 4096; const mid = (l) => [...l].sort((x, y) => x - y)[Math.floor(l.length / 2)]; const s1 = (n) => (n === null || !Number.isFinite(n) ? 'never' : n.toFixed(2));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's049-measure-')); process.on('exit', () => { for (let i = 0; i < 20; i += 1) { try { fs.rmSync(tmp, { recursive: true, force: true }); return; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200); } } }); if (tmp.length > 54) throw new Error(`TMPDIR is too long a path for Chromium's own files: ${tmp}`); let bad = 0; let unsure = 0; let k = 0;
function open(root, repo, signal, runs, more = {}) { const out = path.join(tmp, `${k += 1}.jsonl`); const r = spawnSync(process.execPath, [path.join(root, 'tests/acceptance/S-049/s049-one.mjs'), '--runs', String(runs), '--project', repo, '--signal', signal], { env: { ...process.env, S049_OUT: out, S049_REPO: repo, S049_SIGNAL: signal, ...more }, encoding: 'utf8', maxBuffer: 1 << 28 }); const l = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map((x) => JSON.parse(x)) : []; if (l.length !== runs) throw new Error(`${repo}, ${signal}: ${l.length} of ${runs} openings were measured: ${(r.stderr || r.stdout).slice(-900)}`); for (const x of r.stdout.split('\n')) if (/remembered under/.test(x)) console.log(x); return l.map((x) => ({ ...x, rows: x.rows ?? Infinity, whole: x.whole ?? Infinity, all: x.all ?? Infinity })); }

// One side of the turns: its desk and sets made once and kept, and one opening each time it is told.
const sides = new Set(); process.on('exit', () => { for (const x of sides) x.stop(); }); for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));
function side(root, repo, more = {}) {
  const dir = path.join(tmp, `side-${k += 1}`); const gate = path.join(dir, 'gate'); fs.mkdirSync(gate, { recursive: true }); const out = path.join(dir, 'out.jsonl'); const log = path.join(dir, 'log'); const fd = fs.openSync(log, 'w'); let n = 0; let ended = false;
  const c = spawn(process.execPath, [path.join(root, 'tests/acceptance/S-049/s049-one.mjs'), '--runs', String(ROUNDS * LOOKS + 1), '--project', repo, '--signal', 'weak'], { env: { ...process.env, TMPDIR: dir, S049_OUT: out, S049_REPO: repo, S049_SIGNAL: 'weak', S049_GATE: gate, ...more }, stdio: ['ignore', fd, fd], detached: true }); c.on('exit', () => { ended = true; });
  const x = { stop() { sides.delete(x); try { process.kill(-c.pid, 'SIGKILL'); } catch { /* it has ended */ } }, clear() { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* its browser is still going: taken away at the end */ } }, async open(most = 240) { n += 1; fs.writeFileSync(path.join(gate, String(n)), ''); for (const end = Date.now() + most * 1000; Date.now() < end;) { const l = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').slice(0, -1) : []; if (l.length >= n) { const o = JSON.parse(l[n - 1]); return { ...o, rows: o.rows ?? Infinity }; } if (ended) break; await new Promise((r) => { setTimeout(r, 200); }); } throw new Error(`${repo}: opening ${n} was not measured: ${fs.readFileSync(log, 'utf8').slice(-900)}`); } }; sides.add(x); return x;
}

function limits(what, more) {
  const table = []; for (const signal of SIGNALS) for (const repo of PROJECTS) { const l = open(here, repo, signal, RUNS, more); const row = { opening: `${signal} ${repo}`, runs: l.length }; for (const [n, most] of Object.entries(LIMITS[repo][signal])) { const v = mid(l.map((x) => x[n])); if (!(v <= most)) bad = 1; row[n] = `${s1(v)} of ${most}${v <= most ? '' : ' MISSED'}`; } row['first rows, each'] = l.map((x) => s1(x.rows)).join(' '); table.push(row); } console.log(`\n${what}: medians, in seconds, of each limit`); console.table(table);
}
const base = process.env.S049_BASE || BASE; if (!/^[0-9a-f]{40}$/.test(base)) throw new Error('S049_BASE is the whole id of the commit this work was built on'); if (execFileSync('git', ['-C', ROOT, 'status', '--porcelain', '--', 'src'], { encoding: 'utf8' }).trim()) throw new Error('src holds changes that are not committed: what is measured is a commit');
// Both sides are fresh copies in the same folder, so neither gains by where it stands on the disk, and both are joined by
// the deploy's own step, each commit's own join, before anything is opened or weighed. Not joined: nothing is measured.
const TOOL = path.join(packages(), 'esbuild');
function lay(name, commit) {
  const dir = path.join(tmp, name); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', ROOT, dir]); execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', commit]);
  const r = spawnSync(process.execPath, ['src/tools/join.mjs', '--write', '--tool', TOOL], { cwd: dir, encoding: 'utf8' }); if (r.status !== 0 || !/^join: PASS\b/m.test(r.stdout)) throw new Error(`${name}, ${commit}: the desk's code was not joined, so nothing is measured (it ended with ${r.status}): ${r.stdout}${r.stderr}`); console.log(`${name}, ${commit.slice(0, 8)}: ${r.stdout.trim()}`);
  fs.rmSync(path.join(dir, 'tests/acceptance'), { recursive: true, force: true }); fs.cpSync(path.resolve(HERE, '..'), path.join(dir, 'tests/acceptance'), { recursive: true }); return dir;
}
const here = lay('now', execFileSync('git', ['-C', ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()); const was = lay('was', base); const clean = { S049_LATE: '', S049_FAT: '' }; // the proof's own delays and bytes are for this work's side
if (ONLY.includes('weight')) { // one opening of each: every file of the page's own that went out by the time the grey went
  const [[now], [before]] = [open(here, PROJECTS[0], 'normal', 1), open(was, PROJECTS[0], 'normal', 1, clean)]; const more = now.code - before.code; if (!(more <= MOST)) bad = 1; console.log(`the page's code as sent: ${now.code} bytes in ${now.files} files, ${before.code} in ${before.files} before: ${more} more, of ${MOST} at the most${more <= MOST ? '' : ' MISSED'}`);
}
if (ONLY.includes('limits')) limits('S-036 AC8\'s limits, but for the weak first rows of Model-Lab and the operating model, which go by turns (L-0282)', {});
if (ONLY.includes('unfolded')) limits('The same, on a phone that remembers every part unfolded', { S049_UNFOLDED: '1' });
if (ONLY.includes('turns')) {
  // By turns, each round one opening of this work, one of the code before, and one of this work on a phone that remembers
  // every part unfolded (AC10 holds it to the same). The first to go changes each round, so that what else the machine does
  // falls on all alike. One opening of each goes first and isn't counted.
  const SIDES = { now: (q) => side(here, q), before: (q) => side(was, q, clean), unfolded: (q) => side(here, q, { S049_UNFOLDED: '1' }) }; const names = Object.keys(SIDES); const t0 = Date.now();
  for (const repo of TURNS.filter((x) => PROJECTS.includes(x))) {
    const got = { now: [], before: [], unfolded: [] }; const run = {}; let left = ['now', 'unfolded'];
    // Rows that never show are no time to reckon with. In this work that is a miss, and that side's turns end; in the code before, the setting is broken.
    const turn = async (n, most) => { const { rows } = await run[n].open(most); if (rows !== Infinity) return rows; if (n === 'before') throw new Error(`the setting is broken: the code before never showed ${repo}'s first rows, so there is nothing to compare with`); bad = 1; left = left.filter((x) => x !== n); console.log(`MISSED: ${repo}'s first rows${n === 'unfolded' ? ', every part unfolded,' : ''} never showed, in opening ${got[n].length + 2} of this work`); return rows; };
    for (const n of names) { run[n] = SIDES[n](repo); await turn(n, 600); /* one side is made at a time, and opened once, uncounted */ }
    for (let look = 1; look <= LOOKS && left.length; look += 1) { // more turns while it can't tell, up to the last look
      for (let q = 0; q < ROUNDS && left.length; q += 1) { const i = got.before.length; /* the order goes on over the looks */ const order = names.map((_, x) => names[(x + i) % 3]); if (i % 2) order.reverse(); const who = order.filter((n) => n === 'before' || left.includes(n)); for (const n of who) got[n].push(await turn(n)); console.log(`${repo}, round ${got.before.length}: ${who.map((n) => `${n} ${s1(got[n].at(-1))}`).join(', ')}`); }
      left = left.filter((n) => {
        const l = got[n]; const b = got.before.slice(0, l.length); const v = judge(l.map((x, i) => x - b[i])); const last = look === LOOKS; if (v.is === 'slower') bad = 1;
        console.log(`${v.is === 'slower' ? 'SLOWER' : v.is === 'no slower' ? 'no slower' : last ? 'CAN\'T TELL, which is no pass' : 'can\'t tell yet, more turns'}: ${repo}'s first rows on a weak signal${n === 'unfolded' ? ', every part unfolded' : ''}, ${l.length} rounds. Now: median ${s1(mid(l))} s, from ${span(l)}. Before: median ${s1(mid(b))}, from ${span(b)}. By turns ${v.by >= 0 ? '+' : ''}${v.by.toFixed(2)}, the truth between ${v.low.toFixed(2)} and ${v.high.toFixed(2)}`); return v.is === 'unsure';
      });
    } if (left.length) unsure = 1; for (const n of names) run[n].stop(); await new Promise((r) => { setTimeout(r, 3000); }); for (const n of names) run[n].clear();
  }
  console.log(`the turns took ${Math.round((Date.now() - t0) / 60000)} minutes, from ${new Date(t0).toISOString().slice(0, 16)} to ${new Date().toISOString().slice(0, 16)}`);
}
process.exitCode = bad ? 1 : unsure ? 2 : 0;
