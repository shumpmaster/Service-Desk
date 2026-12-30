// S-038 AC1's times, measured, for the finished code: S-027's own measurement (s027-measure.mjs, locked and unchanged) with
// sets of six files, S-037's lent opener, the projects as they stood on 26 December 2026, and four times for each opening.
// Service-Desk's list is made at 3d4c7f4f (#631) and main is one push on. Run it alone on the machine, at the Build gate.
// Check author, from specs/S-038.md (frozen 2026-12-27, AC1). README.md, "Measured, not tested".
//   S018_CLONES=<folder> [S038_SMALL=<folder>] node tests/acceptance/S-038/s038-measure.mjs [--project Service-Desk] [--signal weak] [--runs 5]
//   --year       Service-Desk's list made five times as long: on weak the first rows within 7 s, and 9 in 10 of the newest steps its head holds confirmed
//                within 30 (s038-year.mjs). Say --signal weak too: the year has no limit on normal, and such a run always ends with 1
//   S018_CLONES  its clones must hold 26 December's commits (PINS below)
//   S038_SMALL   S-036's small files: <folder>/<project>/<version>-checks-<run>.json.gz
//   S038_PUSHES=5        five pushes after the list, reported (specs/S-038.md, first step 6), and not called AC1's
// Model-Lab's and the operating model's first rows on weak can't be proven here: they go by turns (L-0282, s038-turns.mjs).
// It ends with 1 when a median misses a limit. The share of the newest steps is s038-share.mjs's.
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LIST, AFTER, PINS } from './s038-points.mjs';

const ours = new URL('./s038-measured.mjs', import.meta.url).href; const theirs = new URL('../S-027/s027-measure.mjs', import.meta.url).href; if (!process.argv.includes('--code')) process.argv.push('--code', 'one'); if (process.argv.includes('--year')) { process.env.S038_YEAR = 'yes'; if (!process.argv.includes('--project')) process.argv.push('--project', 'Service-Desk'); } const main = AFTER[Number(process.env.S038_PUSHES || 1) - 1];
const swap = (t, a, b) => { const x = t.replace(a, b); if (x === t) throw new Error(`S-027's measurement no longer reads as this one expects: ${a}`); return x; };
registerHooks({
  resolve: (x, c, next) => (c.parentURL === theirs && /^\.\/s027-(desk|github|phone|standin|pulls|set)\.mjs$/.test(x) ? { url: ours, shortCircuit: true } : next(x, c)),
  load: (u, c, next) => { if (u !== theirs) return next(u, c); let t = fs.readFileSync(fileURLToPath(u), 'utf8'); for (const [k, pin] of [['SD', main], ['ML', PINS['Model-Lab']], ['PO', PINS['Personal-Org-Operating-Model']]]) t = swap(t, new RegExp(`(\\[${k}\\]: ')[0-9a-f]{40}`), `$1${pin}`);
    t = swap(t, "at: '2026-12-22T15:30:00Z'", "at: '2026-12-26T15:30:00Z'"); t = swap(t, 'const commit = behind(samples[r].dir);', `const commit = r === SD ? '${LIST}' : behind(samples[r].dir);`); return { format: 'module', source: t, shortCircuit: true }; },
});
const { verdict } = await import(ours); process.on('exit', () => { process.exitCode = verdict(); }); await import(theirs);
