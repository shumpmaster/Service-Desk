// S-049 AC10, measured: S-036 AC8's limits with Model-Lab's first rows on a weak signal at 6.0 seconds (the owner's
// answer, L-0275) and the operating model's at 5.5; the same on a phone that remembers every part unfolded; Model-Lab's
// weak first rows no slower than the code before; and the page's code at most 4 KB larger as sent. Run it alone on the
// machine, at the Build gate. Check author, from specs/S-049.md (frozen 2026-12-28). README.md, "Measured, not tested".
//   S018_CLONES=<folder> S037_SMALL=<folder> S049_BASE=<commit> node tests/acceptance/S-049/s049-measure.mjs
//     [--only limits,unfolded,turns] [--runs 5] [--project ...] [--signal normal,weak]
// S049_BASE is the main this work was built on: S-047's finished code as merged. It ends with 1 when something is missed,
// with 2 when the machine was too uneven to say, which is neither yes nor no: run it again when the machine is quiet.
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(HERE, '../../..'); const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const SD = 'Service-Desk'; const ML = 'Model-Lab'; const PO = 'Personal-Org-Operating-Model'; const RUNS = Number(arg('runs', 5)); const ONLY = arg('only', 'limits,unfolded,turns').split(','); const SIGNALS = arg('signal', 'normal,weak').split(','); const PROJECTS = arg('project', [SD, ML, PO].join()).split(',');
export const LIMITS = { [SD]: { normal: { rows: 3.5, whole: 4, all: 20 }, weak: { rows: 7, whole: 12, all: 60 } }, [ML]: { normal: { rows: 3.5, all: 20 }, weak: { rows: 6, all: 40 } }, [PO]: { normal: { rows: 3.5, all: 20 }, weak: { rows: 5.5, all: 40 } } };
export const MARGIN = 0.4; // seconds. README.md says how it was tried
export const UNEVEN = 1; // seconds between the base's own second and fourth fastest opening of five: past it the day's times say nothing
const MOST = 4096; const mid = (l) => [...l].sort((x, y) => x - y)[Math.floor(l.length / 2)]; const s1 = (n) => (n === null || !Number.isFinite(n) ? 'never' : n.toFixed(2));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's049-measure-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); let bad = 0; let unsure = 0; let k = 0;
function open(root, repo, signal, runs, more = {}) { const out = path.join(tmp, `${k += 1}.jsonl`); const r = spawnSync(process.execPath, [path.join(root, 'tests/acceptance/S-049/s049-one.mjs'), '--runs', String(runs), '--project', repo, '--signal', signal], { env: { ...process.env, S049_OUT: out, S049_REPO: repo, S049_SIGNAL: signal, ...more }, encoding: 'utf8', maxBuffer: 1 << 28 }); const l = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map((x) => JSON.parse(x)) : []; if (l.length !== runs) throw new Error(`${repo}, ${signal}: ${l.length} of ${runs} openings were measured: ${(r.stderr || r.stdout).slice(-900)}`); for (const x of r.stdout.split('\n')) if (/remembered under/.test(x)) console.log(x); return l.map((x) => ({ ...x, rows: x.rows ?? Infinity, whole: x.whole ?? Infinity, all: x.all ?? Infinity })); }

function limits(what, more) {
  const table = []; for (const signal of SIGNALS) for (const repo of PROJECTS) { const l = open(ROOT, repo, signal, RUNS, more); const row = { opening: `${signal} ${repo}`, runs: l.length }; for (const [n, most] of Object.entries(LIMITS[repo][signal])) { const v = mid(l.map((x) => x[n])); if (!(v <= most)) bad = 1; row[n] = `${s1(v)} of ${most}${v <= most ? '' : ' MISSED'}`; } row['first rows, each'] = l.map((x) => s1(x.rows)).join(' '); table.push(row); } console.log(`\n${what}: medians, in seconds, of each limit`); console.table(table);
}
if (ONLY.includes('limits')) limits('S-036 AC8\'s limits, Model-Lab\'s weak first rows at 6.0 (L-0275)', {});
if (ONLY.includes('unfolded')) limits('The same, on a phone that remembers every part unfolded', { S049_UNFOLDED: '1' });
if (ONLY.includes('turns')) {
  const base = process.env.S049_BASE; if (!/^[0-9a-f]{40}$/.test(base || '')) throw new Error('S049_BASE is the whole id of the commit this work was built on'); if (execFileSync('git', ['-C', ROOT, 'status', '--porcelain', '--', 'src'], { encoding: 'utf8' }).trim()) throw new Error('src holds changes that are not committed: the turns compare two commits');
  // Both sides are fresh copies in the same folder: so neither gains by where it stands on the disk.
  const lay = (name, commit) => { const dir = path.join(tmp, name); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', ROOT, dir]); execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', commit]); fs.rmSync(path.join(dir, 'tests/acceptance'), { recursive: true, force: true }); fs.cpSync(path.resolve(HERE, '..'), path.join(dir, 'tests/acceptance'), { recursive: true }); return dir; }; const here = lay('now', execFileSync('git', ['-C', ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()); const was = lay('was', base);
  // By turns, the first to go changing each time, so that what else the machine does falls on both alike. The proof's own delays are for this work's side alone.
  const now = []; const old = []; const clean = { S049_LATE: '', S049_FAT: '' }; for (let i = 0; i < RUNS; i += 1) for (const side of i % 2 ? ['old', 'now'] : ['now', 'old']) (side === 'now' ? now : old).push(...open(side === 'now' ? here : was, ML, 'weak', 1, side === 'now' ? {} : clean));
  const [a, b] = [mid(now.map((x) => x.rows)), mid(old.map((x) => x.rows))]; const o = old.map((x) => x.rows).sort((x, y) => x - y); const wide = o.length >= 5 ? o.at(-2) - o[1] : 0; console.log(`\nModel-Lab's first rows on a weak signal, by turns: now ${now.map((x) => s1(x.rows)).join(' ')}, median ${s1(a)}; before ${old.map((x) => s1(x.rows)).join(' ')}, median ${s1(b)}`);
  if (wide > UNEVEN) { unsure = 1; console.log(`TOO UNEVEN to say: the code before took from ${s1(o[1])} to ${s1(o.at(-2))} s by itself. Run it again when the machine is quiet`); } else if (a - b > MARGIN) { bad = 1; console.log(`SLOWER by ${s1(a - b)} s: more than the ${MARGIN} s that chance explains`); } else console.log(`no slower: ${s1(a - b)} s apart, within the ${MARGIN} s that chance explains`);
  const [c, d] = [mid(now.map((x) => x.code)), mid(old.map((x) => x.code))]; const more = c - d; console.log(`the page's code as sent: ${c} bytes in ${now[0].files} files, ${d} in ${old[0].files} before: ${more} more, of ${MOST} at the most${more > MOST ? ' MISSED' : ''}`); if (more > MOST) bad = 1;
}
process.exitCode = bad ? 1 : unsure ? 2 : 0;
