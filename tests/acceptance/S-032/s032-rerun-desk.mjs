// S-027's desk for s032-rerun.mjs: a list's file leaves it in ten pieces, the last of them 60 ms after the others, so
// its head is there some frames before the whole, unless the test itself says how it is sent. No longer: these tests hold
// today's other reads to times of their own. Check author. Not a test file.
import fs from 'node:fs';
import * as theirs from '../S-027/s027-desk.mjs';

export * from '../S-027/s027-desk.mjs';
export const startDesk = (o) => theirs.startDesk({ ...o, pace: (r) => { const p = o.pace && o.pace(r); if (p) return p; if (r.path !== '/api/ready' || r.query.part !== 'list' || r.status !== 200) return null; if (process.env.S032_TELL) fs.appendFileSync(process.env.S032_TELL, 'one\n'); let n = 0; return { pieces: 10, get every() { n += 1; return n === 10 ? 60 : 1; } }; } });
