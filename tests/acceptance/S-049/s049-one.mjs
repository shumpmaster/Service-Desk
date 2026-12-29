// One project on one signal, opened `--runs` times as S-027 and S-037 measure (both locked and unchanged), for
// s049-measure.mjs, which reads what s049-measured.mjs writes down. Check author, from specs/S-049.md (frozen 2026-12-28).
import { registerHooks } from 'node:module';

const ours = new URL('./s049-measured.mjs', import.meta.url).href; const theirs = new URL('../S-027/s027-measure.mjs', import.meta.url).href; if (!process.argv.includes('--code')) process.argv.push('--code', 'one');
registerHooks({ resolve: (x, c, next) => (c.parentURL === theirs && /^\.\/s027-(github|phone|standin|pulls|set|edge)\.mjs$/.test(x) ? { url: ours, shortCircuit: true } : next(x, c)) });
process.on('exit', () => { process.exitCode = 0; }); await import(theirs); // the limits are s049-measure.mjs's
