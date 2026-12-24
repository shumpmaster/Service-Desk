// Loaded before the locked files that s032-rerun.mjs runs again (NODE_OPTIONS --import): S-027's sets come with a head,
// and the desk sends a list's end a moment after the rest. Nothing of theirs is changed on the disk. Check author. Not a
// test file.
import { registerHooks } from 'node:module';

const at = (f) => new URL(f, import.meta.url).href; const TO = { [at('../S-027/s027-set.mjs')]: at('./s032-rerun-set.mjs'), [at('../S-027/s027-desk.mjs')]: at('./s032-rerun-desk.mjs') }; const mine = new Set(Object.values(TO));
const GREY = at('../S-031/s031-glass-grey.test.mjs'); const LIB = at('../S-031/s031-lib.mjs'); // that file puts no set on the release itself
registerHooks({ resolve: (x, c, next) => { const r = next(x, c); const to = c.parentURL === GREY && r.url === LIB ? at('./s032-rerun-lib31.mjs') : TO[r.url]; return to && !mine.has(c.parentURL) ? { ...r, url: to, shortCircuit: true } : r; } });
