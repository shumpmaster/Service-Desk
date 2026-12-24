// S-033's proof, switched on (README.md, "The proof"). Imported before anything of S-027's, which reads its settings as
// it loads. Check author. Not a test file. S033D_DESK is unset in a normal run: the desk under test is the real one.
//   right | <fault>   S-027's stand-in desk with the change S-033 asks laid over it (s033d-standin.mjs, FAULTS)
//   lifted            today's desk, its 90 seconds made 900 in the browser: a slow line then lands
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '../../..');
export const DESK = process.env.S033D_DESK || null;
export const LIFTED = DESK === 'lifted';
// Faults of S-027's own stand-in that these checks use too.
export const THEIRS = ['slow-again', 'no-sha', 'no-names', 'no-run', 'no-text', 'no-tree', 'grey-second', 'grey-stop', 'grey-newer'];
if (DESK && !LIFTED) { process.env.S027_DESK = THEIRS.includes(DESK) ? DESK : 'right'; process.env.S027_MAKER = path.join(HERE, '../S-027/s027-standin-maker.mjs'); }
// The maker that packs the records too: the desk's own, or for the proof today's with a packing of ours behind it.
export const MAKER = DESK && !LIFTED ? path.join(HERE, 's033d-standin-maker.mjs') : path.join(ROOT, 'src/tools/ready-list.mjs');
// The weekly script: likewise.
export const WEEKLY = DESK && !LIFTED ? path.join(HERE, 's033d-standin-weekly.mjs') : path.join(ROOT, 'src/tools/ready-weekly.mjs');
