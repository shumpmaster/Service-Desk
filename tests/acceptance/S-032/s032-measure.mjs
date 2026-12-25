// S-032 AC1 and AC2, the times, measured: S-027's own measurement (s027-measure.mjs, locked and unchanged), with the
// packed records of S-033 on the release and its lent opener, the list with its head, and two things read besides: when
// the whole list is in its place, and this plan's limits. Run it alone on the machine, on a copy whose code is joined as
// the deploy joins it. Check author, from specs/S-032.md (frozen 2026-12-24). README.md, "Measured, not tested".
//   S018_CLONES=<folder> [S032_PIN=<commit>] node tests/acceptance/S-032/s032-measure.mjs --project Service-Desk [--signal weak] [--runs 5]
//   --year       Service-Desk's list made five times as long, ten old steps waiting (AC2): the first rows alone are judged
//   S032_PIN     Service-Desk's main to measure, in the place of S-027's; the clone must hold it
// It ends with 1 when a median misses a limit, but for the one the plan sets apart: Service-Desk's grey on weak.
import './s032-env.mjs';
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ours = new URL('./s032-measured.mjs', import.meta.url).href; const theirs = new URL('../S-027/s027-measure.mjs', import.meta.url).href; const pin = process.env.S032_PIN; const has = (k) => process.argv.includes(`--${k}`);
if (pin && !/^[0-9a-f]{40}$/.test(pin)) throw new Error('S032_PIN is a whole commit id');
const year = has('year'); process.env.S032_YEAR = year ? 'yes' : ''; if (year && !has('project')) process.argv.push('--project', 'Service-Desk'); if (!has('code')) process.argv.push('--code', 'one');
registerHooks({
  resolve: (x, c, next) => (c.parentURL === theirs && /^\.\/s027-(github|phone|standin|pulls|set)\.mjs$/.test(x) ? { url: ours, shortCircuit: true } : next(x, c)),
  load: (u, c, next) => {
    if (u !== theirs || !(pin || year)) return next(u, c); let t = fs.readFileSync(fileURLToPath(u), 'utf8'); const put = (from, to) => { const x = t.replace(from, to); if (x === t) throw new Error(`S-027's measurement no longer reads as it did: ${from}`); t = x; };
    if (pin) put(/(\[SD\]: ')[0-9a-f]{40}/, `$1${pin}`); if (year) put('while (Date.now() < end && gone === null)', 'while (Date.now() < end && first === null)'); // a year on, only the first rows are asked for
    return { format: 'module', source: t, shortCircuit: true };
  },
});
const { verdict } = await import(ours); process.on('exit', () => { process.exitCode = verdict(); }); await import(theirs);
