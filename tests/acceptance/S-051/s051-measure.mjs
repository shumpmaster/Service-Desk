// S-051 AC4, measured: the first rows of the operating model and of Model-Lab on a weak signal, in turns against S-049's
// code, and the operating model's against 7366e81e too, by S-049's rule (L-0286). Run it alone on the machine. README.md,
// "How it is timed", has the rule, settled before anything was timed. Check author, from specs/S-051.md (frozen 2026-12-29).
//   S051_BASE=<whole id of main with S-049 merged> S018_CLONES=<folder> S037_SMALL=<folder> [S029_TOOL=<esbuild folder>]
//     node tests/acceptance/S-051/s051-measure.mjs --rough | --final | --try
// --rough: 8 rounds of the operating model, before the reviews. --final: 16 rounds of each, on to 64 at most, once, for
// the finished work. --try: one round of each, to see that it runs; it measures nothing. It ends with 1 when this work is
// slower or a page never shows its rows, with 2 when --final can't tell, which is no pass.
import { execFileSync } from 'node:child_process';
import { LOOKS, OLD, PLAN, ROUGH, ROUNDS, sides, turns } from './s051-turns.mjs';

const MODES = { '--rough': ['rough', ROUGH, 1], '--final': ['final', ROUNDS, LOOKS], '--try': ['final', 1, 1] }; const args = process.argv.slice(2);
if (args.length !== 1 || !MODES[args[0]]) { console.error('usage: S051_BASE=<commit> node tests/acceptance/S-051/s051-measure.mjs --rough | --final | --try'); process.exit(64); }
const base = process.env.S051_BASE || ''; if (!/^[0-9a-f]{40}$/.test(base)) { console.error('S051_BASE is the whole id of S-049\'s code: main once S-049 is merged'); process.exit(64); }
const git = (...a) => execFileSync('git', ['-C', new URL('../../..', import.meta.url).pathname, ...a], { encoding: 'utf8' }).trim(); const head = git('rev-parse', 'HEAD'); if (base === head) { console.error('S051_BASE is this very commit'); process.exit(64); }
const [mode, rounds, looks] = MODES[args[0]]; const plan = PLAN[mode]; const clean = { S049_LATE: '', S049_FAT: '' }; // the proof's own delay is for this work's side
console.log(`This work: ${head}\nS-049's code: ${base}\nThe page's files that differ between the two:\n${git('diff', '--stat', base, head, '--', 'src') || 'none'}\n`);
const { side, lay } = await sides(); const where = {}; for (const [n, c] of Object.entries({ now: head, s049: base, old: OLD })) if (plan.some(([, names]) => names.includes(n))) where[n] = lay(n, c); // fresh copies in one folder, each joined by its own join, or it stops
const t0 = Date.now(); let bad = false; let unsure = false;
for (const [repo, names] of plan) {
  const run = {}; const open = async (n) => { const first = !run[n]; if (first) run[n] = side(where[n], repo, n === 'now' ? {} : clean); return (await run[n].open(first ? 600 : 240)).rows; };
  try { const r = await turns({ repo, names, rounds, looks, open }); if (['slower', 'missed'].includes(r.is)) bad = true; if (r.is === 'unsure') unsure = true; } finally { for (const x of Object.values(run)) x.stop(); }
  await new Promise((r) => { setTimeout(r, 3000); }); for (const x of Object.values(run)) x.clear();
}
console.log(`\nThe turns took ${Math.round((Date.now() - t0) / 60000)} minutes, from ${new Date(t0).toISOString().slice(0, 16)} to ${new Date().toISOString().slice(0, 16)}.`);
console.log({ '--rough': 'A rough look: report it as it stands. It is never added to the final rounds, nor run again for a better answer. The work goes on unless it says SLOWER.', '--final': unsure ? 'CAN\'T TELL is no pass: the figures go to the owner as they are.' : 'Report the figures and their bounds as they are.', '--try': 'A try: nothing above is a measurement.' }[args[0]]);
process.exitCode = args[0] === '--try' ? (bad ? 1 : 0) : bad ? 1 : unsure && mode === 'final' ? 2 : 0;
