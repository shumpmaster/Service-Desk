// S-032's proof, switched on (README.md, "The proof"). Imported before anything of S-027's, which reads its settings as
// it loads. Check author. Not a test file. S032_DESK is unset in a normal run: the desk under test is the real one.
//   right | <fault>   the Check author's own maker and page (s032-standin-*.mjs), right or with one fault
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url)); export const ROOT = path.resolve(HERE, '../../..'); export const DESK = process.env.S032_DESK || null;
export const MAKER = path.join(...(DESK ? [HERE, 's032-standin-maker.mjs'] : [ROOT, 'src/tools/ready-list.mjs']));
export const WEEKLY = path.join(ROOT, 'src/tools/ready-weekly.mjs'); // the proof runs it too: it compares whole files
// The one function that makes the head from a list (specs/S-032.md, J1): README.md, "What the Builder provides", 1.
export const HEAD = path.join(...(DESK ? [HERE, 's032-standin-head.mjs'] : [ROOT, 'src/lib/ready-head.js']));
if (DESK) { process.env.S027_MAKER = MAKER; process.env.S027_DESK = 'right'; } // its page is s032-standin-page.mjs, over S-027's stand-in server
