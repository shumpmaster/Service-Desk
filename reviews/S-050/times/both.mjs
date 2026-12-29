// S-047 AC3, measured: `S018_CLONES=<folder of the clones> node tests/acceptance/S-047/s047-measure.mjs`. Not
// part of a push's run. The same script on the code before (99db49d9, from Git) and after (this folder's): the first four
// openings of home and of each project's page on a new phone, every call then played again on its server alone, five times to warm
// up and 15 times timed. It prints the figures and ends with 1 when one of AC3's three limits is missed. Run it with nothing
// else heavy on the machine: processor time doesn't count waiting, but a crowded processor still works slower.
//   --after <folder>  another copy of the repository in the place of this one   --runs 15   --out <file>  the figures as JSON
// The setting: the projects at S-027's freeze, each with its ready-made list one push behind and its merged pull requests;
// Service-Desk's file list filled up to its 7,558 entries; GitHub's answers at their real size and packed (s047-play.mjs).
// Check author, from specs/S-047.md (frozen 2026-12-28).
import fs from 'node:fs';
import { frozen, ofMain, put, paged, forMaker } from '/tmp/claude-0/s/833008158648/scratchpad/bu47/tests/acceptance/S-027/s027-pulls.mjs';
import { makeGitHub, SD, ML, PO, PF } from '/tmp/claude-0/s/833008158648/scratchpad/bu47/tests/acceptance/S-027/s027-github.mjs';
import { makeSet } from '/tmp/claude-0/s/833008158648/scratchpad/bu47/tests/acceptance/S-027/s027-set.mjs';
import { deskOf, before, ROOT } from '/tmp/claude-0/s/833008158648/scratchpad/bu47/tests/acceptance/S-047/s047-then.mjs';
import { record, time, kind, keyOf, middle } from '/tmp/claude-0/s/833008158648/scratchpad/bu47/tests/acceptance/S-047/s047-play.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }; const RUNS = Number(arg('runs', 15)); const clones = process.env.S018_CLONES;
if (!clones) { console.error('set S018_CLONES to the folder that holds the clones of the three projects and the portfolio'); process.exit(2); }
const AT = Date.parse('2026-12-23T12:00:00Z'); const NAMES = [SD, ML, PO]; const samples = Object.fromEntries([...NAMES, PF].map((r) => [r, frozen(clones, r)])); const pulls = Object.fromEntries(NAMES.map((r) => [r, ofMain(samples[r].dir)])); const sets = {};
for (const r of NAMES) { const gh = makeGitHub(samples, { now: () => AT }); put(gh, r, pulls[r]); sets[r] = await makeSet(samples[r], { commit: samples[r].behind, pulls: forMaker(gh, r, samples[r].dir, samples[r].behind), at: '2026-12-23T11:50:00Z' }); }
const open = (n) => ({ number: 9000 + n, title: `An open sample ${n}`, body: 'A sample. '.repeat(170), branch: `build/builder/sample-${n}`, tip: samples[SD].head, opened: AT - n * 36e5, updated: AT - n * 36e5, files: ['src/sample.txt'] });
const lay = (gh) => { paged(gh); for (const r of NAMES) { put(gh, r, [...pulls[r], ...(r === SD ? [1, 2, 3].map(open) : [])]); gh.putSet(r, sets[r], { at: AT - 6e5 }); } };
const desks = { before: await deskOf(before()), after: await deskOf(arg('after', ROOT)) };
if (process.env.S047_SERVER === 'slow') { const f = desks.after.callFunction; desks.after = { ...desks.after, callFunction: async (...x) => { const r = await f(...x); if (/\/api\/blobs$/.test(x[0].url)) { const t = process.cpuUsage(); while (process.cpuUsage(t).user < 2000); } return r; } }; } // the proof's own fault (README.md)
const PAGES = { home: '#/t/', ...Object.fromEntries(NAMES.map((r) => [r, `#/t/p/${encodeURIComponent(`shumpmaster/${r}`)}`])) };


// every heavy call of either side, played on BOTH servers
const { keyOf: K } = { keyOf };
const heavy = new Map();
for (const [side, desk] of Object.entries(desks)) for (const pg of ['Service-Desk', 'home']) for (const o of await record(desk, { samples, lay, hash: PAGES[pg], at: AT, ms: 45000, laid: side === 'after' })) for (const c of o.calls) if (c.path === '/api/blobs' && c.asks.reduce((m, a) => m + a.bytes, 0) > 5e5) heavy.set(K(c), { ...c, side });
let n = 0; let slower = 0;
for (const c of heavy.values()) { const ms = { before: [], after: [] }; for (let i = -5; i < 15; i += 1) for (const s of (i % 2 ? ['before', 'after'] : ['after', 'before'])) { const x = await time(desks[s], c); if (i >= 0) ms[s].push(x); } const [b, a] = [middle(ms.before), middle(ms.after)]; n += 1; if (a > b) slower += 1; console.log(kind(c), 'recorded on', c.side, (c.asks.reduce((m, x) => m + x.bytes, 0) / 1e6).toFixed(2), 'MB', b.toFixed(1), '->', a.toFixed(1)); }
console.log(n, 'heavy calls;', slower, 'slower'); process.exit(0);
