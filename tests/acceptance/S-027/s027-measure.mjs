// S-027 AC1, the two times, measured: `S018_CLONES=<folder of the clones> node tests/acceptance/S-027/s027-measure.mjs`.
// Not part of a push's run: five openings for each project and signal take about 15 to 25 minutes, and a machine shared with other
// work gives uneven times. Run it alone on the machine, at the Build gate and before the owner is asked. It ends with
// 1 when a median misses AC1's figure. Check author, from specs/S-027.md (frozen 2026-12-22, AC1).
//   --code one | many   the desk's code in one file or as today (it picks AC1's column; default many)
//   --runs 5   --signal normal,weak   --project Service-Desk,Model-Lab,Personal-Org-Operating-Model
//
// The setting, AC1's: the projects at the freeze (PINS), the set made at the newest earlier commit on main that the
// next push of at most 5 record files follows; Chromium at 390 by 844, processor slowed 4 times, nothing kept; normal 9 Mbit/s
// with 170 ms, weak 1.5 Mbit/s with 300 ms; GitHub 200 ms a request, 400 a tree, 600 GraphQL, 200 the release's record,
// 200 its file, 200 the redirect. The desk is served as Cloudflare serves it, HTTP/2 and compressed (s027-edge.mjs), and
// each line gives the bytes sent. The projects' pull requests are in, paged as GitHub pages them (s027-pulls.mjs): every
// one main's history tells of by its merge. `--pulls <folder>` adds those Git doesn't hold, the open ones and those closed
// without merging, from GitHub's own answers kept there: <project>-<anything>.json, each a page of `/pulls?state=all`.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { startDesk } from './s027-desk.mjs';
import { startEdge } from './s027-edge.mjs';
import { makeGitHub, SD, ML, PO, PF } from './s027-github.mjs';
import { scratch, git, stopRecord, STOP_FILE, append } from './s027-projects.mjs';
import { browser, closeBrowser, screen, lookScript } from './s027-phone.mjs';
import { steps } from './s027-steps.mjs';
import { makeSet, makerThere, MAKER } from './s027-set.mjs';
import { ofMain, put, paged, forMaker, every } from './s027-pulls.mjs';

const PINS = { [SD]: '6ccaf353c119dc4c8afedb35f57d0bc824e5c754', [ML]: '32f1010910ca0bc3cf60c6689f8770c50a0ae2b6', [PO]: '0c12cb8fc1a48040cbf2a830ebf00ba6cab90c65', [PF]: '7ca0159ca3a2e7520e2f93973696bba9eb204e54' };
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const RUNS = Number(arg('runs', 5)); const ONE = arg('code', 'many') === 'one';
const LIMITS = { normal: () => [3.5, 20], weak: (r) => [r === SD ? (ONE ? 8 : 10) : ONE ? 5.5 : 7.5, r === SD ? 60 : 40] };
const NET = { normal: { latency: 170, mbit: 9 }, weak: { latency: 300, mbit: 1.5 } };
const clones = process.env.S018_CLONES;
if (!clones) { console.error('set S018_CLONES to the folder that holds the clones of the three projects and the portfolio'); process.exit(2); }
if (!makerThere()) { console.error(`${MAKER} does not exist: there is no set to measure`); process.exit(2); }
const standin = process.env.S027_DESK ? (await import('./s027-standin.mjs')).standin(process.env.S027_DESK) : null; // the proof's desk (README.md)
const sleep = (ms) => new Promise((k) => setTimeout(k, ms));

