// S-033's proof, switched on (README.md, "The proof"). Imported before anything of S-027's, which reads its settings as
// it loads. Check author. Not a test file. S033D_DESK is unset in a normal run: the desk under test is the real one.
//   right | <fault>   S-027's stand-in desk with the change S-033 asks laid over it (s033d-standin.mjs, FAULTS)
//   lifted            today's desk, its 90 seconds made 900 in the browser: a slow line then lands
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DESK = process.env.S033D_DESK || null;
export const LIFTED = DESK === 'lifted';
const s027 = path.join(path.dirname(fileURLToPath(import.meta.url)), '../S-027');
if (DESK && !LIFTED) { process.env.S027_DESK = DESK === 'slow-again' ? DESK : 'right'; process.env.S027_MAKER = path.join(s027, 's027-standin-maker.mjs'); }
