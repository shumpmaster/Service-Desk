// S-038 AC1's share, counted, not timed: of the steps of Service-Desk's newest two weeks, how many have lost their grey
// while the old records are still held back, 1 and 5 pushes after #631's list. At least 9 in 10 at both. Its real records.
// Check author, from specs/S-038.md (frozen 2026-12-27, AC1). README.md, "Measured, not tested".
//   S018_CLONES=<folder> node tests/acceptance/S-038/s038-share.mjs [--pushes 1,5]
import fs from 'node:fs';
import { startDesk } from '../S-027/s027-desk.mjs';
import { makeGitHub, SD, ML, PO, PF } from '../S-027/s027-github.mjs';
import { frozen, ofMain, put, paged, forMaker } from '../S-027/s027-pulls.mjs';
import { git, scratch } from '../S-027/s027-projects.mjs';
import { phone, closeBrowser } from '../S-027/s027-phone.mjs';
import { startLine } from '../S-032/s032-line.mjs';
import { make, putCut, fileOf } from './s038-set.mjs';
import { lendPage, openerOf, servesWorkers } from './s038-worker.mjs';
import { LIST, LIST_AT, AFTER } from './s038-points.mjs';
import { githubs, counted } from './s038-branches.mjs';
import { headOf, lookAt, rows, newest, all, settle, finished, time } from './s038-world.mjs';

const clones = process.env.S018_CLONES; if (!clones) { console.error('set S018_CLONES to the folder that holds the clones of the three projects and the portfolio'); process.exit(2); }
const i = process.argv.indexOf('--pushes'); const PUSHES = (i < 0 ? '1,5' : process.argv[i + 1]).split(',').map(Number); const at = LIST_AT; const speed = 3; let bad = 0; const table = [];
const samples = Object.fromEntries([SD, ML, PO, PF].map((n) => [n, githubs(frozen(clones, n))])); const s = samples[SD];
for (const n of PUSHES) {
  const commit = LIST; for (const r of ['heads', 'remotes/origin']) git(s.dir, ['update-ref', `refs/${r}/main`, AFTER[n - 1]]); s.head = AFTER[n - 1]; const pulls = ofMain(s.dir); const opened = Math.max(Date.parse(at) + 6e5, Date.parse(git(s.dir, ['log', '-1', '--format=%cI', 'main']).trim()) + 6e5); const real0 = Date.now(); const now = () => opened + (Date.now() - real0) * speed; const gh = paged(counted(makeGitHub(samples, { now }))); put(gh, SD, pulls);
  const set = await make(s, { commit, at, pulls: forMaker(gh, SD, s.dir, commit) }); if (set.code !== 0) throw new Error(`the maker made no set: ${set.said.slice(-600)}`); if (!set.cut) throw new Error('the maker cut nothing: Service-Desk\'s records are over 1.5 MB'); putCut(gh, SD, set, { at: Date.parse(at) });
  const desk = servesWorkers(await startDesk({ fetch: gh.fetch, now })); desk.workers = await openerOf(); const line = await startLine(desk.url, { now, speed, headEnd: headOf }); const p = await phone({ url: line.url, start: now(), speed }); await p.context.addInitScript(lookAt); await lendPage(p.context); const go = gh.hold(fileOf(gh, SD, commit, 'reads'));
  try {
    const w = { line }; const v = await p.open(`#/t/p/${SD}`); await newest(w, v, 90000); await all(v); await settle(v); const mid = await rows(v); go(); const end = new Map((await finished(w, v, 180000)).map((x) => [x.id, x.look]));
    const when = new Map(set.open('list').built.value.events.map((e) => [e.id, time(e)])); const from = Date.parse(at) - 14 * 864e5; const l = mid.filter((x) => end.has(x.id) && !(when.get(x.id) < from)); const grey = l.filter((x) => end.get(x.id) !== x.look); const other = l.filter((x) => x.checked !== (end.get(x.id) === x.look)); if (other.length > 2) { bad = 1; console.log(`  ${other.length} rows marked otherwise than they are drawn, the first: ${other[0].text}`); } const share = 1 - grey.length / l.length; const miss = !(l.length > 100 && share >= 0.9); if (miss) bad = 1;
    const told = gh.told(SD); if (told.wrong) { bad = 1; console.log(`  NO TRUE COUNT: ${told.wrong}`); }
    table.push({ 'pushes after': n, branches: told.n, steps: l.length, 'not in the list yet': l.filter((x) => !when.has(x.id)).length, confirmed: l.length - grey.length, share: `${(share * 100).toFixed(1)}%${miss ? ' UNDER 9 IN 10' : ''}` }); if (grey.length) console.log(`  still grey ${n} pushes after: ${grey.slice(0, 12).map((x) => x.text.slice(0, 60)).join(' | ')}`);
  } finally { await p.close().catch(() => {}); await line.close(); await desk.close(); }
}
console.table(table); await closeBrowser(); if (fs.existsSync(scratch())) fs.rmSync(scratch(), { recursive: true, force: true }); process.exit(bad);
