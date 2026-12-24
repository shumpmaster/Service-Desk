// S-033 AC2, the times of S-027 AC1 with the packed records, measured: S-027's own measurement (s027-measure.mjs, locked
// and unchanged), with each set's packed records put on its release and the phone lent an opener. It takes S-027's
// options and gives its table, and after each opening the opener's time and which form the page used. Run it alone on the
// machine. Check author, from specs/S-033.md (frozen 2026-12-24, AC2). README.md, "Measured, not tested".
//   S018_CLONES=<folder> [S033D_PIN=<commit>] node tests/acceptance/S-033/s033d-measure.mjs [--signal weak --project Service-Desk]
//   S033D_PIN     Service-Desk's main at S-033's freeze, in the place of S-027's; the clone must hold it
import './s033d-env.mjs';
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ours = new URL('./s033d-measured.mjs', import.meta.url).href; const theirs = new URL('../S-027/s027-measure.mjs', import.meta.url).href; const pin = process.env.S033D_PIN;
if (pin && !/^[0-9a-f]{40}$/.test(pin)) throw new Error('S033D_PIN is a whole commit id');
registerHooks({
  resolve: (x, c, next) => (c.parentURL === theirs && /^\.\/s027-(github|phone|standin|pulls)\.mjs$/.test(x) ? { url: ours, shortCircuit: true } : next(x, c)),
  load: (u, c, next) => { if (u !== theirs || !pin) return next(u, c); const t = fs.readFileSync(fileURLToPath(u), 'utf8'); const x = t.replace(/(\[SD\]: ')[0-9a-f]{40}/, `$1${pin}`); if (x === t) throw new Error('S-027\'s measurement no longer names its commits this way'); return { format: 'module', source: x, shortCircuit: true }; },
});
await import(theirs);