// A light copy of a clone, sharing its objects, with main at the freeze's commit.
const samples = {};
for (const [name, pin] of Object.entries(PINS)) {
  const from = path.join(clones, name); const dir = path.join(scratch(), `m-${name}`);
  execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', from, dir]); git(dir, ['fetch', '-q', from, '+refs/remotes/origin/*:refs/remotes/origin/*']);
  git(dir, ['checkout', '-q', '--detach', pin]); git(dir, ['update-ref', 'refs/heads/main', pin]); git(dir, ['update-ref', 'refs/remotes/origin/main', pin]); samples[name] = { name, dir, shas: [] };
}
// The stop record's first form, which main has before the first desk that reads it (AC9): one more commit, not a record.
if (!git(samples[SD].dir, ['ls-tree', PINS[SD], STOP_FILE]).trim()) append(samples[SD].dir, [{ at: Date.parse('2026-12-22T15:00:00Z'), message: 'File the stop record', files: { [STOP_FILE]: stopRecord() } }]);
const RECORD = /^(docs\/(LEDGER\.md|projects\/|sessions\/)|specs\/|reviews\/|research\/|library\/|questions\/|decisions\/|queue\/|status\/|dispatch-log\/|intake\/)/;
function behind(dir) { // the newest commit whose next push changed 1 to 5 record files
  const line = git(dir, ['rev-list', '--first-parent', '-60', 'main']).trim().split('\n');
  for (let i = 0; i + 1 < line.length; i += 1) { const n = git(dir, ['diff', '--name-only', line[i + 1], line[i]]).trim().split('\n').filter((f) => RECORD.test(f)).length; if (n >= 1 && n <= 5) { if (i) { git(dir, ['update-ref', 'refs/heads/main', line[i]]); git(dir, ['update-ref', 'refs/remotes/origin/main', line[i]]); } return line[i + 1]; } }
  throw new Error(`${dir}: no push of 1 to 5 record files in main's last 60`);
}
const ASKED = arg('project', `${SD},${ML},${PO}`).split(',');
const kept = arg('pulls', null); const sets = {}; const pulls = {};
// What GitHub's kept answers add to main's own: a pull request opened before the freeze, as it stood then.
function others(name, has) {
  if (!kept) return []; const at = Date.parse(git(samples[name].dir, ['log', '-1', '--format=%cI', 'main']).trim()); const t = (x) => (x ? Date.parse(x) : null); const l = fs.readdirSync(kept).filter((f) => f.startsWith(`${name}-`) && f.endsWith('.json')).flatMap((f) => JSON.parse(fs.readFileSync(path.join(kept, f), 'utf8'))); if (!l.length) throw new Error(`${kept} holds no page of ${name}'s pull requests`);
  return l.filter((r) => !has.has(r.number) && t(r.created_at) < at).map((r) => ({ number: r.number, title: r.title, body: r.body || '', branch: r.head.ref, tip: r.head.sha, opened: t(r.created_at), updated: Math.min(t(r.updated_at), at), closed: t(r.closed_at) && t(r.closed_at) < at ? t(r.closed_at) : null, files: ['src/sample.txt'] }));
}
for (const r of ASKED) { const real = ofMain(samples[r].dir); pulls[r] = [...real, ...others(r, new Set(real.map((p) => p.number)))]; const commit = behind(samples[r].dir); const gh = makeGitHub(samples, { now: Date.now }); put(gh, r, pulls[r]); sets[r] = await makeSet(samples[r], { commit, pulls: forMaker(gh, r, samples[r].dir, commit), at: '2026-12-22T15:30:00Z' }); console.log(`${r}: ${every(gh, r).length} pull requests${kept ? '' : ', the merged ones alone'}`); }
const delay = (u, how) => (how === 'graphql' ? 600 : /\/git\/trees\//.test(u) ? 400 : 200);
// The bytes that went out in one opening, by the time the grey went: the desk's own files, the ready-made file's parts
// (gzip already: sent as they are) and the desk's other answers. In brackets, before compression.
const weigh = (sent) => { const mb = (n) => (n / 1e6).toFixed(2); const of = (t) => { const l = sent.filter(t); return `${l.length}: ${mb(l.reduce((n, x) => n + x.bytes, 0))} MB (${mb(l.reduce((n, x) => n + x.raw, 0))})`; }; const api = (x) => x.path.startsWith('/api/'); const set = (x) => x.path === '/api/ready'; return `files ${of((x) => !api(x))}; ready-made ${of(set)}${sent.some((x) => set(x) && x.encoding === 'br') ? ', COMPRESSED TWICE' : ''}; other ${of((x) => api(x) && !set(x))}`; };
const b = await browser(); const rows = []; let missed = 0;
for (const signal of arg('signal', 'normal,weak').split(',')) for (const repo of ASKED) {
  const got = [];
  for (let i = 0; i < RUNS; i += 1) {
    const gh = paged(makeGitHub(samples, { now: Date.now })); for (const r of ASKED) put(gh, r, pulls[r]); for (const r of ASKED) gh.putSet(r, sets[r], { at: Date.now() - 6e5 });
    const slow = async (input, init, call) => { const u = String(input.url || input); await sleep(delay(u, /\/graphql$/.test(u) ? 'graphql' : '')); const r = await gh.fetch(input, { ...init, redirect: 'manual' }, call); if (r.status === 302 && ((init || {}).redirect || 'follow') === 'follow') { await sleep(200); return gh.fetch(r.headers.get('location'), init, call); } if (r.status === 302) await sleep(200); return r; };
    const desk = await startDesk({ fetch: slow, standin }); const edge = await startEdge(desk.url, scratch()); const c = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago', serviceWorkers: 'block' });
    await c.addInitScript(lookScript, steps.counts); const page = await c.newPage(); const cdp = await c.newCDPSession(page); const n = NET[signal]; let worker = null; page.on('worker', (w) => { worker = w; });
    await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: n.latency, downloadThroughput: (n.mbit * 1e6) / 8, uploadThroughput: (n.mbit * 1e6) / 8 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t0 = Date.now(); await page.goto(`${edge.url}/#/t/p/${repo}`, { waitUntil: 'commit' }); const s = screen(page); const end = t0 + 150000; let first = null; let gone = null;
    while (Date.now() < end && gone === null) { await sleep(200); const f = await s.frames().catch(() => []); const x = f.find((y) => y.ids.length && y.now); if (x) first = (x.t - t0) / 1000; const y = x && f.find((z) => z.ids.length && z.grey === false); if (y) gone = (y.t - t0) / 1000; }
    const spin = () => { const a = performance.now(); let k = 0; for (let j = 0; j < 3e7; j += 1) k += j % 7; return [performance.now() - a, k]; }; const pageSpin = (await page.evaluate(spin))[0]; const workSpin = worker ? (await worker.evaluate(spin).catch(() => [null]))[0] : null;
    const o = await s.look(); if (first !== null && !o.atNow) console.log(`  ${signal} ${repo} run ${i + 1}: the list is not at Now`); got.push({ first: first ?? Infinity, gone: gone ?? Infinity, pageSpin, workSpin, sent: weigh(edge.sent) }); await c.close(); await edge.close(); await desk.close();
  }
  const mid = (k) => got.map((g) => g[k]).sort((x, y) => x - y)[Math.floor(got.length / 2)]; const [lf, lg] = LIMITS[signal](repo); const bad = mid('first') > lf || mid('gone') > lg; if (bad) missed += 1; const w = got.find((g) => g.workSpin !== null);
  rows.push({ signal, project: repo, 'pull requests': pulls[repo].length, 'rows, s': mid('first').toFixed(1), limit: lf, spread: got.map((g) => g.first.toFixed(1)).sort((x, y) => x - y).join(' '), 'grey gone, s': mid('gone').toFixed(1), 'its limit': lg, 'its spread': got.map((g) => g.gone.toFixed(1)).sort((x, y) => x - y).join(' '), 'slowing reached the worker': w ? (w.workSpin > w.pageSpin * 0.6 ? 'yes' : `no (${Math.round(w.workSpin)} ms against ${Math.round(w.pageSpin)})`) : 'no worker', met: bad ? 'NO' : 'yes', sent: got[got.length - 1].sent });
  console.log(JSON.stringify(rows.at(-1)));
}
console.table(rows); await closeBrowser(); if (fs.existsSync(scratch())) fs.rmSync(scratch(), { recursive: true, force: true }); process.exit(missed ? 1 : 0);
