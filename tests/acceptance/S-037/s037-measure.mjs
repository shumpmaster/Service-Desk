// S-037 AC1's times, measured, for both plans' finished code: S-027's own measurement (s027-measure.mjs, locked and
// unchanged) with sets of four files, the lent opener and three times for each opening, one push after the set was made. Run it alone on
// the machine, at the Build gate. Check author, from specs/S-037.md (frozen 2026-12-26, AC1). README.md, "Measured, not tested".
//   S018_CLONES=<folder> [S037_SMALL=<folder>] [S037_PIN=<commit>] node tests/acceptance/S-037/s037-measure.mjs [--project Service-Desk] [--signal weak] [--runs 5]
//   S037_SMALL   S-036's small files, one a project: <folder>/<project>/<version>-checks-<run>.json.gz
//   S037_PIECES=1   the lent opener as it was before 28 December 2026, to set both side by side (README.md)
//   S037_PIN     Service-Desk's main to measure, for the same day's figures, in the place of the freeze's; the clone must hold it
// It ends with 1 when a median misses a limit or S-036 AC8's room. The newest steps' own time waits for S-038 (L-0234).
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ours = new URL('./s037-measured.mjs', import.meta.url).href; const theirs = new URL('../S-027/s027-measure.mjs', import.meta.url).href; const pin = process.env.S037_PIN;
if (pin && !/^[0-9a-f]{40}$/.test(pin)) throw new Error('S037_PIN is a whole commit id'); if (!process.argv.includes('--code')) process.argv.push('--code', 'one');
registerHooks({
  resolve: (x, c, next) => (c.parentURL === theirs && /^\.\/s027-(github|phone|standin|pulls|set)\.mjs$/.test(x) ? { url: ours, shortCircuit: true } : next(x, c)),
  load: (u, c, next) => { if (u !== theirs || !pin) return next(u, c); const t = fs.readFileSync(fileURLToPath(u), 'utf8'); const x = t.replace(/(\[SD\]: ')[0-9a-f]{40}/, `$1${pin}`); if (x === t) throw new Error('S-027\'s measurement no longer names its commits this way'); return { format: 'module', source: x, shortCircuit: true }; },
});
const { verdict } = await import(ours); process.on('exit', () => { process.exitCode = verdict(); }); await import(theirs);
